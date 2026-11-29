#!/usr/bin/env node
'use strict';

// AP European History Foundation Pilot Items: Units 1-3 (76 items)
// Unit 1: Renaissance & Exploration (28 items across 1.1-1.11)
// Unit 2: Age of Reformation (24 items across 2.1-2.8)
// Unit 3: Absolutism & Constitutionalism (24 items across 3.1-3.8)
// 100% original historical prompts & synthetic source scenarios aligned to public AP Euro CED.

const APEURO_ITEMS_U1_U3 = [
  // ===================== UNIT 1: RENAISSANCE & EXPLORATION (28 items) =====================
  {
    unit: 1, topicId: '1.1', practiceId: 'HTS4', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which late-medieval shift best explains why northern Italian city-states became the earliest center of Renaissance artistic and scholarly patronage in the 1400s?',
    answer: 'Mediterranean trade wealth funded competing urban merchant elites and civic courts',
    distractors: [
      'A unified Italian monarchy levied uniform land taxes across the entire peninsula',
      'Complete isolation from Byzantine and Islamic scholarship preserved Roman manuscripts',
      'Rural feudal manors replaced urban guilds as Europe\'s dominant financial centers',
    ],
    rationale: 'Prosperous commercial republics and principalities such as Florence, Venice, and Milan accumulated banking and Mediterranean trade surpluses that patrons invested in classical learning and art.',
    wrongReasons: [
      'Italy remained politically fragmented into rival city-states rather than unified under one monarch.',
      'Byzantine emigres and Islamic translations actively transmitted Greek and Roman texts into Italy.',
      'urban banking houses and merchant guilds, not rural manors, financed Italian Renaissance patronage.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the demographic recovery following the Black Death and the 1453 Ottoman conquest of Constantinople together shape the intellectual context of the 15th-century Renaissance?',
    answer: 'Economic rebound and migrating Byzantine scholars expanded access to Greek texts',
    distractors: [
      'Ottoman expansion closed all Italian universities and banned classical Latin poetry',
      'Population collapse ended urban banking across Florence and Venice until 1650',
      'European rulers abandoned overland and maritime trade to return to barter economies',
    ],
    rationale: 'Post-plague wage and commercial adjustments concentrated urban capital while Greek-speaking scholars fleeing Constantinople brought classical manuscripts directly to Italian humanist circles.',
    wrongReasons: [
      'Italian universities and humanist academies expanded vigorously rather than closing after 1453.',
      'Florentine and Venetian banking flourished during the fifteenth century, funding major patrons.',
      'commercial networks grew rapidly and motivated new Atlantic voyages rather than returning to barter.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'How did Italian civic humanists such as Leonardo Bruni and Baldassare Castiglione depart from medieval scholastic priorities?',
    answer: 'They promoted classical rhetoric and history to prepare citizens for active public life',
    distractors: [
      'They urged scholars to reject Christianity and worship ancient Roman deities openly',
      'They restricted humanist education exclusively to monastic vows and rural solitude',
      'They argued that vernacular dialects should replace Latin in every legal archive',
    ],
    rationale: 'Civic humanists drew on Cicero and classical history to cultivate eloquent, morally engaged leaders serving republics and courts rather than confining inquiry to theological disputation.',
    wrongReasons: [
      'Italian humanists remained devoutly Christian while integrating classical eloquence with faith.',
      'civic humanism celebrated active civic and courtly service rather than monastic withdrawal.',
      'early Italian humanists prized pure classical Latin alongside emerging vernacular literature.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In The Prince (1513), Niccolo Machiavelli advised rulers that being feared was safer than being loved if a prince could not be both. What immediate historical situation shaped his pragmatic argument?',
    answer: 'Chronic warfare and foreign invasions destabilizing fractured Italian city-states',
    distractors: [
      'A peaceful fifty-year union uniting Italy under a single constitutional parliament',
      'Religious tolerance decrees eliminating political rivalry between Florence and Rome',
      'Economic collapse caused by northern European boycotts of Italian olive oil',
    ],
    rationale: 'Writing after French and Spanish armies repeatedly invaded divided Italian states and the Medici toppled the Florentine republic, Machiavelli prioritized political stability over abstract idealism.',
    wrongReasons: [
      'early sixteenth-century Italy suffered severe fragmentation and invasion rather than peaceful parliamentary unity.',
      'papal states and rival Italian courts frequently clashed militarily and diplomatically.',
      'Machiavelli\'s treatise addressed military weakness and statecraft, not an agricultural boycott.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Lorenzo Valla\'s philological analysis of the Donation of Constantine (1440) represent a landmark of Italian Renaissance humanism?',
    answer: 'He applied historical linguistics to prove a medieval papal land claim was a forgery',
    distractors: [
      'He translated the entire New Testament into German for village parish schools',
      'He designed the freestanding masonry dome crowning Florence\'s main cathedral',
      'He drafted the Treaty of Tordesillas dividing Atlantic colonies for Spain and Portugal',
    ],
    rationale: 'By demonstrating that Latin terms in the document postdated Emperor Constantine by centuries, Valla pioneered critical textual scholarship capable of challenging entrenched institutional claims.',
    wrongReasons: [
      'Martin Luther translated the New Testament into German in the 1520s, not Valla in 1440.',
      'Filippo Brunelleschi engineered the dome of Florence Cathedral using geometric perspective.',
      'Iberian diplomats negotiated the Treaty of Tordesillas in 1494 with papal mediation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'HTS5', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did Christian humanists of the Northern Renaissance, such as Desiderius Erasmus and Thomas More, differ most clearly from many Florentine civic humanists?',
    answer: 'They emphasized early Christian texts to promote moral reform within the Church',
    distractors: [
      'They rejected classical Greek and Latin grammar as corrupting pagan influences',
      'They celebrated ruthless military conquest over Christian ethical restraint',
      'They opposed printing vernacular or bilingual Bibles for lay literate readers',
    ],
    rationale: 'Northern Christian humanists fused classical philology with patristic and scriptural study—such as Erasmus\'s Greek New Testament—to critique clerical corruption and foster inner piety.',
    wrongReasons: [
      'Erasmus mastered classical Greek and Latin deeply to prepare critical scriptural editions.',
      'both Erasmus and More criticized reckless princely warfare and courtly greed sharply.',
      'Erasmus famously wished farmers and weavers could read scripture in their own tongues.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Utopia (1516), Thomas More described an imaginary island without private property or aristocratic greed. What primary claim did More advance through this satirical contrast?',
    answer: 'That flawed social institutions—not merely individual vice—generated English poverty',
    distractors: [
      'That English kings should abolish Parliament and govern through absolute decrees',
      'That overseas silver mines would automatically erase class inequality in London',
      'That peasant uprisings were the best way to reorganize European monasteries',
    ],
    rationale: 'By juxtaposing England\'s enclosure of farmland and harsh theft executions against communal Utopia, More indicted structural economic injustice and aristocratic acquisitiveness.',
    wrongReasons: [
      'More critiqued arbitrary royal flattery and social injustice rather than promoting absolutism.',
      'Utopia mocked gold and silver as childish trinkets rather than remedies for poverty.',
      'More advocated reasoned humanist critique and moral governance rather than violent peasant revolt.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Northern Renaissance painters such as Jan van Eyck and Pieter Bruegel the Elder distinguish their visual work from High Renaissance Italian frescoes?',
    answer: 'They used luminous oil glazes to render minute domestic and peasant scenes',
    distractors: [
      'They abandoned natural observation in favor of flat medieval gold backgrounds',
      'They painted exclusively mythological Greek nudes inside Roman marble palaces',
      'They refused to depict religious subjects or contemporary urban merchants',
    ],
    rationale: 'Northern artists pioneered oil paint layering to capture crisp fabrics, landscapes, merchant portraits, and ordinary village life with striking naturalistic detail.',
    wrongReasons: [
      'Northern oil masters heightened naturalism and texture rather than returning to flat medieval gold.',
      'classical mythological nudes were far more prominent in Italian courts than in Bruegel\'s village paintings.',
      'devotional altarpieces and merchant portraits remained central commissions across Flanders.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'HTS5', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What was the most consequential long-term cultural effect of Johannes Gutenberg\'s movable-type printing press (c. 1450) across Europe?',
    answer: 'It lowered book costs, standardized texts, and sped vernacular literacy and debate',
    distractors: [
      'It allowed monarchs to eliminate unauthorized pamphlets across every European border',
      'It restricted written learning exclusively to Latin university theologians in Paris',
      'It ended demand for visual woodcuts and copper engravings in published works',
    ],
    rationale: 'Rapid, affordable reproduction enabled humanist scholarship, scientific diagrams, and later Reformation pamphlets to circulate far faster than hand-copied manuscripts ever allowed.',
    wrongReasons: [
      'printing actually made censorship far harder as small presses proliferated across fragmented states.',
      'printers expanded vernacular publishing enormously to reach broader urban lay audiences.',
      'illustrated broadsheets and woodcuts grew dramatically alongside printed type for wider audiences.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did vernacular printing in German, French, Italian, and English strengthen emerging regional and national identities between 1450 and 1600?',
    answer: 'Shared printed dialects standardized grammar and fostered broader public readerships',
    distractors: [
      'Printers were legally barred from selling Latin texts outside the Papal States',
      'Vernacular printing ended religious disputes by uniting all readers under one church',
      'Rural peasants immediately achieved universal literacy within a decade of Gutenberg',
    ],
    rationale: 'Mass-printed Bibles, histories, and legal codes anchored standardized national languages and allowed readers across regions to imagine shared cultural communities.',
    wrongReasons: [
      'Latin remained widely printed for international scholarship and diplomacy alongside vernaculars.',
      'vernacular Bibles and tracts intensified confessional debate rather than unifying all churches.',
      'literacy rose unevenly, led first by urban artisans, merchants, and elites rather than overnight rural universality.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which set of policies best characterizes the "New Monarchies" of Ferdinand and Isabella in Spain, Henry VII in England, and Louis XI in France?',
    answer: 'Curbing feudal noble armies, raising regular taxes, and asserting royal courts',
    distractors: [
      'Granting independent tax powers to regional dukes to decentralize state budgets',
      'Adopting universal male suffrage and written bills of rights before 1520',
      'Surrendering control over clerical appointments wholly to local town councils',
    ],
    rationale: 'New Monarchs consolidated central authority through standing forces, royal judicial bodies like England\'s Star Chamber, direct taxation, and negotiated leverage over national churches.',
    wrongReasons: [
      'centralizing kings worked to restrain autonomous noble levies and private jurisdictions.',
      'representative suffrage and bills of rights belonged to much later constitutional eras.',
      'rulers such as Francis I (Concordat of Bologna) expanded royal—not municipal—control over church appointments.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 1492 Reconquista completion and expulsion of Jews and later Moriscos serve the state-building goals of Ferdinand and Isabella?',
    answer: 'Enforcing Catholic uniformity through the Spanish Inquisition centralized dynastic loyalty',
    distractors: [
      'Promoting multi-confessional pluralism attracted Ottoman merchants to Seville\'s docks',
      'Dismantling royal courts returned judicial authority directly to Castilian barons',
      'Ending maritime taxation freed Spanish ports from crown commercial oversight',
    ],
    rationale: 'Lacking unified legal institutions across Castile and Aragon, the Catholic Monarchs used enforced religious orthodoxy and the crown-controlled Inquisition to forge political cohesion.',
    wrongReasons: [
      'the 1492 Alhambra Decree explicitly ended Iberian religious pluralism rather than expanding it.',
      'royal councils and the Inquisition strengthened crown authority over regional nobility.',
      'the Casa de Contratacion in Seville tightly regulated colonial bullion and trade taxes.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the Concordat of Bologna (1516) strengthen the French monarchy during the early Reformation era?',
    answer: 'It gave the French king appointment power over bishops while keeping France Catholic',
    distractors: [
      'It formally established Lutheranism as the official religion of the French crown',
      'It transferred all French royal tax revenue permanently to the Vatican treasury',
      'It abolished the French Estates-General in favor of an elected Venetian senate',
    ],
    rationale: 'By granting Francis I authority to nominate French bishops and abbots in exchange for papal annates, the Concordat removed a major fiscal incentive to break from Rome.',
    wrongReasons: [
      'the agreement kept France firmly aligned with the Catholic Church rather than Lutheranism.',
      'the crown retained core royal taxes while securing lucrative church patronage domestically.',
      'the Concordat regulated church-state appointments rather than creating a Venetian-style senate.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Which combination of maritime technologies most directly enabled Portuguese and Spanish navigators to sail into open Atlantic winds and round Africa?',
    answer: 'Caravel hulls, lateen sails, magnetic compasses, astrolabes, and portolan charts',
    distractors: [
      'Coal-fired steam turbines, ironclad hulls, and telegraph cables along seafloors',
      'Flat river barges, oar-powered triremes, and exclusively coastal visual landmarks',
      'Diesel engines, radar arrays, and steel shipping containers built in Lisbon',
    ],
    rationale: 'Adapting Indian Ocean and Islamic navigational tools—compasses, astrolabes, and lateen sails—onto sturdy caravels let Iberian mariners tack against headwinds and plot latitude at sea.',
    wrongReasons: [
      'steam propulsion, ironclads, and undersea cables were nineteenth-century industrial innovations.',
      'oared Mediterranean galleys could not endure open Atlantic swells or long ocean crossings.',
      'diesel engines and radar emerged in the twentieth century, centuries after Vasco da Gama.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Portugal under Prince Henry the Navigator and King John II invest heavily in charting the West African coast during the 15th century?',
    answer: 'To bypass Ottoman and Venetian middlemen and access Asian spices and African gold',
    distractors: [
      'To relocate Portugal\'s royal capital permanently to the interior of the Sahara',
      'To establish free-trade alliances eliminating all royal customs tariffs in Lisbon',
      'To transport European coal supplies eastward to power Indian textile mills',
    ],
    rationale: 'Blocked from lucrative eastern Mediterranean spice routes dominated by Venetian and Ottoman merchants, Portugal sought a direct sea passage around Africa alongside West African gold.',
    wrongReasons: [
      'Portuguese forts remained coastal trading factories (feitorias), not a relocated desert capital.',
      'the Portuguese crown sought state-enforced maritime monopolies (cartaz), not tariff-free trade.',
      'industrial coal-powered mills did not exist in the fifteenth century.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'HTS5', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What was the main geopolitical purpose of the 1494 Treaty of Tordesillas between Spain and Portugal?',
    answer: 'To partition non-European Atlantic spheres along a meridian, reducing Iberian conflict',
    distractors: [
      'To grant England and the Dutch Republic equal control over Mexican silver mines',
      'To outlaw African slavery across all newly claimed American colonial territories',
      'To establish joint Spanish-French administration of the Philippine archipelago',
    ],
    rationale: 'Drawing a north-south line west of the Cape Verde Islands assigned Brazil and eastern African-Asian routes to Portugal while reserving most of the Americas for Spain.',
    wrongReasons: [
      'England, France, and the Dutch Republic were excluded and later challenged Iberian claims.',
      'the treaty divided territorial monopolies and did not restrict the transatlantic slave trade.',
      'Spain and Portugal negotiated Tordesillas bilaterally without French participation.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the maritime empire constructed by the Dutch East India Company (VOC) in the early 1600s differ from Portugal\'s earlier Asian trading-post empire?',
    answer: 'The VOC pooled joint-stock private capital and seized spice production monopolies',
    distractors: [
      'The VOC operated strictly as a monastic missionary order funded by papal tithes',
      'The VOC avoided armed ships and relied purely on unarmed diplomatic letters',
      'The VOC limited its trade exclusively to Baltic timber and Scandinavian herring',
    ],
    rationale: 'Backed by Amsterdam\'s stock exchange and sovereign charter powers, the VOC displaced Portuguese forts in the Moluccas and directly controlled nutmeg and clove cultivation.',
    wrongReasons: [
      'the VOC was a profit-driven Protestant joint-stock corporation, not a Catholic missionary order.',
      'the VOC maintained heavily armed fleets and forts to enforce spice monopolies aggressively.',
      'while Baltic grain enriched Amsterdam, the VOC specifically targeted Asian spice networks.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Synthetic source scenario: A 1608 petition from English merchants urges King James I to charter a joint-stock company for North America, warning that "Spanish galleons grow fat while English ports sit idle." What primary motivation shapes this source?',
    answer: 'Mercantilist competition aiming to match Iberian imperial wealth and strategic power',
    distractors: [
      'Humanitarian solidarity seeking to preserve Indigenous autonomy across the Atlantic',
      'Support for laissez-faire free trade abolishing all royal commercial charters',
      'Opposition to overseas colonization in favor of domestic English sheep farming',
    ],
    rationale: 'Framing Spanish bullion fleets as a direct strategic rival reflects early modern mercantilist rivalry, where overseas colonies were viewed as zero-sum sources of state wealth.',
    wrongReasons: [
      'the petition focuses on rival European wealth rather than protecting Indigenous sovereignty.',
      'requesting a royal joint-stock charter affirms state-backed monopoly rather than laissez-faire.',
      'the merchants explicitly urge overseas enterprise rather than focusing solely on domestic wool.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'HTS5', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which pairing accurately reflects major ecological and demographic impacts of the Columbian Exchange after 1492?',
    answer: 'Afro-Eurasian pathogens devastated Indigenous Americas while American crops boosted European diets',
    distractors: [
      'American horses transformed European cavalry while European potatoes revived Aztec cities',
      'Smallpox originated in Peru and halved the population of western Europe by 1550',
      'Strict Spanish quarantines prevented livestock and weeds from entering American ecosystems',
    ],
    rationale: 'Old World diseases such as smallpox caused catastrophic Indigenous mortality, while calorie-dense New World crops like potatoes and maize gradually fueled European population growth.',
    wrongReasons: [
      'horses came from Afro-Eurasia to the Americas, and potatoes were native to the Andes.',
      'smallpox traveled from Afro-Eurasia to immunologically naive Indigenous American populations.',
      'European cattle, pigs, horses, and weeds spread rapidly across American landscapes.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Spanish labor systems such as the encomienda and the adapted Andean mita shape colonial society in the 16th century?',
    answer: 'They coerced Indigenous labor for estates and silver mining, enriching crown revenues',
    distractors: [
      'They granted Indigenous villagers equal parliamentary representation in Madrid',
      'They paid high union wages that attracted millions of free German miners to Potosi',
      'They abolished all tribute obligations in exchange for voluntary parish donations',
    ],
    rationale: 'Encomiendas extracted Indigenous agricultural tribute while the Potosi mita conscripted rotational Andean laborers to mine massive quantities of silver for Spanish trade.',
    wrongReasons: [
      'colonial subjects held no parliamentary seats in Madrid and faced strict racial caste hierarchies.',
      'Potosi relied overwhelmingly on coerced Indigenous draft labor rather than free German miners.',
      'both systems institutionalized mandatory labor and tribute extraction under colonial oversight.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the 1550-1551 Valladolid Debate, Dominican friar Bartolome de las Casas challenged Juan Gines de Sepulveda by arguing that Indigenous peoples were rational beings entitled to rights. What historical tension did this debate reveal?',
    answer: 'Conflict between Christian missionary ethics and imperial justifications for coerced labor',
    distractors: [
      'Unanimous agreement among Spanish clergy that encomiendas benefited Indigenous health',
      'Crown plans to withdraw completely from Mexico and Peru before 1560',
      'Protestant military pressure forcing Spain to adopt Lutheran church governance',
    ],
    rationale: 'Las Casas exposed brutal encomienda abuses and won partial crown reforms (New Laws of 1542), yet economic dependence on colonial extraction kept coercion entrenched.',
    wrongReasons: [
      'the debate itself proved sharp clerical division rather than unanimous endorsement of encomiendas.',
      'Spain consolidated viceroyalties in New Spain and Peru rather than withdrawing from the Americas.',
      'both debaters were Spanish Catholic scholars arguing within Catholic theology and law.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'HTS5', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did European planters in Brazil and the Caribbean sharply expand the transatlantic African slave trade during the 16th and 17th centuries?',
    answer: 'Indigenous population collapse and labor-intensive sugar plantations drove coerced labor demand',
    distractors: [
      'European monarchs outlawed all white indentured servitude in the Americas in 1510',
      'African coastal kingdoms lacked any preexisting trade networks prior to 1650',
      'Sugar cane grew naturally without human planting or harvesting across tropical islands',
    ],
    rationale: 'Catastrophic Indigenous mortality from disease combined with grueling year-round sugar cultivation led Iberian, Dutch, French, and English planters to force millions of enslaved Africans across the Middle Passage.',
    wrongReasons: [
      'European indentured servitude persisted well into the seventeenth century alongside rising chattel slavery.',
      'West and Central African states possessed extensive trade systems that Europeans exploited through firearms and textiles.',
      'sugar milling and harvesting demanded exhausting, continuous coerced labor.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Atlantic slave trade reshape West and Central African societies between 1500 and 1650?',
    answer: 'Firearms-for-captives cycles fueled regional warfare and disrupted demographic balances',
    distractors: [
      'It unified all of sub-Saharan Africa into a single peaceful maritime federation',
      'It ended transatlantic shipping of Brazilian sugar and Caribbean molasses',
      'It caused West African populations to double rapidly due to reduced local conflicts',
    ],
    rationale: 'European demand for captives rewarded states that raided interior rivals for guns and manufactures, distorting gender ratios and intensifying political instability across kingdoms like Kongo.',
    wrongReasons: [
      'slave-raiding competition fragmented regions and strained kingdoms rather than creating peaceful unity.',
      'enslaved African labor directly powered the massive expansion of Atlantic sugar production.',
      'forced deportation of millions severely drained working-age populations rather than doubling them.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which financial innovations were central to the 16th-century Commercial Revolution in western Europe?',
    answer: 'Double-entry bookkeeping, joint-stock companies, deposit banking, and insurance',
    distractors: [
      'Paper cryptocurrency, universal central-bank fiat currencies, and online clearinghouses',
      'Elimination of all written credit contracts in favor of feudal grain barter',
      'State-owned collective factories replacing merchant guilds across rural Russia',
    ],
    rationale: 'Innovations like double-entry accounting, marine insurance, bills of exchange, and the Bank of Amsterdam pooled capital, lowered voyage risk, and shifted commerce toward Atlantic ports.',
    wrongReasons: [
      'digital currencies and modern fiat central banks are twentieth- and twenty-first-century phenomena.',
      'commercial expansion greatly widened written credit bills rather than returning to barter.',
      'western European merchant capitalism expanded private commercial ventures, not Soviet-style factories.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 16th-century "Price Revolution" affect different social groups across western Europe?',
    answer: 'Rising prices enriched commercial merchants while squeezing peasants and fixed-rent landlords',
    distractors: [
      'Falling food prices raised real wages for landless urban laborers throughout the century',
      'Spanish bullion inflows eliminated all royal debt in Madrid by 1598',
      'Inflation occurred exclusively inside Venetian ports without reaching England or France',
    ],
    rationale: 'Population growth combined with American silver inflows drove steady inflation that boosted market-oriented farmers and merchants while eroding purchasing power for wage earners and fixed-lease nobles.',
    wrongReasons: [
      'grain prices climbed faster than wages during the Price Revolution, squeezing urban workers.',
      'Philip II of Spain actually declared royal bankruptcy multiple times despite Potosi silver.',
      'inflation spread across western and central Europe as silver circulated through trade and war.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the rise of rural "putting-out" (cottage) industry and early enclosures begin altering western European agriculture and craft work by 1600?',
    answer: 'Merchants bypassed restrictive urban guilds by hiring rural households to spin and weave',
    distractors: [
      'Urban guild masters permanently outlawed all textile production outside walled cities',
      'Steam-powered looms replaced every peasant spinning wheel across England by 1580',
      'Enclosure movements distributed aristocratic estates equally to landless cottagers',
    ],
    rationale: 'Delivering raw wool to peasant cottages bypassed guild wage and quality controls, while enclosing common pastures shifted land toward market wool production and displaced smallholders.',
    wrongReasons: [
      'urban guilds struggled and failed to stop merchants from tapping cheaper rural household labor.',
      'steam-powered textile machinery emerged two centuries later during the late 1700s.',
      'enclosures fenced off common lands largely for wealthy landlords, disadvantaging small cottagers.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'HTS6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which historical argument best synthesizes the causal links between the Renaissance, printing, New Monarchies, and Atlantic exploration (c. 1450-1648)?',
    answer: 'Humanist inquiry, print circulation, and rival fiscal states mutually accelerated expansion',
    distractors: [
      'Renaissance art had zero relationship to state finance, cartography, or overseas voyages',
      'Atlantic exploration began strictly after European monarchs agreed to end all rivalries',
      'Printing alone caused colonial empires without needing maritime tech or royal funding',
    ],
    rationale: 'Rediscovered geography, printed maps and navigational guides, centralized royal treasuries, and interstate rivalry reinforced one another to launch Europe\'s Atlantic era.',
    wrongReasons: [
      'cartography, patronage, and rival courts tied Renaissance culture directly to state expansion.',
      'intense dynastic competition—not peaceful unity—propelled Spanish, Portuguese, and Dutch voyages.',
      'single-factor monocausality ignores essential maritime hardware, bullion motives, and royal charters.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'To what extent did the Commercial Revolution and Columbian Exchange shift Europe\'s economic center of gravity between 1450 and 1648?',
    answer: 'Atlantic ports like Seville, Antwerp, and Amsterdam eclipsed Mediterranean cities over time',
    distractors: [
      'Venice and Genoa permanently expanded their spice monopoly until the late 1800s',
      'Eastern European serfdom disappeared rapidly as commercial banks spread to Moscow',
      'Atlantic trade remained economically trivial compared with overland Baltic amber routes',
    ],
    rationale: 'Direct oceanic access to Asian spices and American silver shifted capital, shipping, and finance northward and westward from Italy toward Iberia, the Low Countries, and England.',
    wrongReasons: [
      'Italian maritime republics steadily lost dominance to Atlantic and Dutch shipping powers.',
      'Eastern Europe actually experienced a "second serfdom" supplying grain for western markets.',
      'Atlantic silver, sugar, and Asian spice trades transformed European finance and state budgets.',
    ],
  },

  // ===================== UNIT 2: AGE OF REFORMATION (24 items) =====================
  {
    unit: 2, topicId: '2.1', practiceId: 'HTS4', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which set of late-medieval church abuses most directly fueled popular resentment prior to Martin Luther\'s 1517 protest?',
    answer: 'Simony, pluralism, clerical absenteeism, and the aggressive sale of indulgences',
    distractors: [
      'Refusal by popes to collect tithes or construct monumental churches in Rome',
      'Mandatory democratic elections of local bishops by rural German peasants',
      'A papal decree requiring all sermons to be preached strictly in vernacular German',
    ],
    rationale: 'Critics across Europe condemned office-buying (simony), holding multiple benefices (pluralism), absent bishops, and Johann Tetzel\'s indulgence campaigns funding St. Peter\'s Basilica.',
    wrongReasons: [
      'Renaissance popes raised substantial revenues specifically to finance Rome\'s monumental rebuilding.',
      'bishops were appointed through papal, noble, or royal patronage rather than peasant elections.',
      'Catholic liturgy remained in Latin, which Protestant reformers later challenged with vernacular services.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the political structure of the Holy Roman Empire make Germany especially receptive to religious reform in the early 1500s?',
    answer: 'Fragmentation among hundreds of autonomous princes limited Emperor Charles V\'s enforcement',
    distractors: [
      'A tightly centralized imperial bureaucracy enforced uniform religious decrees effortlessly',
      'Germany lacked printing presses until nearly a century after Luther\'s death',
      'German princes were forbidden from holding seats in the Imperial Diet',
    ],
    rationale: 'Because territorial princes such as Frederick the Wise of Saxony guarded local autonomy and eyed church lands, Charles V—distracted by France and the Ottomans—could not crush reform quickly.',
    wrongReasons: [
      'the Holy Roman Empire was decentralized rather than unified under one central bureaucracy.',
      'Germany was the birthplace of Gutenberg\'s press and Europe\'s densest printing hub.',
      'electors and territorial rulers actively wielded power inside the Imperial Diet.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did earlier critics like John Wycliffe and Jan Hus anticipate key ideas of the 16th-century Protestant Reformation?',
    answer: 'They elevated biblical authority above papal decrees and favored vernacular scripture',
    distractors: [
      'They founded the Jesuit order to defend monastic vows across Bohemia and England',
      'They advocated complete separation of church and state under secular republics',
      'They rejected infant baptism and founded pacifist Anabaptist communes in Zurich',
    ],
    rationale: 'Both Wycliffe in England and Hus in Bohemia attacked clerical wealth, championed scripture in everyday language, and challenged papal supremacy more than a century before Luther.',
    wrongReasons: [
      'Ignatius of Loyola founded the Jesuits in the 1530s-1540s to defend Catholic orthodoxy.',
      'medieval reformers sought church purification rather than modern secular republicanism.',
      'radical Anabaptist rejection of infant baptism arose in the 1520s in Zurich and Munster.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Which core theological doctrines defined Martin Luther\'s break with the Roman Catholic Church after 1517?',
    answer: 'Salvation by faith alone, scripture as sole authority, and the priesthood of all believers',
    distractors: [
      'Salvation through purchasing indulgences, seven sacraments, and papal infallibility',
      'Predestination of the elect, iconoclastic purges, and Genevan consistory rule',
      'Complete rejection of civil magistrates and refusal to pay secular state taxes',
    ],
    rationale: 'Luther\'s sola fide, sola scriptura, and spiritual equality of believers reduced the sacraments to two (baptism and Eucharist) and rejected papal authority over salvation.',
    wrongReasons: [
      'indulgences, seven sacraments, and papal primacy were core Catholic doctrines Luther opposed.',
      'double predestination and the Geneva Consistory were hallmarks of John Calvin\'s theology.',
      'Luther strongly supported obedience to secular princes, notably condemning the 1525 Peasants\' War.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the German Peasants\' War (1524-1525), peasants invoked Luther\'s "Christian freedom" to demand an end to serfdom, yet Luther fiercely urged princes to crush the revolt. What explains Luther\'s stance?',
    answer: 'He viewed gospel liberty as spiritual and relied on princely order to protect reform',
    distractors: [
      'He had reconciled privately with Pope Leo X to restore monastic estates in Saxony',
      'He believed armed peasant armies were too weak to capture regional castles',
      'He favored transferring all German lands directly to Emperor Charles V',
    ],
    rationale: 'Luther distinguished inner spiritual liberty from outward social obedience, fearing that social rebellion would discredit Lutheranism and alienate the territorial princes protecting his movement.',
    wrongReasons: [
      'Luther remained permanently excommunicated and opposed to papal authority after 1521.',
      'peasant bands briefly seized wide territories before princely armies slaughtered tens of thousands.',
      'Luther depended on sympathetic territorial princes, not the Catholic Emperor Charles V.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What political principle did the Peace of Augsburg (1555) establish within the Holy Roman Empire?',
    answer: 'Each territorial prince could choose Catholicism or Lutheranism for his realm',
    distractors: [
      'Every individual German peasant gained legal freedom to practice any faith privately',
      'Calvinists and Anabaptists received equal imperial protection beside Lutherans',
      'Emperor Charles V permanently unified all German duchies under Catholic law',
    ],
    rationale: 'Cuius regio, eius religio ("whose realm, his religion") ended early Lutheran-imperial warfare while excluding Calvinists and Anabaptists, leaving unresolved tensions that fed the Thirty Years\' War.',
    wrongReasons: [
      'the settlement empowered rulers—not individual subjects—to determine official territorial confession.',
      'Calvinism was omitted until the 1648 Peace of Westphalia, and Anabaptists remained outlawed.',
      'Augsburg formally recognized Lutheran principalities, ending Charles V\'s dream of religious uniformity.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'How did John Calvin\'s theology in Institutes of the Christian Religion (1536) shape society in Geneva and among Huguenots, Presbyterians, and Puritans?',
    answer: 'Predestination and disciplined godly communities guided moral conduct and civic life',
    distractors: [
      'Belief that salvation depended strictly on charitable donations to monastic shrines',
      'Rejection of all written laws, city councils, and organized pastoral ministry',
      'Submission of all Reformed churches directly to the Archbishops of Canterbury',
    ],
    rationale: 'Calvin emphasized God\'s absolute sovereignty and predestination, establishing Geneva\'s Consistory to enforce austere public morality and inspiring disciplined Reformed movements across Europe.',
    wrongReasons: [
      'Calvin rejected monastic shrines and works-based salvation even more strictly than Luther.',
      'Calvin built tightly structured churches and civic supervision through Geneva\'s Consistory.',
      'Presbyterians and Puritans actually challenged Anglican episcopal hierarchy.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the initial trigger of the English Reformation under Henry VIII differ from the German Reformation under Martin Luther?',
    answer: 'Henry VIII broke with Rome primarily over dynastic succession before doctrinal shifts deepened',
    distractors: [
      'Henry VIII embraced radical Anabaptist pacifism and abolished the English monarchy',
      'Parliament forced a reluctant Henry VIII to translate the Bible after a peasant revolt',
      'English bishops remained loyal to the pope until the Glorious Revolution of 1688',
    ],
    rationale: 'When Pope Clement VII refused to annul Henry\'s marriage to Catherine of Aragon, the 1534 Act of Supremacy made the king head of the Church of England while retaining largely traditional ritual initially.',
    wrongReasons: [
      'Henry VIII strengthened royal supremacy and executed both Catholic and radical Protestant dissenters.',
      'Henry initiated the parliamentary breach himself to secure a male heir and seize monastic wealth.',
      'Elizabeth I consolidated the Protestant Anglican settlement over a century before 1688.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why were Anabaptists persecuted harshly by both Catholic and mainstream Protestant authorities across 16th-century Europe?',
    answer: 'Rejecting infant baptism, oaths, and state churches appeared subversive to civic order',
    distractors: [
      'They allied militarily with the Ottoman Empire to invade northern Italy',
      'They demanded higher papal taxes from German imperial free cities',
      'They insisted that monarchs should serve as supreme heads of local parishes',
    ],
    rationale: 'Because early modern states equated religious conformity with political loyalty, Anabaptist adult baptism, refusal to swear oaths or bear arms, and radical episodes like Munster alarmed rulers of all confessions.',
    wrongReasons: [
      'Anabaptist communities had no military alliance with the Ottoman Empire.',
      'Anabaptists rejected papal hierarchy and tithes completely rather than backing papal taxes.',
      'they advocated strict separation of church and state, opposing royal control over congregations.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did King Henry IV of France (a politique) resolve decades of devastating French Wars of Religion in 1598?',
    answer: 'He converted to Catholicism and issued the Edict of Nantes granting Huguenot protections',
    distractors: [
      'He expelled all Catholic nobles from France and made Calvinism the sole legal faith',
      'He surrendered Paris to Philip II of Spain in exchange for Habsburg subsidies',
      'He partitioned France permanently into independent Protestant and Catholic republics',
    ],
    rationale: 'Prioritizing state survival over confessional purity, Henry IV restored royal unity through Catholic conversion while granting French Protestants worship rights and fortified towns.',
    wrongReasons: [
      'France remained overwhelmingly Catholic, and Henry IV converted to secure Parisian acceptance.',
      'Henry IV resisted Spanish intervention and secured French independence.',
      'the Edict of Nantes preserved a unified French kingdom rather than partitioning it into republics.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the character of the Thirty Years\' War (1618-1648) evolve between its early Bohemian phase and its final French phase?',
    answer: 'It shifted from a local confessional clash to a continent-wide dynastic power struggle',
    distractors: [
      'It began as an Anglo-Dutch trade war before turning into a peaceful ecumenical council',
      'Catholic France allied consistently with Habsburg Spain against all Protestant armies',
      'Fighting remained strictly confined to Bohemia with minimal civilian casualties',
    ],
    rationale: 'By the 1630s, Catholic France under Cardinal Richelieu subsidized Lutheran Sweden and fought Catholic Habsburgs directly, proving raison d\'etat overrode religious solidarity.',
    wrongReasons: [
      'the war began with the 1618 Defenestration of Prague and escalated into Europe\'s deadliest early conflict.',
      'Cardinal Richelieu aligned Catholic France against Catholic Habsburgs to prevent Habsburg encirclement.',
      'mercenary armies devastated German lands, killing roughly a third of the population in hard-hit regions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which major political outcome did the Peace of Westphalia (1648) solidify in central Europe?',
    answer: 'Sovereign independence for German states, Dutch and Swiss recognition, and Calvinist inclusion',
    distractors: [
      'Restoration of medieval papal supremacy over all European royal diplomacy',
      'Creation of a single centralized German empire ruled directly from Vienna',
      'Total abolition of standing armies across France, Sweden, and Brandenburg-Prussia',
    ],
    rationale: 'Westphalia ended Europe\'s era of large-scale religious wars, extended Peace of Augsburg rights to Calvinists, confirmed Dutch and Swiss independence, and formalized modern state sovereignty.',
    wrongReasons: [
      'the Pope actually protested Westphalia as European states conducted diplomacy independently of Rome.',
      'empowering over 300 German rulers to make treaties weakened Habsburg centralization sharply.',
      'rising powers such as France and Brandenburg-Prussia expanded standing armies after 1648.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'What dual approach did the Council of Trent (1545-1563) adopt in response to the Protestant Reformation?',
    answer: 'It reaffirmed traditional Catholic doctrine while reforming clerical training and discipline',
    distractors: [
      'It accepted Luther\'s sola fide doctrine and merged Catholic and Lutheran parishes',
      'It abolished the papacy, monastic orders, and veneration of saints to appease Calvinists',
      'It authorized vernacular Latin-free Masses across every diocese immediately',
    ],
    rationale: 'Trent upheld faith plus good works, all seven sacraments, transubstantiation, and papal authority while banning indulgence sales, requiring diocesan seminaries, and enforcing bishop residency.',
    wrongReasons: [
      'Trent firmly rejected justification by faith alone and drew clear doctrinal lines against Protestantism.',
      'the council reaffirmed papal supremacy, saints, relics, and revitalized religious orders.',
      'Trent standardized the Latin Tridentine Mass across the Catholic world rather than adopting vernacular liturgy.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Society of Jesus (Jesuits), founded by Ignatius of Loyola, advance the Catholic Reformation globally and within Europe?',
    answer: 'Through rigorous schools, royal confessors, and overseas missions across Asia and the Americas',
    distractors: [
      'By dismantling Catholic universities in favor of solitary desert hermitages',
      'By publishing Protestant tracts criticizing papal jurisdiction in Poland and Bavaria',
      'By refusing all educational work so members could farm monastic estates',
    ],
    rationale: 'Bound by a vow of loyalty to the pope, Jesuits established elite humanist colleges, reconverted parts of central Europe, and carried Catholicism to Brazil, Japan, India, and China.',
    wrongReasons: [
      'the Jesuits became Europe\'s foremost Catholic educators rather than withdrawing into hermitages.',
      'Jesuits actively countered Protestantism and strengthened Catholic adherence in Poland and Austria.',
      'active ministry, scholarship, and teaching—not isolated monastic farming—defined Jesuit work.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Catholic authorities establish the Index of Prohibited Books and revitalize the Roman Inquisition during the mid-16th century?',
    answer: 'To police doctrinal orthodoxy and curb the spread of printed Protestant and heterodox ideas',
    distractors: [
      'To subsidize free printing presses for Anabaptist writers across northern Italy',
      'To promote unrestricted scientific debate on heliocentrism in every Italian seminary',
      'To replace Catholic canon law with Dutch commercial shipping codes',
    ],
    rationale: 'Recognizing print\'s explosive power in spreading Reformation tracts, Rome deployed censorship lists and ecclesiastical courts to contain heresy across Catholic territories.',
    wrongReasons: [
      'both institutions aimed to suppress—not subsidize—Protestant and radical religious publishing.',
      'the Index later restricted works defending Copernican heliocentrism, including Galileo\'s.',
      'ecclesiastical courts enforced religious orthodoxy rather than secular Dutch maritime law.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the Protestant Reformation alter marriage and women\'s social roles across Protestant Europe?',
    answer: 'It closed convents and elevated godly marriage while preserving patriarchal household authority',
    distractors: [
      'It granted women equal ordination as pastors and voting seats in city councils',
      'It outlawed marriage for clergy and required all women to enter religious orders',
      'It abolished male guardianship over family property in German and English law',
    ],
    rationale: 'Ending monastic celibacy closed convents—once an avenue for female leadership and learning—while honoring marriage as a companionate vocation still structured under male headship.',
    wrongReasons: [
      'mainstream Lutheran and Calvinist churches barred women from ordination and civic office.',
      'Protestants actually abolished clerical celibacy and closed convents rather than requiring vows.',
      'patriarchal legal control over property and households remained intact across early modern Europe.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What combination of historical factors best explains the surge in European witchcraft prosecutions between c. 1560 and 1650?',
    answer: 'Religious conflict, Little Ice Age crop failures, and tensions targeting marginalized women',
    distractors: [
      'Complete harmony between rural villages and centralized Enlightenment courts',
      'Unprecedented warm harvests that eliminated hunger across central Europe',
      'A papal ban forbidding secular judges from ever investigating local sorcery claims',
    ],
    rationale: 'Confessional anxiety, devastating wars, cooling climate crop losses, and legal reliance on torture converged to scapegoat vulnerable—especially older, unmarried—women across divided regions.',
    wrongReasons: [
      'acute social anxiety and religious strife—not Enlightenment harmony—drove the peak witch trials.',
      'Little Ice Age cold spells caused severe subsistence crises that intensified scapegoating.',
      'secular and religious courts actively prosecuted witchcraft cases across both Catholic and Protestant lands.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did early modern communities use public rituals such as Carnival and charivari to regulate daily social life?',
    answer: 'They briefly inverted hierarchy or shamed norm-breakers to reinforce community boundaries',
    distractors: [
      'They served as formal parliamentary sessions drafting national tax statutes',
      'They permanently abolished aristocratic estates across France and Italy',
      'They were banned everywhere in Europe prior to 1450 and never practiced afterward',
    ],
    rationale: 'Festivals like Carnival offered controlled release before Lent while noisy public shaming rituals (charivari) policed local marital and economic norms before states expanded policing.',
    wrongReasons: [
      'these popular village customs operated informally outside national legislative assemblies.',
      'temporary festive role reversals released tension without overturning feudal or noble hierarchies.',
      'popular rituals persisted vigorously through the sixteenth century before gradual clerical reform.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'How did Mannerist artists such as El Greco and Tintoretto depart from the calm symmetry of the High Renaissance?',
    answer: 'They used elongated figures, tense postures, and jarring light to convey spiritual unease',
    distractors: [
      'They abandoned religious themes entirely to paint neutral geometric floor plans',
      'They returned strictly to monochrome Byzantine mosaics without spatial depth',
      'They rejected oil pigments in favor of uncarved marble blocks left outdoors',
    ],
    rationale: 'Reflecting the religious turmoil and political shocks of the sixteenth century, Mannerism replaced Raphaelesque balance with dramatic distortion, acidic color, and emotional intensity.',
    wrongReasons: [
      'Mannerist masters like El Greco focused intensely on visionary religious subjects.',
      'Mannerists built upon Renaissance perspective while distorting it dramatically rather than reverting to flat mosaics.',
      'vivid oil painting remained their signature medium for altars and court portraits.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the Catholic Church enthusiastically patronize Baroque masters such as Gian Lorenzo Bernini and Peter Paul Rubens after the Council of Trent?',
    answer: 'Theatrical emotion, movement, and grandeur inspired awe and affirmed Catholic devotion',
    distractors: [
      'Baroque churches stripped away all statues and paintings to match stark Calvinist halls',
      'Baroque art mocked papal ceremonies through quiet, unemotional everyday still lifes',
      'The Council of Trent prohibited artists from portraying biblical martyrs or saints',
    ],
    rationale: 'Deploying dramatic chiaroscuro, swirling marble, and gilded domes, Catholic Baroque art engaged the senses directly to draw worshippers back into triumphant Catholic spirituality.',
    wrongReasons: [
      'plain whitewashed interiors belonged to Calvinist iconoclasm, the exact opposite of Catholic Baroque.',
      'Catholic Baroque exalted saints, sacraments, and papal majesty rather than mocking ceremony.',
      'Trent explicitly endorsed clear, emotionally moving depictions of saints and sacred drama.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Baroque painting in the Protestant Dutch Republic (e.g., Rembrandt van Rijn and Johannes Vermeer) contrast with Catholic Baroque art in Rome?',
    answer: 'Dutch patrons favored intimate portraits, domestic interiors, and quiet light over papal pomp',
    distractors: [
      'Dutch artists painted exclusively colossal frescoes commissioned by Catholic cardinals',
      'Dutch guild rules outlawed depicting merchants, ships, or household kitchens',
      'Rembrandt rejected dramatic light-and-shadow contrast completely in every canvas',
    ],
    rationale: 'Driven by prosperous bourgeois buyers rather than popes or absolute kings, Dutch masters applied Baroque light and realism to civic guard portraits, still lifes, and serene domestic scenes.',
    wrongReasons: [
      'Dutch Reformed churches avoided lavish altarpieces, so middle-class merchants drove art commissions.',
      'everyday maritime, civic, and domestic scenes were the very hallmark of Dutch Golden Age painting.',
      'Rembrandt was famous for masterful chiaroscuro (tenebrism) illuminating quiet psychological depth.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'HTS6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which thesis best accounts for why religious reform in the 16th century rapidly produced political fragmentation and protracted warfare?',
    answer: 'Because rulers tied confessional unity to sovereignty, doctrinal splits ignited dynastic rivalries',
    distractors: [
      'Because sixteenth-century monarchs possessed no armies and relied solely on parish debates',
      'Because printing presses ceased operating across central Europe between 1520 and 1648',
      'Because the Catholic Church immediately accepted religious pluralism in every European realm',
    ],
    rationale: 'When princes, French factions, Dutch rebels, and Habsburgs linked religious confession to tax power, noble autonomy, and foreign alliances, theological rifts escalated into civil and interstate wars.',
    wrongReasons: [
      'expanding gunpowder infantry and mercenary armies made sixteenth-century warfare exceptionally deadly.',
      'polemical printing flourished throughout the wars, amplifying confessional polarization.',
      'early modern states initially equated religious uniformity with political order until exhaustion forced compromise.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'HTS6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'How did the Age of Reformation permanently reshape the relationship between church and state across Europe by 1648?',
    answer: 'Secular rulers gained authority over national churches while Christendom stayed permanently divided',
    distractors: [
      'Popes acquired direct command over English, Swedish, and Dutch royal armies',
      'All European states adopted complete secular separation of church and state by 1648',
      'Religious institutions vanished from education and poor relief across every kingdom',
    ],
    rationale: 'Whether Protestant princes overseeing territorial churches or Catholic kings asserting Gallican and royal patronage rights, sovereign states emerged stronger over divided confessional churches.',
    wrongReasons: [
      'England, Sweden, and the Dutch Republic rejected papal jurisdiction completely.',
      'established state churches remained the European norm long after 1648.',
      'both Catholic orders and Protestant consistories expanded schools and charity well into modern times.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'HTS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Historian A argues the Thirty Years\' War was primarily a religious struggle; Historian B contends it was fundamentally a Habsburg-Bourbon geopolitical conflict. Which piece of evidence best supports Historian B\'s claim?',
    answer: 'Catholic France under Cardinal Richelieu financed Protestant Sweden against Catholic Habsburgs',
    distractors: [
      'Bohemian Protestant nobles threw imperial Catholic envoys from a Prague castle window',
      'Emperor Ferdinand II issued the 1629 Edict of Restitution reclaiming church lands',
      'Lutheran pamphlets circulated widely across Saxony following the Battle of White Mountain',
    ],
    rationale: 'Richelieu\'s alliance with Lutheran Sweden and direct French entry against Spain and Austria demonstrated that preventing Habsburg strategic dominance trumped shared Catholic faith.',
    wrongReasons: [
      'the 1618 Defenestration of Prague highlights the initial confessional spark supporting Historian A.',
      'the Edict of Restitution exemplifies Ferdinand II\'s Catholic confessional goals rather than Bourbon strategy.',
      'Lutheran polemical pamphlets illustrate religious mobilization rather than anti-Habsburg French diplomacy.',
    ],
  },

  // ===================== UNIT 3: ABSOLUTISM & CONSTITUTIONALISM (24 items) =====================
  {
    unit: 3, topicId: '3.1', practiceId: 'HTS4', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What broad 17th-century crisis drove European states to build larger standing armies, heavier tax bureaucracies, and stronger central institutions?',
    answer: 'Constant interstate wars, fiscal strain, and social unrest tied to Little Ice Age hardships',
    distractors: [
      'A century of uninterrupted European peace that left royal treasuries overflowing',
      'Sudden collapse of gunpowder weaponry returning warfare to feudal knights on horseback',
      'Voluntary agreements by landed aristocrats to dissolve their traditional tax exemptions',
    ],
    rationale: 'The "Military Revolution" of large drilled gunpowder armies multiplied state expenses during harvest crises and rebellions, pushing rulers toward absolutist or constitutional fiscal centralization.',
    wrongReasons: [
      'the seventeenth century saw near-continuous warfare across central and western Europe.',
      'large firearms-equipped infantry and artillery fortresses expanded costs dramatically.',
      'aristocrats fiercely resisted losing traditional tax privileges, fueling revolts like the Fronde.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the mid-17th-century Polish-Lithuanian Commonwealth fail to centralize like neighboring Prussia, Austria, or Russia?',
    answer: 'The liberum veto let any single noble deputy block legislation and paralyze the Sejm',
    distractors: [
      'Poland possessed no arable farmland or Baltic grain exports to fund royal armies',
      'Absolute Polish monarchs abolished the nobility and closed all noble assemblies in 1652',
      'Polish cities refused to join Catholic religious observances during the Baroque era',
    ],
    rationale: 'An elective monarchy constrained by powerful magnates and unanimous voting rules (liberum veto) left Poland unable to fund standing defenses, inviting later partitions.',
    wrongReasons: [
      'Poland was a major grain supplier to western Europe through Danzig, not barren of farmland.',
      'nobles—not absolute kings—dominated the Polish Sejm and fiercely guarded decentralized privileges.',
      'Poland remained overwhelmingly Catholic; political decentralization, not urban heresy, weakened the state.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the primary obstacle facing English Stuart kings differ from the fiscal model available to French Bourbon kings in the 17th century?',
    answer: 'English monarchs needed Parliament\'s consent for direct taxes, whereas France collected the taille directly',
    distractors: [
      'English monarchs controlled a vast standing land army financed without any legislative input',
      'French kings were legally required to hold annual national elections for royal ministers',
      'Neither England nor France attempted to levy customs duties on maritime trade',
    ],
    rationale: 'England\'s parliamentary control over taxation forced Stuart monarchs into constitutional clashes, while French royal intendants levied the taille without summoning the Estates-General after 1614.',
    wrongReasons: [
      'England maintained a strong navy rather than a large domestic royal standing army.',
      'French royal ministers answered strictly to the king, not to elected national assemblies.',
      'both kingdoms relied heavily on customs duties and commercial tariffs for revenue.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What combination of disputes triggered the English Civil War (1642-1649) between King Charles I and Parliament?',
    answer: 'Clashes over unparliamentary taxation, divine-right claims, and Anglican-Puritan church policy',
    distractors: [
      'Parliament\'s demand to cede Scotland and Ireland permanently to Louis XIV',
      'Charles I\'s attempt to abolish the House of Lords and grant universal suffrage',
      'A unanimous parliamentary vote to restore papal authority over Canterbury',
    ],
    rationale: 'Charles I\'s eleven-year Personal Rule, ship-money levies, Archbishop Laud\'s High Church reforms, and arrest attempts against MPs provoked armed constitutional war and regicide.',
    wrongReasons: [
      'Parliament sought to defend Protestant and constitutional rights domestically, not cede realms to France.',
      'Charles I defended royal prerogative and hierarchy rather than advocating radical democracy.',
      'suspicion of pro-Catholic sympathy at court fueled Puritan parliamentary resistance, not pro-papal unity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'What decisive constitutional principle did the Glorious Revolution (1688) and the English Bill of Rights (1689) establish?',
    answer: 'Parliamentary supremacy over lawmaking, taxation, and standing armies in peacetime',
    distractors: [
      'Absolute royal authority for William and Mary to suspend statutes at royal pleasure',
      'Universal voting rights for women and propertyless urban laborers across Britain',
      'Abolition of the monarchy in favor of a permanent military protectorate under Cromwell',
    ],
    rationale: 'Replacing Catholic James II with William and Mary bound the crown to statutory limits, regular parliaments, parliamentary purse strings, and Protestant succession.',
    wrongReasons: [
      'the 1689 Bill of Rights explicitly barred monarchs from suspending laws without parliamentary consent.',
      'the English electorate remained restricted to propertied men until nineteenth- and twentieth-century reforms.',
      'Cromwell\'s military Protectorate had ended with the 1660 Restoration, nearly three decades earlier.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Thomas Hobbes\'s Leviathan (1651) and John Locke\'s Two Treatises of Government (1689) reach opposite conclusions from social contract theory?',
    answer: 'Hobbes justified undivided sovereign authority for order; Locke defended consent and right to revolt',
    distractors: [
      'Hobbes promoted parliamentary democracy while Locke advocated absolute hereditary dictatorship',
      'Both philosophers argued that kings ruled strictly by divine ancestry rather than human contracts',
      'Locke urged abolishing all private property while Hobbes championed guild socialism',
    ],
    rationale: 'Scarred by Civil War chaos, Hobbes argued people surrendered liberty to an absolute Leviathan for security; witnessing 1688, Locke argued governments exist to guard life, liberty, and property and may be replaced if they breach trust.',
    wrongReasons: [
      'this reverses the exact political conclusions of Hobbes and Locke.',
      'both writers broke from pure divine-right theory by grounding political legitimacy in a social contract.',
      'Locke famously made natural property rights a cornerstone of limited constitutional government.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS5', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which agricultural innovations in the Low Countries and Britain initiated the 18th-century Agricultural Revolution?',
    answer: 'Crop rotation with clover and turnips, selective breeding, seed drills, and enclosure',
    distractors: [
      'Chemical petroleum fertilizers, diesel combine harvesters, and genetic seed splicing',
      'Abandoning livestock altogether to return exclusively to medieval two-field fallow plots',
      'State-run collective farms replacing all private British estates before 1750',
    ],
    rationale: 'Eliminating fallow fields via nitrogen-fixing turnips and clover boosted grain yields and winter fodder, feeding larger urban populations and freeing rural labor.',
    wrongReasons: [
      'petrochemical fertilizers and motorized harvesters appeared in the twentieth century.',
      'four-course crop rotation replaced—rather than restored—wasteful medieval fallow cycles.',
      'enclosure consolidated private commercial farms rather than establishing collective state farms.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did rural social structures diverge sharply between Western Europe and Eastern Europe between 1600 and 1750?',
    answer: 'Western serfdom largely faded into market tenancy while Eastern lords tightened serfdom',
    distractors: [
      'Prussian and Russian rulers emancipated all serfs decades before France or England',
      'Western European peasants became legally bound to feudal estates under new labor dues',
      'Both regions abolished landed aristocracies entirely in favor of merchant councils',
    ],
    rationale: 'While commercial farming and urban labor eroded feudal dues in the West, Prussian Junkers, Austrian lords, and Russian boyars deepened serfdom to supply grain exports and secure noble loyalty to absolutist crowns.',
    wrongReasons: [
      'Prussia freed serfs only in 1807 and Russia in 1861, long after western European serfdom waned.',
      'serfdom largely disappeared in western Europe while intensifying east of the Elbe River.',
      'landed aristocrats retained immense rural wealth and status in both regions.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What major social consequence did the Parliamentary Enclosure Acts produce in 18th-century Britain?',
    answer: 'Higher agricultural output paired with landless cottagers migrating toward wage work',
    distractors: [
      'Rapid expansion of communal village grazing meadows protected for landless peasants',
      'Collapse of British wool and wheat yields forcing mass starvation across London',
      'Universal land ownership divided equally among every British rural household',
    ],
    rationale: 'Fencing open strips into consolidated commercial farms raised productivity and profits for large landowners while displacing smallholders who became rural or urban wage laborers.',
    wrongReasons: [
      'enclosure specifically terminated communal grazing rights on village commons.',
      'enclosed commercial farms increased total grain and livestock production significantly.',
      'consolidation concentrated land into larger estates rather than equalizing small plots.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Under French finance minister Jean-Baptiste Colbert, what core economic goal defined 17th-century mercantilism?',
    answer: 'Accumulating bullion via protective tariffs, state workshops, and favorable trade balances',
    distractors: [
      'Eliminating import tariffs so foreign textiles could undersell domestic French weavers',
      'Forbidding overseas colonies from shipping raw materials back to the mother country',
      'Withdrawing state oversight completely to rely on unregulated market self-correction',
    ],
    rationale: 'Treating global wealth as finite, Colbert subsidized royal luxury guilds, built canals and navies, erected high import tariffs, and promoted colonial monopolies to maximize gold inflow for Louis XIV.',
    wrongReasons: [
      'mercantilists imposed steep tariffs specifically to shield domestic industries from foreign imports.',
      'mercantilist empires valued colonies precisely as captive raw-material suppliers and export markets.',
      'laissez-faire non-intervention was later championed by Adam Smith in 1776 against mercantilism.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did England\'s Navigation Acts (starting in 1651) exemplify mercantilist policy and provoke interstate conflict?',
    answer: 'They required colonial goods to travel on English ships, sparking Anglo-Dutch naval wars',
    distractors: [
      'They granted Dutch merchant vessels duty-free access to every English Caribbean harbor',
      'They outlawed English shipbuilding in favor of leasing Spanish Atlantic galleons',
      'They opened North American ports equally to French, Spanish, and Ottoman traders',
    ],
    rationale: 'By restricting imperial carrying trade to English vessels and crews, Parliament aimed directly at Amsterdam\'s maritime dominance, triggering three fierce Anglo-Dutch Wars.',
    wrongReasons: [
      'the Navigation Acts deliberately excluded Dutch carriers from English colonial routes.',
      'the statutes actively expanded domestic English shipyards and merchant marine capacity.',
      'mercantilist laws closed colonial ports to foreign rivals rather than opening them.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the founding of the Bank of England (1694) give constitutional Britain a lasting fiscal advantage over absolutist France?',
    answer: 'Parliamentary backing let Britain borrow cheaply on public credit to fund prolonged wars',
    distractors: [
      'The Bank of England outlawed national borrowing so Britain fought wars strictly in cash',
      'French monarchs refused to fight any European wars after 1694 to conserve bullion',
      'The Bank confiscated all aristocratic estates across Scotland to finance the navy',
    ],
    rationale: 'Creditors trusted Parliamentary tax guarantees far more than arbitrary royal defaults, allowing Britain to sustain huge low-interest national debts throughout 18th-century global wars.',
    wrongReasons: [
      'the Bank institutionalized reliable long-term public borrowing rather than banning debt.',
      'Louis XIV and Louis XV fought costly wars throughout the 1700s, straining royal credit.',
      'the Bank raised voluntary bond subscriptions from investors rather than confiscating estates.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which political and social features underpinned the extraordinary commercial prosperity of the 17th-century Dutch Republic?',
    answer: 'Merchant oligarchies, the Bank of Amsterdam, shipping efficiency, and relative toleration',
    distractors: [
      'An absolute hereditary monarch ruling from Versailles-style palaces over vast serf estates',
      'Strict Catholic Inquisition courts expelling foreign Jewish and Huguenot artisans',
      'Isolationist laws banning Dutch ships from entering the Baltic or Indian Oceans',
    ],
    rationale: 'Decentralized provincial estates led by urban regents fostered low-cost fluyt shipping, financial stability, and religious refuge that drew skilled merchants and thinkers across Europe.',
    wrongReasons: [
      'the Dutch Republic was an oligarchic federal republic without an absolute king or serfdom.',
      'relative toleration welcomed Sephardic Jews, French Huguenots, and dissenting thinkers like Spinoza.',
      'Baltic grain ("mother trade") and Asian spice shipping were the twin pillars of Dutch wealth.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What external pressures ended the peak of the Dutch Golden Age by the early 18th century?',
    answer: 'Costly naval wars with England and land invasions by Louis XIV\'s much larger France',
    distractors: [
      'Voluntary dissolution of the Dutch East India Company by Amsterdam bankers in 1640',
      'A sudden Spanish reconquest restoring Habsburg rule over Amsterdam in 1690',
      'Complete exhaustion of Dutch windmills forcing evacuation of Holland\'s cities',
    ],
    rationale: 'Despite financial ingenuity, the small republic could not match Britain\'s expanding navy and France\'s vast population indefinitely, gradually yielding commercial primacy to Britain.',
    wrongReasons: [
      'the VOC remained active throughout the seventeenth and eighteenth centuries until 1799.',
      'Spain formally recognized Dutch independence in 1648 and never reconquered Amsterdam.',
      'geopolitical and mercantilist rivalry from larger kingdoms—not failing windmills—curbed Dutch primacy.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Synthetic source scenario: A 1672 English visitor to Amsterdam marvels that "men of five sects trade calmly on the Exchange at noon without drawing swords over sermons." What aspect of Dutch life does this observation highlight?',
    answer: 'Pragmatic commercial toleration prioritizing trade stability over confessional uniformity',
    distractors: [
      'Legal abolition of the Dutch Reformed Church across every province in the Netherlands',
      'Complete equality of voting rights for Catholics and Jews in provincial assemblies',
      'Hostile riots shutting down the Amsterdam Bourse whenever foreign traders arrived',
    ],
    rationale: 'While the Dutch Reformed Church remained the public church, municipal regents practiced de facto toleration so religious minorities could live, worship privately, and enrich commerce.',
    wrongReasons: [
      'the Dutch Reformed Church remained officially privileged rather than abolished.',
      'religious toleration was pragmatic and partial, not full civic or political equality.',
      'the visitor specifically notes calm commercial cooperation rather than sectarian riots.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the Peace of Utrecht (1713), ending the War of the Spanish Succession, uphold the European "balance of power"?',
    answer: 'It barred unifying French and Spanish crowns while granting Britain Gibraltar and trade gains',
    distractors: [
      'It merged France, Spain, and Austria into a single Bourbon-Habsburg empire',
      'It dismantled the British Royal Navy to preserve French supremacy in the Atlantic',
      'It transferred all of northern Italy directly to Ottoman administrative rule',
    ],
    rationale: 'Although Louis XIV\'s grandson kept Spain\'s throne as Philip V, Utrecht forbade uniting the two crowns and ceded Habsburg lands and British maritime advantages (asiento, Gibraltar) to check French hegemony.',
    wrongReasons: [
      'the entire Grand Alliance fought specifically to prevent a Franco-Spanish superstate.',
      'Britain emerged from Utrecht as Europe\'s premier naval and commercial power.',
      'Austria gained former Spanish territories in Milan, Naples, and the Southern Netherlands, not the Ottomans.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 1683 Siege of Vienna mark a decisive turning point in Eastern European balance-of-power politics?',
    answer: 'Ottoman defeat enabled Austrian Habsburg expansion southward across Hungary and the Balkans',
    distractors: [
      'Ottoman forces captured Vienna and annexed Bohemia permanently into Istanbul\'s realm',
      'Prussia and Russia allied with the Ottoman sultan to partition Austria in 1685',
      'The siege persuaded the Habsburgs to abandon Catholicism in favor of Lutheranism',
    ],
    rationale: 'A coalition led by Polish King Jan Sobieski relieved Vienna, initiating a sustained Habsburg reconquest of Hungary that turned Austria into a major Danubian empire.',
    wrongReasons: [
      'the coalition broke the siege and drove Ottoman forces back out of Hungary over subsequent decades.',
      'Austria expanded into formerly Ottoman Hungary rather than being partitioned in 1685.',
      'the Habsburgs remained staunchly Catholic throughout their Danubian expansion.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Great Northern War (1700-1721) transform the geopolitical balance around the Baltic Sea?',
    answer: 'Russia defeated Sweden to win Baltic ports and emerge as a major European power',
    distractors: [
      'Sweden conquered Moscow and absorbed Russia into a Scandinavian union permanently',
      'Denmark expelled both Sweden and Russia from maritime shipping across the Baltic',
      'Poland-Lithuania annexed St. Petersburg and built Europe\'s largest Baltic fleet',
    ],
    rationale: 'Peter the Great\'s victory over Charles XII at Poltava and the Treaty of Nystad gave Russia a warm-water "window on the West" at St. Petersburg, eclipsing Swedish hegemony.',
    wrongReasons: [
      'Charles XII\'s Russian campaign ended in catastrophic defeat at Poltava in 1709.',
      'Russia—not Denmark—became the dominant rising eastern Baltic power after 1721.',
      'Poland suffered internal weakness and foreign intervention rather than annexing Russian territory.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did Louis XIV use the Palace of Versailles and royal intendants to consolidate absolutism in France?',
    answer: 'Versailles occupied great nobles with court ritual while middle-class intendants governed provinces',
    distractors: [
      'Versailles hosted elected parliamentary committees that audited royal budgets every spring',
      'Royal intendants were hereditary dukes who commanded independent provincial armies',
      'Louis XIV granted Protestant Huguenots autonomy across southern French towns',
    ],
    rationale: 'By making noble status depend on royal favor at Versailles while delegating provincial tax and judicial administration to loyal salaried intendants, Louis XIV curbed aristocratic rebellion.',
    wrongReasons: [
      'Louis XIV never summoned the Estates-General and rejected parliamentary budget audits.',
      'intendants were royal agents drawn largely from the newer robe nobility and bourgeoisie, not autonomous dukes.',
      'Louis XIV revoked the Edict of Nantes in 1685, driving roughly 200,000 skilled Huguenots into exile.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Frederick William the Great Elector and King Frederick William I build Brandenburg-Prussia into a formidable absolutist state?',
    answer: 'By trading Junkers control over rural serfs for tax funds and loyal officer service',
    distractors: [
      'By abolishing the military entirely to invest solely in royal palaces and operas',
      'By granting Prussian serfs landownership and parliamentary representation in Berlin',
      'By outsourcing Prussian tax collection to Dutch merchant companies in Amsterdam',
    ],
    rationale: 'Hohenzollern rulers struck a lasting state-building bargain: Junker nobles kept dominance over estate serfs and filled the disciplined officer corps while surrendering political opposition to royal taxation.',
    wrongReasons: [
      'Frederick William I (the "Soldier King") slashed court luxury to build Europe\'s fourth-largest army.',
      'Prussian absolutism entrenched serfdom and sidelined representative estates rather than empowering serfs.',
      'the Hohenzollerns built an indigenous, tightly disciplined royal civil-military bureaucracy.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which policies best illustrate Peter the Great\'s "Westernization" drive in early 18th-century Russia?',
    answer: 'Building St. Petersburg, creating the Table of Ranks, and modernizing army and navy tech',
    distractors: [
      'Ending serfdom across Russian estates and convening an elected constitutional assembly',
      'Closing Russian borders to European engineers to preserve traditional boyar robes',
      'Establishing an independent Orthodox patriarchate superior to tsarist decrees',
    ],
    rationale: 'Seeking military competitiveness after early setbacks, Peter imported Western naval and metallurgical expertise, tied noble rank to state service (Table of Ranks), and subordinated the Orthodox Church via the Holy Synod.',
    wrongReasons: [
      'Peter actually intensified serfdom and forced conscript labor to build St. Petersburg and mines.',
      'Peter famously taxed traditional beards and recruited Western shipwrights and officers eagerly.',
      'Peter abolished the patriarchate and placed church governance under his state-controlled Holy Synod.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which key contrast best distinguishes 17th-century absolutist France from constitutional Britain and the Dutch Republic?',
    answer: 'Louis XIV claimed unchecked personal sovereignty, whereas British and Dutch assemblies limited rulers',
    distractors: [
      'Absolutist France lacked any landed nobility while Britain abolished monarchy permanently',
      'Constitutional states avoided all colonial empires and maritime commercial rivalries',
      'France practiced broad religious toleration after 1685 while the Dutch banned dissenting sects',
    ],
    rationale: 'Grounded in Bishop Bossuet\'s divine right, French kings ruled without legislative consent, whereas English parliaments and Dutch estates bound executive power to legal charters and fiscal approval.',
    wrongReasons: [
      'France maintained a vast aristocratic class, and Britain retained a constitutional monarchy.',
      'Britain and the Dutch Republic built two of Europe\'s most aggressive maritime colonial empires.',
      'Louis XIV revoked Huguenot toleration in 1685, whereas the Dutch Republic remained comparatively tolerant.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'HTS6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'What important practical limitation qualified even the strongest 17th-century European "absolutist" monarchies?',
    answer: 'Slow travel, local customs, and noble tax exemptions forced kings to negotiate with elites',
    distractors: [
      'Written democratic constitutions allowed French peasants to veto royal tax ordinances',
      'Modern railroads and telegraphs let kings micromanage every village daily by 1670',
      'Absolute monarchs owned zero armed forces and relied purely on voluntary church gifts',
    ],
    rationale: 'Unlike twentieth-century totalitarian regimes, early modern absolutists lacked mass communication and relied on local parlements, provincial estates, and aristocratic bargains to keep order.',
    wrongReasons: [
      'early modern absolutist France had neither a democratic constitution nor peasant veto power.',
      'railroads and telegraphs emerged in the nineteenth century, long after Louis XIV.',
      'Louis XIV and Hohenzollern rulers commanded massive professional armies funded by state taxes.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the fiscal outcomes of Louis XIV\'s revoking the Edict of Nantes (1685) and fighting four major wars compare with Britain\'s post-1688 financial trajectory?',
    answer: 'France lost skilled Huguenot artisans and accumulated crushing debt, while Britain built stable credit',
    distractors: [
      'France eliminated its national deficit completely while Britain defaulted on royal bonds',
      'Both France and Britain abandoned standing navies to focus purely on Baltic farming',
      'Huguenot emigration strengthened French silk weaving while bankrupting London merchants',
    ],
    rationale: 'Expelling industrious Protestant craftspeople and taxing peasants heavily without noble income taxes left France fiscally brittle, whereas Britain\'s parliamentary Bank of England funded global ascendancy.',
    wrongReasons: [
      'Louis XIV left France deeply indebted upon his death in 1715, whereas Britain\'s credit stayed strong.',
      'both kingdoms invested heavily in naval and overseas competition throughout the eighteenth century.',
      'Huguenot refugees actually boosted Dutch, Prussian, and English industries at France\'s expense.',
    ],
  },
];

module.exports = { APEURO_ITEMS_U1_U3 };

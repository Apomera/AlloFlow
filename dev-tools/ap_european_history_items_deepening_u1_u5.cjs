#!/usr/bin/env node
'use strict';

// AP European History Deepening Wave 4: Units 1-5 (63 100% original historical-stimulus & thematic items)
// Unit 1: Renaissance & Exploration (14 items covering all 11 topics 1.1-1.11)
// Unit 2: Age of Reformation (12 items covering all 8 topics 2.1-2.8)
// Unit 3: Absolutism & Constitutionalism (12 items covering all 8 topics 3.1-3.8)
// Unit 4: Scientific Revolution & Enlightenment (12 items covering all 7 topics 4.1-4.7)
// Unit 5: Conflict, Crisis & Reaction 1648-1815 (13 items covering all 9 topics 5.1-5.9)
// Total = 63 items; zero copyrighted College Board content; distinct from AP World & APUSH.

const APEURO_ITEMS_DEEPENING_U1_U5 = [
  // ===================== UNIT 1: RENAISSANCE & EXPLORATION (14 items) =====================
  {
    unit: 1, topicId: '1.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A 1465 Florentine guild ledger notes rising commissions for frescoes, civic palazzi, and Latin translation tutors funded by Medici wool and banking profits. Which structural condition best explains this pattern?',
    answer: 'Commercial surpluses in independent Italian communes fueled competitive elite patronage',
    distractors: [
      'A centralized Italian parliament mandated uniform state funding for municipal art schools',
      'Collapse of Mediterranean maritime trade forced nobles to invest solely in monastic manuscripts',
      'Papal edicts prohibited banking interest and redirected all bullion toward rural estates',
    ],
    rationale: 'Fifteenth-century Italian city-states accumulated mercantile and banking capital across Mediterranean networks, enabling rival patrician families and guilds to project civic prestige through humanist and artistic sponsorship.',
    wrongReasons: [
      'Renaissance Italy remained divided among rival republics, duchies, and papal states without a unified parliament.',
      'Mediterranean maritime trade thrived in the fifteenth century and directly supplied capital for urban patrons.',
      'Florentine and Venetian bankers navigated usury restrictions via bills of exchange while funding urban art.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When humanist philologist Lorenzo Valla analyzed the Donation of Constantine in 1440, he proved it was an eighth-century forgery by flagging anachronistic Latin vocabulary. What broader Renaissance method did his work exemplify?',
    answer: 'Critical textual scholarship comparing historical language against classical Roman usage',
    distractors: [
      'Rejection of all Christian scriptures in favor of polytheistic Greco-Roman temple cults',
      'Exclusive reliance on papal decrees to verify medieval land grants without linguistic testing',
      'Abandonment of Latin prose in favor of vernacular ballads for every legal investigation',
    ],
    rationale: 'Valla pioneered humanist philology by treating medieval manuscripts as historical artifacts whose vocabulary and grammar could be dated rigorously, transforming European textual criticism and challenging institutional claims.',
    wrongReasons: [
      'Valla remained a Catholic scholar serving Alfonso of Aragon and later the papacy rather than adopting paganism.',
      'his investigation explicitly challenged papal territorial claims by subjecting the document to empirical linguistic scrutiny.',
      'Valla wrote his treatise in polished classical Latin rather than discarding Latin for vernacular verse.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'HTS3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In his 1486 Oration on the Dignity of Man, Giovanni Pico della Mirandola argued that humans possess free will to fashion their own intellectual ascent. How did this Neoplatonic outlook reshape Italian Renaissance art?',
    answer: 'Artists paired Christian themes with classical proportion, anatomy, and individual portraiture',
    distractors: [
      'Painters eliminated religious commissions altogether to focus exclusively on industrial factories',
      'Sculptors abandoned linear perspective to revive flat Byzantine gold-leaf backgrounds',
      'Guilds forbade artists from signing works so individual creative fame could not emerge',
    ],
    rationale: 'Florentine Neoplatonism harmonized Christian theology with Platonic idealism, encouraging masters like Michelangelo, Raphael, and Botticelli to celebrate human physical beauty, geometric harmony, and personal virtuosity.',
    wrongReasons: [
      'churches and popes remained the largest patrons of Renaissance painting and sculpture across Italy.',
      'Italian masters pioneered mathematical linear perspective and realistic modeling rather than returning to flat iconography.',
      'Renaissance artists increasingly signed pieces, wrote autobiographies, and gained elite social stature as individual geniuses.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare Desiderius Erasmus in Praise of Folly (1511) with Thomas More in Utopia (1516). What shared priority distinguished these Northern Christian humanists from many Italian civic humanists?',
    answer: 'Applying classical learning to reform Christian morals, clerical conduct, and social institutions',
    distractors: [
      'Endorsing ruthless princely deceit to unify Germany and England under absolute military rule',
      'Demanding immediate violent uprisings to abolish monarchy and dismantle the Catholic papacy',
      'Focusing exclusively on mythological nude sculpture while ignoring biblical scholarship',
    ],
    rationale: 'Northern Christian humanists fused philological mastery of Greek and Hebrew scripture with sharp satire of clerical greed and social inequality, seeking moral renewal within a reformed Christian commonwealth.',
    wrongReasons: [
      'Machiavellian realpolitik conflicted sharply with Erasmus and More, who insisted rulers govern by Christian ethics.',
      'both Erasmus and More stayed within the Catholic Church and rejected violent schism or revolutionary overthrow.',
      'Northern humanism centered heavily on biblical editions, ethical treatises, and pious domestic realism rather than pagan nudes.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Between 1455 and 1500, movable-type workshops spread from Mainz to over two hundred European towns, printing millions of vernacular pamphlets and classical editions. What long-term cultural effect resulted?',
    answer: 'Standardized texts accelerated literacy, vernacular identity, and rapid cross-border debate',
    distractors: [
      'Monastic scriptoria immediately regained a permanent monopoly over European book production',
      'Censors in Rome easily eradicated every heterodox booklet before it crossed regional borders',
      'Book prices rose tenfold because metal alloys cost far more than hand-illuminated parchment',
    ],
    rationale: 'Gutenberg movable type slashed reproduction costs and multiplied identical copies across Europe, enabling scholars, reformers, and vernacular readers to compare arguments simultaneously and outpace local censorship.',
    wrongReasons: [
      'hand-copying in monasteries rapidly lost dominance as urban print shops scaled commercial book distribution.',
      'decentralized urban presses allowed banned tracts to be reprinted in neighboring jurisdictions within weeks.',
      'printed books grew dramatically cheaper than hand-copied vellum manuscripts, widening readership beyond elites.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Concordat of Bologna (1516) between Francis I of France and Pope Leo X strengthen the French "New Monarchy"?',
    answer: 'It granted the French crown authority to appoint bishops while preserving papal annates',
    distractors: [
      'It severed France completely from Rome and established Calvinism as the royal church',
      'It transferred royal taxation powers from the king to provincial noble assemblies permanently',
      'It abolished the French standing army in exchange for Habsburg military guarantees',
    ],
    rationale: 'By securing the right to nominate French bishops and abbots in exchange for recognizing papal revenue rights, Francis I turned high church offices into royal patronage and reduced incentives for a French royal break with Rome.',
    wrongReasons: [
      'France remained formally Catholic under the Concordat, unlike Henry VIII who broke with papal supremacy in England.',
      'French New Monarchs weakened rather than expanded provincial estates by collecting the taille directly.',
      'Francis I expanded royal armies and fought prolonged Italian Wars against Habsburg Emperor Charles V.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Ferdinand of Aragon and Isabella of Castile established the Spanish Inquisition and expelled non-converting Jews in 1492, while Henry VII of England created the Court of Star Chamber. What common state-building goal linked these policies?',
    answer: 'Curbing noble or religious autonomy to consolidate royal judicial and dynastic authority',
    distractors: [
      'Extending constitutional voting rights to urban artisans and rural tenant farmers',
      'Replacing hereditary monarchy with elected merchant councils modeled on Venice',
      'Dismantling royal courts so local feudal lords could administer private justice freely',
    ],
    rationale: 'Early modern New Monarchs centralized legal jurisdiction, revenue collection, and ideological conformity—whether through England Star Chamber disciplining overmighty nobles or Spain enforcing religious uniformity under crown control.',
    wrongReasons: [
      'neither Tudor England nor Habsburg Spain extended mass democratic suffrage during the late fifteenth century.',
      'both dynasties strengthened hereditary royal sovereignty rather than adopting Venetian republicanism.',
      'central royal tribunals deliberately curtailed private aristocratic courts and noble armed retainers.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Why did Portuguese navigators sponsored by Prince Henry the Navigator combine triangular lateen sails with sternpost rudders on the caravel during fifteenth-century West African voyages?',
    answer: 'The hybrid rigging enabled ships to tack against prevailing Atlantic headwinds safely',
    distractors: [
      'The design allowed wooden hulls to travel overland across the Sahara caravan routes',
      'The vessels carried coal-fired steam turbines capable of crossing oceans without wind',
      'The craft were designed purely for shallow river barges inside landlocked central Germany',
    ],
    rationale: 'Borrowing lateen sail geometry from Mediterranean and Arab maritime traditions alongside sturdy Atlantic hulls and sternpost rudders let Portuguese caravels sail closer to the wind and return north along Africa coast.',
    wrongReasons: [
      'caravels were oceangoing sailing ships specifically intended to bypass trans-Saharan overland intermediaries.',
      'coal-powered steam propulsion did not enter oceanic shipping until the nineteenth-century Industrial Revolution.',
      'Portugal built caravels for open-ocean exploration along Africa and into the Indian Ocean, not German rivers.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Portugal and Spain negotiate the Treaty of Tordesillas (1494) under papal arbitration shortly after Columbus returned from the Caribbean?',
    answer: 'To divide newly claimed Atlantic and Indian Ocean spheres peacefully between rival crowns',
    distractors: [
      'To grant the Dutch East India Company exclusive sovereignty over Brazil and Mexico',
      'To abolish European maritime tariffs and open all colonial ports to French privateers',
      'To end the Thirty Years War by partitioning German Lutheran territories along the Rhine',
    ],
    rationale: 'Seeking to avert war over competing claims to oceanic routes and territories, Lisbon and Castile drew a longitudinal demarcation line reserving Brazil and the eastern African-Asian route for Portugal and most Americas for Spain.',
    wrongReasons: [
      'the Dutch East India Company was not chartered until 1602 and vigorously challenged Iberian monopolies.',
      'both Iberian empires enforced strict mercantilist exclusion against English, French, and Dutch interlopers.',
      'the Thirty Years War ended with the Peace of Westphalia in 1648, over a century and a half later.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the arrival of New World potatoes and maize gradually transform European agriculture and demography between 1550 and 1750?',
    answer: 'Calorie-dense American crops diversified peasant diets and supported sustained population growth',
    distractors: [
      'New World tubers depleted European soil so severely that continental population halved by 1700',
      'European monarchs banned potato cultivation permanently to protect Asian rice imports',
      'Maize immediately replaced wheat across all of northern Scandinavia within five years of 1492',
    ],
    rationale: 'Potatoes thrived in cooler northern soils and yielded far more calories per acre than traditional grains, gradually cushioning subsistence crises and contributing to Europe demographic expansion in the seventeenth and eighteenth centuries.',
    wrongReasons: [
      'European population recovered and expanded substantially as new crops supplemented traditional cereals.',
      'rulers such as Frederick the Great actually promoted potato farming to prevent wartime famine.',
      'adoption of American crops unfolded unevenly over generations rather than instantaneously across Scandinavia.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the sixteenth century, why did Spanish and Portuguese colonial planters increasingly replace indigenous coerced labor with enslaved Africans in Caribbean and Brazilian sugar economies?',
    answer: 'Epidemic devastation of indigenous peoples coincided with surging European sugar demand',
    distractors: [
      'Papal bulls required every sugar mill to employ paid European guild artisans exclusively',
      'Indigenous populations in the Caribbean tripled after 1520, creating an oversupply of local labor',
      'African monarchs invited European planters to relocate sugar plantations into central Europe',
    ],
    rationale: 'Catastrophic Eurasian disease mortality decimated indigenous Caribbean and coastal Brazilian workforces just as lucrative sugar cultivation expanded, prompting Iberian and later northern European empires to scale the transatlantic slave trade.',
    wrongReasons: [
      'colonial sugar estates relied overwhelmingly on brutal enslaved labor rather than European craft guilds.',
      'smallpox, measles, and forced labor caused catastrophic indigenous demographic collapse rather than growth.',
      'plantation agriculture expanded across the Americas, driven by European merchant capital and colonial demand.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Between 1520 and 1620, European grain prices rose several-fold while real wages of urban day laborers lagged behind—a trend historians call the Price Revolution. Which combination of factors best explains this inflation?',
    answer: 'Population recovery outpaced food supply as American silver flooded European mints',
    distractors: [
      'Sudden adoption of paper banknotes by medieval guilds eliminated gold and silver coinage',
      'Unprecedented demographic collapse left Europe with vast food surpluses and falling rents',
      'Spanish monarchs destroyed Potosi silver mines to preserve stable sixteenth-century prices',
    ],
    rationale: 'Rapid sixteenth-century population growth pushed up demand for land and grain while massive shipments of silver from Potosi and Zacatecas expanded money supply, squeezing wage earners and fixed-rent landlords while enriching merchants.',
    wrongReasons: [
      'metallic silver and gold coinage dominated sixteenth-century circulation long before widespread national paper currency.',
      'population growth rather than demographic collapse pressed upward against inelastic agricultural output.',
      'the Spanish crown maximized American silver extraction to finance European wars and Habsburg debts.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'How did the rise of joint-stock enterprises and the Amsterdam Exchange Bank (1609) reshape European commercial organization during the Commercial Revolution?',
    answer: 'Pooled investor capital and reliable credit spread maritime risk across global voyages',
    distractors: [
      'Municipal guilds outlawed overseas investment to preserve local medieval fair monopolies',
      'Feudal serfs purchased majority shares in royal navies to end manorial obligations',
      'European rulers replaced maritime commerce with closed barter economies inside walled towns',
    ],
    rationale: 'Joint-stock charters limited individual risk while mobilizing vast pools of merchant capital, and institutions like Amsterdam Exchange Bank standardized currency clearing, anchoring Europe shift toward Atlantic commercial capitalism.',
    wrongReasons: [
      'Dutch and English commercial leaders bypassed restrictive guild rules to expand long-distance maritime trade.',
      'wealthy urban merchants, burghers, and gentry—not feudal serfs—held shares in chartered trading companies.',
      'early modern states competed fiercely for global trade volume rather than retreating to local barter.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which historical argument best synthesizes causation across the Renaissance and Age of Exploration between 1450 and 1648?',
    answer: 'State rivalry, humanist cartography, and commercial profit shifted European power toward the Atlantic',
    distractors: [
      'Religious uniformity alone caused exploration while economic motives played no measurable role',
      'Italian city-states permanently monopolized all Atlantic colonies through 1648 without rivals',
      'Oceanic voyages occurred purely by accident without advances in navigation or royal patronage',
    ],
    rationale: 'Multi-causal synthesis links New Monarchy competition, revived Ptolemaic geography and navigation tech, mercantile quest for Asian spices, and Christian missionary zeal—reorienting wealth from Mediterranean hubs to Atlantic empires.',
    wrongReasons: [
      'historians emphasize intertwined material, geopolitical, and religious drives ("gold, glory, and God"), never faith alone.',
      'Atlantic states—Portugal, Spain, the Dutch Republic, England, and France—eclipsed Italian cities in oceanic empire.',
      'systematic state sponsorship, caravel engineering, and astrolabe/compass mastery underpinned deliberate oceanic expansion.',
    ],
  },

  // ===================== UNIT 2: AGE OF REFORMATION (12 items) =====================
  {
    unit: 2, topicId: '2.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did late-fifteenth-century grievances over pluralism, absenteeism, and clerical simony create fertile ground for the Protestant Reformation in German-speaking lands?',
    answer: 'Visible church wealth and lax pastoral oversight alienated pious laypeople and territorial princes',
    distractors: [
      'German peasants demanded that the papacy increase indulgence prices to fund Roman basilicas',
      'The Holy Roman Emperor had already abolished all dioceses and confiscated church lands in 1480',
      'Widespread medieval indifference to salvation meant laypeople ignored ecclesiastical practices',
    ],
    rationale: 'Intense late-medieval lay piety clashed with bishops holding multiple benefices (pluralism), absent priests, and papal financial levies, leaving German princes and urban citizens receptive to calls for scriptural reform.',
    wrongReasons: [
      'critics resented money flowing south to Rome for St. Peter Basilica rather than requesting higher indulgence fees.',
      'imperial authority remained decentralized and closely tied to Catholic Habsburg governance in 1480.',
      'high religious devotion—not apathy—made abuses in pastoral care and salvation doctrines deeply controversial.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the 1524-1525 German Peasants War, rural rebels cited Martin Luther Christian liberty to demand an end to serfdom and manorial dues. Why did Luther fiercely condemn their rebellion in print?',
    answer: 'He insisted spiritual freedom under the gospel did not overturn divinely ordained secular hierarchy',
    distractors: [
      'He sought reconciliation with Pope Leo X by offering to suppress all Protestant sermons in Saxony',
      'He believed peasants should establish communal property towns modeled on Anabaptist Munster',
      'He argued that secular princes held no legitimate legal authority over tax collection or courts',
    ],
    rationale: 'Luther distinguished inner spiritual equality before God from outward social obedience, relying on sympathetic German territorial princes to protect Lutheran churches and denouncing armed peasant upheaval as chaotic.',
    wrongReasons: [
      'Luther had already been excommunicated in 1521 and never offered to dismantle Lutheran preaching for Rome.',
      'Luther rejected radical Anabaptist social experiments and supported traditional agrarian and political order.',
      'Luther doctrine of the Two Kingdoms explicitly affirmed princes right to maintain civil law and punish rebellion.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'What fundamental principle did the Peace of Augsburg (1555) establish inside the Holy Roman Empire after decades of conflict between Emperor Charles V and the Schmalkaldic League?',
    answer: 'Each territorial prince could choose Catholicism or Lutheranism for his realm (cuius regio, eius religio)',
    distractors: [
      'Full individual freedom of worship was guaranteed to Calvinists, Anabaptists, and Jews alike',
      'Emperor Charles V successfully forced every German electorate to return to Catholic conformity',
      'German territories unified into a single secular republic governed by an elected national senate',
    ],
    rationale: 'The 1555 Peace of Augsburg recognized Lutheranism alongside Catholicism as legal options for imperial princes, halting German religious war temporarily while excluding Calvinists and Anabaptists and deepening imperial fragmentation.',
    wrongReasons: [
      'the settlement excluded Calvinism and radical sects and vested religious choice in rulers rather than private citizens.',
      'Charles V failed to suppress Lutheranism militarily and abdicated shortly after the compromise.',
      'the Holy Roman Empire remained a loose patchwork of over three hundred sovereign principalities and free cities.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did John Calvin model of church-state relations in sixteenth-century Geneva differ from the radical Anabaptist stance on civil government?',
    answer: 'Calvin integrated consistory discipline with city magistrates, whereas Anabaptists favored separation from the state',
    distractors: [
      'Calvin rejected infant baptism and military service, whereas Anabaptists crowned kings as bishops',
      'Calvin endorsed papal infallibility in Rome, whereas Anabaptists obeyed the Peace of Augsburg',
      'Both movements surrendered control of moral courts to hereditary Habsburg archdukes',
    ],
    rationale: 'Geneva Consistory united pastors and lay elders to enforce strict moral discipline alongside municipal authorities, while mainstream Anabaptists practiced adult believer baptism, pacifism, and withdrawal from secular office.',
    wrongReasons: [
      'it was Anabaptists—not Calvinists—who rejected infant baptism and generally refused military service or civil oaths.',
      'Calvin broke completely with papal authority, and Anabaptists were persecuted under imperial law rather than protected.',
      'neither Genevan Calvinists nor Anabaptists subordinated their congregations to Catholic Habsburg rulers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Queen Elizabeth I religious settlement of 1559 (Acts of Supremacy and Uniformity) endure far more smoothly than the policies of Edward VI or Mary I?',
    answer: 'It crafted a pragmatic Anglican via media combining Protestant theology with traditional liturgy',
    distractors: [
      'It restored full papal jurisdiction over English bishops while burning Calvinist books in London',
      'It abolished bishops completely and mandated strict Presbyterian elders in every parish',
      'It granted Catholic Spain joint control over English ports to eliminate domestic opposition',
    ],
    rationale: 'Elizabeth took the conciliatory title Supreme Governor and paired a broadly Protestant Thirty-Nine Articles with retained episcopal structure and Book of Common Prayer ceremony, satisfying moderate majorities while resisting Puritan and Catholic extremes.',
    wrongReasons: [
      'Mary I—not Elizabeth I—restored papal jurisdiction and executed Protestants before dying in 1558.',
      'Elizabeth fiercely defended episcopal hierarchy against Puritan demands for Presbyterian church governance.',
      'England fought Spain (defeating the 1588 Armada) rather than sharing sovereignty over English ports.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Following the 1572 St. Bartholomew Day Massacre, French "politiques" such as Jean Bodin argued that civil order mattered more than enforcing religious uniformity. Which 1598 settlement embodied their outlook?',
    answer: 'Henry IV Edict of Nantes, granting Huguenots limited worship and fortified towns inside Catholic France',
    distractors: [
      'Philip II launch of the Spanish Armada to annex northern France and England simultaneously',
      'Louis XIV Edict of Fontainebleau, demolishing Protestant churches and forcing conversion',
      'The Treaty of Tordesillas, partitioning French provinces between Spanish and Papal armies',
    ],
    rationale: 'Converting to Catholicism to secure the throne while protecting his former Huguenot allies, Henry IV issued the Edict of Nantes (1598), prioritizing royal peace and state survival over sectarian extermination.',
    wrongReasons: [
      'Philip II pursued militantly Counter-Reformation dynastic goals, the exact opposite of French politique pragmatism.',
      'Louis XIV revoked the Edict of Nantes in 1685 under Fontainebleau, reversing politique toleration nearly a century later.',
      'the 1494 Treaty of Tordesillas divided overseas oceanic zones between Spain and Portugal, not French provinces.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'During the French Phase (1635-1648) of the Thirty Years War, Catholic Cardinal Richelieu financed Protestant Sweden and entered the war directly against Catholic Habsburg Spain and Austria. What broader shift did this intervention reveal?',
    answer: 'Raison d etat and dynastic balance of power increasingly superseded confessional solidarity',
    distractors: [
      'France had officially converted to Lutheranism under King Louis XIII to join the Schmalkaldic League',
      'The papacy commanded France to dismantle Catholic Habsburg rule across Central Europe',
      'European monarchs agreed after 1635 to dissolve standing armies and settle disputes via church councils',
    ],
    rationale: 'Richelieu feared Habsburg encirclement far more than Protestant heresy; his alliance with Lutheran Sweden demonstrated the transition from confessional religious warfare to secular statecraft codified at Westphalia (1648).',
    wrongReasons: [
      'France remained staunchly Catholic domestically—even stripping Huguenot fortified towns—while allying with Protestants abroad.',
      'Pope Urban VIII did not direct France to destroy Habsburg power; Richelieu acted for French dynastic security.',
      'the Thirty Years War escalated military size and devastation rather than producing disarmament or papal arbitration.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Council of Trent (1545-1563) respond to Protestant theological and institutional challenges during the Catholic Reformation?',
    answer: 'It reaffirmed traditional Catholic dogma while curbing clerical abuses and establishing seminaries',
    distractors: [
      'It adopted Luther doctrine of salvation by faith alone and authorized vernacular marriage for priests',
      'It dissolved religious orders such as the Jesuits and closed all Catholic universities across Italy',
      'It transferred doctrinal authority from bishops and popes to elected lay town councils',
    ],
    rationale: 'Trent stood firm on core doctrines—faith plus good works, seven sacraments, transubstantiation, and scripture plus tradition—while banning indulgence sales, requiring bishop residency, and mandating seminary training.',
    wrongReasons: [
      'Trent explicitly rejected sola fide, retained clerical celibacy, and confirmed the Latin Vulgate Bible.',
      'the Catholic Reformation relied heavily on the newly approved Society of Jesus (Jesuits) to expand elite schools and missions.',
      'Trent strengthened episcopal discipline and papal authority rather than shifting governance to lay congregations.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the Society of Jesus (Jesuits), founded by Ignatius of Loyola and approved in 1540, become one of the most effective instruments of the Catholic Counter-Reformation?',
    answer: 'Rigorous Jesuit schools, princely confessors, and global missions won elites and converts back to Rome',
    distractors: [
      'Jesuits rejected classical humanist education completely and isolated themselves in silent desert caves',
      'Jesuits negotiated a permanent merger between the papacy and Geneva Calvinist churches in 1560',
      'Jesuits led armed peasant revolts across Poland and Bavaria to abolish hereditary monarchy',
    ],
    rationale: 'Combining disciplined obedience to the pope with humanist pedagogy, Jesuits trained Catholic European nobility, advised monarchs, slowed Protestant growth in Poland and southern Germany, and evangelized in Asia and the Americas.',
    wrongReasons: [
      'Jesuit colleges embraced classical Latin rhetoric and natural philosophy as active tools of civic and spiritual ministry.',
      'the order steadfastly defended Catholic orthodoxy and papal primacy against Calvinist and Lutheran theology.',
      'Jesuits worked closely with Catholic rulers and elites rather than organizing anti-monarchical peasant revolts.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Protestant Reformation affect women social and religious opportunities across sixteenth-century northern Europe?',
    answer: 'Closing convents narrowed celibate careers while emphasizing companionate marriage and female Bible literacy',
    distractors: [
      'Protestant reformers immediately opened university theology chairs and parliaments to women equally',
      'All Protestant churches banned women from learning to read so only male clergy touched scripture',
      'Reformation laws abolished paternal authority inside households and legalized unilateral no-fault divorce',
    ],
    rationale: 'Reformation theology elevated marriage and motherhood as godly callings and promoted basic female literacy to read scripture, yet abolishing nunneries removed an independent institutional avenue for unmarried educated women while reinforcing patriarchal household authority.',
    wrongReasons: [
      'universities, pulpits, and legislative offices remained closed to women across early modern Protestant states.',
      'Protestant emphasis on reading the vernacular Bible actually encouraged elementary literacy among girls and mothers.',
      'although Protestants permitted limited divorce for adultery or desertion, male household headship remained firmly enforced.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare Gian Lorenzo Bernini dramatic marble Ecstasy of St. Teresa (1647-1652) with Dutch Calvinist church interiors of the same era. What cultural divide explains their sharp stylistic contrast?',
    answer: 'Catholic Baroque art used theatrical emotion to inspire devotion, whereas Calvinists favored plain iconoclastic spaces',
    distractors: [
      'Rome lacked marble quarries while Dutch merchants possessed Europe largest cathedrals of gilded statues',
      'Baroque sculptors rejected religious imagery entirely while Dutch Calvinists commissioned papal frescoes',
      'Both Catholic and Calvinist leaders mandated identical geometric abstraction under the Peace of Westphalia',
    ],
    rationale: 'Counter-Reformation Rome deployed Baroque drama, chiaroscuro, and sensory grandeur to awe believers and affirm Catholic mysticism, while Reformed Calvinists stripped churches of images to center worship solely on the preached Word.',
    wrongReasons: [
      'Italy possessed abundant marble and lavish Baroque basilicas, whereas Dutch Reformed churches were deliberately whitewashed.',
      'Bernini sculpted intensely Catholic mystical subjects, while Dutch painters largely painted secular portraits and still lifes.',
      'Westphalia regulated territorial confessions and diplomacy rather than imposing a uniform artistic style.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which thesis best accounts for the political transformation of Europe from the posting of the Ninety-Five Theses (1517) to the Peace of Westphalia (1648)?',
    answer: 'Confessional schism shattered medieval Christian unity and accelerated sovereign, state-centered diplomacy',
    distractors: [
      'Religious debates remained strictly academic and left European borders, dynasties, and alliances unchanged',
      'The Peace of Westphalia restored supreme political sovereignty over all monarchs to the papacy',
      'Protestantism wiped out Catholicism across Italy, Spain, and France before 1648',
    ],
    rationale: 'Over 130 years of reform and war ended the dream of a single Catholic universal empire under the Habsburgs, recognized Calvinism alongside Catholicism and Lutheranism in the empire, and anchored the modern state system of territorial sovereignty.',
    wrongReasons: [
      'Reformation conflicts redrew alliances, triggered Dutch independence, and devastated up to a third of German lands.',
      'Pope Innocent X actually protested the Peace of Westphalia because it permanently sidelined papal political arbitration.',
      'Catholicism remained dominant across Italy, Iberia, Austria, Poland, and France throughout the seventeenth century.',
    ],
  },

  // ===================== UNIT 3: ABSOLUTISM & CONSTITUTIONALISM (12 items) =====================
  {
    unit: 3, topicId: '3.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the "Military Revolution" of the seventeenth century—marked by larger infantry armies, artillery fortresses, and year-round supply lines—accelerate fiscal centralization across Europe?',
    answer: 'Escalating war costs forced states to build permanent bureaucracies, standing taxes, and public credit',
    distractors: [
      'Cheaper feudal knight levies allowed kings to eliminate royal tax collectors and disband treasuries',
      'European rulers signed permanent disarmament pacts after 1648 that ended artillery manufacturing',
      'Private peasant militias funded their own navies without any involvement from monarchs or parliaments',
    ],
    rationale: 'Maintaining disciplined standing armies of tens of thousands required continuous revenue extraction and administrative oversight, rewarding states that centralized taxation (absolutism) or mobilized parliamentary credit (constitutionalism).',
    wrongReasons: [
      'mounted feudal knights became militarily obsolete against pike-and-shot infantry, making warfare vastly more expensive.',
      'post-1648 Europe witnessed frequent wars (Louis XIV campaigns, Great Northern War) and steadily larger armies.',
      'modernized navies and siege trains demanded massive state budgets far beyond local peasant resources.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Contrast Thomas Hobbes Leviathan (1651) with John Locke Two Treatises of Government (1689). How did England seventeenth-century crises shape their opposing conclusions on sovereignty?',
    answer: 'Civil-war chaos led Hobbes to back absolute authority, while Glorious Revolution politics led Locke to defend consent',
    distractors: [
      'Hobbes demanded annual universal suffrage, while Locke argued kings hold unchecked divine right',
      'Both philosophers urged England to abolish Parliament and unite under French Bourbon rule',
      'Hobbes wrote to celebrate the 1689 Bill of Rights, while Locke defended Charles I ship money taxes',
    ],
    rationale: 'Writing amid the bloodshed of the English Civil War, Hobbes argued humans surrender liberties to an undivided sovereign for security; justifying James II overthrow, Locke contended governments exist by consent to protect natural rights and may be replaced if they violate them.',
    wrongReasons: [
      'that reverses both thinkers: Hobbes favored absolute authority to prevent anarchy, whereas Locke championed constitutional consent.',
      'neither thinker advocated submitting English sovereignty to Louis XIV Catholic Bourbon monarchy.',
      'Hobbes published Leviathan decades before 1689, and Locke firmly opposed Stuart arbitrary taxation.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Which constitutional principle was permanently codified when William of Orange and Mary II accepted the English Bill of Rights in 1689?',
    answer: 'Monarchs could not suspend laws, levy taxes, or keep a peacetime army without Parliament consent',
    distractors: [
      'Every adult man and woman in Britain immediately received equal voting ballots for the House of Commons',
      'The monarchy was abolished permanently in favor of a military protectorate modeled on Cromwell',
      'Catholic Stuart heirs were guaranteed automatic succession to the English and Scottish thrones',
    ],
    rationale: 'The 1689 Bill of Rights established parliamentary supremacy over legislation, taxation, and peacetime military forces while barring Catholic succession, cementing Britain constitutional monarchy without introducing universal democracy.',
    wrongReasons: [
      'voting remained restricted to a narrow propertied male elite until the nineteenth- and twentieth-century Reform Acts.',
      'the Glorious Revolution preserved hereditary monarchy under constitutional limits rather than reviving Cromwell republic.',
      'the Bill of Rights and 1701 Act of Settlement specifically excluded Catholic heirs from the British crown.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the spread of the "putting-out" (cottage industry) system across rural England and the Low Countries in the seventeenth and eighteenth centuries alter European production?',
    answer: 'Merchants bypassed restrictive urban guilds by supplying rural households with raw fiber to spin and weave',
    distractors: [
      'Urban master guilds gained absolute legal power to ban all textile spinning outside medieval city walls',
      'Peasant families abandoned agriculture entirely to move into coal-powered automated steel mills by 1670',
      'Mercantilist monarchs confiscated rural looms to restrict cloth production strictly to royal monasteries',
    ],
    rationale: 'Merchant-entrepreneurs evaded guild wage and quality controls by distributing raw wool or flax to peasant cottages during agricultural off-seasons, boosting textile output, supplementing farm incomes, and laying groundwork for later industrialization.',
    wrongReasons: [
      'cottage industry directly undermined medieval urban guild monopolies by moving labor into unregulated countryside villages.',
      'coal-fired mechanized factories did not transform European textiles until the late eighteenth century.',
      'early modern states encouraged domestic cloth exports rather than confining textile making to monasteries.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Why did agricultural social structures diverge sharply between Western Europe and Eastern Europe east of the Elbe River during the seventeenth century?',
    answer: 'Western peasants increasingly farmed as free tenants or wage laborers, while Eastern lords tightened serfdom',
    distractors: [
      'Prussian and Russian monarchs emancipated all serfs by 1660, while England reinstituted feudal bondage',
      'Eastern Europe industrialized rapidly into urban textile hubs, leaving Western Europe purely pastoral',
      'Both regions abolished private landownership completely following the Peace of Westphalia',
    ],
    rationale: 'In Western Europe commercialized markets and enclosures weakened manorial bondage, whereas in Prussia, Poland, and Russia landed aristocrats (such as Junkers) secured royal backing to bind peasants to export-oriented grain estates ("second serfdom").',
    wrongReasons: [
      'Prussian emancipation began only in 1807 and Russian serfdom lasted until 1861, long after serfdom vanished in England.',
      'Western Europe—especially the Netherlands and Britain—urbanized and commercialized far faster than Eastern Europe.',
      'private and noble landholding remained central across both western and eastern Europe throughout the period.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'As Controller-General of Finances under Louis XIV, Jean-Baptiste Colbert imposed steep tariffs on foreign cloth, subsidized royal luxury workshops, and chartered overseas trading companies. Which economic doctrine guided his policies?',
    answer: 'Mercantilism aimed at accumulating bullion through favorable trade balances and state-directed industry',
    distractors: [
      'Laissez-faire free trade aimed at dismantling tariffs and ending all royal economic regulations',
      'Utopian socialism aimed at transferring luxury tapestry factories to elected worker collectives',
      'Physiocracy aimed at abolishing manufacturing subsidies and taxing only agricultural landlords',
    ],
    rationale: 'Colbertist mercantilism treated global wealth as finite bullion: by curbing imports, boosting domestic luxury exports, improving canals, and expanding colonial trade, France sought taxable wealth to sustain royal power and war.',
    wrongReasons: [
      'laissez-faire free trade was championed a century later by Adam Smith (1776), directly criticizing Colbertist controls.',
      'socialist worker collectives emerged in the nineteenth century, completely alien to Louis XIV absolutist monarchy.',
      'French Physiocrats like Quesnay arose in the mid-eighteenth century and opposed Colbert industrial intervention.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the seventeenth-century Dutch Golden Age, Amsterdam became Europe premier hub for shipping, finance, and fine-art painting. Which distinctive institutional combination best explains Dutch commercial supremacy?',
    answer: 'Merchant-oligarch governance, religious toleration, low-interest credit, and efficient fluyt cargo ships',
    distractors: [
      'An absolute hereditary king who banned foreign merchants and funded Versailles-style royal palaces',
      'Vast domestic silver mines inside Holland that financed the largest standing land army in Europe',
      'Strict enforcement of Catholic uniformity through an Iberian-style royal Inquisition in Amsterdam',
    ],
    rationale: 'The decentralized Dutch Republic was steered by commercial regents whose pragmatic toleration attracted skilled refugees, while the Bank of Amsterdam, VOC trade network, and low-crew fluyt vessels lowered freight and borrowing costs.',
    wrongReasons: [
      'the United Provinces operated as a federated republic led by urban merchant regents and stadtholders, not an absolute monarch.',
      'the Netherlands lacked mineral mines and relied primarily on naval power and maritime carrying trade rather than massive land armies.',
      'relative religious toleration—welcoming Sephardic Jews, Huguenots, and dissenting thinkers—fueled Dutch intellectual and commercial vitality.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Britain, the Dutch Republic, and Austria form the Grand Alliance to fight Louis XIV in the War of the Spanish Succession (1701-1714)?',
    answer: 'To prevent a united Bourbon Franco-Spanish monarchy from destroying Europe balance of power',
    distractors: [
      'To install a Protestant Dutch king on the papal throne in Rome and annex Italy',
      'To dismantle the British East India Company and hand Gibraltar to Louis XIV',
      'To help France conquer Prussia and restore medieval feudal fragmentation in Britain',
    ],
    rationale: 'When Louis XIV grandson Philip of Anjou inherited the Spanish empire, rival powers feared a Bourbon hegemon controlling Western Europe and American silver; the 1713 Treaty of Utrecht barred uniting the French and Spanish crowns while awarding Britain Gibraltar and the asiento.',
    wrongReasons: [
      'Catholic Austria allied with Protestant Britain and Holland for geopolitical balance, not to overturn the papacy.',
      'Britain actually gained Gibraltar, Minorca, and Spanish colonial trade concessions at Utrecht in 1713.',
      'the alliance fought to restrain French expansion, not to assist Louis XIV conquests.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Louis XIV compel France high hereditary nobility to spend months each year participating in elaborate court rituals at the Palace of Versailles?',
    answer: 'To neutralize noble rebellions like the Fronde by tying aristocratic prestige to royal proximity and favor',
    distractors: [
      'To allow provincial nobles to vote on royal tax budgets through a restored Estates-General',
      'To train noble landowners to manage rural textile factories using British steam engines',
      'To decentralize military command so dukes could maintain private armies inside Paris',
    ],
    rationale: 'Haunted by the childhood trauma of the Fronde rebellions, Louis XIV transformed high nobles into competing courtiers dependent on pensions and ceremonial privileges at Versailles while relying on loyal middle-class intendants to govern the provinces.',
    wrongReasons: [
      'Louis XIV never summoned the Estates-General during his entire personal reign (1661-1715).',
      'Versailles revolved around aristocratic etiquette and patronage, not industrial factory management.',
      'royal centralization stripped French dukes of independent regional armies and private fortresses.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did Tsar Peter the Great Westernization campaign (1682-1725) reshape Russian state institutions and noble status?',
    answer: 'He built a Baltic navy, founded St. Petersburg, and tied noble rank to state service via the Table of Ranks',
    distractors: [
      'He granted Russia a written constitution and elected parliament modeled on the 1689 English Bill of Rights',
      'He abolished serfdom across the Russian steppe to encourage free yeoman farming',
      'He dismantled Russia army and closed Baltic ports to isolate Orthodox culture from Western science',
    ],
    rationale: 'Determined to match Sweden and Western military rivals, Peter imported Western shipbuilders and engineers, subordinated the Orthodox Church via the Holy Synod, required boyars to shave beards and serve in civil or military ranks, and extended serfdom to state factories.',
    wrongReasons: [
      'Peter strengthened autocratic tsarist rule rather than accepting parliamentary or constitutional restraints.',
      'Peter actually deepened serfdom by binding peasants to state mines, shipyards, and noble estates.',
      'Peter explicitly opened a "window to the West" by winning Baltic territory in the Great Northern War and building St. Petersburg.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Hohenzollern Elector Frederick William ("the Great Elector") and King Frederick William I build Brandenburg-Prussia into a formidable military power?',
    answer: 'They granted Junkers authority over serfs in exchange for permanent taxation and disciplined officer service',
    distractors: [
      'They relied on overseas Caribbean sugar plantations to fund mercenary fleets instead of a land army',
      'They abolished the aristocratic officer corps and placed elected peasant committees over Prussian regiments',
      'They partitioned Prussia peacefully among Poland, Austria, and Sweden to avoid military spending',
    ],
    rationale: 'Through a durable state-noble bargain, Hohenzollern rulers confirmed Junker dominance on rural estates while securing permanent excise taxes and recruiting Junkers into a fiercely disciplined royal army and bureaucracy.',
    wrongReasons: [
      'Prussia was a landlocked/Baltic continental power with no significant Caribbean plantation empire.',
      'Hohenzollern kings reserved officer commissions almost exclusively for the Junker nobility, never peasant committees.',
      'Prussia expanded territorially—later helping partition Poland—by prioritizing military strength.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Why did Poland-Lithuania suffer complete territorial partition by 1795 even as neighboring Prussia, Austria, and Russia consolidated formidable central states?',
    answer: 'Its elective monarchy and noble liberum veto paralyzed taxation and blocked creation of a strong standing army',
    distractors: [
      'Its absolute king overtaxed merchants so harshly that peasants voluntarily annexed themselves to Prussia',
      'Poland-Lithuania banned all grain exports and refused to participate in European diplomacy after 1648',
      'Its lack of navigable rivers or farmland left the commonwealth completely uninhabited by 1750',
    ],
    rationale: 'Because any single noble deputy in the Polish Sejm could dissolve legislation via the liberum veto and foreign powers manipulated royal elections, Poland could not fund central administration or defense against absolutist neighbors.',
    wrongReasons: [
      'Poland suffered from weak central royal authority, the exact opposite of over-centralized absolutist taxation.',
      'Polish estates were major Baltic grain exporters deeply entangled in regional power politics.',
      'Poland-Lithuania was a large, populous agricultural commonwealth whose vulnerability was institutional, not geographic emptiness.',
    ],
  },

  // ===================== UNIT 4: SCIENTIFIC REV. & ENLIGHTENMENT (12 items) =====================
  {
    unit: 4, topicId: '4.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did royal academies such as the Royal Society of London (1660) and the French Academy of Sciences (1666) accelerate the Scientific Revolution?',
    answer: 'State charters, published journals, and peer experiments standardized verification across national borders',
    distractors: [
      'They required every member to uphold Aristotle geocentric cosmos without telescopic testing',
      'They banned mathematical equations so natural philosophy could remain purely poetic speculation',
      'They kept every astronomical discovery strictly secret inside locked guild vaults for centuries',
    ],
    rationale: 'Patronage from monarchs and commercial elites financed observatories, laboratories, and journals like Philosophical Transactions, turning isolated inquiries into a collaborative, reproducible European scientific enterprise.',
    wrongReasons: [
      'seventeenth-century academies actively challenged Aristotelian physics using empirical experiments and instruments.',
      'mathematization of nature—culminating in Newton Principia—stood at the core of the new science.',
      'scientific societies prioritized open publication and replication rather than medieval craft secrecy.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare Francis Bacon empirical inductive method (Novum Organum, 1620) with Rene Descartes deductive rationalism (Discourse on Method, 1637). How did Isaac Newton synthesize both traditions in 1687?',
    answer: 'Newton united careful experimental observation with universal mathematical laws governing heaven and earth',
    distractors: [
      'Newton rejected both mathematics and experiments to defend medieval alchemical authority exclusively',
      'Newton proved that celestial planets obeyed spiritual laws entirely separate from terrestrial gravity',
      'Newton adopted Descartes vortex theory while discarding Kepler elliptical planetary orbits',
    ],
    rationale: 'Newton Principia Mathematica combined Baconian empirical data (from Tycho Brahe, Kepler, and Galileo) with Cartesian mathematical rigor, demonstrating through universal gravitation and calculus that one set of physical laws governs motion everywhere.',
    wrongReasons: [
      'although Newton studied alchemy privately, Principia rested rigorously on empirical evidence and mathematical proof.',
      'Newton breakthrough explicitly unified terrestrial mechanics and celestial orbits under the same gravitational law.',
      'Newton mathematically validated Kepler elliptical orbits and refuted Descartes mechanical vortex hypothesis.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'How did Andreas Vesalius (1543) and William Harvey (1628) overturn long-standing Galenic medical orthodoxy during the Scientific Revolution?',
    answer: 'Direct human dissection corrected anatomical errors and proved the heart pumps blood in a closed circuit',
    distractors: [
      'They confirmed Galen four-humors theory and proved the liver manufactures two separate blood systems',
      'They discovered antibiotics and germ theory, ending bubonic plague outbreaks across Europe by 1640',
      'They banned human dissection in favor of studying astrological charts to diagnose fevers',
    ],
    rationale: 'Vesalius De Humani Corporis Fabrica replaced Galenic animal-based anatomy with direct human dissection, and Harvey De Motu Cordis demonstrated empirically that the heart acts as a mechanical pump circulating blood continuously.',
    wrongReasons: [
      'Harvey directly refuted Galen claim of two separate blood systems consumed by organs, showing continuous circulation.',
      'germ theory and antibiotics arrived in the nineteenth and twentieth centuries (Pasteur, Koch, Fleming), not the 1620s.',
      'Vesalius pioneered empirical anatomical dissection rather than astrology.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In The Spirit of the Laws (1748), Baron de Montesquieu admired Britain balanced constitution and argued that liberty requires dividing legislative, executive, and judicial authority. What political abuse was he targeting?',
    answer: 'French Bourbon absolutism concentrating lawmaking, enforcement, and courts in a single royal will',
    distractors: [
      'The American Articles of Confederation failing to fund a federal standing navy in 1785',
      'Soviet one-party rule suppressing trade unions in twentieth-century Eastern Europe',
      'Dutch municipal councils granting religious toleration to Protestant and Jewish merchants',
    ],
    rationale: 'Writing as a noble magistrate in Louis XV France, Montesquieu used comparative political sociology to critique unchecked Bourbon centralization, inspiring checks and balances in later Enlightenment and Atlantic constitutions.',
    wrongReasons: [
      'Montesquieu died in 1755, decades before the United States drafted the Articles of Confederation.',
      'Soviet totalitarianism belongs to the twentieth century, completely outside Montesquieu eighteenth-century French context.',
      'Montesquieu sought institutional restraints on arbitrary royal despotism, not restrictions on Dutch toleration.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'HTS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'How did Jean-Jacques Rousseau concept of the "general will" in The Social Contract (1762) diverge from Voltaire moderate Enlightenment reformism?',
    answer: 'Rousseau grounded sovereignty in citizens, while Voltaire backed enlightened monarchs curbing intolerance',
    distractors: [
      'Rousseau championed absolute hereditary kingship, whereas Voltaire led armed peasant communes in France',
      'Voltaire rejected religious toleration completely, whereas Rousseau demanded restored papal censorship',
      'Both thinkers agreed that industrial laissez-faire capitalism would automatically perfect human virtue',
    ],
    rationale: 'Voltaire doubted popular governance and looked to rational monarchs (like Frederick II) to battle church superstition ("ecrasez l infame"), whereas Rousseau argued true political legitimacy arises only from citizens consenting collectively to laws serving the common good.',
    wrongReasons: [
      'that reverses their stances: Voltaire courted enlightened kings while Rousseau defended popular civic sovereignty.',
      'Voltaire was Europe most famous crusader for religious toleration and free expression, not papal censorship.',
      'Rousseau criticized luxury and private-property inequality as corrupting, differing sharply from commercial laissez-faire.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In On Crimes and Punishments (1764), Cesare Beccaria applied Enlightenment reason to European criminal justice. Which legal reform did his influential treatise demand?',
    answer: 'Proportional, public punishments aimed at deterrence while abolishing judicial torture and the death penalty',
    distractors: [
      'Restoring medieval trial by ordeal so divine providence could settle felony verdicts',
      'Imposing harsher secret interrogations and hereditary noble immunity from criminal courts',
      'Transferring all criminal prosecution from secular courts back to local ecclesiastical tribunals',
    ],
    rationale: 'Beccaria argued that cruel, arbitrary punishments violated the social contract and failed to deter crime; his utilitarian case for predictable laws and ending torture influenced reforms in Tuscany, Austria, Prussia, and the early United States.',
    wrongReasons: [
      'Enlightenment jurisprudence rejected superstitious ordeals in favor of rational evidence and codified statutes.',
      'Beccaria attacked secret torture and arbitrary aristocratic privileges in criminal sentencing.',
      'Enlightenment legal theorists sought secular, uniform civil codes rather than reviving clerical jurisdiction.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Between 1700 and 1800, Europe population climbed rapidly from roughly 120 million to nearly 190 million. Which combination of developments best explains this eighteenth-century demographic surge?',
    answer: 'Disappearance of bubonic plague, improved crop yields, and better transport reduced famine mortality',
    distractors: [
      'Widespread hospital antibiotics and penicillin cured all bacterial infections by 1740',
      'European marriages shifted to age fifteen across the continent as feudal serfdom vanished everywhere',
      'Complete cessation of European warfare between 1700 and 1800 eliminated military casualties',
    ],
    rationale: 'Declining mortality—driven by the retreat of plague, Agricultural Revolution innovations (crop rotation, turnips, clover, potatoes), and improved roads/canals easing localized shortages—outweighed modest birth-rate shifts.',
    wrongReasons: [
      'antibiotics like penicillin were twentieth-century discoveries; even Jenner smallpox vaccine appeared only in 1796.',
      'Western European marriage patterns remained relatively late (mid-to-late twenties) to establish independent households.',
      'the eighteenth century saw major conflicts including the War of the Austrian Succession and Seven Years War.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the eighteenth-century English Agricultural Revolution—exemplified by Norfolk four-course crop rotation and parliamentary Enclosure Acts—transform rural society?',
    answer: 'It eliminated fallow fields and raised food output while displacing smallholders into wage labor',
    distractors: [
      'It divided large estates into medieval open-field strips guaranteed permanently to landless cottagers',
      'It abandoned livestock breeding to focus solely on importing grain from Spanish colonies',
      'It reduced agricultural productivity so severely that Britain remained unable to feed urban workers',
    ],
    rationale: 'Planting nitrogen-fixing clover and turnips nourished larger herds and ended empty fallow cycles, while fencing common pastures consolidated commercial farms, raising yields yet stripping poorer cottagers of grazing rights.',
    wrongReasons: [
      'enclosure explicitly dismantled medieval open-field strips and common grazing rights rather than preserving them.',
      'fodder crops like turnips enabled year-round selective livestock breeding rather than abandoning herds.',
      'rising agricultural productivity freed labor and food surpluses that helped sustain Britain early urbanization.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Parisian salons hosted by figures like Madame Geoffrin and Julie de Lespinasse, alongside London coffeehouses and reading clubs, prove vital to the Enlightenment?',
    answer: 'They forged a cross-class public sphere where ideas circulated outside direct royal or church control',
    distractors: [
      'They served as official royal tribunals authorized to imprison authors who criticized taxation',
      'They admitted only hereditary dukes and excluded middle-class writers, scientists, and women hosts',
      'They rejected printed newspapers and Denis Diderot Encyclopedia in favor of oral Latin sermons',
    ],
    rationale: 'Salons, coffeehouses, Masonic lodges, and lending libraries created sociability spaces where aristocrats, bourgeois intellectuals, and female salonnières debated science, reform, and Diderot Encyclopedia, giving rise to "public opinion."',
    wrongReasons: [
      'salons and coffeehouses fostered independent critical discussion rather than functioning as state censorship courts.',
      'elite women organized and moderated major Parisian salons, bringing bourgeois philosophes into dialogue with nobles.',
      'periodicals, pamphlets, and the multi-volume Encyclopedia formed the lifeblood of Enlightenment print culture.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did the artistic shift from aristocratic Rococo (e.g., Jean-Honore Fragonard) to late-eighteenth-century Neoclassicism (e.g., Jacques-Louis David) mirror changing Enlightenment values?',
    answer: 'Neoclassicism replaced playful courtly ornament with austere Roman civic virtue and moral duty',
    distractors: [
      'Neoclassicism rejected Greek and Roman antiquity in favor of misty medieval gothic ruins',
      'Rococo paintings celebrated austere republican sacrifice while Neoclassicism glorified pastel courtship',
      'Both styles outlawed historical scenes and focused strictly on abstract geometric color fields',
    ],
    rationale: 'As critics attacked courtly decadence, Neoclassical painters like David (Oath of the Horatii, 1784) evoked classical symmetry, stoic patriotism, and civic sacrifice—visualizing the moral ideals that soon resonated in revolutionary France.',
    wrongReasons: [
      'celebrating misty medieval ruins belonged to nineteenth-century Romanticism, whereas Neoclassicism revered Greco-Roman antiquity.',
      'that reverses the two styles: Fragonard Rococo depicted aristocratic leisure while David Neoclassicism exalted civic duty.',
      'both styles relied on representational figurative painting rather than twentieth-century geometric abstraction.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Frederick II of Prussia, Catherine II of Russia, and Joseph II of Austria all corresponded with philosophes and issued legal or religious reforms. What fundamental limit characterized "Enlightened Absolutism"?',
    answer: 'Rulers rarely sacrificed royal autocracy or noble privileges needed to sustain armies and fiscal power',
    distractors: [
      'All three monarchs surrendered power voluntarily to elected democratic assemblies before 1785',
      'None of the three rulers enacted any religious toleration, school expansion, or legal codification',
      'Catherine II abolished Russian serfdom completely after Pugachev Rebellion while Frederick freed Prussian serfs',
    ],
    rationale: 'Enlightened despots selectively adopted rational administration, limited toleration, and legal codification to strengthen state efficiency, yet backed down whenever reform threatened royal power or noble support—as when Catherine expanded serfdom after Pugachev Rebellion and nobles rolled back Joseph II decrees.',
    wrongReasons: [
      'none of the Eastern absolutist monarchs adopted constitutional parliaments or democratic assemblies.',
      'all three enacted concrete reforms in education, torture abolition, or toleration (e.g., Joseph II Patent of Toleration).',
      'Pugachev Rebellion pushed Catherine II to grant the 1785 Charter of the Nobility, deepening rather than ending serfdom.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which evaluation best captures the causal connection between the Scientific Revolution (c. 1543-1687) and the eighteenth-century Enlightenment?',
    answer: 'Confidence that reason uncovered natural physical laws inspired philosophes to seek rational social and political laws',
    distractors: [
      'Enlightenment writers dismissed Newton physics as superstitious and urged a return to scholastic authority',
      'Scientific discoveries automatically abolished slavery, serfdom, and absolutism across Europe by 1750',
      'The Enlightenment rejected empirical observation entirely and relied strictly on mystical revelation',
    ],
    rationale: 'Thinkers such as Voltaire, Locke, Montesquieu, and Adam Smith extrapolated Newtonian natural law into human affairs, arguing that empirical scrutiny and natural rights could reform government, economics, and justice—even though entrenched hierarchies resisted rapid change.',
    wrongReasons: [
      'Enlightenment intellectuals revered Newton as the supreme emblem of human reason and popularized his mechanics widely.',
      'Atlantic slavery, eastern serfdom, and absolute monarchy persisted powerfully throughout the eighteenth century.',
      'Enlightenment thinkers prized empirical evidence and skeptical reason rather than unexamined mystical authority.',
    ],
  },

  // ===================== UNIT 5: CONFLICT, CRISIS & REACTION (13 items) =====================
  {
    unit: 5, topicId: '5.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the War of the Austrian Succession (1740-1748) and the Diplomatic Revolution of 1756 transform eighteenth-century European geopolitics?',
    answer: 'Prussia seizure of Silesia drove longtime rivals Habsburg Austria and Bourbon France into an alliance',
    distractors: [
      'Britain and France forged a permanent military union to partition North America with Prussia',
      'Austria willingly ceded Silesia and Bohemia to Prussia to create a unified German empire in 1748',
      'Russia withdrew permanently from European diplomacy to focus exclusively on Pacific exploration',
    ],
    rationale: 'Frederick the Great surprise seizure of rich Austrian Silesia in 1740 elevated Prussia to great-power rank, prompting Austria to abandon Britain and ally with traditional enemy France (and Russia) while Britain aligned with Prussia in 1756.',
    wrongReasons: [
      'Britain and France remained fierce global rivals throughout the eighteenth century, fighting on opposite sides in 1756-1763.',
      'Maria Theresa fought bitterly to recover Silesia and resisted Prussian expansion across Central Europe.',
      'Russia intervened actively in the Seven Years War, nearly defeating Frederick II before Tsar Peter III withdrew in 1762.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the eighteenth-century expansion of Atlantic plantation markets—supplying sugar, coffee, tobacco, and rum—reshape European consumer culture and coastal economies?',
    answer: 'Imported colonial staples became everyday urban goods while enriching Atlantic ports and financial networks',
    distractors: [
      'Colonial staples remained strictly forbidden to anyone outside royal palaces until 1850',
      'Surging Atlantic trade impoverished Bristol, Liverpool, Bordeaux, and Nantes compared to Venice',
      'European consumption of sugar and coffee vanished because mercantilists outlawed colonial imports',
    ],
    rationale: 'Enslaved plantation labor drove down prices of sugar, coffee, tea, and tobacco, fueling an eighteenth-century "consumer revolution" across Western European cities and shifting commercial vitality to Atlantic ports like Liverpool and Bordeaux.',
    wrongReasons: [
      'urban middling classes and even working households increasingly bought colonial tea, sugar, and tobacco by the late 1700s.',
      'Atlantic port cities boomed rapidly while older Mediterranean commercial hubs lost relative market share.',
      'mercantilist empires actively promoted colonial staple production to capture customs revenue and re-export profits.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What decisive geopolitical outcome of the Seven Years’ War (Treaty of Paris, 1763) confirmed Britain’s global commercial ascendancy—yet created new fiscal burdens for both Britain and France?',
    answer: 'Britain won Canada and curbed French power in India while both crowns faced massive war debts',
    distractors: [
      'France annexed British Bengal and Canada while eliminating all Bourbon sovereign debt permanently',
      'Spain acquired all of British North America and closed the Atlantic to English shipping',
      'Prussia conquered London and dissolved the Bank of England to pay Austrian reparations',
    ],
    rationale: 'Britain’s superior naval power and Bank of England credit won decisive colonial dominance in North America and India in 1763, but servicing enormous war debts triggered colonial tax clashes for Britain and deepened France’s insolvency.',
    wrongReasons: [
      'France lost Canada to Britain and saw its power in India curbed while accumulating severe royal fiscal deficits.',
      'Spain ceded Florida to Britain (receiving Louisiana from France) rather than seizing British North America.',
      'Prussia was Britain’s continental ally in the Seven Years’ War and fought to retain Silesia.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'HTS4', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did King Louis XVI convene the Estates-General in May 1789 for the first time since 1614?',
    answer: 'Noble resistance in the parlements blocked new land taxes needed to avert royal bankruptcy',
    distractors: [
      'Louis XVI sought to celebrate France victory over Britain in the Seven Years War',
      'Peasant armies had already captured Versailles and forced the king to adopt universal socialism',
      'Napoleon Bonaparte demanded an immediate constitutional referendum to crown himself emperor',
    ],
    rationale: 'Mounting deficits from France intervention in the American Revolution—worsened by harvest failures and tax exemptions for the First and Second Estates—left Louis XVI unable to pass fiscal reform without summoning the Estates-General.',
    wrongReasons: [
      'France had lost the Seven Years War in 1763; it was subsequent debt from aiding the American Revolution that broke the treasury.',
      'the Women March on Versailles occurred in October 1789, months after the Estates-General opened in May.',
      'Napoleon was still a young artillery officer in 1789 and did not seize power until 1799.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In August 1789, the French National Assembly issued the Declaration of the Rights of Man and of the Citizen. How did Olympe de Gouges challenge that document in 1791?',
    answer: 'She published a parallel Declaration of the Rights of Woman demanding equal legal and political citizenship',
    distractors: [
      'She demanded restoration of feudal manorial dues and tax exemptions for the French nobility',
      'She argued that women should be excluded permanently from property inheritance and public speech',
      'She petitioned Austrian Emperor Leopold II to invade Paris and restore absolute royal censorship',
    ],
    rationale: 'Exposing the gap between universal natural-rights rhetoric and male-only citizenship, Olympe de Gouges demanded female equality in law, property, and office—a stance for which the radical Jacobin regime later guillotined her in 1793.',
    wrongReasons: [
      'de Gouges championed expanded revolutionary rights rather than aristocratic feudal privileges.',
      'she explicitly argued that women possessed the same natural rights as men to speak, own property, and participate in civic life.',
      'de Gouges addressed her manifesto to French citizens and Marie Antoinette rather than calling for foreign absolutist invasion.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why did the Civil Constitution of the Clergy (1790) mark a critical turning point that fractured support for the early moderate French Revolution?',
    answer: 'Requiring elected, state-salaried priests to swear civic oaths alienated devout peasants and Pope Pius VI',
    distractors: [
      'Returning confiscated monastic estates to bishops bankrupted the revolutionary assignat currency',
      'Outlawing Catholicism immediately in 1790 forced the National Assembly to flee to London',
      'Granting the pope veto power over French laws provoked an immediate British naval invasion',
    ],
    rationale: 'Subordinating the Catholic Church to the revolutionary state split clergy into "juring" and "refractory" priests, driving many rural Catholics into counterrevolutionary resistance (such as the Vendee) and convincing Louis XVI to attempt flight.',
    wrongReasons: [
      'the Assembly actually confiscated and sold church lands to back assignat paper currency rather than returning them.',
      'radical de-Christianization came later during 1793-1794; the 1790 law reorganized the Catholic Church under state control.',
      'the law stripped Rome of authority over French episcopal appointments rather than granting papal veto rights.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What immediate combination of external and domestic pressures led the Committee of Public Safety under Maximilien Robespierre to institute the Reign of Terror and the levee en masse in 1793-1794?',
    answer: 'Foreign coalition invasions, counterrevolutionary uprisings, and urban sans-culottes inflation pressures',
    distractors: [
      'A decade of uninterrupted peace and abundant harvests across every province of France',
      'British parliamentary decrees ordering France to execute Girondin deputies in Paris',
      'Agreement among all European monarchs to recognize the French Republic and end tariffs',
    ],
    rationale: 'Facing invading Austrian, Prussian, and British forces alongside Vendee royalist revolts and bread riots, Jacobins mobilized a million-man citizen army (levee en masse), imposed wage/price caps (Law of the Maximum), and used revolutionary tribunals to crush perceived enemies.',
    wrongReasons: [
      '1793 was a moment of acute wartime emergency, severe grain shortages, and civil war rather than calm prosperity.',
      'Britain fought against the French Republic and condemned Jacobin executions rather than ordering them.',
      'European monarchies formed the First Coalition to contain and roll back the French Revolution.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the French Revolution directly catalyze the Haitian Revolution (1791-1804) in France wealthiest Caribbean colony, Saint-Domingue?',
    answer: 'Natural-rights ideals and metropolitan upheaval sparked enslaved uprisings led by Toussaint Louverture toward independence',
    distractors: [
      'The National Assembly immediately granted Saint-Domingue planters permanent immunity from all French laws',
      'Toussaint Louverture restored absolute Bourbon monarchy in Paris after invading Brittany in 1794',
      'French revolutionaries voluntarily emancipated every colony in 1789 without any Caribbean resistance',
    ],
    rationale: 'Clashes among white planters, free people of color, and revolutionary declarations created an opening for enslaved people in Saint-Domingue to rise up in 1791, forcing the Jacobin Convention to abolish slavery in 1794 and ultimately defeating Napoleon reconquest army in 1804.',
    wrongReasons: [
      'disputes over metropolitan decrees and rights for free people of color fractured colonial planter authority.',
      'Louverture fought in Saint-Domingue against Spanish, British, and later Napoleonic forces, never invading Brittany.',
      'emancipation in 1794 came only after massive armed resistance by enslaved Haitians forced France hand.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Why do historians frequently describe the Napoleonic Civil Code (1804) as both preserving and curtailing core ideals of the 1789 French Revolution?',
    answer: 'It guaranteed legal equality and property rights for men while restoring patriarchal limits on women',
    distractors: [
      'It restored feudal serfdom and noble tax exemptions while granting women full parliamentary voting rights',
      'It abolished private property completely while allowing unrestricted press freedom against Napoleon',
      'It applied exclusively inside Paris and left medieval provincial customs intact across France',
    ],
    rationale: 'The Civil Code permanently abolished feudal privileges, affirmed religious toleration, and secured meritocratic legal equality and private property for men, yet curtailed revolutionary gains in divorce and placed married women under strict legal subordination to husbands.',
    wrongReasons: [
      'Napoleon permanently ended feudal dues and noble tax immunity while restricting—not expanding—women legal rights.',
      'the Code staunchly protected bourgeois private property while Napoleon regime heavily censored opposition newspapers.',
      'one of the Code greatest achievements was unifying France under one rational nationwide legal system.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Napoleon Continental System (1806) and his occupation of Spain and German states unintentionally hasten his own downfall?',
    answer: 'Trade disruption provoked smuggling and Russian defiance while French rule ignited anti-French nationalism',
    distractors: [
      'The boycott bankrupted Britain by 1808 and persuaded Spain to surrender its overseas fleet willingly',
      'German and Spanish subjects celebrated French conscription and begged to remain annexed permanently',
      'Britain abolished its Royal Navy in 1807 to comply with Napoleon Berlin and Milan Decrees',
    ],
    rationale: 'Unable to invade Britain after Trafalgar (1805), Napoleon attempted an economic blockade that hurt continental merchants, triggered the draining Peninsular guerrilla war in Spain, provoked Tsar Alexander I break leading to the disastrous 1812 Russian invasion, and awakened German and Spanish nationalism.',
    wrongReasons: [
      'Britain bypassed the boycott via smuggling and colonial trade while Spanish guerrillas bled French armies relentlessly.',
      'French taxation, conscription, and dynastic imposition sparked fierce nationalist resentment across Spain and Germany.',
      'the Royal Navy ruled the seas after Trafalgar and imposed its own counter-blockade (Orders in Council).',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Guided by Austrian Foreign Minister Klemens von Metternich, how did the Congress of Vienna (1814-1815) seek to prevent future continent-wide revolutionary wars?',
    answer: 'By restoring legitimate dynasties, surrounding France with buffer states, and establishing great-power diplomacy',
    distractors: [
      'By carving France into five weak republics and granting immediate national independence to Poland and Italy',
      'By imposing crippling war reparations on France that triggered immediate European hyperinflation in 1816',
      'By abolishing all European monarchies in favor of a single democratic European Parliament in Vienna',
    ],
    rationale: 'Vienna architects balanced territorial compensations (creating the Kingdom of the Netherlands and strengthening Prussia on the Rhine), restored Bourbon Louis XVIII without punitive vengeance against France, and launched the Concert of Europe—preserving general great-power peace until the Crimean War.',
    wrongReasons: [
      'Metternich rejected liberal nationalism, keeping Italy divided and placing most of Poland under Russian control.',
      'unlike the harsh 1919 Treaty of Versailles, Vienna treated restored Bourbon France moderately to integrate it into stability.',
      'the Congress defended conservative monarchical legitimacy rather than creating a democratic continental parliament.',
    ],
  },
  {
    unit: 5, topicId: '5.8', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did Romantic painters and writers—such as Caspar David Friedrich, Eugene Delacroix, and Mary Shelley—react against both Enlightenment rationalism and early industrial mechanization?',
    answer: 'They exalted raw emotion, untamed nature, medieval folklore, and individual creative imagination',
    distractors: [
      'They insisted that artistic value could be proven only through Newtonian mathematical formulas',
      'They celebrated factory smoke and rigid urban schedules as humanity highest spiritual triumph',
      'They rejected national folk traditions in favor of copying classical Roman marble columns strictly',
    ],
    rationale: 'Romantics countered cool Neoclassical order and soulless industrial calculation by glorifying sublime landscapes, intense personal feeling, Gothic heritage, national folk tales (Brothers Grimm), and heroic passion—seen in Delacroix Liberty Leading the People and Shelley Frankenstein warning against unchecked science.',
    wrongReasons: [
      'reducing life to mechanistic calculation was precisely what Romanticism rebelled against.',
      'Romantics like William Blake ("dark Satanic Mills") mourned industrial pollution and championed unspoiled nature.',
      'imitating strict Greco-Roman marble balance belonged to Neoclassicism, whereas Romantics prized folk heritage and passion.',
    ],
  },
  {
    unit: 5, topicId: '5.9', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Evaluating continuity and change in European states between 1648 and 1815, which claim is best supported by historical evidence?',
    answer: 'Monarchies returned in 1815, yet legal equality, nationalism, and secular citizenship permanently transformed politics',
    distractors: [
      'The Congress of Vienna completely erased every legal and ideological legacy of the French Revolution',
      'Every European state west of Russia had become a universal-suffrage republic by 1815',
      'Neither the Enlightenment nor Napoleonic warfare altered European borders, laws, or military recruitment',
    ],
    rationale: 'Although conservative crowns regained thrones in 1815, Napoleon dismantling of the Holy Roman Empire, spread of civil law codes, abolition of western feudalism, and rise of mass citizen-nationalism permanently prevented a true return to pre-1789 Old Regime norms.',
    wrongReasons: [
      'even restored Bourbons kept constitutional charters and civil-code property settlements rather than reviving full feudalism.',
      'conservative monarchies dominated Europe in 1815; republics remained rare and suffrage stayed narrowly restricted.',
      'the era redrew Germany from 300+ territories into 39 states, modernized law codes, and introduced mass conscription.',
    ],
  },
];

module.exports = { APEURO_ITEMS_DEEPENING_U1_U5 };

#!/usr/bin/env node
'use strict';

// Native AP European History chapters (9 units x 3 navigable sections = 27 sections),
// 27 warning-free inline knowledge checks (balanced [7,7,7,6], zero lexical leakage,
// zero asymmetric extremes, key < longest distractor -> 0% tied-or-longer, rationale >= 100 chars),
// and 9 accessible 4-node historical concept-flow diagrams.

const APEURO_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Between c. 1450 and c. 1648, classical humanism, movable-type printing, centralizing New Monarchies, and Atlantic maritime expansion shifted Europe\'s cultural and economic gravity from the Mediterranean toward global oceanic networks.',
    objective: 'Analyze how Renaissance humanism, printing, state consolidation, and overseas exploration interacted to reshape European society and global exchange.',
    sections: [
      {
        heading: 'Italian and Northern Humanism and the Printing Revolution',
        content: 'Prosperous Italian city-states such as Florence and Venice funded classical scholarship, civic humanism, and naturalistic art grounded in geometric perspective. North of the Alps, Christian humanists including Desiderius Erasmus and Thomas More united philology with biblical study to critique clerical abuse and social injustice. Johannes Gutenberg\'s movable-type printing press (c. 1450) dramatically lowered book costs, standardized vernacular languages, and accelerated scholarly and religious debate across Europe.',
        keyTerms: ['civic humanism', 'Christian humanism', 'philology', 'movable-type printing', 'vernacular literacy'],
        examples: [
          'Lorenzo Valla used Latin philology in 1440 to prove the medieval Donation of Constantine was a forgery.',
          'Niccolo Machiavelli\'s The Prince (1513) urged pragmatic statecraft amid foreign invasions of fractured Italian city-states.',
          'Northern oil painters like Jan van Eyck and Pieter Bruegel captured minute domestic and peasant detail.',
        ],
        nonExamples: [
          'Treating Italian Renaissance humanists as secular atheists rather than devout Christians reviving classical eloquence.',
          'Assuming Gutenberg\'s press let monarchs censor dissenting ideas easily instead of multiplying underground pamphlets.',
          'Equating Northern Christian humanism with rejection of classical Greek and Latin scholarship.',
        ],
        misconception: 'Students often assume the Renaissance broke abruptly with Christianity; both Italian and Northern humanists remained overwhelmingly Christian while applying critical classical methods to civic and spiritual life.',
        dataRows: [
          ['Machiavelli writes The Prince (1513) during Italian Wars.', 'Separates pragmatic political survival from idealized medieval ethics.', 'That Machiavelli wrote inside a peaceful unified Italian kingdom.'],
          ['Erasmus publishes critical Greek New Testament (1516).', 'Equips reformers to compare church practices against early scripture.', 'That Erasmus sought to destroy the Catholic Church permanently.'],
          ['Printing presses spread to over 200 European cities by 1500.', 'Speeds vernacular standardization and makes censorship far harder.', 'That peasant populations instantly achieved universal literacy.'],
        ],
        retrieval: [
          'Contrast Italian civic humanism with Northern Christian humanism using two named scholars.',
          'Explain how Lorenzo Valla\'s philological method challenged institutional claims.',
          'Identify three structural effects of movable-type printing on European culture.',
          'Describe the historical context shaping Machiavelli\'s pragmatic advice to princes.',
        ],
        transfer: 'On Unit 1 sourcing items, check whether an author wrote in fractured Italian courts, northern clerical circles, or print-driven urban markets.',
        check: {
          prompt: 'How did Northern Christian humanists such as Erasmus and More differ from many Florentine civic humanists?',
          choices: [
            'They applied classical philology primarily to moral and church renewal',
            'They rejected ancient Greek grammar and Latin texts as harmful pagan traditions',
            'They urged Italian merchant republics to conquer northern territories by force',
            'They opposed printing bilingual scripture editions for educated urban lay audiences',
          ],
          answerIndex: 0,
          rationale: 'While sharing classical textual methods with Italian scholars, Northern Christian humanists centered philology on early scripture and church reform.',
        },
      },
      {
        heading: 'New Monarchies and Maritime Exploration Rivalries',
        content: 'Across western Europe, New Monarchs—Ferdinand and Isabella in Spain, Henry VII in England, and Louis XI and Francis I in France—curbed feudal noble armies, built royal tax and judicial systems, and gained leverage over national churches. Simultaneously, maritime technologies adapted from Islamic and Indian Ocean networks (compass, astrolabe, lateen sails, caravels) enabled Iberian, then Dutch, English, and French rivals to bypass Ottoman-Venetian spice middlemen and build oceanic empires.',
        keyTerms: ['New Monarchies', 'Concordat of Bologna', 'caravel and astrolabe', 'Treaty of Tordesillas', 'joint-stock company'],
        examples: [
          'Ferdinand and Isabella used the crown-controlled Spanish Inquisition and 1492 expulsions to enforce dynastic unity.',
          'The 1516 Concordat of Bologna gave French kings bishop-appointment power while keeping France Catholic.',
          'The Dutch East India Company (VOC) pooled private joint-stock capital to seize Asian spice monopolies.',
        ],
        nonExamples: [
          'Confusing 15th-century New Monarchs with 17th-century absolute monarchs who commanded vastly larger standing armies.',
          'Believing Europe invented the magnetic compass and astrolabe independently of Eurasian exchange.',
          'Assuming the 1494 Treaty of Tordesillas stopped England, France, and the Dutch Republic from contesting overseas claims.',
        ],
        misconception: 'Learners sometimes credit Atlantic exploration purely to curiosity; fiscal competition, Ottoman-Venetian spice monopolies, and state-backed charters drove oceanic expansion.',
        dataRows: [
          ['Henry VII uses the Court of Star Chamber in England.', 'Restrains unruly noble factions without relying on feudal levies.', 'That Star Chamber functioned as an elected democratic parliament.'],
          ['Portugal charts West Africa and rounds the Cape (1488-1498).', 'Establishes direct maritime access to Indian Ocean spice markets.', 'That Portugal dismantled all royal trade controls for free trade.'],
          ['Treaty of Tordesillas (1494) splits Atlantic spheres.', 'Reduces Spain-Portugal war while excluding rival northern states.', 'That Tordesillas divided Africa equally among Britain and France.'],
        ],
        retrieval: [
          'Name three institutional tools New Monarchs used to weaken autonomous feudal nobles.',
          'Explain why the Concordat of Bologna reduced French royal incentives to turn Protestant.',
          'List four navigational technologies that made open-ocean Atlantic voyages viable.',
          'Compare Portugal\'s crown trading-post empire with the Dutch joint-stock VOC.',
        ],
        transfer: 'Whenever an MCQ asks why a 1500s monarch backed explorers or church concordats, look for fiscal revenue and dynastic competition.',
        check: {
          prompt: 'Why did the Concordat of Bologna (1516) strengthen French royal authority on the eve of the Reformation?',
          choices: [
            'It let the crown nominate high clergy while keeping papal ties',
            'It transferred all French regional land taxes directly to papal officials in Rome',
            'It established Lutheran parishes across southern France to weaken noble dukes',
            'It abolished France\'s Estates-General and replaced courts with Venetian senates',
          ],
          answerIndex: 0,
          rationale: 'Securing control over French ecclesiastical appointments gave Francis I immense patronage and revenue without needing to break away from Rome.',
        },
      },
      {
        heading: 'Columbian Exchange, Coerced Labor, and the Commercial Revolution',
        content: 'Sustained Atlantic contact unleashed the Columbian Exchange: Afro-Eurasian pathogens such as smallpox devastated Indigenous American populations, while New World crops like potatoes and maize gradually expanded European diets. To exploit American silver mines (Potosi mita) and Caribbean/Brazilian sugar plantations, European empires entrenched coerced Indigenous labor and massively expanded the brutal transatlantic African slave trade. At home, bullion inflows and population growth fueled the Price Revolution, double-entry banking, rural cottage industry, and a westward commercial shift to Atlantic ports.',
        keyTerms: ['Columbian Exchange', 'encomienda and mita', 'transatlantic slave trade', 'Price Revolution', 'Commercial Revolution'],
        examples: [
          'Bartolome de las Casas challenged Juan Gines de Sepulveda at the 1550 Valladolid Debate over Indigenous rights.',
          'Double-entry bookkeeping, marine insurance, and the Bank of Amsterdam lowered risk and pooled commercial capital.',
          'Rising 16th-century prices enriched market merchants while squeezing urban wage earners and fixed-rent landlords.',
        ],
        nonExamples: [
          'Reversing the biological direction of the Columbian Exchange (horses came from Eurasia; potatoes from the Andes).',
          'Assuming American silver cured Spanish royal debt—Philip II declared bankruptcy repeatedly despite Potosi bullion.',
          'Thinking serfdom disappeared uniformly across Europe; Eastern Europe actually tightened a "second serfdom."',
        ],
        misconception: 'Students often blame the 16th-century Price Revolution solely on American silver; rising European population chasing inelastic grain supplies also drove sustained inflation.',
        dataRows: [
          ['Smallpox hits Americas while potatoes enter European farms.', 'Devastates Indigenous societies while expanding European caloric security.', 'That Old World diseases came from Peru to halve European cities.'],
          ['Sugar plantations boom in Brazil and the Caribbean.', 'Drives massive forced deportation of enslaved West/Central Africans.', 'That planters relied mainly on high-wage free European farmhands.'],
          ['Merchants adopt rural putting-out spinning outside towns.', 'Bypasses rigid urban craft guilds to lower textile labor costs.', 'That steam factories already dominated English wool weaving by 1580.'],
        ],
        retrieval: [
          'Give two biological transfers moving from Afro-Eurasia to the Americas and two moving in reverse.',
          'Explain why Indigenous demographic collapse accelerated the transatlantic African slave trade.',
          'Identify which European social groups gained and lost during the 16th-century Price Revolution.',
          'Describe how Atlantic ports eclipsed Venice and Genoa between 1450 and 1648.',
        ],
        transfer: 'On causation essays for Unit 1, connect overseas bullion and crops directly back to European inflation, banking, and state rivalry.',
        check: {
          prompt: 'How did the 16th-century Price Revolution redistribute economic pressure across western European groups?',
          choices: [
            'Commercial merchants gained while fixed-rent lords and wage earners struggled',
            'Falling bread costs doubled purchasing power for landless urban artisans rapidly',
            'Spanish silver inflows eliminated royal borrowing and deficits in Madrid smoothly',
            'Inflation stayed confined within Italian harbors without affecting France or England',
          ],
          answerIndex: 0,
          rationale: 'Sustained inflation outpaced urban wages and eroded landlords locked into fixed customary leases while rewarding agile merchants and market-oriented farmers.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Martin Luther\'s 1517 protest shattered Western Christian unity, spawning Lutheran, Reformed, Anglican, and Anabaptist movements alongside Catholic renewal, devastating Wars of Religion, social shifts, and Mannerist/Baroque art.',
    objective: 'Explain the religious, political, social, and artistic causes and consequences of the Protestant and Catholic Reformations through 1648.',
    sections: [
      {
        heading: 'Luther, Calvin, Henry VIII, and Radical Reform Movements',
        content: 'Outrage over simony, pluralism, clerical absenteeism, and indulgence sales set the stage for Martin Luther\'s Ninety-Five Theses (1517) affirming salvation by faith alone (sola fide), biblical authority (sola scriptura), and the priesthood of all believers. Decentralized German politics protected Lutheranism through the Peace of Augsburg (1555). Meanwhile, John Calvin established disciplined predestinarian governance in Geneva, Henry VIII initiated England\'s break with Rome over dynastic succession, and radical Anabaptists drew persecution from all sides for rejecting infant baptism and state churches.',
        keyTerms: ['sola fide and sola scriptura', 'Peace of Augsburg', 'predestination', 'Act of Supremacy (1534)', 'Anabaptists'],
        examples: [
          'During the 1524-1525 German Peasants\' War, Luther backed territorial princes, distinguishing spiritual liberty from social revolt.',
          'Geneva\'s Consistory enforced strict moral discipline under Calvin\'s Reformed theology.',
          'Precursors John Wycliffe and Jan Hus anticipated vernacular scripture and critiques of papal wealth over a century earlier.',
        ],
        nonExamples: [
          'Thinking the Peace of Augsburg (1555) granted individual religious freedom or included Calvinists—it empowered princes to choose Catholic or Lutheran only.',
          'Assuming Henry VIII broke with Rome primarily because he adopted Lutheran theology; dynastic succession drove the initial 1534 breach.',
          'Confusing Lutheran support for secular princes with Anabaptist separation of church and state.',
        ],
        misconception: 'Students frequently conflate Lutheranism and Calvinism; remember Luther emphasized faith alone and princely order, whereas Calvin stressed absolute divine sovereignty, predestination, and godly civic consistories.',
        dataRows: [
          ['Luther condemns German Peasants\' War (1525).', 'Protects princely patronage while narrowing social radicalism.', 'That Luther backed armed peasant abolition of serfdom.'],
          ['Peace of Augsburg (1555) sets cuius regio, eius religio.', 'Halts early German wars yet omits Calvinists and Anabaptists.', 'That German peasants gained personal freedom of worship.'],
          ['Anabaptists reject infant baptism and civic oaths.', 'Alarms both Catholic and Protestant rulers equating faith with loyalty.', 'That Anabaptists sought higher papal taxes in imperial towns.'],
        ],
        retrieval: [
          'List four late-medieval clerical abuses that prepared the ground for 1517.',
          'Compare the origins and doctrines of Lutheranism, Calvinism, and Anglicanism.',
          'Explain why Luther rejected the German Peasants\' War despite peasants citing his writings.',
          'State the exact scope and major omissions of the 1555 Peace of Augsburg.',
        ],
        transfer: 'On Unit 2 comparison items, separate doctrinal triggers (faith, predestination, baptism) from political incentives (princely autonomy, royal succession, church lands).',
        check: {
          prompt: 'Which settlement principle did the 1555 Peace of Augsburg enact within the Holy Roman Empire?',
          choices: [
            'Territorial rulers selected either Catholicism or Lutheranism for subjects',
            'Ordinary villagers gained legal protection to practice Calvinism or Anabaptism',
            'Emperor Charles V unified all German duchies under Roman Catholic bishops',
            'Imperial assemblies transferred monastic estates permanently to Vatican treasuries',
          ],
          answerIndex: 0,
          rationale: 'Augsburg legalized Lutheranism via cuius regio, eius religio—empowering princes rather than individuals and excluding Calvinists until 1648.',
        },
      },
      {
        heading: 'The Catholic Reformation and Europe\'s Wars of Religion',
        content: 'Responding vigorously to Protestantism, the Council of Trent (1545-1563) reaffirmed Catholic doctrine (faith plus good works, seven sacraments, papal authority) while banning indulgence sales and mandating diocesan seminaries. The Jesuits expanded Catholic schools and global missions while the Index and Inquisition policed print orthodoxy. Confessional divisions fused with dynastic rivalry in the French Wars of Religion—settled by politique Henry IV\'s Edict of Nantes (1598)—the Dutch Revolt against Philip II\'s Spain, and the cataclysmic Thirty Years\' War (1618-1648), whose Peace of Westphalia confirmed state sovereignty and Calvinist legality.',
        keyTerms: ['Council of Trent', 'Society of Jesus (Jesuits)', 'Edict of Nantes', 'politique', 'Peace of Westphalia (1648)'],
        examples: [
          'Catholic France under Cardinal Richelieu financed Lutheran Sweden against Catholic Habsburgs in the Thirty Years\' War.',
          'Ignatius of Loyola\'s Jesuits founded elite humanist colleges in Europe and missions across Brazil, India, and Japan.',
          'The Peace of Westphalia recognized Dutch and Swiss independence and weakened Habsburg centralization in Germany.',
        ],
        nonExamples: [
          'Describing the Council of Trent as compromising on doctrine to merge with Lutherans; it reformed discipline while standing firm on dogma.',
          'Assuming the Thirty Years\' War stayed purely religious—its French phase demonstrated raison d\'etat overriding shared confession.',
          'Believing the Edict of Nantes established modern secular separation of church and state rather than a royal toleration grant.',
        ],
        misconception: 'Learners sometimes think Catholic renewal was purely reactive censorship; orders like the Ursulines, Teresa of Avila\'s Carmelites, and Jesuits also represented genuine spiritual revitalization.',
        dataRows: [
          ['Council of Trent (1545-1563) sets seminaries and dogma.', 'Reforms clerical corruption while sharpening Catholic-Protestant lines.', 'That Trent adopted vernacular Masses and justification by faith alone.'],
          ['Henry IV converts and issues Edict of Nantes (1598).', 'Restores French royal peace via pragmatic politique compromise.', 'That Henry IV partitioned France into two separate republics.'],
          ['Richelieu backs Protestant Sweden against Habsburgs (1630s).', 'Proves balance-of-power statecraft trumped shared Catholic identity.', 'That Catholic powers remained tightly allied throughout the war.'],
        ],
        retrieval: [
          'Contrast what the Council of Trent changed with what it refused to change.',
          'Explain why King Henry IV of France is the classic example of a politique.',
          'Trace how the Thirty Years\' War shifted from Bohemian religious revolt to Habsburg-Bourbon rivalry.',
          'List four lasting outcomes of the 1648 Peace of Westphalia.',
        ],
        transfer: 'When a DBQ or MCQ tests the Thirty Years\' War, always check whether the evidence illustrates confessional zeal (Bohemian/Edict of Restitution) or dynastic statecraft (Richelieu/France).',
        check: {
          prompt: 'Which development during the Thirty Years\' War best demonstrates dynastic statecraft overriding confessional loyalty?',
          choices: [
            'Catholic France subsidized Lutheran Sweden against Catholic Habsburg rivals',
            'Bohemian Protestants threw Catholic envoys from Prague castle windows',
            'Emperor Ferdinand issued decrees reclaiming former monastic estates across Germany',
            'Lutheran printers distributed woodcut pamphlets attacking papal indulgences in Saxony',
          ],
          answerIndex: 0,
          rationale: 'Cardinal Richelieu aligned Catholic France with Protestant Sweden and later fought Spain directly to block Habsburg encirclement.',
        },
      },
      {
        heading: '16th-Century Society, Witchcraft Trials, and Mannerist/Baroque Art',
        content: 'Reformation shifts reshaped family and community life: closing Protestant convents eliminated an avenue of female institutional leadership even as marriage was elevated within enduring patriarchal households. Confessional stress, war, and Little Ice Age crop failures converged to drive peak witchcraft prosecutions (c. 1560-1650), disproportionately targeting older unmarried women, while village customs like Carnival and charivari policed local norms. Visually, uneasy Mannerist distortion (El Greco) yielded to dramatic Catholic Baroque grandeur (Bernini, Rubens) contrasted against intimate, bourgeois Dutch Baroque realism (Rembrandt, Vermeer).',
        keyTerms: ['patriarchal household', 'witchcraft prosecutions', 'charivari and Carnival', 'Mannerism', 'Catholic vs. Dutch Baroque'],
        examples: [
          'El Greco\'s elongated figures and stark lighting expressed 16th-century spiritual tension.',
          'Bernini\'s theatrical sculpture and gilded altars enlisted sensory awe to affirm Catholic Tridentine devotion.',
          'Rembrandt and Vermeer painted quiet domestic interiors and civic guard portraits for Protestant Dutch merchants.',
        ],
        nonExamples: [
          'Assuming Protestant reform granted women ordination or abolished patriarchal legal control over property.',
          'Treating witchcraft trials as a purely medieval phenomenon—their peak occurred in the early modern era (1560-1650).',
          'Lumping austere, domestic Dutch Baroque painting together with papal triumphalist Roman Baroque.',
        ],
        misconception: 'Students often assume Baroque art existed strictly in Catholic countries; while Rome used Baroque theatricality for Counter-Reformation grandeur, Dutch Protestant artists adapted Baroque lighting to quiet bourgeois life.',
        dataRows: [
          ['Protestant realms dissolve convents and clerical celibacy.', 'Dignifies godly marriage yet closes female monastic leadership paths.', 'That Protestant reforms gave women equal civic voting rights.'],
          ['Little Ice Age crop failures coincide with religious strife.', 'Intensifies scapegoating of marginalized older women as witches.', 'That witchcraft prosecutions occurred strictly during medieval calm.'],
          ['Roman Bernini altars vs. Vermeer\'s quiet Dutch interiors.', 'Reflects patronage divide: papal majesty vs. merchant domesticity.', 'That Dutch Reformed churches commissioned huge papal altarpieces.'],
        ],
        retrieval: [
          'Explain both a positive and a limiting effect of the Protestant Reformation on women\'s roles.',
          'Identify three converging historical causes behind the 1560-1650 peak in witchcraft trials.',
          'Distinguish Mannerism visually from High Renaissance harmony.',
          'Compare Catholic Baroque patronage in Rome with Dutch Baroque patronage in Amsterdam.',
        ],
        transfer: 'On visual-source MCQs, match artwork patronage (pope, absolute king, or Dutch merchant) directly to style, scale, and subject matter.',
        check: {
          prompt: 'How did Baroque painting in the Protestant Dutch Republic contrast with Catholic Baroque art in Rome?',
          choices: [
            'Merchant buyers favored intimate domestic realism over grand papal drama',
            'Dutch painters worked exclusively on vast frescoes inside monastic cathedrals',
            'Guilds in Amsterdam outlawed portraits depicting ships, shops, or kitchens',
            'Rembrandt avoided dramatic contrasts of shadow and light in every canvas',
          ],
          answerIndex: 0,
          rationale: 'Because Dutch Reformed churches shunned ornate altarpieces, prosperous urban buyers commissioned realistic portraits, still lifes, and serene everyday interiors.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Amid 17th-century warfare and fiscal crisis, European states diverged into constitutional models (England, Dutch Republic) and absolutist monarchies (France, Prussia, Austria, Russia), underpinned by mercantilism and the Agricultural Revolution.',
    objective: 'Compare constitutionalism and absolutism, evaluate mercantilist and agricultural transformations, and trace shifting balance-of-power geopolitics.',
    sections: [
      {
        heading: 'Constitutionalism in England and the Dutch Golden Age',
        content: 'Fiscal-military pressures forced rulers to renegotiate power with elites. In England, clashes over unparliamentary taxation, royal prerogative, and religion sparked the English Civil War (1642-1649), Oliver Cromwell\'s Protectorate, the 1660 Restoration, and finally the Glorious Revolution (1688) and Bill of Rights (1689) cementing parliamentary supremacy. Across the North Sea, the oligarchic Dutch Republic achieved a commercial Golden Age through efficient shipping, the Bank of Amsterdam, and pragmatic religious toleration until wars with England and France eroded its primacy.',
        keyTerms: ['English Civil War', 'Glorious Revolution (1688)', 'English Bill of Rights', 'Hobbes vs. Locke', 'Dutch Golden Age'],
        examples: [
          'Thomas Hobbes\'s Leviathan (1651) defended absolute order against anarchy; John Locke (1689) defended natural rights and consent.',
          'The Bank of England (1694) let constitutional Britain borrow reliably at low interest to outlast France.',
          'Poland-Lithuania\'s noble liberum veto showed the opposite extreme: decentralization that paralyzed state survival.',
        ],
        nonExamples: [
          'Equating 1689 English constitutionalism with universal modern democracy—voting stayed limited to propertied men.',
          'Confusing Dutch pragmatic toleration with complete civic equality for Catholics and Jews in provincial offices.',
          'Thinking Hobbes argued for divine right of kings—he grounded absolutism in a secular social contract for security.',
        ],
        misconception: 'Students often confuse Hobbes and Locke because both used social-contract language; Hobbes concluded humans need an undivided sovereign to prevent chaos, whereas Locke argued rulers forfeit legitimacy if they violate natural rights.',
        dataRows: [
          ['Bill of Rights (1689) binds William and Mary to Parliament.', 'Requires parliamentary consent for taxes, laws, and peacetime armies.', 'That 1689 granted universal male and female voting rights.'],
          ['Amsterdam Bourse, fluyt ships, and de facto toleration.', 'Draws skilled Huguenot and Jewish merchants to power Dutch trade.', 'That Dutch regents abolished the Dutch Reformed public church.'],
          ['Polish Sejm allows any single noble liberum veto.', 'Blocks army funding and invites later Great Power partitions.', 'That Polish monarchs ruled with unchecked absolutist armies.'],
        ],
        retrieval: [
          'Trace the four phases of England\'s 17th-century constitutional crisis from Charles I to 1689.',
          'Contrast Thomas Hobbes\'s and John Locke\'s conclusions from social contract theory.',
          'Identify three pillars of the 17th-century Dutch Golden Age and two reasons it waned.',
          'Explain why Poland-Lithuania failed to centralize like neighboring powers.',
        ],
        transfer: 'On comparison prompts, always tie constitutional Britain\'s military success directly to its fiscal credibility via Parliament and the Bank of England.',
        check: {
          prompt: 'How did Thomas Hobbes and John Locke reach opposite political conclusions using social contract theory?',
          choices: [
            'Hobbes prioritized undivided order while Locke defended consent and resistance',
            'Hobbes advocated parliamentary rule while Locke endorsed unchecked royal decrees',
            'Both writers rejected human contracts in favor of inherited divine ancestry',
            'Locke proposed abolishing private estates while Hobbes defended rural guilds',
          ],
          answerIndex: 0,
          rationale: 'Both began with a state of nature, yet Hobbes sought an absolute Leviathan for safety whereas Locke grounded limited government in natural rights.',
        },
      },
      {
        heading: 'Agricultural Innovation, East-West Divergence, and Mercantilism',
        content: 'In the Low Countries and Britain, nitrogen-fixing crop rotation (clover and turnips), selective livestock breeding, and Parliamentary Enclosure Acts eliminated medieval fallow land, boosted grain yields, and pushed displaced smallholders toward wage labor. Meanwhile, Western European serfdom waned even as Eastern European lords tightened serfdom to export Baltic grain. Commercially, rival states pursued mercantilism—exemplified by Jean-Baptiste Colbert\'s French tariffs and subsidies and England\'s Navigation Acts—treating bullion and colonial trade monopolies as weapons of national power.',
        keyTerms: ['Agricultural Revolution', 'enclosure movement', 'second serfdom', 'mercantilism', 'Navigation Acts'],
        examples: [
          'Four-course crop rotation restored soil nitrogen and increased winter livestock feed without leaving a third of land idle.',
          'Colbert built French royal luxury workshops, canals, and protective tariffs to maximize bullion inflows.',
          'England\'s Navigation Acts restricted colonial shipping to English vessels, sparking three Anglo-Dutch Wars.',
        ],
        nonExamples: [
          'Assuming enclosures benefited poor rural cottagers equally—fencing common pastures stripped smallholders of grazing rights.',
          'Thinking mercantilism promoted tariff-free international markets; free trade belonged to Adam Smith\'s later critique.',
          'Believing serfdom ended simultaneously across France, Prussia, and Russia in the 1600s.',
        ],
        misconception: 'Learners sometimes miss the East-West rural divide: commercial markets eroded serfdom in Western Europe while strengthening aristocratic estate coercion east of the Elbe.',
        dataRows: [
          ['Four-course clover/turnip rotation replaces fallow fields.', 'Raises food surplus and winter fodder to support urban growth.', 'That British agriculture relied on chemical fertilizers by 1730.'],
          ['Parliamentary Enclosure consolidates open village strips.', 'Boosts commercial farm efficiency while displacing small cottagers.', 'That enclosures divided aristocratic land equally among peasants.'],
          ['Colbert raises French tariffs and backs state guilds.', 'Pursues bullion surplus and industrial self-sufficiency for war.', 'That Colbert endorsed unregulated free trade with Dutch ports.'],
        ],
        retrieval: [
          'Explain how clover and turnips solved the medieval problem of fallow fields and winter livestock slaughter.',
          'Describe the dual economic and social effects of Britain\'s Enclosure Acts.',
          'Contrast peasant labor trajectories in Western versus Eastern Europe (1600-1750).',
          'Define mercantilism using both Colbert\'s France and England\'s Navigation Acts.',
        ],
        transfer: 'Link Unit 3\'s Agricultural Revolution and Bank of England directly forward as prerequisites for Unit 6\'s British Industrial Revolution.',
        check: {
          prompt: 'How did rural peasant labor systems diverge between Western and Eastern Europe from 1600 to 1750?',
          choices: [
            'Western serfdom faded while noble estates east of the Elbe deepened bondage',
            'Prussian and Russian rulers freed all serfs decades prior to England',
            'Western kingdoms restored legal manorial bondage across French and English farms',
            'Both zones dismantled aristocratic estates in favor of urban merchant councils',
          ],
          answerIndex: 0,
          rationale: 'Commercial tenancy and wage markets weakened feudal bondage in the West, whereas Eastern rulers granted Junkers and boyars stricter control over serfs.',
        },
      },
      {
        heading: 'Absolutist State Building and European Balance of Power',
        content: 'Absolutist monarchs claimed divine-right sovereignty while building centralized tax bureaucracies and standing armies: Louis XIV harnessed Versailles court ritual and royal intendants in France; Hohenzollern rulers traded Prussian Junkers control over serfs for officer loyalty; Austrian Habsburgs expanded into Hungary after the 1683 Siege of Vienna; and Peter the Great Westernized Russia\'s military, Table of Ranks, and St. Petersburg port after defeating Sweden in the Great Northern War. Yet practical limits—distance, noble privileges, and coalition wars like the Peace of Utrecht (1713)—checked every would-be hegemon.',
        keyTerms: ['Versailles and intendants', 'Junker-Hohenzollern bargain', 'Table of Ranks', 'Peace of Utrecht (1713)', 'balance of power'],
        examples: [
          'Louis XIV revoked the Edict of Nantes (1685), driving ~200,000 skilled Huguenot artisans abroad and weakening French industry.',
          'The Peace of Utrecht barred uniting the French and Spanish thrones while granting Britain Gibraltar and the asiento.',
          'Peter the Great abolished the independent Orthodox patriarchate and created the state-run Holy Synod.',
        ],
        nonExamples: [
          'Equating 17th-century absolutism with 20th-century totalitarianism—early modern kings still bargained with local courts and elites.',
          'Assuming Peter the Great eased Russian serfdom; he intensified forced labor to construct St. Petersburg and mines.',
          'Believing Louis XIV\'s wars left France fiscally stronger—by 1715 France faced crushing war debt.',
        ],
        misconception: 'Students often take "L\'Etat, c\'est moi" literally; even Louis XIV depended on local noble cooperation and tax exemptions, making early modern absolutism negotiated rather than total.',
        dataRows: [
          ['Louis XIV gathers great nobles at Versailles while intendants govern.', 'Turns aristocratic prestige into royal dependence, curbing rebellions.', 'That Versailles housed elected provincial representatives auditing budgets.'],
          ['Hohenzollerns grant Junkers serf control for military service.', 'Forges disciplined Prussian army and loyal state bureaucracy.', 'That Frederick William I slashed army spending for lavish palaces.'],
          ['Peace of Utrecht (1713) splits Bourbon France and Spain.', 'Preserves European balance of power and boosts British sea trade.', 'That Utrecht merged Spain and France into one empire.'],
        ],
        retrieval: [
          'Explain how Versailles and royal intendants worked together to curb French aristocratic revolts.',
          'Compare how Prussian and Russian absolutists integrated nobility into state service.',
          'State how the 1683 Siege of Vienna and 1721 Treaty of Nystad redrew Eastern Europe.',
          'Identify two practical limits that constrained even the strongest 17th-century absolute kings.',
        ],
        transfer: 'On comparison LEQs contrasting Louis XIV and Peter the Great, pair shared centralizing goals with distinct social bases (urban robe nobles vs. boyar service nobility and serfs).',
        check: {
          prompt: 'Which balance-of-power safeguard did the 1713 Peace of Utrecht establish after the War of the Spanish Succession?',
          choices: [
            'It barred joining France and Spain while boosting British sea trade',
            'It merged Bourbon France, Spain, and Austria under one Catholic emperor',
            'It forced Britain to scrap its Royal Navy across Atlantic harbors',
            'It ceded northern Italy and Flanders directly to Ottoman provincial governors',
          ],
          answerIndex: 0,
          rationale: 'Allowing Philip V to hold Spain on condition that the French and Spanish thrones never unite blocked French hegemony and elevated British maritime power.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'The Scientific Revolution replaced Aristotelian cosmology with empirical and mathematical laws, inspiring Enlightenment critiques of intolerance, mercantilism, and tyranny alongside demographic growth, salon culture, and Enlightened Absolutism.',
    objective: 'Analyze how empirical science reshaped Enlightenment political, economic, social, and artistic thought and assess the limits of Enlightened Absolutism.',
    sections: [
      {
        heading: 'The Scientific Revolution: Cosmos, Method, and Medicine',
        content: 'Building on Renaissance mathematics, print diagrams, and patronage, Copernicus, Kepler, Galileo, and Isaac Newton dismantled geocentric astronomy and established a heliocentric universe governed by elliptical orbits and universal gravitation (Principia, 1687). Francis Bacon\'s inductive empiricism and Rene Descartes\'s deductive rationalism forged complementary pillars of the modern scientific method, while Andreas Vesalius and William Harvey overturned Galenic anatomy and proved blood circulates continuously—even as alchemy and devout Christian faith persisted alongside experimentation.',
        keyTerms: ['heliocentrism', 'universal gravitation', 'empiricism vs. rationalism', 'Vesalius and Harvey', 'Galileo trial (1633)'],
        examples: [
          'Kepler computed elliptical planetary orbits mathematically from Tycho Brahe\'s meticulous astronomical data.',
          'Galileo\'s telescope observations of Jupiter\'s moons and lunar craters undermined Aristotelian celestial perfection.',
          'William Harvey demonstrated in 1628 that the heart operates as a mechanical pump circulating blood in a closed circuit.',
        ],
        nonExamples: [
          'Portraying early scientists like Kepler and Newton as modern atheists; most sought to read God\'s mathematical order in creation.',
          'Conflating Bacon\'s experimental induction (specific data to general rules) with Descartes\'s mathematical deduction.',
          'Assuming traditional universities immediately led scientific innovation—new royal academies often took the lead.',
        ],
        misconception: 'Students sometimes believe the Scientific Revolution erased alchemy and religious belief overnight; Newton devoted vast notebooks to theology and alchemy alongside optics and calculus.',
        dataRows: [
          ['Newton publishes Principia Mathematica (1687).', 'Unifies terrestrial falling motion and planetary orbits under one law.', 'That Newton proved celestial bodies obeyed separate spiritual physics.'],
          ['Vesalius dissects cadavers; Harvey maps blood circulation.', 'Replaces ancient Galenic error with direct anatomical observation.', 'That early modern doctors already discovered antibiotics and DNA.'],
          ['Inquisition places Galileo under house arrest (1633).', 'Reflects post-Trent anxiety over lay scriptural interpretation.', 'That Galileo converted to Calvinism or led political rebellion.'],
        ],
        retrieval: [
          'Trace the four-stage astronomical shift from Copernicus to Newton.',
          'Compare Francis Bacon\'s inductive method with Rene Descartes\'s deductive method.',
          'Explain how Vesalius and Harvey challenged traditional Galenic medicine.',
          'Note two continuities (religion, alchemy, gender exclusion) persisting amid scientific breakthroughs.',
        ],
        transfer: 'On Unit 4 causation questions, treat Newton\'s universal natural laws as the direct intellectual spark behind Enlightenment quests for natural laws in politics and economics.',
        check: {
          prompt: 'How did Andreas Vesalius and William Harvey overturn classical Galenic medicine during the Scientific Revolution?',
          choices: [
            'Direct cadaver dissection and proof of blood circulation fixed errors',
            'They confirmed that four bodily humors caused every contagious urban fever',
            'They discovered bacterial penicillin molds and human chromosomes inside Padua labs',
            'They barred medical students from dissecting human cadavers to preserve ancient texts',
          ],
          answerIndex: 0,
          rationale: 'Empirical dissection (Vesalius, 1543) and mechanical proof of cardiac circulation (Harvey, 1628) directly replaced longstanding Galenic assumptions.',
        },
      },
      {
        heading: 'Enlightenment Philosophy, Public Sphere, and Neoclassical Culture',
        content: 'Applying Newtonian confidence in reason to human society after the Wars of Religion, Enlightenment philosophes promoted civil toleration, legal reform, and limited government: Montesquieu championed separation of powers, Voltaire crusaded against intolerance, Rousseau grounded legitimacy in the general will, Cesare Beccaria condemned judicial torture, Adam Smith attacked mercantilism with free-market capitalism, and Mary Wollstonecraft demanded equal female education. Parisian salons led by women, Diderot\'s Encyclopedie, coffeehouses, and the shift from aristocratic Rococo to austere Neoclassical art nurtured an assertive public sphere.',
        keyTerms: ['separation of powers', 'general will', 'laissez-faire capitalism', 'Parisian salons', 'Rococo vs. Neoclassicism'],
        examples: [
          'Adam Smith\'s The Wealth of Nations (1776) argued division of labor and competition outproduce tariffs and bullion hoarding.',
          'Mary Wollstonecraft\'s 1792 Vindication turned Enlightenment reason against Rousseau\'s separate domestic curriculum.',
          'Jacques-Louis David\'s Neoclassical canvases replaced pastel Rococo frivolity with stoic Roman civic duty.',
        ],
        nonExamples: [
          'Assuming all philosophes agreed on democracy—Voltaire often favored enlightened monarchs over mass rule.',
          'Treating Enlightenment universal-rights rhetoric as consistently inclusive; many male thinkers excluded women and colonized peoples.',
          'Confusing playful pastel Rococo court scenes with austere, linear Neoclassicism.',
        ],
        misconception: 'Learners often assume Enlightenment thought eliminated popular Christianity; Deism appealed to elites while Pietism, Methodism, and Catholic devotion flourished among ordinary Europeans.',
        dataRows: [
          ['Montesquieu writes The Spirit of the Laws (1748).', 'Advocates checking executive, legislative, and judicial branches.', 'That Montesquieu defended undivided divine-right royal decrees.'],
          ['Beccaria\'s On Crimes and Punishments (1764).', 'Spurs bans on judicial torture and proportionality in sentencing.', 'That Beccaria urged expanding harsh public executions for deterrence.'],
          ['Madame Geoffrin hosts salons; Diderot prints Encyclopedie.', 'Bridges nobles and bourgeois writers into an autonomous public sphere.', 'That salons were armed revolutionary courts banning male writers.'],
        ],
        retrieval: [
          'Match Montesquieu, Voltaire, Rousseau, Smith, Beccaria, and Wollstonecraft to their core ideas.',
          'Explain how salons, coffeehouses, and the Encyclopedie expanded Europe\'s public sphere.',
          'Contrast Rococo art with Neoclassical art in style, patronage, and civic message.',
          'Identify one major tension between Enlightenment universal rights and 18th-century exclusions.',
        ],
        transfer: 'On Enlightenment sourcing MCQs, distinguish constitutional checks (Montesquieu/Locke) from popular collective sovereignty (Rousseau) and free-market economics (Smith).',
        check: {
          prompt: 'How did the late 18th-century shift from Rococo to Neoclassicism reflect evolving European cultural ideals?',
          choices: [
            'Playful court ornament yielded to austere Roman symmetry and civic virtue',
            'Flat medieval monastery icons displaced realistic portraiture across Paris and Rome',
            'Geometric abstraction eliminated human figures from European galleries by 1785',
            'Painters rejected Greco-Roman themes in favor of pastel royal picnic scenes',
          ],
          answerIndex: 0,
          rationale: 'Neoclassical painters like David consciously rejected frivolous aristocratic Rococo in favor of linear Roman discipline and public duty.',
        },
      },
      {
        heading: '18th-Century Demographics, Consumer Change, and Enlightened Absolutism',
        content: 'Better harvests, potatoes, receding plague, and transport fueled sustained 18th-century European population growth alongside a Consumer Revolution bringing tea, cottons, books, and watches to middling urban households. Politically, "Enlightened Absolutists"—Frederick II of Prussia, Catherine II of Russia, and Joseph II of Austria—codified laws, curbed torture, and widened religious toleration to boost state efficiency while fiercely guarding autocracy. Yet Pugachev\'s Rebellion pushed Catherine back toward serf-owning nobles, noble revolts undid Joseph II\'s radical decrees, and the Partitions of Poland proved ruthless power politics outweighed philosophy.',
        keyTerms: ['18th-century population growth', 'Consumer Revolution', 'European Marriage Pattern', 'Enlightened Absolutism', 'Partitions of Poland'],
        examples: [
          'After Pugachev\'s Rebellion (1773-1775), Catherine II issued the 1785 Charter of the Nobility tightening serfdom.',
          'Joseph II abolished Austrian serfdom and granted Jewish civil gains, yet alienated nobles forced reversals after 1790.',
          'Russia, Prussia, and Austria erased weak Poland across three partitions (1772, 1793, 1795).',
        ],
        nonExamples: [
          'Crediting 18th-century population growth mainly to modern antibiotics or urban sewage, which arrived much later.',
          'Assuming Enlightened Despots shared sovereignty with representative parliaments—none surrendered autocratic control.',
          'Thinking Frederick II or Catherine II abolished serfdom across their realms.',
        ],
        misconception: 'Students sometimes take Enlightened Absolutists\' letters to Voltaire at face value; when Enlightenment ideals clashed with noble support or territorial expansion, power politics won.',
        dataRows: [
          ['Potatoes spread and bubonic plague fades after 1720.', 'Lowers famine mortality and powers steady 18th-century population growth.', 'That antibiotics and sewer grids drove 1700s population gains.'],
          ['Catherine II reacts to Pugachev\'s Rebellion (1773-1775).', 'Abandons serf reform and cements noble rural control for stability.', 'That Catherine freed Russian serfs and convened a national parliament.'],
          ['Russia, Prussia, and Austria partition Poland (1772-1795).', 'Demonstrates raw geopolitical realism overriding natural-law rhetoric.', 'That enlightened kings protected weaker sovereign neighbors.'],
        ],
        retrieval: [
          'Name four drivers of 18th-century European population growth before modern medicine.',
          'Describe the European Marriage Pattern and how the Consumer Revolution blurred urban status lines.',
          'Compare the reforms and limits of Frederick II, Catherine II, and Joseph II.',
          'Explain what the Partitions of Poland reveal about Enlightened Absolutism.',
        ],
        transfer: 'In DBQs on Enlightened Absolutism, evaluate both genuine legal/toleration reforms AND persistent autocratic, military, and serf-labor boundaries.',
        check: {
          prompt: 'How did Pugachev\'s Rebellion (1773-1775) redirect Catherine the Great\'s domestic policies in Russia?',
          choices: [
            'Fearing peasant revolt, she fortified noble power over rural serfs',
            'She emancipated every Russian serf and distributed crown farmland equally',
            'She convened a permanent elected legislature representing Cossacks in Moscow',
            'She ceded western borderlands peacefully back to the Polish commonwealth',
          ],
          answerIndex: 0,
          rationale: 'Shaken by massive Cossack and serf revolt, Catherine shelved reform talk and issued the 1785 Charter deepening noble power over serfs.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Global commercial wars bankrupted Bourbon France while propelling British ascendency, igniting the French Revolution, Napoleon\'s continental empire, the conservative Congress of Vienna, and Romanticism\'s cultural revolt.',
    objective: 'Evaluate the global, fiscal, political, and cultural transformations spanning Britain\'s rise, the French Revolution, Napoleon, Vienna, and Romanticism.',
    sections: [
      {
        heading: 'Global Markets, Britain\'s Ascendency, and Old Regime Crisis',
        content: 'Eighteenth-century Anglo-French rivalry expanded into global imperial warfare across North America, Caribbean sugar islands powered by enslaved Africans, and South Asia. Backed by the 1707 Act of Union, parliamentary tax legitimacy, and the Bank of England, Britain defeated France in the Seven Years\' War (1756-1763) to win Canada and dominance in India. Meanwhile, France\'s costly financing of the American Revolution pushed its unequal fiscal system to bankruptcy, as noble parlements blocked land taxes and forced Louis XVI to summon the Estates-General in 1789.',
        keyTerms: ['Atlantic triangular trade', 'Seven Years\' War (1756-1763)', 'Act of Union (1707)', 'French fiscal crisis', 'Haitian Revolution'],
        examples: [
          'The 1763 Treaty of Paris stripped France of Canada and dominant commercial leverage in Bengal.',
          'French noble judges in parlements defended tax immunity, ironically triggering the 1789 Estates-General.',
          'Enslaved people in Saint-Domingue won emancipation and Haitian independence (1791-1804), wrecking Napoleon\'s Atlantic plans.',
        ],
        nonExamples: [
          'Assuming France lost to Britain because France had a smaller population—France had roughly triple Britain\'s people yet lacked parliamentary credit.',
          'Treating the Haitian Revolution as a side note rather than a transformative Atlantic challenge to slavery and empire.',
          'Believing French parlements championed peasant land redistribution in 1787—they guarded noble tax privileges.',
        ],
        misconception: 'Students often assume French nobles in the parlements were democratic reformers; their resistance to Louis XVI\'s land tax was aristocratic self-defense that accidentally opened the door to Third Estate revolution.',
        dataRows: [
          ['Britain backs war debt via Parliament and Bank of England.', 'Borrows cheaply to sustain global naval supremacy over France.', 'That Britain outlawed public debt and fought wars strictly in cash.'],
          ['France subsidizes American Revolution (1778-1783).', 'Pushes royal treasury to default while spreading constitutional ideals.', 'That American victory brought silver tribute paying off French debt.'],
          ['Saint-Domingue rebels defeat French armies (1791-1804).', 'Wins abolition and Haiti\'s independence, prompting Louisiana\'s sale.', 'That Napoleon restored permanent slavery smoothly across Haiti.'],
        ],
        retrieval: [
          'Explain how Britain\'s fiscal institutions let a smaller kingdom outlast France globally.',
          'Summarize the territorial outcomes of the 1763 Treaty of Paris.',
          'Trace how French noble parlements unintentionally triggered the 1789 Estates-General.',
          'Connect the Haitian Revolution directly to French revolutionary ideals and Napoleon\'s strategy.',
        ],
        transfer: 'On FRQ essays about 1789\'s causes, weave together long-term estate inequality, Enlightenment ideas, harvest famine, AND immediate global war debt.',
        check: {
          prompt: 'What ironic role did French noble parlements play immediately before the outbreak of the 1789 Revolution?',
          choices: [
            'Blocking royal land taxes forced the crown to summon the Estates-General',
            'They redistributed aristocratic domains equally to hungry rural peasant tenants',
            'They voted unanimously to surrender noble exemptions without consulting Versailles',
            'They imprisoned Third Estate deputies prior to opening debates at Versailles',
          ],
          answerIndex: 0,
          rationale: 'By insisting only the Estates-General could approve taxing noble property, conservative magistrates inadvertently opened the arena for Third Estate revolution.',
        },
      },
      {
        heading: 'The French Revolution and Napoleon\'s Continental Empire',
        content: 'Deadlocked over voting by order, the Third Estate proclaimed the National Assembly, swore the Tennis Court Oath, dismantled feudal dues, and issued the Declaration of the Rights of Man (1789)—whose exclusion of women Olympe de Gouges challenged in 1791—while the Civil Constitution of the Clergy split devout peasants from Paris. Foreign invasion, inflation, and sans-culottes pressure drove the radical Reign of Terror (1793-1794) and mass citizen conscription (levee en masse). After the Directory stalled, Napoleon Bonaparte seized power (1799), codifying male civic equality and meritocracy in the 1804 Napoleonic Code while curbing women\'s and press freedoms, before overreach in Spain and the catastrophic 1812 Russian invasion ended his empire.',
        keyTerms: ['National Assembly', 'Declaration of Rights of Man', 'Reign of Terror', 'levee en masse', 'Napoleonic Code (1804)'],
        examples: [
          'Olympe de Gouges\'s 1791 Declaration mirrored 1789 to demand full female legal and civic equality.',
          'Edmund Burke\'s 1790 Reflections launched modern conservatism by warning abstract blueprints destroy organic order.',
          'Napoleon exported legal equality yet provoked fierce Spanish guerrilla and German nationalist backlash.',
        ],
        nonExamples: [
          'Claiming the Napoleonic Code advanced women\'s legal rights—it actually rolled back revolutionary gains under strict patriarchal guardianship.',
          'Thinking the Thermidorian Reaction restored Old Regime feudal dues and legal estates.',
          'Assuming Napoleon\'s Continental System bankrupted Britain; smuggling and Royal Navy mastery defeated it.',
        ],
        misconception: 'Students often view Napoleon either as pure revolutionary savior or pure tyrant; strong AP analysis highlights his dual legacy—preserving civic equality and meritocracy while extinguishing political liberty.',
        dataRows: [
          ['Civil Constitution of the Clergy (1790) requires state oaths.', 'Alienates pious rural villagers and fuels counterrevolutionary strife.', 'That it raised parish tithes and gave popes veto rights in Paris.'],
          ['Committee of Public Safety enforces levee en masse (1793).', 'Transforms warfare into mass national citizen mobilization.', 'That revolutionary France relied strictly on tiny royal guards.'],
          ['Napoleon invades Russia (1812) to enforce trade blockade.', 'Destroys Grande Armee and unites Sixth Coalition to topple him.', 'That Napoleon captured London via an English Channel landing.'],
        ],
        retrieval: [
          'Compare the goals and achievements of the liberal phase (1789-1791) with the radical phase (1792-1794).',
          'Explain why the Civil Constitution of the Clergy fractured rural support for Paris.',
          'List two revolutionary gains Napoleon preserved and two liberties he curtailed.',
          'Explain how French occupation unintentionally catalyzed European nationalism.',
        ],
        transfer: 'On Napoleon LEQs, anchor your thesis in tension: he institutionalized 1789\'s civic/legal equality while dismantling its political freedom.',
        check: {
          prompt: 'How did the 1804 Napoleonic Code balance revolutionary legacies against authoritarian control?',
          choices: [
            'It cemented male legal equality and merit while curbing women and press',
            'It restored feudal serfdom and aristocratic tax immunity across German provinces',
            'It granted married women independent property status equal to male citizens',
            'It secured uncensored newspapers and sovereign parliamentary rule in Paris',
          ],
          answerIndex: 0,
          rationale: 'Napoleon institutionalized equality before the law, religious toleration, and careers open to talent while reasserting male household guardianship and police censorship.',
        },
      },
      {
        heading: 'The Congress of Vienna and the Romantic Cultural Revolt',
        content: 'Following Napoleon\'s defeat, Austrian minister Klemens von Metternich guided the Congress of Vienna (1814-1815) around legitimacy, balance of power, and moderate treatment of France ringed by stronger buffer states. While Vienna averted general Great Power war for nearly a century, redrawing borders without popular consent frustrated liberals and nationalists. Culturally, Romanticism (c. 1790-1850)—Wordsworth, Beethoven, Friedrich, Delacroix, Mary Shelley—rebelled against cold Enlightenment mechanism and early soot factories by celebrating deep emotion, sublime untamed nature, religious feeling, and national folklore.',
        keyTerms: ['Congress of Vienna', 'Concert of Europe', 'legitimacy and buffer states', 'Romanticism', 'Volksgeist'],
        examples: [
          'Britain broke from Metternich\'s interventionism in the 1820s to favor constitutional moderation and Latin American trade.',
          'Mary Shelley\'s Frankenstein (1818) dramatized Romantic fears of hubristic science severed from empathy.',
          'The Grimm brothers\' folk tales and Herder\'s Volksgeist fused Romantic heritage with emerging cultural nationalism.',
        ],
        nonExamples: [
          'Confusing Vienna (1815), which treated defeated France moderately, with Versailles (1919), which punished Germany harshly.',
          'Assuming Vienna permanently crushed nationalism—1830 and 1848 showed popular sovereignty endured.',
          'Equating Romanticism strictly with love stories rather than passion, sublime nature, medievalism, and spiritual awe.',
        ],
        misconception: 'Students sometimes confuse the 1815 Congress of Vienna with the 1919 Treaty of Versailles; Vienna deliberately reintegrated France into the European balance to stabilize peace.',
        dataRows: [
          ['Vienna restores Bourbons yet avoids crushing France.', 'Prevents continent-wide Great Power war until 1914.', 'That Vienna carved France into twelve weak duchies.'],
          ['Britain opposes crushing Spanish American republics (1820s).', 'Protects commercial Atlantic markets over Metternich\'s policing.', 'That Britain adopted Russian absolutism to invade Mexico.'],
          ['Delacroix, Blake, and Shelley elevate passion and nature.', 'Critiques mechanistic rationalism and "dark Satanic mills."', 'That Romantics celebrated coal factories as peak harmony.'],
        ],
        retrieval: [
          'State Metternich\'s three guiding principles at the 1814-1815 Congress of Vienna.',
          'Compare why Vienna succeeded in Great Power peace yet left revolutionary pressures simmering.',
          'Identify four hallmark traits of Romantic literature, music, and art.',
          'Explain how Romantic celebration of folk heritage strengthened 19th-century nationalism.',
        ],
        transfer: 'Compare Vienna (1815) vs. Versailles (1919) whenever a synthesis prompt asks about postwar European peace settlements.',
        check: {
          prompt: 'How did the 1815 Congress of Vienna settlement succeed over subsequent decades while leaving major tensions unresolved?',
          choices: [
            'It avoided general Great Power war while alienating liberals and nationalists',
            'It sparked immediate continental conflict uniting Britain and Austria by 1818',
            'It extinguished nationalist agitation permanently across Germany, Italy, and Poland',
            'It granted full constitutional independence to Hungary and Ireland by 1820',
          ],
          answerIndex: 0,
          rationale: 'Moderate diplomacy preserved general peace among Great Powers until 1914, yet ignoring popular sovereignty fueled repeated 1820s-1848 uprisings.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Beginning in Britain and spreading unevenly across Europe, the First and Second Industrial Revolutions transformed labor, cities, class structure, and political ideologies—provoking conservatism, liberalism, socialism, revolutions, and institutional reform.',
    objective: 'Trace the spread and social effects of both Industrial Revolutions and analyze how ideologies, revolutions, and state reforms responded to industrial society.',
    sections: [
      {
        heading: 'First and Second Industrial Revolutions and Uneven Spread',
        content: 'Blessed with accessible coal and iron, rivers, capital markets, colonies, and agricultural surplus, Britain pioneered mechanized cotton mills, Watt\'s steam engine, and railroads (Rocket, 1829). Continental Europe industrialized unevenly—Belgium, France, and Germany (aided by the 1834 Zollverein customs union and investment banks) caught up rapidly while southern and eastern agrarian regions lagged, tragically underscored by the 1840s Irish Potato Famine. After 1870, the Second Industrial Revolution—Bessemer steel, chemicals, electricity, petroleum engines, telegraphs, and technical universities—catapulted Germany and corporate trusts forward while reshaping mass consumption and urban class divides.',
        keyTerms: ['First Industrial Revolution', 'Zollverein (1834)', 'Irish Potato Famine', 'Second Industrial Revolution', 'cult of domesticity'],
        examples: [
          'Railways slashed overland freight costs, unified national markets, and created vast demand for iron and coal.',
          'German Technische Hochschulen linked chemical and electrical laboratory research directly to industrial firms.',
          'Rapid urbanization concentrated workers in soot-choked slums while middle-class norms promoted separate gender spheres.',
        ],
        nonExamples: [
          'Mixing First Industrial Revolution technologies (coal, textiles, iron) with Second Industrial Revolution breakthroughs (steel, electricity, chemicals, oil).',
          'Assuming working-class women stayed out of paid labor under the "cult of domesticity"—poverty forced millions into mills and service.',
          'Thinking continental Europe lacked coal or iron rather than facing early war disruption, tariffs, and credit gaps.',
        ],
        misconception: 'Students often confuse First and Second Industrial Revolutions; keep 1780-1850 tied to Britain, textiles, steam, and iron, and 1870-1914 tied to Germany/U.S., Bessemer steel, chemicals, electricity, and internal combustion.',
        dataRows: [
          ['Britain pairs coal/iron beds with Bank of England credit.', 'Launches mechanized mills and steam railroads ahead of rivals.', 'That Britain relied on legal rural serfdom to staff mills.'],
          ['Prussian Zollverein (1834) removes internal German tariffs.', 'Builds unified market scaling German railways and heavy steel.', 'That Zollverein added new toll barriers between German towns.'],
          ['Sadler Report (1832) documents child millwork abuses.', 'Breaks strict laissez-faire to pass 1833 Factory Act inspectors.', 'That Parliament abolished textile machinery across northern England.'],
        ],
        retrieval: [
          'List five advantages explaining why industrialization began in Great Britain.',
          'Compare key industries and leading nations of the First vs. Second Industrial Revolutions.',
          'Explain how the 1834 Zollverein and technical universities accelerated German industry.',
          'Contrast middle-class separate-spheres ideals with working-class women\'s actual labor.',
        ],
        transfer: 'On causation prompts, connect industrial uneven development directly to mass emigration from Ireland, southern Italy, and eastern Europe.',
        check: {
          prompt: 'Which set of breakthroughs distinguished the Second Industrial Revolution (c. 1870-1914) from the First?',
          choices: [
            'Bessemer steel, synthetic chemicals, electrical grids, and internal combustion',
            'Wooden waterwheels, hand-thrown shuttles, and coastal sailing merchant caravels',
            'Nuclear power stations, commercial jet aircraft, and silicon microchips',
            'Stone windmills, horse-pulled canals, and traditional medieval guild smithies',
          ],
          answerIndex: 0,
          rationale: 'Science-intensive steelmaking, chemical dyes, electrical grids, and petroleum engines drove post-1870 industrial leadership in Germany and the United States.',
        },
      },
      {
        heading: 'Conservatism, Liberalism, Socialism, and 1830/1848 Revolutions',
        content: 'Industrial and post-Napoleonic tensions crystallized competing modern "isms": Metternich\'s conservatism policed order via the 1819 Carlsbad Decrees (yet powers backed Greek independence in the 1820s); classical liberals demanded written constitutions, civil liberties, and free markets; utopian socialists envisioned peaceful cooperatives; and Karl Marx and Friedrich Engels (1848) predicted revolutionary class struggle—later challenged by Eduard Bernstein\'s parliamentary revisionism. Liberal-nationalist unrest toppled Charles X in 1830 and erupted across Europe in 1848, yet class splits between bourgeoisie and radical workers plus ethnic rivalries allowed conservative armies to crush 1848 revolts while gradual reforms (1832 Reform Act, 1846 Corn Law repeal) spared Britain.',
        keyTerms: ['Carlsbad Decrees (1819)', 'classical liberalism', 'Marxist vs. revisionist socialism', 'July Revolution (1830)', 'Revolutions of 1848'],
        examples: [
          'France\'s 1830 July Revolution replaced Charles X with bourgeois "Citizen King" Louis-Philippe, still excluding urban workers.',
          'In 1848, Parisian June Days class conflict and Habsburg Magyar-Slav divisions let conservative armies rebound.',
          'Eduard Bernstein observed rising wages and SPD votes to argue socialism could advance through democratic reform.',
        ],
        nonExamples: [
          'Conflating 19th-century classical liberalism (limited government, laissez-faire) with modern welfare liberalism.',
          'Assuming the 1832 Great Reform Act granted universal suffrage in Britain—it enfranchised propertied middle-class men only.',
          'Thinking Britain escaped 1848 because it lacked industrial unrest—Chartist petitions mobilized millions peacefully.',
        ],
        misconception: 'Students often ask why 1848 failed everywhere when revolutionaries initially seized capitals; the decisive split occurred when middle-class liberals feared radical working-class social demands and ethnic minorities clashed.',
        dataRows: [
          ['Metternich imposes Carlsbad Decrees (1819).', 'Censors presses and dissolves German nationalist student clubs.', 'That Metternich convened a unified elected German parliament.'],
          ['Britain passes 1832 Reform Act and repeals Corn Laws (1846).', 'Satisfies industrial bourgeoisie and lowers bread costs, averting revolt.', 'That Britain had zero factories or Chartist agitation in 1848.'],
          ['Marx\'s Manifesto (1848) vs. Bernstein\'s Revisionism (1899).', 'Contrasts inevitable violent revolution against incremental ballot reform.', 'That Marx praised factory owners for sharing profits voluntarily.'],
        ],
        retrieval: [
          'Define the core priorities of 19th-century conservatism, classical liberalism, utopian socialism, and Marxism.',
          'Explain why almost every Revolution of 1848 collapsed by 1849 despite early victories.',
          'State how Britain avoided violent revolution in both 1830 and 1848.',
          'Contrast orthodox Marxism with Eduard Bernstein\'s evolutionary revisionism.',
        ],
        transfer: 'Whenever an MCQ quotes a 19th-century political speech, spot key clues: organic tradition (conservative), individual constitutional rights/free trade (liberal), class revolution (Marxist).',
        check: {
          prompt: 'Why did the widespread Revolutions of 1848 across France, Germany, and Austria mostly fail to hold power?',
          choices: [
            'Class rifts and ethnic rivalries split reformers, letting royal armies rebound',
            'Conservative monarchs lacked regular troops and resigned peacefully across Europe',
            'Revolutionaries from Paris to Prague shared identical socialist blueprints cleanly',
            'British armies crossed the Channel to crush every continental assembly forcefully',
          ],
          answerIndex: 0,
          rationale: 'Moderate bourgeois liberals recoiled from radical workers\' demands while competing nationalities divided against one another, enabling loyal imperial armies to restore order.',
        },
      },
      {
        heading: 'Social Reform, Women\'s Suffrage, Urban Renewal, and Welfare States',
        content: 'Persistent labor pressure—from Britain\'s Chartist movement (1838-1848) and legalized trade unions to militant suffragettes under Emmeline Pankhurst\'s WSPU—compelled states to move beyond rigid laissez-faire. Municipal reformers such as Edwin Chadwick, John Snow, and Baron Haussmann rebuilt sewers, clean water mains, and Parisian boulevards to halt cholera and curb barricade unrest. Nationally, governments expanded compulsory public primary education to train industrial citizens and—pioneered by conservative Chancellor Otto von Bismarck in the 1880s—enacted sickness, accident, and old-age social insurance to win worker loyalty away from socialists.',
        keyTerms: ['Chartism', 'WSPU suffragettes', 'Haussmann\'s Paris', 'Bismarckian social insurance', 'compulsory public schooling'],
        examples: [
          'Five of the six Chartist demands (including secret ballot and paid MPs) eventually became British law.',
          'Haussmann\'s wide Parisian boulevards installed modern underground sewers while making street barricades harder to hold.',
          'Bismarck paired anti-socialist laws with pioneering health and pension insurance to bind workers to the Kaiser\'s state.',
        ],
        nonExamples: [
          'Thinking Bismarck introduced social insurance because he secretly admired Karl Marx—it was a conservative tactic to undercut the SPD.',
          'Confusing peaceful constitutional suffragists (Millicent Fawcett) with militant civil-disobedience suffragettes (Emmeline Pankhurst).',
          'Assuming industrialization permanently lowered European life expectancy through 1914; sanitation and rising real wages improved health after 1850.',
        ],
        misconception: 'Students sometimes assume social welfare originated solely with left-wing socialists; conservative statesmen like Bismarck and Disraeli pioneered early welfare and franchise reforms to build cross-class state loyalty.',
        dataRows: [
          ['Chartists submit mass People\'s Charter petitions (1838-1848).', 'Pushes democratic suffrage and secret ballots into British debate.', 'That Chartists focused strictly on smashing cotton looms.'],
          ['Haussmann rebuilds Paris with sewers and wide boulevards.', 'Cuts cholera epidemics, improves transit, and deters barricades.', 'That Haussmann preserved narrow medieval lanes for rebels.'],
          ['Bismarck enacts health, accident, and pension laws (1880s).', 'Builds Europe\'s first social insurance to weaken Marxist appeal.', 'That international treaties forced Prussia to copy Russian laws.'],
        ],
        retrieval: [
          'List the core goals of Britain\'s Chartist movement and note its long-term legislative legacy.',
          'Contrast Millicent Fawcett\'s suffragist tactics with Emmeline Pankhurst\'s militant WSPU.',
          'Explain the dual public-health and political motives behind Baron Haussmann\'s redesign of Paris.',
          'Explain why conservative Chancellor Bismarck enacted Europe\'s first national social insurance.',
        ],
        transfer: 'On continuity-and-change prompts for 1815-1914, trace the shift from strict laissez-faire factory conditions toward regulated labor, public sanitation, schooling, and social insurance.',
        check: {
          prompt: 'Why did conservative Chancellor Otto von Bismarck introduce national health and pension insurance in the 1880s?',
          choices: [
            'To bind workers to the imperial state and undercut socialist voters',
            'Because Bismarck embraced Marxist class struggle after studying factory wages',
            'Because German factory magnates demanded ending Hohenzollern monarchy swiftly',
            'Because diplomatic treaties forced Berlin to match Russian welfare statutes',
          ],
          answerIndex: 0,
          rationale: 'Combining repression of the SPD with pioneering "state socialism" insurance aimed to win working-class loyalty directly to the conservative Reich.',
        },
      },
    ],
  },
  {
    unit: 7,
    summary: 'After 1850, Realpolitik nationalism forged unified Italy and Germany, modern science and avant-garde art challenged Victorian certainty, and New Imperialism partitioned Africa and Asia while heightening Great Power rivalry toward 1914.',
    objective: 'Analyze 19th-century nationalism, unification, modern scientific/cultural shifts, and the motives and global consequences of New Imperialism.',
    sections: [
      {
        heading: 'Realpolitik Nationalism, Italian and German Unification, and Exclusionary Politics',
        content: 'When the Crimean War (1853-1856) broke the conservative Austro-Russian alliance, pragmatic statesmen replaced 1848 idealism with Realpolitik. Count Camillo di Cavour\'s northern diplomacy and Giuseppe Garibaldi\'s southern Red Shirts unified Italy by 1861, while Otto von Bismarck\'s wars against Denmark (1864), Austria (1866), and France (1870-1871) forged the industrial German Empire—reshaping Europe\'s balance of power. Yet nationalism simultaneously destabilized multiethnic Austrian and Ottoman realms and took exclusionary antisemitic forms—exposed by France\'s Dreyfus Affair and Russian pogroms, prompting Theodor Herzl\'s modern Zionism—while Kaiser Wilhelm II\'s Weltpolitik drove Britain, France, and Russia into the Triple Entente.',
        keyTerms: ['Realpolitik', 'Crimean War (1853-1856)', 'Cavour and Garibaldi', 'Bismarck\'s unification wars', 'Dreyfus Affair and Zionism'],
        examples: [
          'Garibaldi conquered Sicily and Naples yet yielded them to Piedmont\'s Victor Emmanuel II to avoid civil war.',
          'Austria answered Hungarian nationalism via the 1867 Compromise creating the Dual Monarchy of Austria-Hungary.',
          'Wilhelm II dropped Bismarck\'s Russian Reinsurance Treaty and built a rival battle fleet, pushing Britain toward France and Russia.',
        ],
        nonExamples: [
          'Assuming nationalism operated solely as a unifying force—in Habsburg and Ottoman lands it acted as a centrifugal, destabilizing force.',
          'Confusing Bismarck\'s cautious post-1871 alliance web isolating France with Wilhelm II\'s reckless naval race and Weltpolitik.',
          'Believing Pope Pius IX welcomed Italian unification; losing Rome made him a bitter opponent of the new Italian state.',
        ],
        misconception: 'Students often overlook the Crimean War (1853-1856); it was the diplomatic hinge that destroyed the 1815 Concert of Europe, isolated Austria, and made Italian and German unification possible.',
        dataRows: [
          ['Crimean War breaks Austro-Russian conservative partnership.', 'Leaves Austria isolated against Piedmont and Prussia; spurs Russian reform.', 'That Russia defeated Britain and France to annex Istanbul.'],
          ['Bismarck isolates Denmark, Austria, and France sequentially.', 'Creates a powerful German Empire upsetting Europe\'s 1815 balance.', 'That Bismarck fought Britain and Russia simultaneously in 1870.'],
          ['France\'s Dreyfus Affair exposes virulent antisemitic politics.', 'Triggers 1905 church-state separation and inspires Herzl\'s Zionism.', 'That antisemitism had vanished from Western Europe by 1890.'],
        ],
        retrieval: [
          'Explain how the Crimean War enabled both Italian and German unification.',
          'Compare Cavour\'s diplomatic strategy with Garibaldi\'s popular expedition in unifying Italy.',
          'Trace Bismarck\'s three unification wars and contrast his diplomacy with Kaiser Wilhelm II\'s.',
          'Explain how the Dreyfus Affair and eastern pogroms shaped modern political Zionism.',
        ],
        transfer: 'On essays tracing World War I\'s long-term roots, start with how 1871 German unification and Wilhelm II\'s post-1890 shifts locked Europe into rival blocs.',
        check: {
          prompt: 'How did Kaiser Wilhelm II\'s post-1890 foreign policy disrupt the diplomatic system Otto von Bismarck had built?',
          choices: [
            'Dropping Russian ties and naval buildup united France, Russia, and Britain',
            'Disbanding German infantry units forged a permanent pacifist federation with Paris',
            'Yielding Alsace-Lorraine voluntarily healed Franco-German rivalry prior to 1900',
            'Signing a binding Anglo-German naval treaty split world shipping peacefully',
          ],
          answerIndex: 0,
          rationale: 'Letting the Russian Reinsurance Treaty expire while launching an ambitious battle fleet ended France\'s isolation and catalyzed the rival Triple Entente.',
        },
      },
      {
        heading: 'Darwinism, Modern Physics and Psychology, and Visual Modernism',
        content: 'Late 19th-century science advanced public health dramatically—Louis Pasteur\'s germ theory and Joseph Lister\'s antiseptic surgery slashed infectious mortality—while Auguste Comte\'s positivism expressed soaring faith in empirical progress. Yet Charles Darwin\'s natural selection (1859) challenged literal creationism (and was distorted by Social Darwinists like Herbert Spencer to justify racism and ruthless inequality), while Albert Einstein\'s relativity, Marie Curie\'s radioactivity, Sigmund Freud\'s unconscious drives, and Friedrich Nietzsche\'s critique of morality shattered Newtonian certainty. Visually, art broke rapidly from gritty Realism (Courbet, Zola) to Impressionist light (Monet), Post-Impressionist emotion (van Gogh), and fractured Cubist perspective (Picasso).',
        keyTerms: ['Darwinism vs. Social Darwinism', 'germ theory and antisepsis', 'relativity and psychoanalysis', 'Realism', 'Impressionism and Cubism'],
        examples: [
          'Herbert Spencer misapplied Darwin\'s biology to human societies to defend laissez-faire inequality and imperial conquest.',
          'Photography freed Impressionists like Monet to leave studios and capture fleeting outdoor light and modern city life.',
          'Picasso and Braque shattered Renaissance single-point perspective in Cubism, drawing partly on African sculptural masks.',
        ],
        nonExamples: [
          'Equating Charles Darwin\'s biological theory of natural selection with Herbert Spencer\'s political Social Darwinism.',
          'Confusing mid-century gritty Realism (ordinary workers honestly depicted) with late-century Impressionism (broken light strokes).',
          'Assuming Einstein and Freud strengthened Victorian confidence in simple mechanistic rationality—they unsettled fixed absolutes.',
        ],
        misconception: 'Students frequently blame Darwin himself for Social Darwinism; Darwin focused on biological evolution, whereas theorists like Spencer hijacked "survival of the fittest" to rationalize class and racial hierarchy.',
        dataRows: [
          ['Pasteur\'s germ theory and Lister\'s carbolic antisepsis.', 'Refutes miasma theory, lowers surgical deaths, and advances vaccines.', 'That modern medicine confirmed bad air caused cholera.'],
          ['Einstein, Curie, Freud, and Nietzsche challenge absolutes.', 'Unsettles Newtonian certainty and reveals irrational inner impulses.', 'That late-1800s thinkers reinforced rigid Victorian rationalism.'],
          ['Courbet\'s Realism -> Monet\'s Impressionism -> Picasso\'s Cubism.', 'Moves from gritty everyday truth to fleeting light to fractured planes.', 'That modern painters restored strict Renaissance perspective.'],
        ],
        retrieval: [
          'Distinguish biological Darwinism from ideological Social Darwinism.',
          'Explain how Pasteur and Lister transformed urban health and hospital survival.',
          'Summarize how Einstein, Curie, Freud, and Nietzsche challenged 19th-century certainty.',
          'Trace the artistic progression from Realism through Impressionism to Cubism.',
        ],
        transfer: 'Connect Unit 7\'s intellectual crisis of certainty directly into Unit 8\'s post-World War I Dadaism, Surrealism, and existentialism.',
        check: {
          prompt: 'How did the rise of photography influence Impressionist and Post-Impressionist painters in late 19th-century France?',
          choices: [
            'Freed from literal copying, artists explored fleeting light and subjective color',
            'Municipal statutes outlawed oil pigments so painters switched to marble carving',
            'Painters copied monochrome studio photos using invisible smooth academic brushwork',
            'Avant-garde circles avoided painting modern outdoor railways, parks, and cafes',
          ],
          answerIndex: 0,
          rationale: 'Because cameras recorded exact likenesses mechanically, painters moved outdoors to capture transient atmospheric light, vivid hues, and personal perception.',
        },
      },
      {
        heading: 'New Imperialism: Motives, Methods, and Global Backlash',
        content: 'Between c. 1870 and 1914, industrial European states raced to partition nearly all of Africa and vast parts of Asia in a surge of "New Imperialism" driven by industrial raw materials, national prestige, naval bases, and Social Darwinist "civilizing" racism. Armed with quinine against malaria, steam riverboats, telegraphs, and Maxim guns, diplomats at the 1884-1885 Berlin Conference carved Africa without African voices. Imperial rule provoked fierce resistance—including the 1857 Indian Rebellion (which established the direct British Raj), Zulu resistance, and China\'s Boxer Uprising—sparked European critiques (Hobson, Conrad), and fueled colonial crises like Fashoda and Morocco that hardened pre-1914 alliances.',
        keyTerms: ['New Imperialism', 'Berlin Conference (1884-1885)', 'quinine and Maxim gun', 'British Raj (1858)', 'Fashoda and Moroccan Crises'],
        examples: [
          'After the 1857 Indian Rebellion, Britain replaced East India Company rule with direct Crown governance under the British Raj.',
          'King Leopold II\'s Congo Free State inflicted brutal forced-rubber atrocities exposed by international reformers.',
          'J.A. Hobson\'s Imperialism (1902) and Joseph Conrad\'s Heart of Darkness critiqued imperial greed and moral hypocrisy.',
        ],
        nonExamples: [
          'Assuming African leaders attended the Berlin Conference—not a single African representative was invited.',
          'Explaining New Imperialism strictly through profits; rival powers often seized arid, unprofitable territories purely for prestige and strategic denial.',
          'Thinking colonized peoples passively accepted European domination rather than launching sustained military and nationalist resistance.',
        ],
        misconception: 'Students often ask why Europeans conquered inland Africa in the 1880s rather than the 1500s; tropical malaria and dense interior states kept early Europeans on coasts until quinine, steamers, and rapid-fire rifles arrived.',
        dataRows: [
          ['Quinine, steam gunboats, telegraphs, and Maxim rifles.', 'Overcomes disease and terrain barriers to conquer inland Africa.', 'That sailing caravels enabled rapid interior African conquest.'],
          ['Berlin Conference (1884-1885) mandates "effective occupation."', 'Accelerates Scramble for Africa across arbitrary ethnic borders.', 'That African kings co-authored borders with European envoys.'],
          ['1905 and 1911 Moroccan Crises pit Berlin against Paris.', 'Tightens Anglo-French Entente and deepens Great Power distrust.', 'That colonial rivalries forged a firm Anglo-German alliance.'],
        ],
        retrieval: [
          'Name four distinct motives driving late 19th-century European New Imperialism.',
          'Identify the four medical and industrial tools that enabled European conquest of interior Africa.',
          'Explain how the 1857 Indian Rebellion altered British imperial administration in South Asia.',
          'Show how overseas clashes like Fashoda and Morocco reshaped alliances inside Europe.',
        ],
        transfer: 'On New Imperialism DBQs, weigh economic motives (rubber, cotton, markets) against strategic prestige and racial ideology while checking source POV carefully.',
        check: {
          prompt: 'Which combination of innovations specifically enabled Europeans to conquer inland Africa rapidly after 1870?',
          choices: [
            'Quinine, steam riverboats, telegraphs, and breech-loading rifles',
            'Wooden sailing caravels, bronze pikes, and medieval monastery herbal cures',
            'Commercial passenger aircraft, radar networks, and orbiting satellite maps',
            'Voluntary agreements asking European armies to collect local African taxes',
          ],
          answerIndex: 0,
          rationale: 'Malaria prophylaxis (quinine), shallow-draft steamers, rapid communication, and Maxim gunfire created a stark technological gap absent in earlier centuries.',
        },
      },
    ],
  },
  {
    unit: 8,
    summary: 'Between 1914 and 1945, two industrialized world wars, the Bolshevik Revolution, Versailles instability, the Great Depression, totalitarian fascism, and the Holocaust shattered European global supremacy and cultural optimism.',
    objective: 'Analyze the causes, total-war dynamics, ideological extremes, atrocities, and cultural trauma of Europe\'s 1914-1945 era of global conflict.',
    sections: [
      {
        heading: 'World War I, the Russian Revolution, and the Versailles Settlement',
        content: 'Interlocking alliances, arms races, imperial rivalry, and Balkan nationalism escalated the June 1914 Sarajevo assassination into total industrialized war. On the Western Front, machine guns and artillery locked armies in bloody trench stalemate while states directed home-front economies and recruited millions of women into war labor; U.S. entry in 1917 finally tipped the balance. War exhaustion toppled Tsar Nicholas II in 1917, and when Russia\'s Provisional Government stayed in the war, Vladimir Lenin\'s Bolsheviks seized power ("Peace, Land, and Bread"), later pivoting from War Communism to the NEP before Stalin imposed brutal Five-Year Plans and collectivization. In 1919, the Treaty of Versailles saddled Germany with war guilt and reparations while leaving restless ethnic minorities across new Central European states.',
        keyTerms: ['July Crisis (1914)', 'total war and trenches', 'Bolshevik Revolution (1917)', 'NEP vs. Five-Year Plans', 'Treaty of Versailles (1919)'],
        examples: [
          'John Maynard Keynes warned in 1919 that impoverishing industrial Germany would destabilize all of Europe.',
          'Stalin\'s forced collectivization crushed peasant resistance and triggered the catastrophic Ukrainian Holodomor famine.',
          'New successor states like Czechoslovakia and Poland contained large German and minority populations vulnerable to irredentism.',
        ],
        nonExamples: [
          'Confusing Lenin\'s temporary mixed-market NEP (1921) with Stalin\'s ruthless forced collectivization and Five-Year Plans (1928).',
          'Thinking the Treaty of Versailles applied national self-determination to British and French colonies—mandates expanded European control.',
          'Assuming the League of Nations possessed a standing army or U.S. membership to enforce peace.',
        ],
        misconception: 'Students often treat the February and October 1917 Russian Revolutions as one single Bolshevik coup; February toppled the tsar and created a liberal-moderate Provisional Government, which lost legitimacy by staying in World War I, enabling October\'s Bolshevik takeover.',
        dataRows: [
          ['Provisional Government continues WWI and delays land reform.', 'Alienates war-weary soldiers and peasants, opening path for Lenin.', 'That Kerensky exited WWI immediately upon taking office.'],
          ['Stalin launches First Five-Year Plan and collectivization (1928).', 'Builds heavy steel power via gulags, terror, and Ukrainian famine.', 'That Stalin expanded private peasant farms and consumer luxuries.'],
          ['Versailles imposes Article 231 war guilt and reparations.', 'Fuels bitter German resentment and interwar diplomatic fragility.', 'That France paid reconstruction funds to rebuild Berlin.'],
        ],
        retrieval: [
          'Explain why defensive weapons turned the Western Front into four years of trench stalemate.',
          'Contrast the February 1917 and October 1917 phases of the Russian Revolution.',
          'Compare Lenin\'s 1921 NEP with Stalin\'s 1928 Five-Year Plans and collectivization.',
          'Identify three major weaknesses of the 1919 Versailles settlement and League of Nations.',
        ],
        transfer: 'On continuity-and-change essays for Russia, compare tsarist autocracy and peasant hardship with Stalinist totalitarian industrialization and state control.',
        check: {
          prompt: 'Why did Russia\'s 1917 Provisional Government lose popular and military support rapidly before October?',
          choices: [
            'Staying in the war and delaying land reform alienated urban crowds',
            'It withdrew from combat immediately and split noble estates among peasants',
            'Tsar Nicholas returned to Petrograd backed by overwhelming peasant ballots',
            'Lenin vowed to keep Russian armies fighting until Vienna surrendered fully',
          ],
          answerIndex: 0,
          rationale: 'Honoring Allied war treaties while postponing land redistribution undercut Kerensky\'s cabinet against Lenin\'s slogan "Peace, Land, and Bread."',
        },
      },
      {
        heading: 'Great Depression, Fascism, Totalitarianism, and Interwar Appeasement',
        content: 'When the 1929 U.S. stock crash led American banks to recall Dawes Plan loans, Europe plunged into the Great Depression. While Britain, Scandinavia, and France\'s Popular Front adapted through democratic welfare and Keynesian spending, mass unemployment shattered Germany\'s Weimar Republic. Totalitarian dictatorships—Mussolini\'s Fascist Italy, Hitler\'s Nazi Germany, and Stalin\'s USSR—harnessed mass media, single parties, youth leagues, and secret police far beyond old absolutists, though fascists exalted violent nationalism and state-directed private capital against Marxist class struggle. Haunted by WWI carnage, Britain and France pursued appeasement through the Spanish Civil War and the 1938 Munich Conference, only emboldening Hitler.',
        keyTerms: ['Great Depression in Europe', 'totalitarianism', 'fascism vs. communism', 'Enabling Act (1933)', 'Munich appeasement (1938)'],
        examples: [
          'Hitler converted his legal 1933 chancellorship into dictatorship via the Reichstag Fire Decree, Enabling Act, and Night of the Long Knives.',
          'During the Spanish Civil War (1936-1939), Germany\'s Condor Legion tested Blitzkrieg bombing at Guernica while Western democracies stayed out.',
          'Leon Blum\'s 1936 French Popular Front enacted the 40-hour workweek and paid vacations to defend democracy.',
        ],
        nonExamples: [
          'Assuming Hitler won an outright majority in a free German election—Nazis peaked at 37% in July 1932 before conservative elites appointed him chancellor.',
          'Equating fascist ideology with Soviet communism; both were totalitarian dictatorships, yet they stood as mortal ideological foes.',
          'Portraying Chamberlain\'s Munich appeasement as pro-Nazi sympathy rather than desperate war-avoidance and military unreadiness.',
        ],
        misconception: 'Students sometimes lump fascism and communism together ideologically because both used terror police; on AP comparison items, highlight both shared totalitarian methods AND sharply opposing views of nationalism, race, and private property.',
        dataRows: [
          ['U.S. banks recall Dawes Plan loans after Oct. 1929 crash.', 'Topples Central European banks and sends German joblessness soaring.', 'That European economies had cut all credit ties to New York.'],
          ['Hitler passes Enabling Act and purges SA rivals (1933-1934).', 'Dismantles Weimar pluralism legally and violently into Fuhrer rule.', 'That Hitler preserved multiparty free speech inside Berlin.'],
          ['Chamberlain yields Sudetenland at Munich Conference (1938).', 'Attempts to avert total war yet convinces Hitler West will fold.', 'That Western leaders wanted a military alliance with Berlin.'],
        ],
        retrieval: [
          'Trace how an American Wall Street crash cascaded into European bank failures and Weimar collapse.',
          'Compare two similarities and two sharp ideological differences between Nazi fascism and Stalinist communism.',
          'Outline the legal and violent steps Hitler used to consolidate power in 1933-1934.',
          'Explain why Western leaders adopted appeasement at Munich and why the Spanish Civil War served as a dress rehearsal.',
        ],
        transfer: 'On interwar DBQs, distinguish economic crisis (Depression) from diplomatic failure (appeasement) and domestic institutional fragility (Weimar).',
        check: {
          prompt: 'Which fundamental ideological divide separated right-wing fascism from left-wing Soviet communism during the 1930s?',
          choices: [
            'Fascists prized nationalist state-guided capital; communists preached class war',
            'Fascists outlawed private factories while Stalin protected private corporate tycoons',
            'Fascists championed borderless worker unity while communists stressed racial purity',
            'Neither totalitarian regime deployed censorship, secret police, or youth leagues',
          ],
          answerIndex: 0,
          rationale: 'While both relied on single-party dictatorship and terror, fascists allied with private industry for hyper-nationalist conquest against Marxist class internationalism.',
        },
      },
      {
        heading: 'World War II, the Holocaust, and 20th-Century Cultural Trauma',
        content: 'Secured briefly by the August 1939 Nazi-Soviet Non-Aggression Pact, Hitler invaded Poland to trigger World War II, overrunning France before launching Operation Barbarossa against the USSR (1941) and declaring war on the United States. Allied industrial might, Soviet resilience at Stalingrad, El Alamein, and Normandy D-Day crushed Axis Europe by May 1945. Under cover of war, Nazi antisemitism escalated from Nuremberg Laws and Kristallnacht into the industrialized Holocaust—murdering six million Jews and millions of Roma, disabled people, and others—prompting the Nuremberg Trials\' precedent of individual accountability for crimes against humanity. Across both wars, Dadaism, Surrealism, Bauhaus functionalism, mass radio/film, and postwar existentialism (Sartre, Camus) grappled with shattered Western faith in inevitable progress.',
        keyTerms: ['Nazi-Soviet Pact (1939)', 'Stalingrad and D-Day', 'the Holocaust', 'Nuremberg Trials', 'modernism and existentialism'],
        examples: [
          'The 1942 Wannsee Conference coordinated state ministries and railways to execute the systematic "Final Solution."',
          'Nuremberg rejected "superior orders" defenses and underpinned the 1948 UN Genocide Convention.',
          'Jean-Paul Sartre and Albert Camus argued humans must forge authentic moral meaning through choice after wartime absurdity.',
        ],
        nonExamples: [
          'Portraying the Holocaust as chaotic street riots rather than a state-administered, bureaucratic genocide.',
          'Forgetting the colossal scale of the Soviet Eastern Front, which inflicted the majority of German military casualties.',
          'Assuming existentialism preached hopeless passivity; Sartre and Camus stressed active ethical responsibility.',
        ],
        misconception: 'Students sometimes view the Holocaust as beginning suddenly in 1942; trace its deliberate escalation from 1933 boycotts and 1935 Nuremberg Laws through 1938 Kristallnacht, ghettos, Einsatzgruppen shootings, and extermination camps.',
        dataRows: [
          ['Stalingrad (1942-43), El Alamein, and D-Day (1944).', 'Reverses Axis momentum via Allied output and Eastern Front grit.', 'That Verdun and Gallipoli were turning points of WWII.'],
          ['Nuremberg Trials prosecute senior Nazi officials (1945-46).', 'Establishes personal international liability for crimes against humanity.', 'That sovereign officials retained total wartime legal immunity.'],
          ['Dadaism, Surrealism, and postwar existentialism emerge.', 'Challenges shattered rationality and affirms personal moral choice.', 'That interwar art glorified trench combat as Victorian triumph.'],
        ],
        retrieval: [
          'Explain why Stalin signed the 1939 Nazi-Soviet Pact despite bitter ideological hostility.',
          'Trace the staged escalation of Nazi persecution culminating in the Holocaust.',
          'State the lasting international legal principle established at the Nuremberg Trials.',
          'Connect WWI/WWII trauma to Dadaism, Surrealism, and postwar existentialism.',
        ],
        transfer: 'Frame 1914-1945 as a "Thirty Years\' Crisis" that ended four centuries of European global primacy and launched the bipolar Cold War.',
        check: {
          prompt: 'What enduring international legal principle did the postwar Nuremberg Trials (1945-1946) establish?',
          choices: [
            'Individual leaders face criminal liability for atrocities despite superior orders',
            'Sovereign cabinet ministers retain permanent legal immunity during wartime campaigns',
            'Enlisted soldiers alone—rather than generals or officials—face international prosecution',
            'Surviving Nazi leaders received blanket pardons in exchange for recovery loans',
          ],
          answerIndex: 0,
          rationale: 'Holding senior political and military perpetrators personally accountable for crimes against humanity shaped modern human-rights law and the UN Genocide Convention.',
        },
      },
    ],
  },
  {
    unit: 9,
    summary: 'Post-1945 Europe navigated Cold War partition, Marshall recovery, welfare democracies, decolonization, and the peaceful 1989-1991 fall of communism, building the European Union while confronting migration, technology, globalization, and new identity debates.',
    objective: 'Evaluate Cold War diplomacy, European integration, decolonization, the collapse of communism, and late 20th- and 21st-century social and economic transformations.',
    sections: [
      {
        heading: 'Cold War Division, Economic Recovery, and Postwar Ethnic Conflict',
        content: 'After 1945 an "Iron Curtain" split Europe between U.S.-aligned NATO democracies and the Soviet Warsaw Pact. U.S. Marshall Plan aid (1948-1951) fueled Western Europe\'s "economic miracle" and mixed welfare states, while Soviet-directed command economies lagged in consumer goods. Crises—the 1948 Berlin Airlift, 1956 Hungarian and 1968 Prague Spring crackdowns (Brezhnev Doctrine), and 1961 Berlin Wall—hardened division before 1970s detente, Willy Brandt\'s Ostpolitik, and the 1975 Helsinki Accords eased tension and gave dissidents human-rights leverage. Even after communism fell, virulent ethnic nationalism tore Yugoslavia apart in the 1990s (Bosnian War, Srebrenica genocide), contrasting with localized conflicts resolved democratically in Northern Ireland and Spain.',
        keyTerms: ['Marshall Plan', 'NATO and Warsaw Pact', 'Brezhnev Doctrine', 'Ostpolitik and Helsinki Accords', 'breakup of Yugoslavia'],
        examples: [
          'Charles de Gaulle built an independent French nuclear deterrent and exited NATO\'s unified command (1966) to guard sovereignty.',
          'Khrushchev\'s 1956 de-Stalinization freed many gulag prisoners yet preserved one-party Communist rule.',
          'Northern Ireland\'s 1998 Good Friday Agreement channelled protracted sectarian conflict into power-sharing politics.',
        ],
        nonExamples: [
          'Assuming NATO intervened militarily inside Hungary (1956) or Czechoslovakia (1968)—fear of nuclear war kept NATO out.',
          'Thinking Stalin allowed Eastern European satellites to accept Marshall Plan dollars; Moscow blocked participation.',
          'Believing European ethnic violence vanished cleanly once the Cold War ended in 1991—Yugoslavia suffered Europe\'s worst atrocities since WWII.',
        ],
        misconception: 'Students sometimes view the 1975 Helsinki Accords as a purely symbolic border treaty; its "Basket Three" human-rights clauses became a vital legal banner for Czech Charter 77 and Soviet bloc dissidents.',
        dataRows: [
          ['U.S. Marshall Plan sends $13B+ to Western Europe (1948-51).', 'Sparks industrial boom and undercuts domestic Communist Parties.', 'That Marshall aid financed Soviet Five-Year Plans in Poland.'],
          ['Soviet tanks crush 1956 Hungary and 1968 Prague Spring.', 'Enforces Brezhnev Doctrine limits while West avoids nuclear war.', 'That NATO troops invaded Prague to restore democracy.'],
          ['Yugoslavia splinters into Bosnian War and Srebrenica (1990s).', 'Exposes lethal post-communist ethnic nationalism requiring NATO action.', 'That Soviet forces occupied Sarajevo to enforce unity in 1995.'],
        ],
        retrieval: [
          'State both the economic and political purposes of the 1948 Marshall Plan.',
          'Compare Western Europe\'s postwar "economic miracle" with Soviet-bloc central planning.',
          'Explain how Ostpolitik and the 1975 Helsinki Accords advanced detente yet aided dissidents.',
          'Contrast Yugoslavia\'s 1990s breakup with the political resolution of Northern Ireland\'s Troubles.',
        ],
        transfer: 'On Cold War causation questions, pair geopolitical security blocs (NATO/Warsaw) with competing economic models (welfare market vs. central command).',
        check: {
          prompt: 'How did the 1975 Helsinki Accords and Willy Brandt\'s Ostpolitik reshape East-West relations during 1970s detente?',
          choices: [
            'They normalized borders while embedding human-rights pledges aiding dissidents',
            'They launched immediate Western military campaigns to reunite Berlin forcefully',
            'They severed diplomatic and trade contact between Bonn and Warsaw',
            'They dissolved NATO and placed West Berlin under East German rule',
          ],
          answerIndex: 0,
          rationale: 'Recognizing postwar frontiers eased Cold War friction while Helsinki\'s human-rights commitments gave Eastern bloc activists international moral leverage.',
        },
      },
      {
        heading: 'Western Democracies, Decolonization, Feminism, Fall of Communism, and the EU',
        content: 'Postwar Western democracies built broad welfare states (e.g., Britain\'s NHS) before 1970s oil shocks and stagflation triggered 1980s neoliberal privatization under leaders like Margaret Thatcher. Exhausted by WWII and facing vigorous anti-colonial nationalism, Britain and France dismantled vast Asian and African empires—with Algeria\'s brutal war toppling France\'s Fourth Republic (1958). Simultaneously, Simone de Beauvoir\'s The Second Sex (1949) energized second-wave feminism expanding women\'s careers and leadership. In the East, Poland\'s Solidarity union and Mikhail Gorbachev\'s perestroika and glasnost unleashed peaceful 1989 revolutions, the fall of the Berlin Wall, German reunification (1990), and Soviet dissolution (1991). Meanwhile, integration progressed from ECSC (1951) and EEC (1957) to the European Union (Maastricht, 1992-1993) and eastward enlargement, navigating persistent tensions between shared markets and national sovereignty (e.g., Brexit).',
        keyTerms: ['welfare state and stagflation', 'decolonization', 'second-wave feminism', 'perestroika, glasnost, Solidarity', 'European Union (Maastricht)'],
        examples: [
          'Poland\'s Solidarity union won semi-free June 1989 elections, igniting the domino collapse of Eastern bloc communism.',
          'Gorbachev abandoned the Brezhnev Doctrine, allowing the Berlin Wall to open peacefully in November 1989.',
          'The 1992 Maastricht Treaty established EU citizenship and paved the way for the Euro single currency.',
        ],
        nonExamples: [
          'Assuming Gorbachev launched perestroika and glasnost intending to dissolve the USSR—he sought to revitalize Soviet socialism.',
          'Thinking European decolonization was uniformly peaceful; French wars in Indochina and Algeria inflicted massive casualties.',
          'Believing EU integration eliminated all sovereign-debt, migration, or populist Eurosceptic tensions.',
        ],
        misconception: 'Students often confuse perestroika ("restructuring" the stagnant command economy) with glasnost ("openness" loosening censorship); remember both unintentionally exposed party failure and accelerated 1989-1991 collapse.',
        dataRows: [
          ['1970s OPEC oil shocks cause Western "stagflation."', 'Ends postwar boom and spurs Thatcherite privatization and deregulation.', 'That oil embargoes doubled Western industrial growth immediately.'],
          ['Gorbachev\'s perestroika/glasnost meet Poland\'s Solidarity.', 'Unleashes peaceful 1989 democratic revolutions and USSR\'s 1991 end.', 'That Gorbachev sent tank armies to crush Berlin protests.'],
          ['ECSC (1951) -> EEC (1957) -> EU Maastricht Treaty (1992-93).', 'Binds European economies peacefully while stirring sovereignty debates.', 'That Eastern European states refused to join the EU after 1991.'],
        ],
        retrieval: [
          'Explain how 1970s stagflation shifted Western European politics from welfare consensus toward Thatcherism.',
          'Compare British decolonization in India with France\'s crisis in Algeria.',
          'Trace how Solidarity, perestroika, and glasnost interacted to end European communism in 1989-1991.',
          'List the three major institutional stages leading from 1951 coal-and-steel pooling to the modern EU.',
        ],
        transfer: 'On Unit 9 LEQs, explain how Western integration (EU) and Eastern collapse (1989-1991) converged in the 2004-2007 eastward expansion of democratic Europe.',
        check: {
          prompt: 'How did Mikhail Gorbachev\'s reforms of perestroika and glasnost unintentionally hasten the end of Soviet communism?',
          choices: [
            'Economic disruption and open debate unleashed democratic and national demands',
            'Gorbachev sent massive tank armies to crush every peaceful rally in Prague',
            'Market restructuring rapidly lifted Soviet consumer output above West German levels',
            'Glasnost tightened press censorship strictly to conceal Chernobyl and past purges',
          ],
          answerIndex: 0,
          rationale: 'Disrupted command supply chains, newfound freedom to criticize party failures, and renouncing military force in Eastern Europe triggered rapid collapse.',
        },
      },
      {
        heading: 'Migration, Technology, Globalization, and Contemporary Culture',
        content: 'Booming 1950s-1960s Western factories recruited millions of Mediterranean "guest workers" and postcolonial migrants who settled permanently, enriching multicultural cities while later spurring intense debates over assimilation, secularism, and far-right populism—especially amid the 2015 refugee crisis. Technological shifts—from CERN\'s World Wide Web (1989) and medical contraception to post-Chernobyl Green Parties and renewable-energy policy—propelled Europe\'s postindustrial service economy, even as global offshoring hollowed out legacy coal-and-steel belts and exposed Europe to the 2008 financial crisis. Culturally, May 1968 student-worker protests, declining church attendance, globalized pop culture, and aging low-birthrate demographics continue reshaping 21st-century Europe.',
        keyTerms: ['guest workers (Gastarbeiter)', 'CERN and World Wide Web', 'Chernobyl and Green Parties', 'postindustrial globalization', 'May 1968 and demographic aging'],
        examples: [
          'Tim Berners-Lee invented the World Wide Web at CERN in Geneva (1989) and released it openly to the world.',
          'Radioactive fallout from the 1986 Chernobyl disaster discredited Soviet secrecy and boosted European Green Parties.',
          'Falling birthrates and longer lifespans strained European pension systems and made immigration economically vital yet politically contested.',
        ],
        nonExamples: [
          'Thinking postwar European migration began only in 2015—active guest-worker and postcolonial recruitment started in the 1950s.',
          'Assuming globalization benefited all European districts equally—older industrial regions suffered sharp factory job losses.',
          'Believing Europe\'s contemporary birthrates are soaring; sub-replacement fertility and aging populations define demographic trends.',
        ],
        misconception: 'Students sometimes view modern European populism purely as cultural backlash; pair demographic and migration debates directly with post-1970s deindustrialization and 2008-2010 austerity shocks.',
        dataRows: [
          ['1950s-1960s labor shortages bring Gastarbeiter and migrants.', 'Diversifies urban workforces yet sparks modern identity/border debates.', 'That postwar migrants were recruited mainly during high unemployment.'],
          ['1986 Chernobyl fallout spreads across Europe.', 'Energizes Green Parties, emissions rules, and renewable energy policy.', 'That Chernobyl convinced citizens Soviet oversight was transparent.'],
          ['Falling fertility meets global offshoring and May 1968 culture.', 'Strains welfare pensions while reshaping youth and secular norms.', 'That contemporary Europe is returning rapidly to rural peasant farming.'],
        ],
        retrieval: [
          'Explain why Western European states recruited guest workers in the 1950s-1960s and how migration politics shifted later.',
          'Connect CERN, antibiotics, contraception, and Chernobyl to late 20th-century European society and politics.',
          'Describe two economic gains and two regional strains produced by post-1970 globalization in Europe.',
          'Summarize the major cultural and demographic trends distinguishing 21st-century Europe from 1914.',
        ],
        transfer: 'On capstone continuity-and-change essays (1914 to present), contrast imperial Great Power rivalry with supranational EU integration and new global interdependence.',
        check: {
          prompt: 'Why did Western European governments actively recruit millions of guest workers and postcolonial migrants in the 1950s-1960s?',
          choices: [
            'Booming postwar industry faced acute labor shortages domestically',
            'Severe postwar unemployment forced Western nations to export factory hands abroad',
            'European Union statutes mandated replacing native industrial employees with foreigners',
            'Cold War treaties directed West Germany to hire American factory engineers',
          ],
          answerIndex: 0,
          rationale: 'Rapid "economic miracle" expansion outstripped domestic labor supply, leading West Germany, France, and Britain to draw workers who later settled permanently.',
        },
      },
    ],
  },
];

function buildApeuroDiagrams(chapters) {
  const diagramSpecs = [
    {
      unit: 1,
      title: 'Renaissance to Atlantic Expansion Flow (c. 1450-1648)',
      subtitle: 'Linking humanism, print, New Monarchies, and global commerce',
      nodes: [
        { id: 'n1', label: '1. Humanism & Print', detail: 'Classical recovery, philology, and Gutenberg presses speed inquiry and vernacular literacy.' },
        { id: 'n2', label: '2. New Monarchies', detail: 'Centralized courts, regular taxes, and church concordats fund competitive states.' },
        { id: 'n3', label: '3. Maritime Voyages', detail: 'Caravels, compasses, and rivalries unlock direct Atlantic and Asian sea routes.' },
        { id: 'n4', label: '4. Global Shift', detail: 'Columbian Exchange, coerced labor, and Price Revolution move wealth to Atlantic ports.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'informs statecraft' },
        { from: 'n2', to: 'n3', label: 'finances fleets' },
        { from: 'n3', to: 'n4', label: 'reshapes economy' },
      ],
    },
    {
      unit: 2,
      title: 'Reformation Fracture to Westphalian Sovereignty (1517-1648)',
      subtitle: 'From clerical reform to Catholic renewal and balance-of-power peace',
      nodes: [
        { id: 'n1', label: '1. Protestant Splits', detail: 'Luther, Calvin, Henry VIII, and Anabaptists break Western Christian unity.' },
        { id: 'n2', label: '2. Catholic Renewal', detail: 'Council of Trent, Jesuits, and Baroque art revitalize Catholic discipline and faith.' },
        { id: 'n3', label: '3. Religious Wars', detail: 'French civil strife and Thirty Years\' War fuse confession with dynastic rivalry.' },
        { id: 'n4', label: '4. Westphalia (1648)', detail: 'Secular sovereign states and religious pluralism among realms replace papal hegemony.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'provokes renewal' },
        { from: 'n2', to: 'n3', label: 'escalates into war' },
        { from: 'n3', to: 'n4', label: 'yields sovereignty' },
      ],
    },
    {
      unit: 3,
      title: 'Divergent State Building: Constitutional vs. Absolutist (1648-1815)',
      subtitle: 'How fiscal-military strain produced competing European political models',
      nodes: [
        { id: 'n1', label: '1. War & Fiscal Crisis', detail: 'Standing gunpowder armies force heavier taxation and administrative overhaul.' },
        { id: 'n2', label: '2. Constitutional Path', detail: 'England (1689 Bill of Rights, Bank) and Dutch Republic bind power to commerce.' },
        { id: 'n3', label: '3. Absolutist Path', detail: 'Louis XIV, Hohenzollerns, and Peter the Great centralize courts, armies, and elites.' },
        { id: 'n4', label: '4. Balance of Power', detail: 'Mercantilist competition and Peace of Utrecht (1713) check continental hegemony.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'parliamentary credit' },
        { from: 'n1', to: 'n3', label: 'centralized crowns' },
        { from: 'n3', to: 'n4', label: 'checked by coalitions' },
      ],
    },
    {
      unit: 4,
      title: 'Scientific Method to Enlightenment Reform & Limits',
      subtitle: 'From Newtonian cosmos to public-sphere critique and Enlightened Despots',
      nodes: [
        { id: 'n1', label: '1. Empirical Science', detail: 'Copernicus to Newton and Harvey replace ancient authority with testable laws.' },
        { id: 'n2', label: '2. Public Sphere', detail: 'Salons, coffeehouses, Encyclopedie, and Neoclassicism spread critical reason.' },
        { id: 'n3', label: '3. Political & Market Ideas', detail: 'Montesquieu, Rousseau, Smith, Beccaria, and Wollstonecraft challenge old order.' },
        { id: 'n4', label: '4. Despot Limits', detail: 'Frederick II, Catherine II, and Joseph II modernize administration yet guard autocracy.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'inspires rationalism' },
        { from: 'n2', to: 'n3', label: 'circulates reform' },
        { from: 'n3', to: 'n4', label: 'tested by power' },
      ],
    },
    {
      unit: 5,
      title: 'French Revolutionary Arc to Vienna & Romanticism (1789-1815)',
      subtitle: 'Tracking fiscal crisis through radicalization, empire, and conservative reaction',
      nodes: [
        { id: 'n1', label: '1. Debt & 1789 Liberal Phase', detail: 'Global war debt sparks National Assembly, Rights of Man, and end of feudal dues.' },
        { id: 'n2', label: '2. Radicalization & Terror', detail: 'Foreign war, inflation, and sans-culottes drive Terror and mass citizen armies.' },
        { id: 'n3', label: '3. Napoleonic Paradox', detail: 'Civil Code exports legal equality while conquest ignites anti-French nationalism.' },
        { id: 'n4', label: '4. Vienna & Romanticism', detail: 'Concert of Europe restores balance while Romantics exalt passion and folk identity.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'war escalates crisis' },
        { from: 'n2', to: 'n3', label: 'stabilized by empire' },
        { from: 'n3', to: 'n4', label: 'triggers reaction' },
      ],
    },
    {
      unit: 6,
      title: 'Industrial Transformation: Tech, Ideologies & Social Reform (1815-1914)',
      subtitle: 'Tracing factory capitalism through 1848 upheaval into institutional reform',
      nodes: [
        { id: 'n1', label: '1. Two Industrial Waves', detail: 'British steam/textiles expand into continental rails, Bessemer steel, and electricity.' },
        { id: 'n2', label: '2. Urban Class Strain', detail: 'Overcrowded slums, child labor, and uneven regional growth sharpen class divides.' },
        { id: 'n3', label: '3. Competing Ideologies', detail: 'Conservatism, liberalism, Marxism, and revisionism collide across 1830 and 1848.' },
        { id: 'n4', label: '4. State & Civic Reform', detail: 'Factory acts, sanitation, schooling, unions, and Bismarckian insurance stabilize states.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'reshapes society' },
        { from: 'n2', to: 'n3', label: 'sparks movements' },
        { from: 'n3', to: 'n4', label: 'pressures reform' },
      ],
    },
    {
      unit: 7,
      title: 'Realpolitik Unification, Modernity & New Imperialism (1850-1914)',
      subtitle: 'How unification, modern science, and imperial partition heightened rivalry',
      nodes: [
        { id: 'n1', label: '1. Realpolitik States', detail: 'Crimean split lets Cavour, Garibaldi, and Bismarck forge Italy and Germany.' },
        { id: 'n2', label: '2. Modern Uncertainty', detail: 'Darwin, Einstein, Freud, Nietzsche, and Cubism unsettle Victorian absolutes.' },
        { id: 'n3', label: '3. New Imperialism', detail: 'Quinine, steamers, Maxim guns, and Berlin Conference partition Africa and Asia.' },
        { id: 'n4', label: '4. Alliance Tension', detail: 'Weltpolitik, naval races, and Moroccan/Balkan crises polarize Europe by 1914.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'modernizes societies' },
        { from: 'n2', to: 'n3', label: 'arms & rationalizes empire' },
        { from: 'n3', to: 'n4', label: 'hardens rival blocs' },
      ],
    },
    {
      unit: 8,
      title: 'Europe\'s Thirty Years\' Crisis: WWI to Holocaust & Superpower Shift (1914-1945)',
      subtitle: 'Connecting total war, Versailles fragility, fascism, and global decline',
      nodes: [
        { id: 'n1', label: '1. WWI & 1917 Russia', detail: 'Trench attrition topples four empires, births Soviet Russia, and yields Versailles.' },
        { id: 'n2', label: '2. Crash & Totalitarianism', detail: '1929 Depression shatters Weimar, elevating Nazi/Fascist and Stalinist dictatorships.' },
        { id: 'n3', label: '3. WWII & Holocaust', detail: 'Appeasement fails; total global war and industrialized Nazi genocide devastate Europe.' },
        { id: 'n4', label: '4. Reckoning & Decline', detail: 'Nuremberg law and existentialism confront ruin as U.S. and USSR eclipse Europe.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'leaves fragile peace' },
        { from: 'n2', to: 'n3', label: 'unleashes aggression' },
        { from: 'n3', to: 'n4', label: 'ends European primacy' },
      ],
    },
    {
      unit: 9,
      title: 'Cold War Partition to European Integration & Globalization (1945-Present)',
      subtitle: 'Tracing recovery, 1989 collapse, EU unity, and 21st-century challenges',
      nodes: [
        { id: 'n1', label: '1. Bipolar Division', detail: 'Marshall Plan, NATO, Warsaw Pact, and Berlin Wall lock Cold War Europe.' },
        { id: 'n2', label: '2. Social Transformation', detail: 'Welfare states, decolonization, second-wave feminism, and guest workers reshape society.' },
        { id: 'n3', label: '3. 1989-1991 Collapse', detail: 'Solidarity, perestroika, and glasnost topple communism; Yugoslavia fractures violently.' },
        { id: 'n4', label: '4. EU & Global Strains', detail: 'Maastricht EU integration confronts globalization, aging demographics, and populism.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'rebuilds societies' },
        { from: 'n2', to: 'n3', label: 'erodes Soviet bloc' },
        { from: 'n3', to: 'n4', label: 'expands integration' },
      ],
    },
  ];

  const diagrams = diagramSpecs.map((spec, idx) => {
    const ch = chapters[idx];
    return {
      id: `ap-euro-diagram-${String(spec.unit).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      subtitle: spec.subtitle,
      diagramType: 'concept-flow',
      spec: {
        nodes: spec.nodes,
        edges: spec.edges,
      },
      accessibility: {
        altText: `${spec.title}: four-stage historical synthesis flow from ${spec.nodes[0].label} through ${spec.nodes[3].label}.`,
        textEquivalent: spec.nodes.map((n) => `${n.label}: ${n.detail}`),
        fallbackMode: 'ordered-text-equivalent',
        requiredForComprehension: false,
      },
      references: ch.references.slice(),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP European History accessible concept-flow diagram; independent subject-expert and accessibility validation remain pending.',
    };
  });

  const diagramPlacements = diagrams.map((diagram, idx) => {
    const ch = chapters[idx];
    const targetSection = ch.sections[0];
    return {
      id: `ap-euro-placement-${String(idx + 1).padStart(2, '0')}`,
      diagramId: diagram.id,
      chapterId: ch.id,
      sectionId: targetSection.id,
      placement: 'after-core-explanation',
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { diagrams, diagramPlacements };
}

module.exports = { APEURO_CHAPTER_SPECS, buildApeuroDiagrams };

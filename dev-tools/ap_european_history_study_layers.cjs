#!/usr/bin/env node
'use strict';

// Full AP European History study layers:
// - 9 Quick Reference Cards (1 per unit)
// - 36 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 9 Unscored SAQ (3), DBQ (3), & LEQ (3) Workshops (100% unique prompt, stimulus, taskParts,
//   planningFrame, successCriteria, commonPitfalls, sampleOutline)
// - Builders for flashcards (27, all back >= 80 chars), memoryAids (9),
//   topicDiagnosticRoutes (27), studySessionPlans (11), spacedReviewPlans (9),
//   unitReviewRoutes (9), reviewLadders (3), and practiceForms (3 x 55-MCQ internal forms).

const { APEURO_UNITS, unitReferences } = require('./ap_european_history_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP European History SAQ/DBQ/LEQ written-response planning workshop with synthetic historical prompts and document summaries. AlloFlow does not score essays. Not an official College Board prompt, document set, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Renaissance Humanism, Printing, New Monarchies & Atlantic Expansion',
      purpose: 'Connects Italian/Northern humanism, Gutenberg print, fiscal state-building, and the Columbian Exchange (c. 1450-1648).',
      checklist: [
        'Distinguish Italian civic humanism (Bruni, Machiavelli) from Northern Christian humanism (Erasmus, More).',
        'Link maritime tech (caravel, astrolabe, lateen sail) and royal charters to bypassing Ottoman-Venetian spice routes.',
        'Track biological flows (Old World smallpox -> Americas; New World potato/maize -> Europe) and Price Revolution winners/losers.',
      ],
      formulas: [
        'Renaissance Context = Italian trade wealth + post-plague capital + 1453 Byzantine scholars -> classical revival.',
        'Price Revolution = American silver + rising European population -> inflation squeezing fixed-rent nobles and wage laborers.',
        'Commercial Shift = Mediterranean hubs (Venice/Genoa) -> Atlantic powers (Seville, Antwerp, Amsterdam, London).',
      ],
      decisionRules: [
        'When comparing Erasmus and Machiavelli -> contrast moral Christian renewal with pragmatic Italian state survival.',
        'When asked why Atlantic slavery surged -> cite Indigenous disease collapse plus labor-intensive Caribbean/Brazilian sugar.',
        'When sourcing a 1500s royal charter -> check for mercantilist bullion rivalry against Iberian competitors.',
      ],
      cautions: [
        'Do not describe Renaissance humanists as secular atheists—most remained devout Christians.',
        'Never reverse Columbian Exchange origins (horses = Old World; potatoes/maize = New World).',
        'Remember Eastern Europe tightened a "second serfdom" even as Western serfdom waned.',
      ],
    },
    {
      unit: 2,
      title: 'Reformation Doctrines, Catholic Renewal, Religious Wars & Baroque Art',
      purpose: 'Separates Protestant confessions, Council of Trent reforms, Thirty Years\' War phases, and Catholic vs. Dutch Baroque.',
      checklist: [
        'Contrast Luther (sola fide, princely order), Calvin (predestination, Geneva Consistory), Henry VIII (dynastic breach), and Anabaptists.',
        'Note Trent\'s dual stance: firm on traditional Catholic dogma yet decisive in curbing clerical corruption via seminaries.',
        'Track the Thirty Years\' War pivot from Bohemian confessional clash to Richelieu\'s geopolitical anti-Habsburg war.',
      ],
      formulas: [
        'Peace of Augsburg (1555) = cuius regio, eius religio (Catholic/Lutheran princes ONLY; no Calvinists or individual freedom).',
        'Peace of Westphalia (1648) = Calvinists included + Dutch/Swiss independence + sovereign German states.',
        'Baroque Split = Papal/Royal Baroque (theatrical grandeur: Bernini) vs. Dutch Baroque (intimate domestic realism: Vermeer).',
      ],
      decisionRules: [
        'When Catholic France backs Lutheran Sweden -> classify under raison d\'etat / politique statecraft.',
        'When analyzing witchcraft trial peaks (1560-1650) -> unite religious strife, Little Ice Age crop failure, and marginalization of older women.',
        'When reading a 1525 Luther tract condemning peasants -> explain his distinction between spiritual liberty and social obedience.',
      ],
      cautions: [
        'Never claim the Peace of Augsburg granted individual freedom of conscience.',
        'Do not confuse the 1598 Edict of Nantes (France) with the 1648 Peace of Westphalia (HRE).',
        'Witch trials peaked in the early modern era (1560-1650), not the medieval Dark Ages.',
      ],
    },
    {
      unit: 3,
      title: 'Constitutionalism, Absolutism, Mercantilism & Balance of Power',
      purpose: 'Compares English/Dutch constitutional models with French, Prussian, Austrian, and Russian absolutism (c. 1648-1815).',
      checklist: [
        'Trace England\'s arc: Civil War (1642-49) -> Protectorate -> Restoration (1660) -> Glorious Revolution & Bill of Rights (1688-89).',
        'Pair Hobbes (absolute order via contract) against Locke (natural rights and right to replace tyrannical rule).',
        'Compare absolutist noble bargains: Versailles ritual (Louis XIV), Junker officers/serfs (Prussia), Table of Ranks (Peter the Great).',
      ],
      formulas: [
        'British Fiscal Edge = Parliamentary tax consent + Bank of England (1694) -> low-interest war credit outlasting France.',
        'Mercantilism (Colbert & Navigation Acts) = Protective tariffs + colonial trade monopolies + bullion surplus.',
        'Peace of Utrecht (1713) = Bars Franco-Spanish union + grants Britain Gibraltar/asiento -> upholds balance of power.',
      ],
      decisionRules: [
        'When comparing Polish decline with Prussian rise -> contrast liberum veto paralysis with Junker-royal fiscal centralization.',
        'When evaluating "absolutism" in an LEQ -> qualify with practical limits (distance, local customs, noble tax privileges).',
        'When analyzing Agricultural Revolution effects -> connect clover/turnip rotation and enclosure to higher yields plus landless wage labor.',
      ],
      cautions: [
        'Never equate 1689 English constitutionalism with universal democratic suffrage.',
        'Peter the Great intensified—never abolished—Russian serfdom while Westernizing military tech.',
        'Louis XIV\'s 1685 revocation of the Edict of Nantes weakened French industry by driving Huguenot artisans abroad.',
      ],
    },
    {
      unit: 4,
      title: 'Scientific Revolution, Enlightenment Public Sphere & Enlightened Despots',
      purpose: 'Bridges Newtonian empirical laws to Enlightenment political/economic reform, cultural shifts, and absolutist limits.',
      checklist: [
        'Map the astronomical revolution: Copernicus -> Kepler (ellipses) -> Galileo (telescope) -> Newton (universal gravity, 1687).',
        'Distinguish Bacon (inductive empiricism) from Descartes (deductive rationalism) and Vesalius/Harvey from Galen.',
        'Audit Enlightened Absolutists (Frederick II, Catherine II, Joseph II) for genuine legal/toleration gains vs. serfdom and Polish partitions.',
      ],
      formulas: [
        'Philosophe Map = Montesquieu (checks) · Voltaire (toleration) · Rousseau (general will) · Smith (free market) · Beccaria (no torture) · Wollstonecraft (women\'s education).',
        '18th-Century Population Boom = Agricultural yields + potatoes + plague waning + transport (BEFORE antibiotics).',
        'Art Shift = Rococo (playful aristocratic elegance) -> Neoclassicism (austere Roman civic virtue: David).',
      ],
      decisionRules: [
        'When Pugachev\'s Rebellion appears in a source -> tie it to Catherine II halting serf reform and backing noble power (1785).',
        'When assessing Enlightenment universality -> note both natural-rights ideals and exclusions of women/colonized peoples.',
        'When identifying salon culture -> emphasize women salonnières bridging nobles and bourgeois philosophes in a public sphere.',
      ],
      cautions: [
        'Early scientists like Kepler and Newton remained devout Christians, not modern atheists.',
        'Enlightened Despots guarded autocracy fiercely—none surrendered sovereignty to elected parliaments.',
        'Do not credit 1700s population growth to modern antibiotics or municipal sewer systems.',
      ],
    },
    {
      unit: 5,
      title: 'Global War Debt, French Revolution, Napoleon, Vienna & Romanticism',
      purpose: 'Tracks late-18th-century imperial debt through 1789-1815 revolutionary upheaval, Congress of Vienna balance, and Romanticism.',
      checklist: [
        'Connect Seven Years\' War and American Revolution debt + noble parlement obstruction to the 1789 Estates-General.',
        'Separate phases cleanly: Liberal (1789-91) -> Radical Terror & levee en masse (1792-94) -> Directory -> Napoleon (1799-1815).',
        'Weigh Napoleon\'s dual legacy: Napoleonic Code male equality/meritocracy vs. patriarchy, censorship, and anti-French nationalist backlash.',
      ],
      formulas: [
        'Revolutionary Escalation = Foreign invasion + Vendee revolt + bread inflation + sans-culottes -> Committee of Public Safety Terror.',
        'Congress of Vienna (1815) = Metternich\'s Legitimacy + Buffer States + Moderate peace with France -> Great Power peace until 1914.',
        'Romanticism = Emotion + sublime nature + medieval folklore (Volksgeist) + critique of cold mechanism (Shelley, Blake).',
      ],
      decisionRules: [
        'When reading Edmund Burke (1790) -> link to conservative defense of organic tradition against abstract rationalist demolition.',
        'When evaluating the Haitian Revolution (1791-1804) -> connect enslaved emancipation to France\'s 1794 decree and Louisiana Purchase.',
        'When contrasting Vienna (1815) and Versailles (1919) -> highlight moderate reintegration of France vs. punitive isolation of Germany.',
      ],
      cautions: [
        'The Napoleonic Code rolled back—never expanded—women\'s legal property and divorce rights.',
        'The 1790 Civil Constitution of the Clergy alienated devout rural peasants rather than uniting France.',
        'Britain broke from Metternich\'s Congress interventionism in the 1820s to guard Latin American trade.',
      ],
    },
    {
      unit: 6,
      title: 'Two Industrial Revolutions, Modern Ideologies, 1848 & Institutional Reform',
      purpose: 'Distinguishes First vs. Second Industrial Waves, maps competing 19th-century ideologies, and tracks social and urban reforms.',
      checklist: [
        'Separate First Wave (Britain: coal, cotton, Watt steam, rails) from Second Wave (Germany/U.S.: Bessemer steel, chemicals, electricity, oil).',
        'Compare conservatism (Carlsbad Decrees), classical liberalism (constitutions/free trade), utopian socialism, Marxism, and Bernstein revisionism.',
        'Explain why 1848 revolts fell (bourgeois-worker and ethnic rifts) while Britain avoided revolution (1832 Reform Act, 1846 Corn Law repeal).',
      ],
      formulas: [
        'British Industrial Formula = Coal/iron + rivers + Bank credit + colonies + enclosed agricultural surplus.',
        'Urban & State Reform = Chadwick/Snow/Haussmann sewers + Factory Acts + compulsory schooling + Bismarckian social insurance.',
        'Suffrage Contrast = Millicent Fawcett (constitutional suffragists) vs. Emmeline Pankhurst WSPU (militant suffragettes).',
      ],
      decisionRules: [
        'When Bismarck\'s 1880s pensions appear -> identify conservative "state socialism" designed to undercut SPD Marxists.',
        'When analyzing 1840s Ireland -> tie monoculture potato blight and rigid laissez-faire relief to famine and emigration.',
        'When comparing German vs. British late-1800s industry -> highlight Zollverein unified market plus technical research universities.',
      ],
      cautions: [
        'Never confuse 19th-century classical liberalism (laissez-faire) with 20th-century welfare-state liberalism.',
        'Working-class women labored in factories and domestic service despite middle-class "separate spheres" ideals.',
        'Britain\'s 1832 Reform Act enfranchised middle-class men—not workers or women.',
      ],
    },
    {
      unit: 7,
      title: 'Realpolitik Unification, Modernity & New Imperialism (1850-1914)',
      purpose: 'Synthesizes Italian/German unification, scientific/artistic modernism, and the motives and fallout of New Imperialism.',
      checklist: [
        'Connect Crimean War (1853-56) breakup of the Concert to Cavour/Garibaldi (Italy, 1861) and Bismarck\'s 3 wars (Germany, 1871).',
        'Contrast Darwin\'s natural selection with Herbert Spencer\'s Social Darwinism, and trace Einstein, Curie, Freud, Nietzsche, and Cubism.',
        'Explain New Imperialism enablers (quinine, steamers, telegraphs, Maxim guns), Berlin Conference (1884-85), and colonial resistance.',
      ],
      formulas: [
        'German Unification Sequence = Denmark (1864) -> Austria (1866) -> France (1870-71) -> Reich upset of 1815 balance.',
        'Visual Shift = Realism (Courbet/Zola) -> Impressionism (Monet light) -> Post-Impressionism (van Gogh) -> Cubism (Picasso planes).',
        'Imperial Blowback = 1857 Indian Rebellion (British Raj) · Boxer Revolt · Hobson/Conrad critiques · Fashoda & Moroccan Crises.',
      ],
      decisionRules: [
        'When Wilhelm II dismisses Bismarck (1890) -> trace dropped Russian treaty + naval race directly to the Triple Entente.',
        'When analyzing the Dreyfus Affair -> link antisemitic polarization to 1905 French secularism and Theodor Herzl\'s Zionism.',
        'When weighing New Imperialism causes -> balance economic raw materials against strategic prestige and racial ideology.',
      ],
      cautions: [
        'Do not credit Charles Darwin himself with inventing Social Darwinism.',
        'Not a single African representative attended the 1884-1885 Berlin Conference.',
        'Nationalism unified Italy and Germany while destabilizing multiethnic Austria-Hungary and the Ottoman Empire.',
      ],
    },
    {
      unit: 8,
      title: 'WWI, Russian Revolution, Totalitarianism, WWII & Holocaust (1914-1945)',
      purpose: 'Maps Europe\'s Thirty Years\' Crisis from 1914 mobilization and 1917 Russia through Depression, fascism, WWII, and Nuremberg.',
      checklist: [
        'Trace WWI stalemate (defensive firepower), total home-front mobilization, U.S. 1917 entry, and Versailles Article 231/minority flaws.',
        'Separate Feb. 1917 (Provisional Govt stays in war) -> Oct. 1917 Bolsheviks -> 1921 NEP -> 1928 Stalin Five-Year Plans/Holodomor.',
        'Contrast fascism and Stalinist communism cleanly, explain 1938 Munich appeasement, and trace Holocaust escalation to Nuremberg Trials.',
      ],
      formulas: [
        'Depression Cascade = Oct. 1929 U.S. crash -> Dawes loan recall -> European bank collapse -> Weimar ruin & Nazi surge.',
        'WWII Turning Points = El Alamein (1942) + Stalingrad (1942-43) + D-Day Normandy (1944) -> Allied victory & superpower shift.',
        'Holocaust Escalation = Nuremberg Laws (1935) -> Kristallnacht (1938) -> Ghettos/Einsatzgruppen -> Wannsee/Extermination Camps.',
      ],
      decisionRules: [
        'When comparing Hitler and Stalin -> pair shared totalitarian tools (media, secret police, single party) with opposing ideology (nationalist/capitalist vs. Marxist class).',
        'When sourcing Keynes (1919) -> connect his critique of punitive reparations to European economic interdependence.',
        'When interpreting Dada, Surrealism, or existentialism -> tie them to post-war trauma and ethical responsibility amid absurdity.',
      ],
      cautions: [
        'Hitler never won an outright majority in a free German election; he consolidated dictatorship via the 1933 Enabling Act.',
        'The Holocaust was a state-bureaucratic genocide, not spontaneous local riots.',
        'Never overlook the decisive scale of the Soviet Eastern Front in defeating Nazi Germany.',
      ],
    },
    {
      unit: 9,
      title: 'Cold War Partition, 1989 Collapse, EU Integration & Contemporary Europe',
      purpose: 'Traces postwar reconstruction, decolonization, welfare/neoliberal shifts, 1989-1991 revolutions, EU growth, and modern global strains.',
      checklist: [
        'Pair Marshall Plan + NATO + Western "economic miracle" against Comecon + Warsaw Pact + Brezhnev Doctrine crackdowns (1956, 1968).',
        'Connect Poland\'s Solidarity union + Gorbachev\'s perestroika/glasnost directly to 1989 Berlin Wall, 1990 German unity, and 1991 USSR end.',
        'Trace European integration (ECSC 1951 -> EEC 1957 -> EU Maastricht 1992-93) alongside decolonization, feminism, migration, and globalization.',
      ],
      formulas: [
        'Detente Hinge = Brandt\'s Ostpolitik + 1975 Helsinki Accords -> normalized borders + human-rights leverage for dissidents.',
        'Economic Arc = Postwar Welfare Consensus (NHS) -> 1970s Oil Stagflation -> 1980s Thatcherite Privatization -> 2008 Debt Crisis.',
        'Contemporary Tensions = Aging demographics + guest workers/migration + postindustrial offshoring -> EU vs. populist Euroscepticism.',
      ],
      decisionRules: [
        'When asked why Western Europe recruited migrants in the 1950s-1960s -> cite booming industrial labor shortages (Gastarbeiter).',
        'When analyzing 1990s Bosnia/Srebrenica -> link post-communist ethnic nationalism to Yugoslavia\'s violent breakup.',
        'When connecting Simone de Beauvoir (1949) to postwar change -> tie social construction of gender to second-wave legal and career gains.',
      ],
      cautions: [
        'Gorbachev aimed to reform—not dismantle—Soviet socialism when launching perestroika and glasnost.',
        'NATO never sent troops into Hungary (1956) or Czechoslovakia (1968) to avoid nuclear war.',
        'Contemporary Europe faces low birthrates and demographic aging, not soaring youth population booms.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APEURO_UNITS[spec.unit - 1];
    return {
      id: `ap-euro-ref-${String(spec.unit).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP European History quick-reference study card; independent subject-expert review remains pending.',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Unit 1
    [1, 'Civic Humanism', 'Italian Renaissance educational ideal applying classical rhetoric, ethics, and history to prepare citizens for active public leadership in republics and courts.'],
    [1, 'Christian Humanism', 'Northern Renaissance movement (Erasmus, More) pairing classical philology with early Christian scripture to reform church morality and society.'],
    [1, 'New Monarchies', 'Late 15th- and early 16th-century centralizing crowns (Spain, France, England) that curbed feudal armies, regularized taxes, and strengthened royal courts.'],
    [1, 'Price Revolution', 'Sustained 16th-century European inflation driven by population growth and American silver inflows that rewarded merchants while squeezing wage earners and fixed-rent landlords.'],
    // Unit 2
    [2, 'Sola Fide / Sola Scriptura', 'Martin Luther\'s core Protestant doctrines asserting salvation comes by faith alone and that scripture—not papal tradition—holds supreme religious authority.'],
    [2, 'Peace of Augsburg (1555)', 'Imperial settlement granting German princes authority to choose Catholicism or Lutheranism for their territories while excluding Calvinists and individual freedom of worship.'],
    [2, 'Council of Trent (1545-1563)', 'Catholic Reformation assembly reaffirming traditional dogma (seven sacraments, faith plus works) while banning indulgence sales and mandating diocesan seminaries.'],
    [2, 'Politique', 'Early modern ruler or statesman (such as Henry IV of France or Elizabeth I) who prioritized state stability and survival above rigid confessional uniformity.'],
    // Unit 3
    [3, 'Glorious Revolution (1688)', 'Bloodless English transition replacing Catholic James II with William and Mary under the 1689 Bill of Rights, cementing parliamentary supremacy over crown prerogative.'],
    [3, 'Mercantilism', 'Early modern economic policy seeking national bullion surplus and military strength through protective tariffs, state-backed workshops, and colonial trade monopolies.'],
    [3, 'Intendants', 'Salaried royal administrative officials—often drawn from the middle class or robe nobility—deployed by Louis XIV to collect taxes and curb provincial aristocratic power.'],
    [3, 'Peace of Utrecht (1713)', 'Treaty ending the War of the Spanish Succession that upheld Europe\'s balance of power by barring union of the French and Spanish thrones and boosting British sea power.'],
    // Unit 4
    [4, 'Heliocentrism', 'Astronomical model pioneered by Copernicus and confirmed mathematically and observationally by Kepler, Galileo, and Newton placing the Sun at the center of planetary orbits.'],
    [4, 'Public Sphere', '18th-century network of salons, coffeehouses, academies, and print periodicals where nobles and bourgeois citizens debated politics and culture outside direct royal control.'],
    [4, 'Laissez-Faire Capitalism', 'Economic philosophy articulated by Adam Smith (1776) advocating free competition, division of labor, and minimal state tariffs over mercantilist monopolies.'],
    [4, 'Enlightened Absolutism', '18th-century governance by monarchs (Frederick II, Catherine II, Joseph II) who adopted rational legal and toleration reforms to boost state efficiency while preserving autocracy.'],
    // Unit 5
    [5, 'Levee en Masse (1793)', 'French revolutionary decree mobilizing the entire citizen population for national war effort, transforming European warfare from small professional armies to mass ideological conflict.'],
    [5, 'Napoleonic Code (1804)', 'Uniform French civil law code enshrining male legal equality, property rights, and meritocracy while restricting women\'s civil autonomy and political dissent.'],
    [5, 'Concert of Europe', 'Post-1815 diplomatic framework initiated at the Congress of Vienna whereby Great Powers coordinated balance of power and conservative stability to prevent general continental war.'],
    [5, 'Romanticism', 'Late 18th- and early 19th-century cultural movement celebrating intense emotion, untamed nature, medieval folklore, and individual imagination against mechanistic rationalism.'],
    // Unit 6
    [6, 'Zollverein (1834)', 'Prussian-led tariff-free customs union uniting most German states (excluding Austria) into a large commercial market that accelerated German industrialization.'],
    [6, 'Second Industrial Revolution', 'Post-1870 wave of science-driven industry led by Germany and the U.S. centered on Bessemer steel, synthetic chemicals, electricity, petroleum engines, and corporate trusts.'],
    [6, 'Revisionist Socialism', 'Late 19th-century movement led by Eduard Bernstein arguing that expanding suffrage, legal unions, and rising wages enabled gradual democratic reform rather than violent Marxist revolution.'],
    [6, 'Bismarckian Social Insurance', 'Pioneering 1880s German state sickness, accident, and old-age pension laws enacted by conservative Chancellor Bismarck to win worker loyalty and weaken Social Democrats.'],
    // Unit 7
    [7, 'Realpolitik', 'Pragmatic, unsentimental statecraft (exemplified by Cavour and Bismarck) deploying calculated diplomacy, railways, and military force to achieve national unification and power.'],
    [7, 'Social Darwinism', 'Pseudoscientific distortion of Darwinian evolution (popularized by Herbert Spencer) misapplying "survival of the fittest" to rationalize class inequality, racial hierarchy, and empire.'],
    [7, 'Berlin Conference (1884-1885)', 'European diplomatic meeting establishing "effective occupation" rules for partitioning Africa without any African representation, accelerating the Scramble for Africa.'],
    [7, 'Dreyfus Affair (1894-1906)', 'Wrongful treason conviction of French Jewish officer Alfred Dreyfus that polarized France over antisemitism, led to 1905 church-state separation, and inspired political Zionism.'],
    // Unit 8
    [8, 'New Economic Policy (NEP)', 'Vladimir Lenin\'s 1921 temporary retreat from War Communism permitting small private farming and retail trade while retaining state control over heavy industry and banking.'],
    [8, 'Totalitarianism', '20th-century dictatorship (Nazi, Fascist, Stalinist) deploying single-party ideology, mass media propaganda, secret police, and terror to control both public and private life.'],
    [8, 'Appeasement', '1930s Anglo-French diplomatic strategy—culminating at the 1938 Munich Conference—making territorial concessions to Nazi Germany hoping to prevent another devastating world war.'],
    [8, 'Nuremberg Trials (1945-1946)', 'Post-WWII Allied tribunal establishing individual international criminal liability for war crimes and crimes against humanity regardless of "superior orders."'],
    // Unit 9
    [9, 'Marshall Plan (1948-1951)', 'Massive U.S. economic recovery program investing over $13 billion in Western Europe to rebuild industry, foster cooperation, and curb domestic Communist appeal.'],
    [9, 'Ostpolitik', 'West German Chancellor Willy Brandt\'s 1970s detente diplomacy normalizing relations, treaties, and trade with East Germany, Poland, and the Soviet Union.'],
    [9, 'Perestroika and Glasnost', 'Mikhail Gorbachev\'s late-1980s Soviet reforms—"restructuring" the stagnant economy and "openness" easing censorship—that unintentionally accelerated communism\'s 1989-1991 collapse.'],
    [9, 'Maastricht Treaty (1992-1993)', 'Landmark integration treaty transforming the European Economic Community into the European Union, creating EU citizenship and establishing the framework for the Euro currency.'],
  ];

  return entries.map(([unitNumber, term, definition], index) => {
    const unit = APEURO_UNITS[unitNumber - 1];
    const ch = chapters[unitNumber - 1];
    return {
      id: `ap-euro-gloss-${String(index + 1).padStart(2, '0')}`,
      term,
      definition,
      unitId: unit.id,
      chapterId: ch.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      references: unitReferences(unitNumber),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP European History glossary entry; independent subject-expert review remains pending.',
    };
  });
}

function buildMisconceptions(items) {
  const families = [
    {
      id: 'ap-euro-mf-01',
      title: 'Anachronistic Presentism on Early Modern Religion & Rights',
      domainIds: ['renaissance-and-exploration', 'age-of-reformation', 'absolutism-and-constitutionalism'],
      summary: 'Projecting modern secularism, universal democracy, or individual religious liberty back onto Renaissance humanists, the 1555 Peace of Augsburg, or 1689 English constitutionalism.',
      trapPattern: 'Claiming humanists were atheists, Augsburg gave peasants personal religious choice, or the 1689 Bill of Rights created universal suffrage.',
      correctionRule: 'Anchor every claim in contemporary boundaries: humanists remained Christian, Augsburg empowered princes only, and 1689 empowered propertied Parliament.',
    },
    {
      id: 'ap-euro-mf-02',
      title: 'Confusing Early Modern Absolutism with 20th-Century Totalitarianism',
      domainIds: ['absolutism-and-constitutionalism', 'scientific-philosophical-and-political-developments', 'twentieth-century-global-conflicts'],
      summary: 'Treating Louis XIV or Enlightened Despots as possessing unlimited modern police-state control, or ignoring how fascist and communist ideologies differed sharply despite shared totalitarian tools.',
      trapPattern: 'Equating Versailles court etiquette with Nazi/Stalinist mass-media terror, or lumping fascism and communism as identical economic systems.',
      correctionRule: 'Distinguish negotiated early modern absolutism from 20th-century mass-mobilized totalitarianism, and separate fascist nationalist capitalism from Marxist class struggle.',
    },
    {
      id: 'ap-euro-mf-03',
      title: 'Conflating First and Second Industrial Revolutions & Economic "Isms"',
      domainIds: ['industrialization-and-its-effects', 'nineteenth-century-perspectives-and-politics'],
      summary: 'Mixing British First Wave textiles/steam (1780-1850) with German/U.S. Second Wave steel/electricity (1870-1914), or confusing 19th-century laissez-faire liberalism with modern welfare politics.',
      trapPattern: 'Placing electricity in 1820, assuming Bismarck passed pensions out of Marxism, or blaming 18th-century population growth on modern antibiotics.',
      correctionRule: 'Pin exact eras and motives: First Wave = Britain/coal/textiles; Second Wave = Germany/steel/chemicals/electricity; classical liberalism = free markets & constitutions.',
    },
    {
      id: 'ap-euro-mf-04',
      title: 'Mixing Up Key Postwar Peace Settlements & Diplomatic Crises',
      domainIds: ['conflict-crisis-and-reaction', 'twentieth-century-global-conflicts', 'cold-war-and-contemporary-europe'],
      summary: 'Confusing Westphalia (1648), Utrecht (1713), Vienna (1815), Berlin (1884-85), and Versailles (1919), or misunderstanding why moderate Vienna kept Great Power peace while punitive Versailles faltered.',
      trapPattern: 'Claiming the Congress of Vienna punished France harshly like Versailles, or saying African kings helped negotiate the 1884 Berlin Conference.',
      correctionRule: 'Anchor each treaty to its core rule: Westphalia = state sovereignty; Utrecht = no Franco-Spanish union; Vienna = moderate conservative balance; Versailles = German war guilt.',
    },
    {
      id: 'ap-euro-mf-05',
      title: 'Treating European Revolutions & Decolonization as Monocausal or Instant',
      domainIds: ['conflict-crisis-and-reaction', 'twentieth-century-global-conflicts', 'cold-war-and-contemporary-europe'],
      summary: 'Reducing 1789, 1848, 1917 Russia, or 1989 to a single cause or overlooking crucial turning phases (e.g., Feb. vs. Oct. 1917; Lenin\'s NEP vs. Stalin\'s Five-Year Plans).',
      trapPattern: 'Calling the 1917 Russian Revolution one single Bolshevik event or saying Gorbachev launched perestroika hoping to dissolve the USSR.',
      correctionRule: 'Trace multi-causal chains and phase shifts—separating triggering fiscal/war shocks from ideological escalation and unintended consequences.',
    },
    {
      id: 'ap-euro-mf-06',
      title: 'Summarizing Primary Documents Instead of Sourcing (HIPP) & Contextualizing',
      domainIds: ['age-of-reformation', 'scientific-philosophical-and-political-developments', 'nineteenth-century-perspectives-and-politics'],
      summary: 'Paraphrasing what an excerpt says without explaining how Historical Situation, Intended Audience, Purpose, or Point of View shapes its argument on DBQs and MCQs.',
      trapPattern: 'Writing "Document 2 says colonists should grow sugar" without analyzing the merchant\'s mercantilist audience or royal-charter purpose.',
      correctionRule: 'Apply HIPP explicitly: explain HOW the author\'s role, audience, or historical moment shaped why they framed the claim that way.',
    },
  ];

  const playbooks = families.map((family, idx) => {
    const linkedItems = items.filter((item) => family.domainIds.includes(item.domainId)).slice(0, 8).map((item) => item.id);
    const primaryUnitIdx = APEURO_UNITS.findIndex((u) => u.id === family.domainIds[0]);
    const unitNum = primaryUnitIdx >= 0 ? primaryUnitIdx + 1 : 1;
    return {
      id: `ap-euro-pb-${String(idx + 1).padStart(2, '0')}`,
      familyId: family.id,
      title: `Repair Playbook ${idx + 1}: ${family.title}`,
      domainIds: family.domainIds,
      linkedItemIds: linkedItems,
      stages: [
        { stage: 'recognize', label: 'Recognize the historical reasoning trap', action: `Spot the signature error: ${family.trapPattern}` },
        { stage: 'repair', label: 'Apply the chronological and sourcing rule', action: family.correctionRule },
        { stage: 'practice', label: 'Rework historical evidence tables', action: 'Test the distinction on two worked historical tables from the linked chapter sections and draft one qualified claim.' },
        { stage: 'retry', label: 'Verify transfer on fresh items', action: `Complete ${linkedItems.length} linked diagnostic items and explain aloud why each distractor fails chronologically or causally.` },
      ],
      references: unitReferences(unitNum),
      unscored: true,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP European History misconception remediation playbook; independent subject-expert review remains pending.',
    };
  });

  return { misconceptionFamilies: families, misconceptionRemediationPlaybooks: playbooks };
}

function buildApeuroWorkshops() {
  // 9 Unscored FRQ Workshops: 3 SAQ + 3 DBQ + 3 LEQ across all 9 units.
  const specs = [
    {
      unit: 1,
      topicIds: ['1.2', '1.3', '1.4', '1.8'],
      taskType: 'SAQ: Short-Answer Question (Unscored Workshop)',
      title: 'Workshop 1 (SAQ): Humanism, Printing & the Atlantic Commercial Shift',
      prompt: 'Respond to all three parts (A, B, and C) using concise, specific historical evidence from c. 1450 to c. 1648.',
      stimulus: 'Synthetic Historical Context Prompt: Between 1450 and 1600, Europe experienced simultaneous transformations in classical scholarship, book production, and maritime trade. While Italian merchants initially dominated Mediterranean commerce, new oceanic voyages and vernacular presses rapidly broadened European intellectual and economic horizons.',
      taskParts: [
        'Part A: Identify and explain ONE specific difference between Italian civic humanism and Northern Christian humanism.',
        'Part B: Explain ONE specific way movable-type printing transformed European cultural or religious life between 1450 and 1600.',
        'Part C: Explain ONE specific economic or demographic consequence of the Columbian Exchange for Europe between 1492 and 1648.',
      ],
      planningFrame: [
        { label: 'ACE Method', guidance: 'For each part, Answer directly, Cite a named historical example (e.g., Erasmus, Valla, potato, Price Revolution), and Explain the causal link.' },
        { label: 'Part A Contrast', guidance: 'Contrast Florentine public statecraft (Bruni/Machiavelli) with Northern biblical moral renewal (Erasmus/More).' },
        { label: 'Part B Print Link', guidance: 'Connect Gutenberg\'s press directly to vernacular Bibles, lowered book costs, and rapid Reformation or humanist circulation.' },
        { label: 'Part C Exchange Link', guidance: 'Tie New World potatoes/maize to population growth OR American silver plus rising population to the 16th-century Price Revolution.' },
      ],
      successCriteria: [
        'Each part stays focused, concise (3-4 sentences), and answers the exact prompt task verb.',
        'Names specific historical actors, works, or mechanisms rather than vague generalities like "new ideas spread."',
        'Avoids anachronism (never claiming humanists were atheists or printing ended censorship instantly).',
        'Explicitly explains WHY the cited evidence answers the question.',
      ],
      commonPitfalls: [
        'Writing a long multi-paragraph essay when SAQs reward crisp, targeted ACE responses per part.',
        'Naming "the printing press" without explaining a concrete consequence such as vernacular standardization or pamphlet debates.',
        'Reversing Columbian Exchange directions by claiming horses came from the Americas or potatoes came from Europe.',
        'Ignoring the comparative requirement in Part A by describing only Italian humanism.',
      ],
      sampleOutline: [
        'Part A: Whereas Italian civic humanists like Leonardo Bruni used classical Latin rhetoric to train citizens for active urban politics, Northern Christian humanists like Desiderius Erasmus applied Greek philology to early scripture to reform clerical morality within the Church.',
        'Part B: Gutenberg\'s movable-type press slashed book costs and multiplied vernacular printing across hundreds of towns, allowing reformers and scholars to circulate pamphlets faster than royal or papal censors could suppress them.',
        'Part C: Massive inflows of Potosi silver combined with growing European populations drove the 16th-century Price Revolution, enriching market merchants while eroding purchasing power for wage laborers and fixed-rent landlords.',
      ],
    },
    {
      unit: 2,
      topicIds: ['2.2', '2.4', '2.5', '2.8'],
      taskType: 'DBQ: Document-Based Question (Unscored Workshop)',
      title: 'Workshop 2 (DBQ): Religious Conviction vs. Political Expediency (1517-1648)',
      prompt: 'Evaluate the extent to which political and dynastic ambitions, rather than purely religious conviction, drove European conflicts during the Age of Reformation (1517-1648).',
      stimulus: 'Synthetic 4-Document Packet Summary: Doc 1 (1525 pamphlet by a Saxon prince\'s advisor defending Lutheran pastors while claiming abandoned abbey revenues to strengthen territorial courts); Doc 2 (1555 Peace of Augsburg decree empowering territorial princes to choose Catholic or Lutheran confession); Doc 3 (1598 royal preamble by King Henry IV justifying the Edict of Nantes to end civil ruin); Doc 4 (1635 diplomatic memorandum from Cardinal Richelieu\'s ministry justifying French subsidies to Lutheran Sweden to break Habsburg encirclement).',
      taskParts: [
        'Draft a contextualization paragraph (3-4 sentences) situating 1517-1648 amid clerical abuses, print, and Holy Roman Empire fragmentation.',
        'Write a defensible, qualified DBQ thesis weighing sincere confessional motives against rising political statecraft across the era.',
        'Plan two body groups integrating all four synthetic documents plus HIPP sourcing on at least two documents and one outside piece of evidence.',
      ],
      planningFrame: [
        { label: 'Context & Thesis', guidance: 'Set late-medieval church abuses and fragmented German politics, then argue religious zeal sparked conflicts that increasingly yielded to dynastic raison d\'etat.' },
        { label: 'Body 1 (Confessional & Local)', guidance: 'Pair Docs 1-2 with outside evidence (Luther\'s 95 Theses, Council of Trent, Defenestration of Prague) showing intertwined faith and princely autonomy.' },
        { label: 'Body 2 (Politique & Statecraft)', guidance: 'Pair Docs 3-4 (Henry IV\'s Edict of Nantes and Richelieu backing Sweden) with the 1648 Peace of Westphalia showing state survival overriding dogma.' },
        { label: 'HIPP Sourcing Move', guidance: 'Explain how Richelieu\'s role as chief minister of Catholic France surrounded by Spanish/Austrian Habsburgs explains why geopolitical security trumped Catholic solidarity.' },
      ],
      successCriteria: [
        'Contextualization explicitly bridges pre-1517 conditions directly into the essay\'s thesis.',
        'Thesis establishes a nuanced line of reasoning rather than picking an extreme "100% political" or "100% religious" binary.',
        'Uses documents to PROVE an argument rather than summarizing "Doc 1 says... Doc 2 says..." sequentially.',
        'Includes explicit HIPP sourcing explaining how POV, audience, or situation shapes at least two documents plus specific outside evidence.',
      ],
      commonPitfalls: [
        'Listing document summaries one by one ("In Doc 1... In Doc 2...") with no thematic grouping.',
        'Writing a vague sourcing tag ("Doc 4 is biased because Richelieu was French") without connecting bias to geopolitical encirclement.',
        'Claiming the Peace of Augsburg granted individual religious liberty instead of princely choice.',
        'Forgetting to integrate specific outside historical evidence beyond the provided packet.',
      ],
      sampleOutline: [
        'Thesis: Although genuine theological grievances ignited the Protestant split and early civil wars, by the late 16th and 17th centuries dynastic survival and balance-of-power statecraft increasingly governed European conflicts, culminating in Westphalian state sovereignty.',
        'Body 1 (Intertwined Faith & Princely Autonomy): Docs 1 and 2 show how German princes embraced Lutheran reform to secure monastic lands and imperial autonomy under cuius regio, eius religio, even as sincere doctrinal convictions fueled Tridentine renewal and Bohemian revolt.',
        'Body 2 (Triumph of Raison d\'Etat): Docs 3 and 4 demonstrate politique rulers prioritizing kingdom survival—Henry IV ending French civil carnage via Nantes and Catholic Cardinal Richelieu bankrolling Lutheran Sweden against Catholic Habsburgs (HIPP: encircled French minister)—paving the way for Westphalia (outside evidence).',
      ],
    },
    {
      unit: 3,
      topicIds: ['3.2', '3.4', '3.7', '3.8'],
      taskType: 'LEQ: Long Essay Question (Unscored Workshop)',
      title: 'Workshop 3 (LEQ Comparison): Constitutional Britain vs. Absolutist France (1648-1715)',
      prompt: 'Evaluate the relative effectiveness of constitutional monarchy in England and absolutist monarchy in France in consolidating state power and fiscal stability between 1648 and 1715.',
      stimulus: 'Synthetic LEQ Comparison Focus: Both Britain and France confronted severe 17th-century civil conflict (English Civil War; French Fronde) and relentless European warfare. Yet by the 1713 Peace of Utrecht, the two states had constructed sharply divergent institutional solutions to taxation, elite loyalty, and military finance.',
      taskParts: [
        'Compose a contextualization opening tracing 17th-century Military Revolution costs and civil unrest across Western Europe.',
        'Formulate a defensible comparative thesis weighing institutional control against long-term fiscal resilience.',
        'Map three comparative body themes (legislative/noble control, finance/credit, and religious policy) anchored in specific evidence.',
      ],
      planningFrame: [
        { label: 'Comparative Thesis', guidance: 'Argue that while Louis XIV achieved impressive short-term royal centralization, Britain\'s constitutional Parliament and Bank built superior long-term fiscal-military strength.' },
        { label: 'Governance & Elites', guidance: 'Compare England\'s 1689 Bill of Rights and parliamentary supremacy with Louis XIV\'s Versailles court ritual and middle-class intendants.' },
        { label: 'Finance & Mercantilism', guidance: 'Compare Britain\'s Bank of England (1694) and Navigation Acts with Colbert\'s tariffs, taille burden, and Louis XIV\'s 1715 debt crisis.' },
        { label: 'Religious & Complexity Check', guidance: 'Contrast Louis XIV\'s 1685 revocation of Nantes (Huguenot brain drain) against England\'s Toleration Act (noting Catholic exclusions for nuance).' },
      ],
      successCriteria: [
        'Organizes paragraphs by thematic comparison (governance, finance, religion) rather than two disconnected summaries.',
        'Uses exact named evidence (Bill of Rights 1689, Bank of England 1694, intendants, Colbert, Revocation of Nantes, Utrecht 1713).',
        'Qualifies both systems accurately—noting limits on Louis XIV\'s absolutism and elite property limits on Britain\'s Parliament.',
        'Explicitly explains causal links between institutional design and 1713 strategic outcomes.',
      ],
      commonPitfalls: [
        'Writing one half entirely about France and the second half entirely about England without direct comparative analysis.',
        'Calling 1689 Britain a modern democracy with universal voting rights.',
        'Claiming Louis XIV had zero institutional constraints or forgetting his crushing war debts by 1715.',
        'Confusing Jean-Baptiste Colbert\'s mercantilism with Adam Smith\'s later laissez-faire economics.',
      ],
      sampleOutline: [
        'Thesis: Although Louis XIV\'s Versailles system and royal intendants initially forged unrivaled continental prestige, England\'s post-1688 constitutional monarchy proved more fiscally resilient by wedding parliamentary tax legitimacy to low-interest public credit.',
        'Body 1 (Elite Integration): Louis XIV tamed sword nobles through court ritual while sidelining the Estates-General; Britain resolved Stuart clashes via the 1689 Bill of Rights, co-opting landed and commercial elites inside Parliament.',
        'Body 2 (Fiscal & Confessional Outcomes): While Colbert\'s tariffs boosted revenue, noble tax exemptions, four costly wars, and expelling ~200,000 skilled Huguenots (1685) strained France; Britain\'s Bank of England (1694) funded naval dominance confirmed at Utrecht (1713).',
      ],
    },
    {
      unit: 4,
      topicIds: ['4.2', '4.3', '4.6', '4.7'],
      taskType: 'SAQ: Short-Answer Question (Unscored Workshop)',
      title: 'Workshop 4 (SAQ): Newtonian Science, Enlightenment Reform & Enlightened Absolutism',
      prompt: 'Answer all three parts (A, B, and C) with specific historical evidence from the Scientific Revolution and Enlightenment (c. 1600-1795).',
      stimulus: 'Synthetic Historical Context Prompt: Scientific breakthroughs in astronomy, physics, and medicine convinced 18th-century thinkers that rational inquiry could uncover natural laws governing human institutions—a conviction both radical reformers and centralizing monarchs selectively embraced.',
      taskParts: [
        'Part A: Explain ONE specific way Scientific Revolution methods or discoveries directly influenced Enlightenment political or economic thought.',
        'Part B: Identify and explain ONE concrete reform enacted by an 18th-century "Enlightened Absolutist" monarch (Frederick II, Catherine II, or Joseph II).',
        'Part C: Explain ONE specific historical limitation showing where Enlightened Absolutism fell short of Enlightenment ideals.',
      ],
      planningFrame: [
        { label: 'Part A Bridge', guidance: 'Link Isaac Newton\'s universal laws of nature or Baconian empiricism directly to Montesquieu, Smith, or Beccaria seeking rational laws for justice and markets.' },
        { label: 'Part B Reform', guidance: 'Cite a concrete policy: Frederick II\'s religious toleration/legal codification, Catherine II\'s legal instruction/patronage, or Joseph II\'s Edict of Toleration and serf abolition.' },
        { label: 'Part C Limit', guidance: 'Cite Pugachev\'s Rebellion pushing Catherine II to deepen serfdom (1785 Charter), noble backlash reversing Joseph II\'s edicts, or the Partitions of Poland.' },
        { label: 'Precision Check', guidance: 'Ensure every part names a specific thinker, ruler, or policy and explains the causal mechanism cleanly.' },
      ],
      successCriteria: [
        'Clearly distinguishes scientific foundations (Newton, Bacon) from their 18th-century social applications.',
        'Supplies accurate, ruler-specific reforms without mixing up Frederick II, Catherine II, and Joseph II.',
        'Explains WHY geopolitical or aristocratic constraints curbed Enlightened Absolutism.',
        'Maintains concise, crisp SAQ structure with zero filler.',
      ],
      commonPitfalls: [
        'Claiming Frederick II or Catherine II abolished serfdom permanently (only Joseph II briefly abolished it before reversals).',
        'Saying Enlightenment thinkers abandoned all religion rather than targeting intolerance and arbitrary authority.',
        'Describing Newton\'s gravity without actually connecting it to Enlightenment social or political theory.',
        'Citing 19th-century reforms like Alexander II\'s 1861 emancipation out of period.',
      ],
      sampleOutline: [
        'Part A: Isaac Newton\'s Principia (1687) demonstrated that universal mathematical laws governed nature, inspiring thinkers like Adam Smith (1776) and Cesare Beccaria (1764) to argue that rational natural laws—free market competition and proportionate secular justice—should replace mercantilist monopolies and torture.',
        'Part B: Austrian Emperor Joseph II issued the Edict of Toleration (1781) granting religious freedom to Protestants and Orthodox Christians alongside expanded civil rights for Jews, while attempting to abolish serfdom and tax noble lands.',
        'Part C: After Pugachev\'s Rebellion (1773-1775) alarmed Russian elites, Catherine the Great abandoned serf reform and issued the 1785 Charter of the Nobility tightening serfdom—demonstrating autocratic survival overrode Enlightenment egalitarianism.',
      ],
    },
    {
      unit: 5,
      topicIds: ['5.4', '5.5', '5.6', '5.7'],
      taskType: 'DBQ: Document-Based Question (Unscored Workshop)',
      title: 'Workshop 5 (DBQ): Evaluating Napoleon\'s Revolutionary & Authoritarian Legacy',
      prompt: 'Evaluate the extent to which Napoleon Bonaparte preserved the principles of the French Revolution across France and Europe between 1799 and 1815.',
      stimulus: 'Synthetic 4-Document Packet Summary: Doc 1 (1804 excerpt from the Napoleonic Code proclaiming legal equality of French male citizens and abolition of feudal dues while affirming husbands\' guardianship over wives); Doc 2 (1808 decree by Napoleon\'s prefect in Westphalia abolishing serfdom and guild monopolies); Doc 3 (1810 confidential police report from Minister Joseph Fouche closing Parisian newspapers critical of conscription); Doc 4 (1813 German nationalist broadsheet urging Prussian students to expel French occupiers and end heavy war requisitions).',
      taskParts: [
        'Frame a contextualization opening tracing how French revolutionary instability (Terror, Directory) enabled Napoleon\'s 1799 coup.',
        'Draft a qualified DBQ thesis distinguishing Napoleon\'s preservation of civic/legal equality from his suppression of political liberty and national self-determination.',
        'Outline two analytical body sections integrating all 4 documents, HIPP sourcing on at least two documents, and outside evidence (e.g., Concordat of 1801, Haitian Revolution, or Congress of Vienna).',
      ],
      planningFrame: [
        { label: 'Thesis Tension', guidance: 'Weigh civic/anti-feudal preservation ("preserved legal equality and meritocracy") against authoritarian limits ("curtailed women, press, and conquered peoples").' },
        { label: 'Body 1 (Preserved Gains)', guidance: 'Group Docs 1-2 to prove Napoleon cemented end of feudalism, serfdom, and guild privilege in France and conquered German lands; add Concordat/lycees as outside proof.' },
        { label: 'Body 2 (Betrayals & Backlash)', guidance: 'Group Docs 1 (patriarchy), 3 (Fouche censorship), and 4 (German anti-French nationalism) showing how imperial police rule and requisitions undermined liberty.' },
        { label: 'HIPP Sourcing', guidance: 'Contrast Fouche\'s internal secret police report (candor about silencing dissent) with the 1813 German broadsheet (mobilizing patriotic resistance against foreign taxation).' },
      ],
      successCriteria: [
        'Uses Doc 1\'s internal contradiction (male equality vs. female subordination) to demonstrate high-level nuance.',
        'Integrates all four documents logically around thematic claims rather than walking through Docs 1-4 mechanically.',
        'Provides specific outside evidence (e.g., Concordat of 1801, Continental System, 1812 Russian campaign, or 1815 Congress of Vienna).',
        'Explains how HIPP sourcing illuminates the reliability or purpose of at least two sources.',
      ],
      commonPitfalls: [
        'Claiming Napoleon preserved 100% of revolutionary ideals while ignoring Fouche\'s censorship and women\'s legal rollbacks.',
        'Claiming Napoleon restored Old Regime noble estates and feudal serfdom.',
        'Forgetting that Napoleon\'s conquests unintentionally fueled German and Spanish nationalism.',
        'Summarizing documents without linking them explicitly back to the thesis.',
      ],
      sampleOutline: [
        'Thesis: Although Napoleon Bonaparte institutionalized the French Revolution\'s core social and legal achievements—abolishing feudalism, serfdom, and guild barriers across much of Europe—he systematically betrayed its political and gender liberties through police censorship, patriarchal family law, and exploitative imperial occupation.',
        'Body 1 (Civic & Anti-Feudal Preservation): Docs 1 and 2 confirm Napoleon codified male legal equality, property protection, and meritocracy in France and Westphalia, reinforced by lycee schools and the 1801 Concordat stabilizing religious peace (outside evidence).',
        'Body 2 (Authoritarian Rollbacks & Nationalist Backlash): Yet Doc 1 curtails women\'s civil rights, Doc 3 (HIPP: candid internal police report by Fouche) exposes systematic press suppression, and Doc 4 (HIPP: 1813 wartime recruitment broadsheet) shows French requisitions sparking anti-Napoleonic nationalism across Europe.',
      ],
    },
    {
      unit: 6,
      topicIds: ['6.4', '6.6', '6.7', '6.9'],
      taskType: 'LEQ: Long Essay Question (Unscored Workshop)',
      title: 'Workshop 6 (LEQ Causation): Industrialization & the Transformation of European Politics (1815-1914)',
      prompt: 'Evaluate the extent to which industrialization transformed European political ideologies and state social policies between 1815 and 1914.',
      stimulus: 'Synthetic LEQ Causation Focus: In 1815, conservative dynasties sought to preserve aristocratic agrarian order through the Concert of Europe. By 1914, industrial cities, railways, mass literacy, trade unions, socialist parties, and social-insurance statutes had reshaped European governance dramatically.',
      taskParts: [
        'Draft a contextualization paragraph connecting Britain\'s early coal-and-textile mills and the 1815 conservative settlement to emerging urban tensions.',
        'Craft a defensible thesis tracing how industrial class conflict forced states from laissez-faire conservatism toward mass politics and institutional reform.',
        'Outline three progressive body paragraphs covering (1) new ideologies, (2) 1830-1848 upheaval vs. British reform, and (3) late-19th-century state intervention and welfare.',
      ],
      planningFrame: [
        { label: 'Thesis & Causation', guidance: 'Argue industrialization decisively reoriented politics around urban class demands—generating Marxism and unions while compelling conservative and liberal states alike to enact social reforms.' },
        { label: 'Ideological Shift', guidance: 'Trace classical liberalism (Corn Law repeal), utopian socialism (Owen), Marxism (1848 Manifesto), and Bernstein\'s revisionist democracy.' },
        { label: 'Revolt vs. Reform', guidance: 'Compare 1848 continental class/ethnic uprisings with Britain\'s gradual 1832 Reform Act, Sadler Report/1833 Factory Act, and Chartism.' },
        { label: 'Late-Century State', guidance: 'Cite Haussmann/Chadwick urban sanitation, compulsory schooling, and Bismarck\'s 1880s social insurance—qualifying with persistent agrarian Eastern autocracy (Russia).' },
      ],
      successCriteria: [
        'Demonstrates clear causal links between factory/urban change and specific political laws or ideologies.',
        'Distinguishes First Wave (early laissez-faire & 1830-48 turmoil) from Second Wave (mass parties, unions, & social welfare).',
        'Includes geographic nuance comparing industrialized Western/Central Europe against slower-industrializing Eastern autocracy.',
        'Sustains analytical commentary rather than listing disconnected industrial inventions.',
      ],
      commonPitfalls: [
        'Listing spinning jennies and steam engines without explaining how they changed political ideologies or state policies.',
        'Assuming only socialists backed social legislation—ignoring conservative Bismarckian welfare and Disraeli\'s reforms.',
        'Treating all of Europe as uniformly industrialized by 1850.',
        'Confusing classical 19th-century free-market liberalism with 20th-century welfare liberalism.',
      ],
      sampleOutline: [
        'Thesis: Between 1815 and 1914, industrialization fundamentally reshaped European politics by creating urban bourgeois and working classes whose competing demands generated modern liberalism and Marxism and ultimately compelled states to replace strict laissez-faire with sanitation, public schooling, and social insurance.',
        'Body 1 (Ideological Mobilization): Factory slums and child labor documented in Britain\'s 1832 Sadler Report broke blind laissez-faire, catalyzing Chartist petitions, Marxist class critique (1848), and later Bernstein\'s parliamentary revisionism.',
        'Body 2 (State Institutional Adaptation & Regional Limits): While 1848 revolutions exposed class divisions, Britain\'s Reform Acts and Bismarck\'s 1880s health/pension insurance integrated mass electorates into industrial states—even as agrarian tsarist Russia resisted parliamentary modernization far longer.',
      ],
    },
    {
      unit: 7,
      topicIds: ['7.2', '7.3', '7.6', '7.7'],
      taskType: 'SAQ: Short-Answer Question (Unscored Workshop)',
      title: 'Workshop 7 (SAQ): Nationalism, Realpolitik & New Imperialism (1850-1914)',
      prompt: 'Respond concisely to all three parts (A, B, and C) using accurate historical evidence from 1850 to 1914.',
      stimulus: 'Synthetic Historical Context Prompt: During the second half of the nineteenth century, European states harnessed industrial railways, mass armies, and fervent nationalism both to redraw Europe\'s own borders and to partition Africa and Asia at unprecedented speed.',
      taskParts: [
        'Part A: Explain ONE way nationalism acted as a unifying force in Europe between 1850 and 1871 using a specific historical example.',
        'Part B: Explain ONE way nationalism acted as a destabilizing or exclusionary force inside Europe between 1867 and 1914.',
        'Part C: Explain ONE specific technological or ideological factor that enabled European "New Imperialism" in Africa between 1870 and 1914.',
      ],
      planningFrame: [
        { label: 'Part A Unifying', guidance: 'Cite Bismarck\'s Realpolitik wars (1864-1871) uniting Germany OR Cavour/Garibaldi uniting Italy by 1861.' },
        { label: 'Part B Destabilizing', guidance: 'Cite ethnic tension in Austria-Hungary/the Balkans OR antisemitic exclusion in France\'s Dreyfus Affair / Russian pogroms.' },
        { label: 'Part C Imperial Driver', guidance: 'Cite quinine, steam riverboats, and Maxim guns enabling interior conquest OR Social Darwinism rationalizing partition after the 1884 Berlin Conference.' },
        { label: 'ACE Check', guidance: 'Keep each response crisp, specific, and explicitly linked to the task verb.' },
      ],
      successCriteria: [
        'Clearly separates constructive state-unification nationalism from centrifugal or exclusionary nationalism.',
        'Supplies exact named events, figures, or technologies rather than generic slogans.',
        'Explains HOW the named factor caused the stated historical outcome.',
        'Remains strictly within the 1850-1914 chronological window.',
      ],
      commonPitfalls: [
        'Citing 1848 romantic revolutions instead of post-1850 Realpolitik unifications in Part A.',
        'Mentioning "better weapons" vaguely without naming breech-loading rifles, Maxim guns, steamers, or quinine.',
        'Ignoring multiethnic empires (Austria-Hungary/Ottoman Balkans) or the Dreyfus Affair in Part B.',
        'Writing overlapping examples for Parts A and B instead of distinct contrasting evidence.',
      ],
      sampleOutline: [
        'Part A: Otto von Bismarck harnessed Prussian military strength and nationalist sentiment across three calculated wars—against Denmark (1864), Austria (1866), and France (1870-1871)—to rally southern German states and proclaim the unified German Empire at Versailles.',
        'Part B: Inside multiethnic Austria-Hungary and the crumbling Ottoman Balkans, competing Czech, Hungarian, and Serbian nationalisms resisted imperial rule—for example, forcing the 1867 Dual Monarchy and later igniting the 1914 Sarajevo crisis.',
        'Part C: Quinine prophylaxis drastically reduced tropical malaria deaths while shallow-draft steam gunboats and Maxim machine guns overcame geographic and military barriers, allowing European powers to partition interior Africa rapidly after the 1884-1885 Berlin Conference.',
      ],
    },
    {
      unit: 8,
      topicIds: ['8.4', '8.5', '8.6', '8.7'],
      taskType: 'DBQ: Document-Based Question (Unscored Workshop)',
      title: 'Workshop 8 (DBQ): Why Interwar Democracy Falters & Totalitarianism Rises (1919-1939)',
      prompt: 'Evaluate the relative importance of economic crisis versus unresolved World War I grievances in destabilizing European democracies between 1919 and 1939.',
      stimulus: 'Synthetic 4-Document Packet Summary: Doc 1 (1919 commentary by British economist John Maynard Keynes warning that punitive Versailles reparations will wreck German recovery); Doc 2 (1923 memoir entry by a German retired teacher watching life savings evaporate during Ruhr hyperinflation); Doc 3 (1932 Nazi election leaflet promising bread and work to six million unemployed Germans while denouncing Versailles "betrayal"); Doc 4 (1936 speech by French Popular Front Premier Leon Blum defending the 40-hour workweek and collective bargaining to protect democratic loyalty against fascism).',
      taskParts: [
        'Write a contextualization opening linking WWI\'s collapse of four empires and the 1919 Versailles peace to fragile postwar republics.',
        'Draft a nuanced DBQ thesis weighing how Versailles resentments laid ideological fuel that the 1929 Great Depression ignited into democratic collapse in Central Europe—yet not uniformly in Western democracies.',
        'Plan two thematic body paragraphs integrating all 4 documents, HIPP sourcing on at least two documents, and specific outside evidence (e.g., Dawes Plan loan recall, Enabling Act, or Munich appeasement).',
      ],
      planningFrame: [
        { label: 'Thesis & Synthesis', guidance: 'Argue WWI grievances primed resentment, yet the 1929 Depression proved the decisive trigger shattering Weimar—whereas Western democracies adapted via social reform.' },
        { label: 'Body 1 (Versailles & Inflation)', guidance: 'Pair Docs 1-2 to show Versailles reparations and 1923 Ruhr hyperinflation eroding middle-class faith in Weimar stability; add Article 231/ethnic minority tensions.' },
        { label: 'Body 2 (1929 Crash & Divergence)', guidance: 'Pair Docs 3-4 with outside proof (1929 U.S. loan recall, 1933 Enabling Act) contrasting Nazi exploitation of mass joblessness against France\'s Popular Front defense of democracy.' },
        { label: 'HIPP Sourcing', guidance: 'Analyze Doc 3\'s propaganda purpose (unifying economic desperation with nationalist scapegoating for 1932 voters) and Doc 4\'s political audience (rallying French workers behind parliamentary reform).' },
      ],
      successCriteria: [
        'Weighs BOTH causes explicitly ("relative importance") rather than discussing only economics or only Versailles.',
        'Uses Doc 4 effectively to show why economic crisis did NOT automatically destroy every democracy.',
        'Executes substantive HIPP sourcing explaining how speaker purpose or audience shaped at least two sources.',
        'Integrates concrete outside history (Dawes Plan, Enabling Act, Stalinism, or Mussolini) seamlessly.',
      ],
      commonPitfalls: [
        'Treating 1923 hyperinflation and the 1929 Great Depression as the exact same event (they were six years apart, separated by mid-1920s Dawes Plan recovery).',
        'Claiming every European democracy fell to fascism during the 1930s.',
        'Summarizing Docs 1-4 sequentially without grouping by argument.',
        'Skipping outside evidence or giving shallow one-word HIPP labels.',
      ],
      sampleOutline: [
        'Thesis: Although Versailles reparations and national humiliation bred lasting interwar resentment across Germany and Central Europe, the 1929 Great Depression proved the decisive catalyst that collapsed fragile Weimar democracy into Nazi totalitarianism—whereas stronger Western democracies like France weathered economic strain through reformist coalitions.',
        'Body 1 (Postwar Fragility): Docs 1 and 2 illustrate how punitive Versailles terms (Article 231, outside evidence) and 1923 Ruhr hyperinflation alienated German middle-class savers even before 1929, confirming Keynes\'s warning about interdependent European instability.',
        'Body 2 (Depression Catalyst & Democratic Divergence): Once U.S. banks recalled Dawes loans after 1929 (outside evidence), Doc 3 (HIPP: 1932 Nazi campaign leaflet targeting six million jobless voters) fused economic despair with anti-Versailles rage, leading to Hitler\'s 1933 Enabling Act; by contrast, Doc 4 (HIPP: Blum appealing to French labor) shows how Popular Front welfare reforms preserved parliamentary democracy.',
      ],
    },
    {
      unit: 9,
      topicIds: ['9.2', '9.7', '9.10', '9.15'],
      taskType: 'LEQ: Long Essay Question (Unscored Workshop)',
      title: 'Workshop 9 (LEQ Continuity & Change): European Unity, Division & Identity (1945-Present)',
      prompt: 'Evaluate the extent to which European interstate relations and national identity changed between 1945 and the early 21st century.',
      stimulus: 'Synthetic LEQ CCOT Focus: Emerging ruined from World War II in 1945, Europe immediately fractured across Cold War ideological borders while shedding overseas empires. Over the next seven decades, economic integration, the fall of Soviet communism, and globalization dramatically reshaped what it meant to be European.',
      taskParts: [
        'Write a contextualization opening contrasting pre-1945 imperial rivalry and WWII devastation with the bipolar Cold War world.',
        'Develop a nuanced CCOT thesis identifying major structural changes (supranational integration, end of empires, post-1989 democratization) alongside persistent continuities (national sovereignty tensions, regional ethnic or populist conflict).',
        'Map three analytical body sections covering (1) Cold War division & Western integration, (2) 1989-1991 collapse & eastward expansion, and (3) enduring sovereignty/identity challenges.',
      ],
      planningFrame: [
        { label: 'CCOT Thesis', guidance: 'Balance Europe\'s historic pivot from warring imperial states to supranational EU integration against enduring nationalist, sovereignty, and migration tensions.' },
        { label: 'Change 1 (West Integration)', guidance: 'Trace Marshall Plan -> ECSC (1951) -> EEC (1957) -> Maastricht EU (1992-93) healing Franco-German enmity alongside decolonization.' },
        { label: 'Change 2 (End of Partition)', guidance: 'Analyze Solidarity, Gorbachev\'s perestroika/glasnost, 1989 Berlin Wall, 1990 German reunification, and 2004-2007 EU eastward enlargement.' },
        { label: 'Continuity (Identity & Friction)', guidance: 'Qualify change using 1990s Yugoslav ethnic cleansing (Bosnia/Srebrenica), 2008-2010 Eurozone debt friction, migration debates, and Brexit Euroscepticism.' },
      ],
      successCriteria: [
        'Explicitly analyzes BOTH transformative change and durable continuity across 1945 to the 21st century.',
        'Cites accurate chronological milestones across both Western and Eastern Europe.',
        'Connects economic shifts (welfare states, stagflation, globalization) to political identity debates.',
        'Maintains objective, evidence-driven historical analysis without partisan slogans.',
      ],
      commonPitfalls: [
        'Describing only Western European EU growth while omitting Eastern Europe\'s Cold War division and 1989 collapse.',
        'Claiming the end of the Cold War eliminated nationalism or conflict permanently (ignoring Bosnia, Brexit, and populism).',
        'Listing dates chronologically without tying them to continuity-and-change analysis.',
        'Forgetting decolonization and postwar guest-worker immigration when analyzing shifting European identity.',
      ],
      sampleOutline: [
        'Thesis: Between 1945 and the early 21st century, European interstate relations underwent a historic transformation from militarized imperial rivalry and Cold War partition to supranational democratic integration under the European Union, yet enduring attachments to national sovereignty, ethnic identity, and economic security continued to generate conflict and Euroscepticism.',
        'Body 1 (Integration & Decolonization): Rejecting post-1919 hostility, Western Europe harnessed Marshall aid to evolve from ECSC (1951) and EEC (1957) to the Maastricht EU (1992-93), while decolonization and guest-worker migration reshaped former imperial capitals into multicultural democracies.',
        'Body 2 (Post-1989 Expansion vs. Enduring Nationalism): Solidarity and Gorbachev\'s perestroika/glasnost ended Soviet partition peacefully in 1989-1991, enabling German reunification and EU eastward expansion—yet the 1990s Bosnian genocide, 2010 Eurozone debt clashes, 2015 migration debates, and Brexit demonstrated that national sovereignty and identity tensions remain potent.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APEURO_UNITS[spec.unit - 1];
    return {
      id: `ap-euro-ws-${String(spec.unit).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      topicIds: spec.topicIds,
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts,
      planningFrame: spec.planningFrame,
      successCriteria: spec.successCriteria,
      commonPitfalls: spec.commonPitfalls,
      sampleOutline: spec.sampleOutline,
      references: unitReferences(spec.unit),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => {
      const sentences = (section.content || '').split('. ').filter(Boolean);
      const backText = `${sentences.slice(0, 2).join('. ').replace(/\.+$/, '')}.`;
      return {
        id: secIndex === 0
          ? `ap-euro-card-${String(chIndex + 1).padStart(2, '0')}`
          : `ap-euro-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
        chapterId: chapter.id,
        sectionId: section.id,
        domainId: chapter.domainId,
        domain: chapter.domain,
        front: secIndex === 0
          ? `Unit ${chIndex + 1} Core AP Euro Focus: ${chapter.objectives[0]}`
          : `What key historical developments, causal links, and concepts anchor ${section.heading}?`,
        back: backText,
        reviewStatus: 'source-reviewed-editorial-pass',
        references: chapter.references.slice(),
        reviewNote: 'Original AP European History foundation study card; independent subject-expert review remains pending.',
      };
    })
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Unit 1 (1450-1648): Italian civic humanism (Bruni/Machiavelli) + Northern Christian humanism (Erasmus/More) + Gutenberg print + New Monarchies + Columbian Exchange/Price Revolution shift wealth from Mediterranean to Atlantic.',
    'Unit 2 (1450-1648): Luther (faith/scripture) -> Calvin (predestination) -> Henry VIII (dynasty) -> Trent (dogma firm, clerical reform) -> Edict of Nantes (1598) -> Thirty Years\' War shifts to Richelieu\'s statecraft -> Westphalia (1648).',
    'Unit 3 (1648-1815): Constitutional Britain (1689 Bill of Rights + 1694 Bank) & Dutch trade vs. Absolutist France (Versailles/intendants), Prussia (Junkers/army), Russia (Peter\'s Westernization); mercantilism & Utrecht (1713) balance power.',
    'Unit 4 (1648-1815): Copernicus->Kepler->Galileo->Newton (1687) + Bacon/Descartes + Vesalius/Harvey spark Enlightenment (Montesquieu, Voltaire, Rousseau, Smith, Beccaria, Wollstonecraft), salons, Neoclassicism, and limited Enlightened Despots.',
    'Unit 5 (1648-1815): Seven Years\' War & U.S. war debt spark 1789 French Revolution -> Terror & levee en masse -> Napoleon (Code equality vs. censorship/backlash) -> Congress of Vienna (1815) balance & Romantic passion.',
    'Unit 6 (1815-1914): First Wave (Britain coal/cotton/rails) -> Second Wave (Germany steel/chemicals/electricity); Conservatism vs. Liberalism vs. Marxism/Revisionism; 1848 rifts fail while sanitation, schooling, and Bismarckian insurance expand.',
    'Unit 7 (1815-1914): Crimean split enables Cavour/Garibaldi (Italy) & Bismarck\'s 3 wars (Germany, 1871); Darwin/Einstein/Freud/Cubism unsettle certainty; quinine/Maxim guns drive Berlin Conference (1884-85) New Imperialism and pre-1914 crises.',
    'Unit 8 (1914-1945): WWI trenches & 1917 Russia (Feb. Provisional -> Oct. Bolshevik -> NEP -> Stalin FYPs) -> Versailles flaws -> 1929 Crash -> Fascism/Totalitarianism & Munich appeasement -> WWII, Holocaust, and Nuremberg Trials.',
    'Unit 9 (1914-Present): Iron Curtain, Marshall Plan, NATO/Warsaw, Brezhnev crackdowns (1956/1968), Ostpolitik/Helsinki -> Welfare to Thatcher -> Decolonization & Feminism -> Solidarity & Gorbachev end communism (1989-91) -> EU & global strains.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-euro-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'historical cue',
    title: `${APEURO_UNITS[index].shortLabel}: chronology & synthesis anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP European History retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APEURO_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const sectionTopics = unit.topics
        .map((t) => t.split(' ')[0])
        .filter((tid) => (unit.sectionMap[tid] ?? 0) === secIdx);
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-euro-diagnostic-u${unit.number}-s${secIdx + 1}`;
      const primaryTopic = sectionTopics[0] || unit.topics[0].split(' ')[0];
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: primaryTopic,
        topicLabel: section.heading,
        frameworkTopicIds: sectionTopics.length ? sectionTopics : [primaryTopic],
        learningObjectiveId: `ap-euro-lo-${primaryTopic.replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation chronology and developments check',
            purpose: 'Verify core historical developments, figures, treaties, and period boundaries.',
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
            label: 'Depth causation, comparison, and sourcing check',
            purpose: 'Apply HIPP sourcing, multi-causal reasoning, and cross-regional comparisons.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section historical table, and retry this set.`,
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
            label: 'Transfer continuity-change and argumentation check',
            purpose: 'Evaluate historical theses, continuity-and-change patterns, and historiographical claims.',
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
          { signal: 'depth-needs-repair', action: 'Rework the section historical evidence table and sourcing checkpoints, then retry.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and continuity-change check, then retry.' },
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
    const unit = APEURO_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-european-history-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Work through "${unit.label}" from chronological context and concept flow to worked historical tables, targeted MCQ drill, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" with its ordered text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Work through the historical evidence tables and complete the three inline knowledge checks across "${unit.shortLabel}".` },
        { order: 4, id: 'targeted-drill', label: 'Targeted historical reasoning drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked historical reasoning items for "${unit.label}".` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and record one concrete chronological or sourcing rule.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const earlyModernSample = APEURO_UNITS.slice(0, 4).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 4).map((i) => i.id));
  const modernEuropeSample = APEURO_UNITS.slice(4, 9).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 3).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-european-history-foundation-pilot-session-mixed-01',
      title: 'Units 1-4 Early Modern Europe: Renaissance to Enlightenment (1450-1815)',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave humanism, Reformation wars, constitutional vs. absolutist state building, and Enlightenment reform across a 45-minute block.',
      durationMinutes: 45,
      chapterId: chapters[0].id,
      itemIds: earlyModernSample,
      steps: [
        { order: 1, id: 'orient', label: 'Early modern sweep', durationMinutes: 5, action: 'Review Westphalia (1648), Bill of Rights (1689), Utrecht (1713), and Enlightened Absolutist boundaries.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 16 interleaved items spanning Units 1-4 without unit hints.' },
        { order: 3, id: 'repair', label: 'DBQ/LEQ planning', durationMinutes: 15, action: 'Audit missed items and outline Workshop 2 (Reformation DBQ) or Workshop 3 (Absolutism vs. Constitutionalism LEQ).' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-european-history-foundation-pilot-session-mixed-02',
      title: 'Units 5-9 Modern Europe: 1789 Revolution to European Union (1789-Present)',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave French Revolution, industrialization, nationalism, New Imperialism, World Wars, Cold War, and European integration across a 45-minute capstone session.',
      durationMinutes: 45,
      chapterId: chapters[8].id,
      itemIds: modernEuropeSample,
      steps: [
        { order: 1, id: 'orient', label: 'Modern era sweep', durationMinutes: 5, action: 'Review Vienna (1815) vs. Versailles (1919), 1848 vs. 1989 revolutions, and First vs. Second Industrial Waves.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved modern European items spanning Units 5-9.' },
        { order: 3, id: 'repair', label: 'Capstone LEQ/DBQ outline', durationMinutes: 15, action: 'Outline Workshop 8 (Interwar DBQ) or Workshop 9 (1945-Present CCOT LEQ).' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = APEURO_UNITS[idx];
    return {
      id: `ap-european-history-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed inline checks and trace the unit concept-flow diagram', completionEvidence: `Record one corrected chronological or sourcing rule for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key dates, treaties, thinkers, and causal links from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Draft a thesis and 3-part outline for the unit\'s unscored SAQ/DBQ/LEQ workshop', completionEvidence: 'Produce a defensible historical thesis paired with concrete named evidence.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Complete an interleaved set across adjacent chronological units', completionEvidence: 'Confirm independent accuracy across mixed themes and thinking skills.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = APEURO_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-european-history-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" across 3 lessons and ${unitItemIds.length} linked historical reasoning items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 55).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 55).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 55).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-european-history-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation developments, treaties, and key movements (1450-present)',
      studyMode: 'foundation',
      purpose: 'Build reliable chronological fluency across Renaissance, Reformation, Absolutism, Enlightenment, Industrialization, and 20th-century Europe.',
      focus: ['Chronology & Developments', 'Key Treaties & Actors', 'Core Ideologies'],
      itemIds: foundationalIds.length ? foundationalIds : items.slice(0, 55).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-european-history-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Causation, comparison, and primary-source HIPP analysis',
      studyMode: 'depth',
      purpose: 'Strengthen multi-causal reasoning, state comparisons, economic transitions, and historical sourcing across eras.',
      focus: ['Comparison & Causation', 'HIPP Sourcing', 'Economic & Social Shifts'],
      itemIds: moderateIds.length ? moderateIds : items.slice(55, 110).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-european-history-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Historiographical claims, continuity-change, and DBQ/LEQ synthesis',
      studyMode: 'transfer',
      purpose: 'Master nuanced historical theses, competing scholarly interpretations, and long-term continuity-and-change arguments.',
      focus: ['Argumentation', 'Continuity & Change', 'Historiographical Debate'],
      itemIds: challengingIds.length ? challengingIds : items.slice(-55).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  // Build 3 balanced 55-item internal practice forms (matching official 55-MCQ Section I Part A length)
  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 55; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-european-history-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP European History Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: APEURO_UNITS.map((u) => u.id),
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
  buildApeuroWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

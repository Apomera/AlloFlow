#!/usr/bin/env node
'use strict';

// AP European History Deepening Wave 4: Units 6-9 (57 100% original historical-stimulus & thematic items)
// Unit 6: Industrialization & Its Effects (13 items covering all 10 topics 6.1-6.10)
// Unit 7: 19th-Century Perspectives & Politics (13 items covering all 9 topics 7.1-7.9)
// Unit 8: 20th-Century Global Conflicts (15 items covering all 11 topics 8.1-8.11)
// Unit 9: Cold War & Contemporary Europe (16 items covering all 15 topics 9.1-9.15)
// Total = 57 items (+ 63 in U1-U5 = 120 new items -> 360 total).

const APEURO_ITEMS_DEEPENING_U6_U9 = [
  // ===================== UNIT 6: INDUSTRIALIZATION & ITS EFFECTS (13 items) =====================
  {
    unit: 6, topicId: '6.1', practiceId: 'HTS4', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did Great Britain industrialize decades ahead of France, the German states, and Eastern Europe between 1760 and 1830?',
    answer: 'Accessible coal and iron, navigable canals, stable credit, and colonial cotton markets converged in Britain',
    distractors: [
      'British monarchs outlawed private corporations and directed every cotton mill through royal decree',
      'Britain possessed Europe largest peasant serf workforce bound legally to rural textile workshops',
      'Continental tariffs forced British factories to relocate permanently to Russia and Austria by 1800',
    ],
    rationale: 'Britain unique cluster of shallow coal seams near iron ore, coastal and canal transport, enclosure-driven labor mobility, patent protection, Bank of England capital, and overseas raw-cotton access propelled early mechanization.',
    wrongReasons: [
      'British industrialization was spearheaded largely by private entrepreneurs and partnerships rather than royal state-owned mills.',
      'serfdom had vanished in England centuries earlier, giving Britain a flexible mobile wage-labor market.',
      'continental states lagged initially due to toll barriers, Napoleonic disruption, and slower capital accumulation.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Prussian-led Zollverein (established 1834) transform industrial development across the German Confederation?',
    answer: 'Abolishing internal customs barriers among member states forged a unified market supporting railways and coal',
    distractors: [
      'Raising internal river tolls between German duchies protected medieval craft guilds indefinitely',
      'Excluding Prussia from German trade allowed Habsburg Austria to dominate Ruhr steel production',
      'Mandating complete reliance on British locomotives prevented Germany from building domestic factories',
    ],
    rationale: 'By eliminating dozens of regional tariffs across German states (while excluding Austria) and adopting a common external tariff advocated by Friedrich List, the Zollverein stimulated railway expansion, Ruhr heavy industry, and Prussian economic leadership.',
    wrongReasons: [
      'the Zollverein dismantled internal customs duties rather than multiplying medieval toll gates.',
      'Prussia spearheaded the customs union while Austria remained outside, strengthening Prussian hegemony in Germany.',
      'German firms like Krupp and Borsig rapidly developed indigenous engineering, steel, and locomotive industries.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the 1845-1852 Great Famine in Ireland, over one million people died and another million emigrated despite Ireland exporting grain and livestock. Which structural factors magnified the catastrophe?',
    answer: 'Peasant dependence on single-variety potato plots combined with British laissez-faire relief limits',
    distractors: [
      'Complete industrialization of rural western Ireland left no farmland available for planting food crops',
      'A continental blockade by Napoleon prevented American ships from reaching Liverpool or Dublin',
      'Irish landlords voluntarily distributed estates to tenant farmers in 1846, halting commercial grain harvests',
    ],
    rationale: 'Rack-rented tenant subholdings forced rural Irish families onto high-calorie Lumper potatoes; when Phytophthora infestans blight struck, absentee landlord evictions and ideological British resistance to sustained public food relief turned crop failure into mass famine.',
    wrongReasons: [
      'outside Ulster, nineteenth-century Ireland remained overwhelmingly agrarian rather than heavily industrialized.',
      'Napoleon had been defeated in 1815, three decades before the Irish Potato Famine erupted.',
      'landlords carried out mass evictions of destitute tenants rather than redistributing estates to smallholders.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did the Second Industrial Revolution (c. 1870-1914) differ fundamentally from the First Industrial Revolution (c. 1760-1850)?',
    answer: 'Bessemer steel, synthetic chemicals, electricity, and internal combustion propelled Germany alongside Britain',
    distractors: [
      'Water-powered cotton spinning mills replaced railroads and steelworks across Western Europe after 1870',
      'Industrial production shifted exclusively into rural cottages as urban factories closed down',
      'Scientific university laboratories ceased collaborating with European corporate industries after 1870',
    ],
    rationale: 'While First Wave industry centered on British coal, iron, steam, and textiles, Second Wave growth fused laboratory science with heavy industry—mass steel, electrical grids, dyes, pharmaceuticals, and telegraphy—allowing Germany and the U.S. to rival or surpass Britain.',
    wrongReasons: [
      'water-powered textile mills belonged to the First Industrial Revolution, not late-nineteenth-century electrical and steel manufacturing.',
      'Second Wave industry intensified corporate scale, cartels, and metropolitan urbanization rather than returning to cottages.',
      'German technical universities and corporate R&D labs (such as Bayer and Siemens) drove Second Wave chemical and electrical breakthroughs.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Britain 1832 Sadler Committee hearings, former child factory workers testified about fourteen-hour shifts, corporal punishment, and lung ailments in Manchester mills. What legislative milestone followed directly?',
    answer: 'The Factory Act of 1833 restricting child labor hours and creating paid government factory inspectors',
    distractors: [
      'The immediate nationalization of all British textile factories under trade-union ownership',
      'Repeal of the English Bill of Rights to restore absolute royal oversight over northern towns',
      'A parliamentary ban prohibiting adult men from working inside any steam-powered mill',
    ],
    rationale: 'Public outrage over the Sadler Report prompted Parliament to pass the 1833 Factory Act, barring children under nine from textile mills, capping hours for older youths, requiring brief schooling, and introducing salaried inspectors to enforce compliance.',
    wrongReasons: [
      'Parliament regulated private mill hours rather than nationalizing textile manufacturing under worker ownership.',
      'parliamentary reform expanded regulatory statutes without altering Britain 1689 constitutional framework.',
      'early factory laws targeted children and later women (Mines Act 1842, Ten Hours Act 1847) rather than banning adult male workers.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did nineteenth-century industrialization reshape middle-class (bourgeois) gender norms compared with working-class family reality?',
    answer: 'Bourgeois ideology idealized domestic "separate spheres," whereas working-class women still labored for survival wages',
    distractors: [
      'Both bourgeois and working-class mothers abandoned household childcare to manage heavy steel foundries equally',
      'Factory wages rose so high by 1830 that no working-class women or children ever sought paid employment',
      'Middle-class wives gained full legal ownership of all marital real estate across Europe by 1820',
    ],
    rationale: 'Affluent middle-class households promoted the "cult of domesticity" portraying women as moral guardians of the private home, yet low industrial wages compelled millions of working-class women into textile mills, domestic service, and sweated piecework.',
    wrongReasons: [
      'middle-class norms discouraged respectable married women from industrial wage labor while working-class families needed multiple earners.',
      'low and erratic working-class male wages kept female and youth labor essential across nineteenth-century industrial cities.',
      'married women property rights were won only gradually later in the century (such as Britain 1870 and 1882 Acts).',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What was the purpose of the Carlsbad Decrees (1819), pushed through the German Confederation by Prince Metternich after the assassination of conservative dramatist August von Kotzebue?',
    answer: 'To dissolve nationalist student fraternities, censor publications, and monitor university professors',
    distractors: [
      'To convene a democratically elected all-German parliament in Frankfurt with universal male suffrage',
      'To grant constitutional autonomy to Czech, Hungarian, and Italian provinces inside Austria',
      'To authorize liberal newspapers and student rallies celebrating the 1789 French Revolution',
    ],
    rationale: 'Alarmed by Burschenschaften student clubs demanding German unification and constitutional liberty, Metternich used the Carlsbad Decrees to impose strict press censorship, outlaw student leagues, and station conservative monitors at German universities.',
    wrongReasons: [
      'an elected Frankfurt Parliament emerged only during the 1848 revolutions, nearly thirty years later.',
      'Metternich staunchly suppressed ethnic nationalism across the multi-ethnic Habsburg Empire.',
      'the decrees were designed explicitly to crush liberal journalism and revolutionary student speech.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why did the sweeping Revolutions of 1848 across France, Prussia, Austria, and Italy largely fail to establish lasting liberal or unified national republics by 1850?',
    answer: 'Divisions between middle-class liberals, radical workers, and rival nationalities let conservative armies regroup',
    distractors: [
      'Revolutionaries rejected written constitutions entirely and asked Metternich to stay in office',
      'British and American armies invaded Vienna and Berlin to install socialist communes permanently',
      'Peasants across Eastern Europe refused emancipation and marched to defend feudal landlords',
    ],
    rationale: 'Once initial uprisings toppled Metternich and Louis Philippe, bourgeois moderates feared radical socialist demands (like Paris June Days), rival ethnic groups inside Austria clashed (e.g., Magyars vs. Croats/Czechs), and loyal imperial armies crushed isolated revolts.',
    wrongReasons: [
      '1848 revolutionaries enthusiastically drafted constitutions and drove Metternich into exile in Britain.',
      'neither Britain nor the United States intervened militarily to impose socialism in Central Europe.',
      'although Habsburg serfdom abolition won peasant calm, peasants welcomed emancipation rather than fighting to keep feudal obligations.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did Karl Marx and Friedrich Engels "scientific socialism" (Communist Manifesto, 1848) criticize earlier utopian socialists such as Robert Owen and Charles Fourier?',
    answer: 'Marxists argued class struggle and historical materialism—not voluntary model communities—would overthrow capitalism',
    distractors: [
      'Marxists urged workers to abandon industrial unions and form small rural monasteries with aristocrats',
      'Utopian socialists demanded violent proletarian dictatorship while Marx favored laissez-faire banking',
      'Both Marx and Owen opposed factory labor laws and championed unregulated child employment',
    ],
    rationale: 'Marx and Engels dismissed Owen New Lanark and Fourier phalansteries as naive moral appeals to bourgeois goodwill, asserting instead that dialectical economic contradictions inevitably pit an organized proletariat against the bourgeoisie.',
    wrongReasons: [
      'Marx saw industrial urban proletarians—not rural aristocratic retreats—as the revolutionary historical agent.',
      'that reverses both traditions: Owen and Fourier pursued peaceful cooperative prototypes while Marx predicted revolutionary class rupture.',
      'both Owen (who curtailed child labor at New Lanark) and Marx fiercely condemned industrial exploitation of children.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'What core argument did John Stuart Mill advance in On Liberty (1859) and The Subjection of Women (1869) that expanded classical British liberalism?',
    answer: 'Individual freedom of thought and legal equality for women enrich social progress beyond narrow laissez-faire',
    distractors: [
      'States should censor minority opinions strictly so parliamentary majorities never face dissent',
      'Women should remain barred from education and voting because biology restricts public reason',
      'Governments should abolish private property and ban all parliamentary elections immediately',
    ],
    rationale: 'Moving beyond Benthamite utilitarianism and strict economic laissez-faire, Mill defended minority free speech against "tyranny of the majority," supported limited social reform, and co-championed full civic and educational equality for women.',
    wrongReasons: [
      'On Liberty is the landmark classical-liberal defense of protecting dissenting minority viewpoints from social or state coercion.',
      'The Subjection of Women explicitly refuted biological arguments used to deny women education, property, and suffrage.',
      'Mill remained a constitutional liberal reformer who defended representative government and regulated market property.',
    ],
  },
  {
    unit: 6, topicId: '6.8', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the British Chartist movement (1838-1848) submit massive petitions to Parliament demanding universal male suffrage, secret ballots, and salaried Members of Parliament?',
    answer: 'The Reform Act of 1832 enfranchised middle-class property owners while leaving industrial workers voteless',
    distractors: [
      'Parliament had abolished the House of Commons completely during the 1830 Belgian revolt',
      'Chartists wanted to raise bread tariffs under the Corn Laws to enrich aristocratic landlords',
      'British factory owners organized Chartism to lower industrial wages and ban trade unions',
    ],
    rationale: 'Although the 1832 Great Reform Act eliminated "rotten boroughs" and broadened middle-class male suffrage, working-class reformers mobilized behind the People Charter to win political representation—most points of which Britain later enacted.',
    wrongReasons: [
      'the House of Commons grew stronger after 1832; Chartists sought to democratize its electorate, not restore it.',
      'working-class activists largely opposed high Corn Law bread prices rather than seeking higher grain tariffs.',
      'Chartism was a grassroots working-class political movement resisted by conservative elites and many mill owners.',
    ],
  },
  {
    unit: 6, topicId: '6.9', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Georges-Eugene Haussmann rebuilding of Paris under Napoleon III (1853-1870) simultaneously address public health, urban modernity, and political security?',
    answer: 'Wide boulevards, sewers, and parks improved sanitation while preventing easy street barricades',
    distractors: [
      'Narrowing medieval alleys and removing streetlamps protected working-class neighborhoods from police',
      'Demolishing all Parisian rail stations isolated the capital from French provincial trade',
      'Turning the Champs-Elysees into coal-burning blast furnaces lowered urban housing rents',
    ],
    rationale: 'Haussmann razed crowded medieval slums to construct broad tree-lined boulevards, underground aqueducts/sewers, and grand train terminals—curbing cholera and showcasing imperial splendor while allowing cavalry to move swiftly if rebellions erupted.',
    wrongReasons: [
      'Haussmann deliberately demolished narrow barricade-friendly medieval lanes to create wide straight avenues.',
      'the redesign integrated major new railway termini into Paris street network to boost national commerce.',
      'heavy industry expanded mainly in outer suburbs while central Paris became a monumental bourgeois showcase.',
    ],
  },
  {
    unit: 6, topicId: '6.10', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which synthesis best captures how European states responded to the social dislocations of industrialization between 1830 and 1914?',
    answer: 'Governments gradually paired police order with public sanitation, labor laws, mass schooling, and social insurance',
    distractors: [
      'Every European state maintained pure unregulated laissez-faire with zero labor or health statutes through 1914',
      'Industrialization ended urban class conflict immediately by equalizing wealth across all households by 1850',
      'Conservatives refused all welfare legislation, leaving social insurance exclusively to Bolshevik Russia',
    ],
    rationale: 'Faced with cholera outbreaks, unionization, and growing socialist parties, both liberal regimes (Britain/France) and conservative statesmen like Otto von Bismarck introduced sanitation boards, factory codes, compulsory primary schools, and accident/old-age pensions.',
    wrongReasons: [
      'from Britain 1833 Factory Act and 1848 Public Health Act to Germany 1880s social insurance, state intervention expanded markedly.',
      'sharp wealth inequality, strikes, and mass socialist movements intensified throughout the nineteenth century.',
      'conservative Chancellor Bismarck pioneered national health, accident, and old-age insurance in the 1880s to undercut German socialists.',
    ],
  },

  // ===================== UNIT 7: 19TH-CENTURY PERSPECTIVES & POLITICS (13 items) =====================
  {
    unit: 7, topicId: '7.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Crimean War (1853-1856), in which Britain, France, and Piedmont-Sardinia backed the Ottoman Empire against Russia, shatter the post-1815 Concert of Europe?',
    answer: 'It broke Austro-Russian solidarity and exposed Russian weakness, opening paths to unification',
    distractors: [
      'It permanently united Austria, Prussia, and Russia into a joint monarchy governing Istanbul',
      'It ended European imperial interest in the Balkans and Ottoman territories until 1945',
      'It persuaded Tsar Alexander II to strengthen serfdom and halt all railway construction',
    ],
    rationale: 'Austria refusal to aid Russia alienated St. Petersburg permanently, dismantling Metternich conservative shield and enabling Piedmont (Cavour) and Prussia (Bismarck) to unify Italy and Germany without unified great-power suppression, while defeat forced Alexander II to emancipate Russian serfs in 1861.',
    wrongReasons: [
      'Austrian neutrality permanently soured Austro-Russian relations rather than uniting the two empires.',
      'the "Eastern Question" and Balkan rivalries intensified sharply after 1856, ultimately sparking World War I.',
      'humiliating logistical defeat in Crimea convinced Alexander II to abolish serfdom (1861) and modernize railways.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did late-nineteenth-century ethnic and integral nationalism (including anti-Semitic movements and the Dreyfus Affair in France) differ from early-nineteenth-century liberal nationalism such as Giuseppe Mazzini Young Italy?',
    answer: 'Early liberals linked nationalism to universal constitutional rights, whereas late-century nationalists stressed exclusionary ethnic loyalty',
    distractors: [
      'Mazzini advocated racially exclusive empires while late-century nationalists demanded a borderless global republic',
      'The Dreyfus Affair proved that anti-Semitism had completely vanished from Western European politics by 1894',
      'Both early and late-century nationalists rejected military conscription and patriotic state schooling',
    ],
    rationale: 'Mazzini envisioned fraternal democratic republics cooperating across Europe, whereas post-1870 conservative and radical-right nationalists fused patriotism with militarism, xenophobia, and political anti-Semitism—prompting Theodor Herzl to launch modern Zionism.',
    wrongReasons: [
      'that reverses the chronological shift from inclusive Romantic liberal nationalism to exclusionary ethnic chauvinism.',
      'the wrongful treason conviction of Jewish French captain Alfred Dreyfus exposed virulent anti-Semitism in France army and press.',
      'late-nineteenth-century nation-states actively used mass conscription and standardized public schools to forge patriotic loyalty.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare Count Camillo di Cavour statecraft in northern Italy with Giuseppe Garibaldi 1860 Expedition of the Thousand in southern Italy during the Risorgimento.',
    answer: 'Cavour used French diplomacy in the north, while Garibaldi Red Shirts won the south for Piedmont',
    distractors: [
      'Cavour led radical republican guerrillas in Sicily while Garibaldi negotiated Austrian rule over Piedmont',
      'Both leaders allied with Pope Pius IX to turn all of Italy into an expanded Papal State',
      'Garibaldi proclaimed a permanent socialist republic in Naples that defeated Piedmont in 1861',
    ],
    rationale: 'Realpolitik prime minister Cavour secured Napoleon III alliance against Austria (1859) and central plebiscites, then marched south to head off Garibaldi democratic momentum; prioritizing Italian unity over republicanism, Garibaldi handed Sicily and Naples to King Victor Emmanuel II.',
    wrongReasons: [
      'that swaps their roles: Cavour was Piedmont royal diplomat while Garibaldi commanded volunteer Red Shirts.',
      'Pope Pius IX strongly opposed Italian unification, which stripped the Papal States and left him a "prisoner in the Vatican."',
      'Garibaldi voluntarily transferred his southern conquests to Piedmont constitutional monarchy to avoid civil war.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Otto von Bismarck engineer German unification ("blood and iron") between 1864 and 1871 without provoking a united European coalition against Prussia?',
    answer: 'He isolated Denmark, Austria, and France sequentially through brief targeted wars and lenient peace with Austria',
    distractors: [
      'He won a unanimous vote in the 1848 Frankfurt Parliament offering the imperial crown to Vienna',
      'He declared war simultaneously on Britain, Russia, Austria, and France to annex Belgium first',
      'He dissolved the Prussian military budget to rely strictly on peaceful Zollverein petitions',
    ],
    rationale: 'Bismarck carefully secured Russian and French neutrality before defeating Austria in the Seven Weeks War (1866), treated Austria leniently so it stayed neutral in 1870, and used the edited Ems Dispatch to provoke Napoleon III into declaring the Franco-Prussian War, rallying southern German states into the 1871 German Empire.',
    wrongReasons: [
      'Bismarck dismissed 1848 liberal speeches and excluded Habsburg Austria via his Kleindeutsch (Little Germany) strategy.',
      'his diplomatic genius lay specifically in preventing multi-front coalitions by isolating one adversary at a time.',
      'Bismarck bypassed the liberal Prussian parliament to collect taxes and expand the army directly.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'HTS4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why did the Compromise (Ausgleich) of 1867 create the Dual Monarchy of Austria-Hungary immediately after Austria defeat by Prussia in 1866?',
    answer: 'Weakened Vienna granted Magyar elites domestic autonomy to stabilize Habsburg rule, while frustrating Slavic nationalities',
    distractors: [
      'Austrian emperors granted equal sovereign statehood to Czechs, Poles, Serbs, Croats, and Romanians alike',
      'Hungary annexed Vienna completely and abolished the Habsburg dynasty in favor of a republic',
      'Prussia forced Austria and Hungary to join the North German Confederation as subordinate provinces',
    ],
    rationale: 'Excluded from German affairs after Koniggratz (1866), Emperor Franz Joseph appeased powerful Hungarian nobles by splitting internal administration under a shared monarch, foreign policy, and army—leaving Czechs and South Slavs deeply resentful.',
    wrongReasons: [
      'Slavic populations remained politically subordinate inside both the Austrian and Hungarian halves of the empire.',
      'Franz Joseph remained Emperor of Austria and King of Hungary under a shared dynastic framework.',
      'Bismarck deliberately excluded Austria from his North German Confederation to keep Prussia dominant.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Herbert Spencer and late-nineteenth-century "Social Darwinists" distort Charles Darwin biological theory of natural selection (1859)?',
    answer: 'They misapplied "survival of the fittest" to justify class inequality, racial hierarchy, and imperial conquest',
    distractors: [
      'They used Darwinian biology to demand immediate universal welfare states and global decolonization',
      'They proved scientifically that cultural achievements are unrelated to genetics or military power',
      'They rejected evolutionary change completely in favor of literal medieval cosmology',
    ],
    rationale: 'Whereas Darwin described biological adaptation in nature, Social Darwinists claimed unfettered economic competition and European imperial subjugation of non-Western peoples represented inevitable natural law—providing pseudo-scientific cover for racism and New Imperialism.',
    wrongReasons: [
      'Social Darwinists typically opposed social welfare for the poor and celebrated imperial domination as "natural."',
      'Social Darwinism falsely conflated cultural, economic, and imperial disparities with innate biological superiority.',
      'Social Darwinists co-opted evolutionary rhetoric rather than defending medieval static creationism.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the late-nineteenth- and early-twentieth-century breakthroughs of Marie Curie, Max Planck, Albert Einstein, and Sigmund Freud unsettle nineteenth-century Enlightenment positivism?',
    answer: 'Radioactivity, quantum/relativity physics, and unconscious drives challenged Newtonian certainty and pure human rationality',
    distractors: [
      'They confirmed that atoms are indivisible solid spheres obeying fixed absolute time and space everywhere',
      'They proved human moral choices are governed entirely by conscious utilitarian calculation without emotion',
      'They persuaded European scientists to abandon experimental physics and return to alchemy',
    ],
    rationale: 'Curie radioactive decay shattered indivisible-atom models, Planck quanta and Einstein relativity overturned absolute Newtonian space-time, and Freud psychoanalysis revealed powerful irrational unconscious impulses—ushering in modernist uncertainty.',
    wrongReasons: [
      'Curie and Rutherford proved atoms are divisible and emit subatomic energy, while Einstein showed space and time are relative.',
      'Freud emphasized repressed unconscious drives (id, ego, superego) undermining pure Enlightenment rationalism.',
      'modern physics and psychology expanded rigorous scientific inquiry even as they overturned classical mechanical certainties.',
    ],
  },
  {
    unit: 7, topicId: '7.6', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why were European powers able to partition over ninety percent of the African continent between 1880 and 1914 after centuries of being confined mostly to coastal trading forts?',
    answer: 'Quinine malaria prophylaxis, river steamboats, telegraphs, and breech-loading Maxim machine guns overcame earlier barriers',
    distractors: [
      'African states voluntarily disbanded their armies at the 1884 Berlin Conference in exchange for European votes',
      'European explorers discovered that Africa interior contained no tropical diseases or organized kingdoms',
      'The invention of nuclear aircraft carriers allowed European navies to navigate the Sahara desert',
    ],
    rationale: 'Before the late nineteenth century, tropical disease and strong African polities confined Europeans to coastal enclaves; industrial medicine (quinine), steam propulsion, rapid-fire rifles/Maxim guns, and diplomatic coordination at the 1884-1885 Berlin Conference enabled rapid inland conquest.',
    wrongReasons: [
      'no African representatives were even invited to the Berlin Conference, and African polities fiercely resisted European invasion.',
      'malaria had long made interior Africa lethal to Europeans, and powerful states like Ethiopia, Ashanti, and Zulu contested conquest.',
      'nuclear propulsion appeared in the mid-twentieth century, decades after the Scramble for Africa.',
    ],
  },
  {
    unit: 7, topicId: '7.6', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Imperialism: A Study (1902), British economist J. A. Hobson argued that New Imperialism did not enrich the British nation as a whole. Whom did Hobson identify as its primary domestic beneficiaries?',
    answer: 'Narrow cliques of financiers, arms makers, and overseas investors seeking higher returns for surplus capital',
    distractors: [
      'British factory workers whose domestic wages doubled exclusively because of colonial administration taxes',
      'African and Asian tenant farmers who received free industrial factories from London banks',
      'Medieval landed guilds demanding closure of all overseas joint-stock shipping routes',
    ],
    rationale: 'Hobson—whose underconsumption critique later influenced Vladimir Lenin—contended that domestic wealth maldistribution pushed elite financiers to export capital into risky colonies while ordinary British taxpayers bore naval and administrative costs.',
    wrongReasons: [
      'Hobson argued that higher domestic wages and social reform at home would absorb output far better than costly imperial wars.',
      'colonial subjects endured land dispossession, forced labor, and raw-material extraction rather than philanthropic industrialization.',
      'Hobson targeted modern industrial finance capitalism and imperial monopolies, not medieval craft guilds.',
    ],
  },
  {
    unit: 7, topicId: '7.7', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 1857 Indian Rebellion (Sepoy Mutiny) and the 1896 Battle of Adwa in Ethiopia illustrate both the power and limits of European New Imperialism?',
    answer: 'Britain replaced Company rule with direct Crown governance in India, while Ethiopia defeated Italy to keep sovereignty',
    distractors: [
      'Both uprisings permanently expelled all European powers from Asia and Africa before 1900',
      'Italy annexed all of East Africa at Adwa while Britain ceded India to France in 1858',
      'Both conflicts occurred peacefully through diplomatic referendums supervised by the League of Nations',
    ],
    rationale: 'Imperial expansion provoked intense local resistance with divergent outcomes: Britain crushed the 1857 uprising and shifted India to direct British Raj administration, whereas Emperor Menelik II modernized army crushed Italian forces at Adwa, preserving Ethiopian independence.',
    wrongReasons: [
      'British colonial control in India tightened after 1858 and endured until 1947, though Ethiopian victory limited Italian ambitions.',
      'Ethiopia decisively defeated Italy at Adwa (1896), and Britain consolidated direct control over India under Queen Victoria.',
      'both were fierce armed struggles occurring decades before the 1920 creation of the League of Nations.',
    ],
  },
  {
    unit: 7, topicId: '7.7', practiceId: 'HTS4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'How did overseas imperial crises—such as the 1898 Fashoda standoff and the 1905/1911 Moroccan Crises—reshape European alliance alignments before World War I?',
    answer: 'Colonial compromises forged the Anglo-French Entente Cordiale while German challenges pushed Britain, France, and Russia closer',
    distractors: [
      'Moroccan disputes drove Britain and France into a permanent military alliance with Imperial Germany',
      'The Fashoda incident sparked a ten-year Anglo-French naval war that destroyed the Royal Navy',
      'European empires agreed after 1905 to grant immediate independence to all African colonies to prevent war',
    ],
    rationale: 'After averting war at Fashoda, Britain and France resolved colonial frictions in the 1904 Entente Cordiale; Kaiser Wilhelm II aggressive attempts to test that entente in Morocco (1905, 1911) backfired, hardening the Triple Entente against Germany and Austria-Hungary.',
    wrongReasons: [
      'German brinkmanship in Morocco actually alienated Britain and France and reinforced their defensive alignment against Berlin.',
      'France backed down diplomatically at Fashoda in Sudan, paving the way for Anglo-French rapprochement six years later.',
      'European powers tightened colonial claims before 1914 rather than beginning decolonization.',
    ],
  },
  {
    unit: 7, topicId: '7.8', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare nineteenth-century artistic Realism (e.g., Gustave Courbet The Stone Breakers, Charles Dickens) with late-century Impressionism and Post-Impressionism (e.g., Claude Monet, Vincent van Gogh). What spurred the shift toward modernist abstraction?',
    answer: 'Photography captured literal appearances, freeing painters to explore fleeting light, perception, and subjective emotion',
    distractors: [
      'Governments outlawed realistic portraiture in 1870 to force every studio to paint abstract triangles',
      'Realist painters focused strictly on dreamy fairy tales while Impressionists painted medieval church frescoes',
      'Vanishing urban cafes and rail travel cut painters off from modern city scenes after 1870',
    ],
    rationale: 'While mid-century Realists unsparingly depicted gritty labor and everyday social truth, affordable photography freed Impressionists to paint plein-air light and urban leisure, and Post-Impressionists and Cubists pushed further into inner emotion and fragmented perspective.',
    wrongReasons: [
      'official state academies actually resisted Impressionists initially, prompting artists to stage independent exhibitions.',
      'Realists rejected fairy-tale Romanticism for ordinary labor, while Impressionists painted modern boulevards, railways, and landscapes.',
      'expanding railways, parks, and Paris cafes supplied the favorite modern subjects of Impressionist artists.',
    ],
  },
  {
    unit: 7, topicId: '7.9', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which thesis best synthesizes how mass politics, nationalism, and New Imperialism interacted across Europe between 1871 and 1914?',
    answer: 'Expanding male suffrage and mass press led leaders to harness nationalist prestige and empire, heightening great-power rivalry',
    distractors: [
      'Expanded voting rights eliminated European defense budgets and dissolved rival alliances by 1910',
      'Industrial technology made European borders so secure that diplomatic crises never threatened peace',
      'Working-class parties universally rejected national identity and blocked all military mobilization in 1914',
    ],
    rationale: 'Even as literacy, trade unions, and parliaments broadened domestic politics, governments and mass newspapers used colonial expansion, naval races, and patriotic symbols to rally cross-class loyalty—leaving Europe polarized into rigid armed blocs by 1914.',
    wrongReasons: [
      'naval and army budgets surged dramatically across Germany, Britain, France, and Russia during the pre-1914 arms race.',
      'industrial rail mobilization timetables and Balkan/Moroccan crises pushed Europe repeatedly to the brink of general war.',
      'in August 1914 most European socialist parties voted for war credits in their national parliaments despite prior pacifist pledges.',
    ],
  },

  // ===================== UNIT 8: 20TH-CENTURY GLOBAL CONFLICTS (15 items) =====================
  {
    unit: 8, topicId: '8.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the June 1914 assassination of Archduke Franz Ferdinand in Sarajevo escalate within five weeks from a regional Balkan crisis into a continental world war?',
    answer: 'Rigid alliances, German blank-check backing for Austria, and fast rail timetables blocked retreat',
    distractors: [
      'Serbia invaded Britain and France immediately after Sarajevo, triggering defensive treaties',
      'The League of Nations voted unanimously in July 1914 to authorize an Austrian invasion of Serbia',
      'Every European general staff expected a five-year trench stalemate and delayed mobilizing armies',
    ],
    rationale: 'Austria determination to crush Serbian nationalism—backed by Berlin "blank check"—met Russian mobilization to defend Serbia; Germany Schlieffen Plan required striking France through neutral Belgium immediately, drawing Britain in as well.',
    wrongReasons: [
      'Serbia accepted most of Austria harsh ultimatum and never attacked Western European states.',
      'the League of Nations did not exist until 1920, after World War I had already ended.',
      'commanders widely expected a short decisive offensive ("home by Christmas") rather than four years of trench attrition.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did World War I "total war" mobilization transform European home-front economies and gender roles between 1914 and 1918?',
    answer: 'States directed rationing and munitions output while millions of women entered factories, transit, and war nursing',
    distractors: [
      'Belligerent governments suspended all income taxes and left munitions manufacturing entirely unregulated',
      'Women were barred by law from industrial plants and clerical jobs throughout all four years of combat',
      'Industrial trench warfare ended food shortages so civilians enjoyed greater prosperity than before 1914',
    ],
    rationale: 'Sustaining industrial attrition required state boards controlling raw materials, wages, censorship, and rationing (such as Germany War Raw Materials Board), while women filled vital industrial and civic roles—accelerating postwar suffrage wins in Britain, Germany, and Austria.',
    wrongReasons: [
      'total war dramatically expanded state economic planning, taxation, war bonds, and industrial direction.',
      'women became indispensable in munitions works, tramways, agriculture, and auxiliary services as millions of men marched to the front.',
      'blockades (especially Britain blockade of Germany) caused severe civilian malnutrition and bread riots by 1917-1918.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'HTS1', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Why did the Western Front in France and Belgium rapidly freeze into deadly trench warfare from late 1914 through early 1918?',
    answer: 'Machine guns, barbed wire, and heavy artillery gave entrenched defenders decisive superiority',
    distractors: [
      'Both armies agreed by treaty to dig permanent trenches to minimize battlefield casualties',
      'Lack of railroads in Western Europe prevented either side from supplying frontline soldiers',
      'Cavalry charges broke cleanly through fortified lines every summer without artillery support',
    ],
    rationale: 'Industrial defensive weapons turned open-field charges into slaughter at Verdun and the Somme; until combined-arms tactics, creeping barrages, and reliable tanks matured in 1918, trenches stretched unbroken from the Swiss border to the North Sea.',
    wrongReasons: [
      'trench networks emerged from tactical necessity to survive lethal artillery and machine-gun fire, yet still produced millions of casualties.',
      'dense European rail networks enabled both sides to rush fresh reserves to plug any local breakthrough quickly.',
      'horse cavalry proved helpless against barbed wire and machine guns on the Western Front.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Russia moderate Provisional Government lose popular support between March and November 1917, enabling Vladimir Lenin Bolsheviks to seize power?',
    answer: 'It kept Russia in World War I and delayed sweeping land redistribution while Bolsheviks promised "Peace, Land, and Bread"',
    distractors: [
      'It immediately signed a separate peace with Germany in March 1917 and distributed all noble estates',
      'It restored Tsar Nicholas II to absolute command over the Petrograd Soviet in August 1917',
      'It won decisive military victories in Berlin that made Russian soldiers demand radical revolution',
    ],
    rationale: 'Committed to Allied war obligations and waiting for a Constituent Assembly before land reform, Alexander Kerensky Provisional Government faced military collapse, inflation, and the Kornilov crisis—allowing Lenin and Trotsky Petrograd Soviet to topple it in October/November 1917.',
    wrongReasons: [
      'it was the Bolsheviks—not the Provisional Government—who exited the war via the March 1918 Treaty of Brest-Litovsk.',
      'Nicholas II had abdicated in March 1917 and remained under guard before his execution in 1918.',
      'the disastrous June 1917 Kerensky Offensive triggered mass desertions rather than Russian victory in Berlin.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'HTS5', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Contrast Vladimir Lenin New Economic Policy (NEP, 1921-1928) with Joseph Stalin First Five-Year Plan (1928-1932). What major shift occurred in Soviet economic governance?',
    answer: 'NEP permitted limited private farming and small trade, whereas Stalin imposed command industrialization and forced collectivization',
    distractors: [
      'NEP collectivized all Ukrainian farms by force, whereas Stalin restored free-market capitalism across Russia',
      'Both NEP and Stalin Five-Year Plans relied exclusively on foreign Wall Street loans to build consumer shops',
      'Stalin abolished heavy steel targets to prioritize peasant land ownership and small retail stalls',
    ],
    rationale: 'After War Communism devastated output during the Civil War, Lenin NEP stabilized recovery via small private commerce while retaining state "commanding heights"; Stalin abruptly ended NEP to force rapid heavy-industrial growth and violent agricultural collectivization (causing catastrophic famine, including the Ukrainian Holodomor).',
    wrongReasons: [
      'that reverses the two policies: NEP was Lenin tactical market concession, while Stalin launched brutal forced collectivization.',
      'Stalin Five-Year Plans mobilized internal state extraction rather than relying on Western Wall Street loans.',
      'Stalin prioritized steel, coal, electricity, and heavy machinery at the severe expense of consumer goods and peasant autonomy.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did British economist John Maynard Keynes warn in The Economic Consequences of the Peace (1919) that the Treaty of Versailles threatened Europe long-term stability?',
    answer: 'Punitive reparations and territorial losses risked crippling German recovery and fueling bitter nationalist resentment',
    distractors: [
      'The treaty forgave all war debts and awarded Germany new overseas colonies across Africa',
      'Keynes argued that reparations were far too small and demanded permanent French annexation of Berlin',
      'The settlement abolished all European national borders to create a single customs-free republic',
    ],
    rationale: 'With Article 231 ("War Guilt"), hefty reparations, demilitarization, and loss of Alsace-Lorraine and Polish Corridor territory—while excluding Germany and Soviet Russia from negotiations—Versailles bred economic fragility and revanchist anger across Weimar Germany.',
    wrongReasons: [
      'Versailles stripped Germany of all overseas colonies (redistributed as League mandates) and imposed heavy reparations.',
      'Keynes criticized the economic harshness of reparations as destabilizing for all of Europe interconnected trade.',
      'the postwar treaties actually created MORE national borders and tariff barriers across Central and Eastern Europe.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the 1929 New York stock market crash trigger a severe banking and unemployment crisis across Central Europe—especially Germany and Austria—within two years?',
    answer: 'U.S. lenders recalled short-term Dawes and Young Plan loans that underpinned Weimar industry and reparations payments',
    distractors: [
      'European central banks had adopted the Soviet ruble in 1925 and held zero financial ties to New York',
      'High German export tariffs closed all factories inside Britain while sparing German steelworks completely',
      'The 1929 crash boosted European industrial hiring until World War II began in 1939',
    ],
    rationale: 'Post-1924 European stability depended heavily on circular American capital financing German industry and Allied war debts; when U.S. credit dried up and Austria Creditanstalt collapsed in 1931, deflation, protectionism, and mass unemployment swept Europe (hitting six million jobless in Germany).',
    wrongReasons: [
      'Weimar Germany and Austria depended heavily on short-term Wall Street loans under the 1924 Dawes Plan.',
      'Germany suffered the deepest industrial contraction and highest unemployment rate in Western and Central Europe.',
      'unemployment surged catastrophically between 1929 and 1933, destabilizing Weimar democracy.',
    ],
  },
  {
    unit: 8, topicId: '8.6', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare Benito Mussolini Fascist Italy and Adolf Hitler Nazi Germany with Joseph Stalin Soviet Union during the 1930s. What core structural feature did totalitarian regimes share despite sharp ideological opposition?',
    answer: 'Single-party dictatorship, secret police terror, propaganda control, and subordination of individual rights to the state',
    distractors: [
      'All three regimes abolished private corporate property completely and promoted classless internationalism',
      'All three regimes protected multiparty parliamentary elections and independent investigative newspapers',
      'Stalin and Hitler both elevated Catholic papal encyclicals as supreme constitutional law',
    ],
    rationale: 'While fascism glorified hyper-nationalist hierarchy and retained private capital under state direction (and Nazism centered on biological racism) whereas Stalinism pursued state-owned Marxist-Leninist command socialism, all mobilized mass propaganda, youth leagues, censorship, and terror (Gestapo, OVRA, NKVD) to erase civil autonomy.',
    wrongReasons: [
      'Mussolini and Hitler crushed Marxist trade unions while partnering with private industrialists rather than abolishing private capital.',
      'all three regimes dismantled multiparty parliaments, outlawed rival parties, and monopolized press and radio.',
      'Stalin enforced state atheism and Hitler sought to subordinate or neutralize independent churches, not enthrone papal law.',
    ],
  },
  {
    unit: 8, topicId: '8.6', practiceId: 'HTS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 1933 Reichstag Fire Decree and Enabling Act transform Adolf Hitler constitutional appointment as German Chancellor into an absolute Nazi dictatorship within two months?',
    answer: 'Emergency decrees suspended civil liberties while the Enabling Act let Hitler cabinet enact laws without parliament',
    distractors: [
      'They granted the German Supreme Court authority to veto every Nazi decree and arrest stormtroopers',
      'They restored Kaiser Wilhelm II to the throne as a constitutional monarch checking Hitler power',
      'They called international League of Nations observers to supervise free multiparty elections every year',
    ],
    rationale: 'Using the February 1933 Reichstag fire as pretext, Nazis jailed Communist deputies and suspended press/assembly rights; intimidated by SA stormtroopers, the Reichstag passed the Enabling Act (March 1933), granting Hitler four years of decree power and enabling Gleichschaltung (total Nazification).',
    wrongReasons: [
      'the Nazi regime rapidly politicized the judiciary and subordinated courts to the Fuhrer will.',
      'Hitler never restored the Hohenzollern monarchy and merged presidency with chancellorship after Hindenburg died in 1934.',
      'Nazi Germany withdrew from the League of Nations in October 1933 and banned all non-Nazi political parties.',
    ],
  },
  {
    unit: 8, topicId: '8.7', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did British Prime Minister Neville Chamberlain and French Premier Edouard Daladier accept Hitler annexation of Czechoslovakia Sudetenland at the September 1938 Munich Conference?',
    answer: 'Fear of another catastrophic world war, incomplete rearmament, and anti-Soviet distrust fueled appeasement',
    distractors: [
      'Britain and France had signed a mutual defense alliance with Hitler to partition Poland together',
      'Czechoslovakia possessed no border fortifications or allies and eagerly volunteered to join Germany',
      'The United States threatened to declare war on Britain unless Chamberlain ceded Prague immediately',
    ],
    rationale: 'Haunted by World War I carnage, worried their air forces were unready, and hoping Hitler demands were limited to ethnic German areas, Western leaders pursued appeasement—which collapsed six months later when Hitler seized the rest of Czechoslovakia in March 1939.',
    wrongReasons: [
      'Britain and France sought to deter war with Germany—not partition Poland—and soon guaranteed Polish independence in March 1939.',
      'Czechoslovakia was a vibrant democracy with strong border defenses that was excluded from the Munich talks.',
      'the isolationist United States played no role forcing Britain to surrender Czech territory.',
    ],
  },
  {
    unit: 8, topicId: '8.7', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the Spanish Civil War (1936-1939) serve as a grim ideological and military prelude to World War II?',
    answer: 'Germany and Italy tested blitzkrieg aiding Franco, the USSR aided Republicans, and democracies stayed out',
    distractors: [
      'Britain and France sent massive armored divisions to Madrid that defeated Francisco Franco by 1937',
      'Hitler and Stalin fought jointly on the same side to restore Spain Bourbon monarchy',
      'No foreign equipment or volunteers entered Spain because the League of Nations sealed its borders',
    ],
    rationale: 'While Britain and France maintained a Non-Intervention policy, Hitler Condor Legion (infamously bombing Guernica) and Mussolini troops decisively boosted General Franco Nationalists against the Soviet-aided Republic, showcasing modern air terror and ideological polarization.',
    wrongReasons: [
      'Western democracies refused direct military intervention in Spain, allowing Nationalist forces to win in 1939.',
      'Hitler backed right-wing Nationalist General Franco whereas Stalin sent weapons and advisers to the left-leaning Spanish Republic.',
      'both Axis powers and the USSR intervened heavily alongside tens of thousands of International Brigade volunteers.',
    ],
  },
  {
    unit: 8, topicId: '8.8', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the Soviet victory at the Battle of Stalingrad (1942-1943) alongside Allied landings in North Africa and Normandy (1944) prove decisive in defeating Nazi Germany?',
    answer: 'Stalingrad broke German eastern momentum while Allied industry and multi-front pressure overwhelmed Berlin',
    distractors: [
      'Stalingrad forced the Soviet Union to surrender Moscow and sign a new neutrality pact with Hitler',
      'Nazi Germany surrendered immediately in 1941 after failing to capture London during the Blitz',
      'Japan invaded Germany through Poland in 1944 to aid British and American armies',
    ],
    rationale: 'The encirclement and destruction of the German Sixth Army at Stalingrad halted the Wehrmacht eastward drive permanently; paired with Soviet industrial relocation, Allied Lend-Lease supply, strategic air superiority, and the 1944 Western Front, Germany was crushed from two sides.',
    wrongReasons: [
      'Stalingrad was a catastrophic defeat for Germany that launched the relentless Red Army advance westward to Berlin.',
      'although Britain survived the 1940 Blitz, Germany fought fiercely for nearly five more years until May 1945.',
      'Japan was Germany Axis ally fighting in the Pacific and East Asia, never invading Germany.',
    ],
  },
  {
    unit: 8, topicId: '8.9', practiceId: 'HTS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'How did Nazi anti-Jewish persecution escalate from legal exclusion in the 1930s to the industrialized genocide of the Holocaust ("Final Solution") during World War II?',
    answer: 'The 1935 Nuremberg Laws and 1938 Kristallnacht gave way after 1941 to Einsatzgruppen massacres and extermination camps',
    distractors: [
      'Nazi racial policies softened after the 1939 invasion of Poland as German authorities restored Jewish citizenship',
      'The Holocaust began strictly after Germany military surrender in May 1945 without central state coordination',
      'Nazi persecution targeted solely German military officers while sparing Jewish communities in Eastern Europe',
    ],
    rationale: 'Escalating systematically from 1935 Nuremberg citizenship bans and forced ghettoization in occupied Poland, Nazi leaders launched mobile killing squads (Einsatzgruppen) during the 1941 Soviet invasion and coordinated mass murder at Auschwitz-Birkenau, Treblinka, and other camps at the 1942 Wannsee Conference, killing six million Jews and millions of Romani, disabled people, Poles, and Soviet POWs.',
    wrongReasons: [
      'wartime conquests in Eastern Europe dramatically radicalized Nazi racial policy from legal disenfranchisement to mass murder.',
      'extermination was centrally planned and executed by Nazi state and SS agencies between 1941 and Allied liberation in 1945.',
      'Eastern European Jewish populations—especially in Poland and Soviet territories—suffered the largest scale of systematic annihilation.',
    ],
  },
  {
    unit: 8, topicId: '8.10', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did interwar cultural movements—including Dadaism, Surrealism (Salvador Dali), Bauhaus functional architecture, and writers like Erich Maria Remarque—reflect the trauma of World War I?',
    answer: 'Artists and authors questioned Enlightenment progress, exploring absurdity, subconscious dreams, and stark antiwar realism',
    distractors: [
      'Interwar European culture revived cheerful Victorian romanticism celebrating trench warfare as noble sport',
      'Bauhaus designers rejected industrial materials like glass and steel to rebuild medieval Gothic castles',
      'Writers across Weimar Germany and Britain universally praised military conscription as moral renewal',
    ],
    rationale: 'Disillusioned by mechanized slaughter, Dada mocked bourgeois logic through deliberate nonsense, Surrealists tapped Freudian dreamscapes, Bauhaus stripped design to clean modern utility, and Remarque All Quiet on the Western Front exposed war brutal futility.',
    wrongReasons: [
      'the Lost Generation shattered Victorian optimism and fiercely rejected sentimental glorification of trench combat.',
      'Walter Gropius Bauhaus pioneered sleek functional architecture using modern steel, concrete, and glass.',
      'major interwar novels and poems (Remarque, Wilfred Owen, T. S. Eliot) mourned the spiritual devastation of war.',
    ],
  },
  {
    unit: 8, topicId: '8.11', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Looking across 1914 to 1945 as a single "Thirty Years Crisis," which historical argument best explains Europe diminished global position by 1945?',
    answer: 'Two self-destructive total wars shattered European empires, economies, and populations, shifting primacy to the U.S. and USSR',
    distractors: [
      'European colonial powers emerged from 1945 wealthier and stronger over Asia and Africa than in 1914',
      'The League of Nations successfully resolved every 1930s border dispute without major European casualties',
      'World War II left European infrastructure intact while devastating North American factories instead',
    ],
    rationale: 'Unprecedented demographic loss, pulverized cities, exhausted treasuries, and discredited racial imperialism left Britain, France, and divided Germany eclipsed by two non-Western-European superpowers—the United States and the Soviet Union—opening the Cold War and decolonization.',
    wrongReasons: [
      'wartime exhaustion and nationalist movements rapidly undermined British, French, and Dutch colonial rule after 1945.',
      'the League failed to halt Japanese, Italian, and German aggression in Manchuria, Ethiopia, and Europe.',
      'North American industrial capacity boomed untouched by bombing, whereas Europe cities and transport networks lay in ruins.',
    ],
  },

  // ===================== UNIT 9: COLD WAR & CONTEMPORARY EUROPE (16 items) =====================
  {
    unit: 9, topicId: '9.1', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the wartime Grand Alliance among Britain, the United States, and the Soviet Union break down rapidly between the 1945 Yalta/Potsdam conferences and 1948?',
    answer: 'Clashes over Soviet satellites in Eastern Europe, German partition, and mistrust hardened division',
    distractors: [
      'Stalin voluntarily held multiparty elections in Poland and withdrew all Red Army units in 1945',
      'The United States joined the Soviet Warsaw Pact to administer Berlin jointly through 1990',
      'Britain and France declared war on the United States in 1947 over Marshall Plan terms',
    ],
    rationale: 'Determined to secure a buffer zone against future invasion, Stalin installed communist regimes across Eastern Europe contrary to Western readings of Yalta pledges, while disputes over German currency and Berlin (1948-1949 Airlift) locked in the Iron Curtain.',
    wrongReasons: [
      'Soviet authorities manipulated elections and consolidated one-party communist rule across Poland, Romania, Bulgaria, Hungary, and Czechoslovakia.',
      'the U.S. led Western defense through NATO (1949), opposing the Soviet-led Warsaw Pact created in 1955.',
      'Britain and France eagerly partnered with the United States in both the Marshall Plan and NATO.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the U.S. Marshall Plan (1947-1951) accelerate both Western European economic recovery and early steps toward European integration?',
    answer: 'It supplied billions in reconstruction aid conditioned on cross-border coordination, spurring the Western "economic miracle"',
    distractors: [
      'It transferred industrial machinery from West Germany to the Soviet Union to finance five-year plans',
      'It required Western European democracies to dismantle welfare programs and outlaw trade unions',
      'It provided aid exclusively to Poland, Czechoslovakia, and East Germany under Comecon control',
    ],
    rationale: 'Injecting roughly $13 billion in capital, raw materials, and machinery into Western Europe via the OEEC, the Marshall Plan restored production rapidly, blunted domestic Communist electoral appeal in France and Italy, and fostered habits of multilateral cooperation (while Stalin barred Eastern bloc participation).',
    wrongReasons: [
      'Soviet reparations stripped East German factories, whereas the Marshall Plan revitalized West German and Western European industry.',
      'postwar Western European governments simultaneously built mixed economies and robust social-democratic welfare states.',
      'Stalin forbade Czechoslovakia and Poland from accepting Marshall aid, organizing Comecon (1949) instead.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What did the Soviet military crushing of the 1956 Hungarian Uprising and the 1968 Prague Spring ("Brezhnev Doctrine") demonstrate about Cold War realities in Eastern Europe?',
    answer: 'Moscow would use military force to preserve communist one-party rule and Warsaw Pact loyalty while the West avoided direct war',
    distractors: [
      'NATO troops intervened directly in Budapest and Prague to unify Central Europe under Western democracy',
      'Nikita Khrushchev and Leonid Brezhnev eagerly permitted Warsaw Pact members to leave the alliance peacefully',
      'Both Hungary and Czechoslovakia remained independent multiparty states outside Soviet influence after 1968',
    ],
    rationale: 'When Imre Nagy sought Hungarian neutrality in 1956 and Alexander Dubcek pursued "socialism with a human face" in 1968, Soviet tanks restored strict orthodoxy—confirming the Brezhnev Doctrine right to intervene while NATO refrained to avoid nuclear escalation.',
    wrongReasons: [
      'Western powers protested diplomatically yet avoided military intervention inside the Soviet sphere to prevent nuclear war.',
      'Soviet leaders tolerated neither Warsaw Pact defection nor multiparty liberalization until Gorbachev abandoned the doctrine in 1989.',
      'hardline communist leadership was reimposed in Hungary (Kadar) and Czechoslovakia (Husak) after both invasions.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did West German Chancellor Willy Brandt policy of Ostpolitik and the 1975 Helsinki Accords reshape European Cold War diplomacy during the 1970s era of detente?',
    answer: 'They normalized East-West relations and recognized postwar borders while linking security to human-rights pledges',
    distractors: [
      'They launched an immediate NATO military offensive that tore down the Berlin Wall in 1975',
      'They severed all diplomatic and trade ties between West Germany and Eastern Europe permanently',
      'They abolished both NATO and the Warsaw Pact in favor of immediate German reunification in 1972',
    ],
    rationale: 'Brandt Ostpolitik recognized East Germany and Poland western border to ease human contacts, while the 1975 Helsinki Final Act confirmed European frontiers in return for Soviet "Basket Three" human-rights commitments—which Eastern dissidents like Charter 77 later used to press communist regimes.',
    wrongReasons: [
      'Ostpolitik and Helsinki prioritized peaceful negotiation and engagement; the Berlin Wall fell fourteen years later in November 1989.',
      'detente expanded diplomatic recognition, commercial loans, and cultural exchanges across the Iron Curtain.',
      'both military alliances endured through the end of the Cold War, and Germany did not reunify until October 1990.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Why did French President Charles de Gaulle withdraw France from NATO integrated military command in 1966 and build an independent French nuclear deterrent (force de frappe)?',
    answer: 'He sought European strategic autonomy rather than total dependence on United States Cold War leadership',
    distractors: [
      'He planned to merge the French Fifth Republic into the Soviet Union Warsaw Pact immediately',
      'He wanted to dissolve the European Economic Community and restore prewar British colonial rule',
      'He abolished the French armed forces to convert France into a permanently disarmed neutral state',
    ],
    rationale: 'While remaining firmly anti-communist and politically inside the Atlantic alliance, de Gaulle doubted Washington would risk nuclear destruction for Paris, pursuing independent foreign policy, Franco-German reconciliation, and a "Europe of nations."',
    wrongReasons: [
      'de Gaulle remained a staunch Western ally who opposed Soviet communism while rejecting subservience to Washington.',
      'de Gaulle actually vetoed Britain EEC entry twice because he viewed London as too closely aligned with the United States.',
      'building an independent nuclear arsenal expanded rather than dissolved French military capabilities.',
    ],
  },
  {
    unit: 9, topicId: '9.5', practiceId: 'HTS4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Following the collapse of communism in 1991, why did the breakup of multi-ethnic Yugoslavia erupt into brutal wars and ethnic cleansing in Bosnia (including the 1995 Srebrenica massacre) and Kosovo?',
    answer: 'Once Tito unifying regime vanished, nationalist leaders mobilized historic ethnic and religious grievances over disputed borders',
    distractors: [
      'Yugoslavia had been a single-ethnicity nation whose breakup resulted solely from a brief 1992 trade dispute with Britain',
      'The European Union annexed Belgrade immediately in 1991 and abolished all regional elections across the Balkans',
      'Soviet troops invaded Croatia and Bosnia in 1994 to restore Marshal Tito federal presidency',
    ],
    rationale: 'Without Marshal Tito authoritarian federalism or Cold War buffers, Slobodan Milosevic Serbian nationalism collided with Slovenian, Croatian, and Bosnian independence drives, unleashing Europe worst atrocities since 1945 until NATO intervention and the 1995 Dayton Accords.',
    wrongReasons: [
      'Yugoslavia was a complex mosaic of Serbs, Croats, Bosniaks, Slovenes, Macedonians, and Kosovar Albanians with overlapping territories.',
      'early European diplomatic divisions actually delayed effective intervention until NATO stepped in militarily.',
      'the Soviet Union had already dissolved in December 1991, and Tito had died in 1980.',
    ],
  },
  {
    unit: 9, topicId: '9.6', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'How did British Prime Minister Margaret Thatcher economic program in the 1980s alter the postwar Western European "welfare-state consensus"?',
    answer: 'She privatized nationalized industries, curbed trade-union power, and cut taxes to combat 1970s stagflation',
    distractors: [
      'She nationalized British banks and coal mines while tripling subsidies for closed-shop strikes',
      'She abolished the British National Health Service completely and replaced Parliament with royal decrees',
      'She adopted Soviet five-year central planning to manage London financial markets',
    ],
    rationale: 'Responding to 1970s oil shocks, inflation, and stagnant growth, Thatcher embraced neoliberal privatization, deregulation, and union confrontation (1984-1985 miners strike)—reshaping economic policy across Europe even though core institutions like the NHS survived.',
    wrongReasons: [
      'postwar Labour governments nationalized key industries in the late 1940s; Thatcher reversed that trend through privatization.',
      'despite spending limits and reforms, the NHS remained publicly funded and Britain remained a parliamentary democracy.',
      'Thatcher championed free-market deregulation, the polar opposite of Soviet central planning.',
    ],
  },
  {
    unit: 9, topicId: '9.7', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Mikhail Gorbachev policies of perestroika, glasnost, and refusal to deploy Soviet troops interact with grassroots movements like Poland Solidarity to end European communism in 1989-1991?',
    answer: 'Economic reform faltered as open speech exposed regime failures, letting peaceful 1989 revolutions topple satellite states and dissolve the USSR',
    distractors: [
      'Gorbachev crushed Poland Solidarity with Soviet tanks in 1989, strengthening communist rule across Eastern Europe through 2005',
      'Perestroika doubled Soviet consumer wealth by 1988, convincing Baltic republics to cancel independence votes',
      'Eastern European communist regimes collapsed solely because NATO invaded Moscow in November 1989',
    ],
    rationale: 'Intended to revitalize Soviet socialism, glasnost unleashed pent-up criticism and nationalisms while perestroika disrupted central supply; when Gorbachev rejected the Brezhnev Doctrine ("Sinatra Doctrine"), Poland Solidarity won free elections, the Berlin Wall fell, Velvet Revolution triumphed in Prague, and the USSR dissolved in December 1991.',
    wrongReasons: [
      'Gorbachev deliberately refused military crackdowns in 1989, enabling Solidarity electoral victory and peaceful transitions.',
      'economic shortages worsened during perestroika, intensifying popular alienation and Baltic independence movements.',
      'the Cold War ended without any NATO military invasion of the Soviet Union.',
    ],
  },
  {
    unit: 9, topicId: '9.8', practiceId: 'HTS3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In The Second Sex (1949), French existentialist Simone de Beauvoir wrote, "One is not born, but rather becomes, a woman." How did her work inspire second-wave European feminism from the 1960s onward?',
    answer: 'It argued gender roles are socially shaped, spurring drives for pay, family, and reproductive equality',
    distractors: [
      'It urged European women to surrender the voting rights won after World War I and leave universities',
      'It asserted that biological destiny strictly prohibits women from political office or paid professions',
      'It focused exclusively on winning aristocratic titles for noble heiresses inside royal courts',
    ],
    rationale: 'Moving beyond first-wave suffrage, de Beauvoir and postwar feminists challenged cultural norms treating women as "the Other," driving European reforms in equal pay, divorce, contraception, childcare, and female political leadership.',
    wrongReasons: [
      'second-wave feminism expanded upon earlier suffrage gains to demand full economic, educational, and bodily autonomy.',
      'de Beauvoir directly dismantled biological determinism by separating sex from socially imposed gender subordination.',
      'postwar European feminism addressed broad workplace, legal, and everyday rights across classes, not aristocratic titles.',
    ],
  },
  {
    unit: 9, topicId: '9.9', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Contrast Britain withdrawal from India (1947) with France prolonged Algerian War of Independence (1954-1962) during postwar European decolonization.',
    answer: 'Britain partitioned and exited India quickly, while large settler stakes in Algeria sparked war toppling France Fourth Republic',
    distractors: [
      'France granted Algeria peaceful independence in 1945 while Britain fought a ten-year settler war to keep India until 1965',
      'Both Britain and France retained permanent sovereignty over India and Algeria through 1990',
      'Neither conflict produced migration, political upheaval, or debates over imperial identity inside Europe',
    ],
    rationale: 'Exhausted postwar Britain negotiated a hurried, bloody partition of India and Pakistan in 1947; France viewed Algeria (home to a million pied-noir settlers) as integral French territory, fighting a brutal counterinsurgency that toppled the Fourth Republic and brought de Gaulle back to negotiate the 1962 Evian Accords.',
    wrongReasons: [
      'that reverses the two cases: Britain left India in 1947 whereas France fought fiercely in Algeria from 1954 to 1962.',
      'both major Asian and North African possessions won independence well before the mid-1960s.',
      'decolonization profoundly reshaped British and French politics, constitutional structures, and postcolonial immigration.',
    ],
  },
  {
    unit: 9, topicId: '9.10', practiceId: 'HTS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 1992 Maastricht Treaty advance European integration beyond the 1957 Treaty of Rome (European Economic Community)?',
    answer: 'It formally created the European Union, established EU citizenship, and laid out convergence rules for the Euro currency',
    distractors: [
      'It dissolved the common market so every European nation could restore strict pre-1945 border tariffs',
      'It barred all former Eastern Bloc countries permanently from ever applying for European membership',
      'It replaced every national parliament in Europe with a single hereditary monarch in Brussels',
    ],
    rationale: 'Building on the 1951 ECSC (coal/steel) and 1957 EEC customs union, Maastricht transformed economic integration into the European Union with deeper monetary union (launching the Euro in 1999/2002), common citizenship, and expanded foreign-policy cooperation—later welcoming Eastern European members in 2004-2007.',
    wrongReasons: [
      'Maastricht deepened—rather than dismantled—the single European market and cross-border mobility.',
      'the EU expanded dramatically eastward after 2004, admitting Poland, Hungary, the Czech Republic, the Baltic states, and others.',
      'the EU operates as a supranational union of sovereign democratic states with elected European and national parliaments.',
    ],
  },
  {
    unit: 9, topicId: '9.11', practiceId: 'HTS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Western European economies such as West Germany, France, and Britain recruit millions of "guest workers" (Gastarbeiter) and postcolonial migrants during the 1950s and 1960s, and what long-term social shift followed?',
    answer: 'Postwar labor shortages drew Turkish, North African, and Commonwealth migrants who settled permanently',
    distractors: [
      'High postwar unemployment in West Germany forced factories to export all native German workers overseas',
      'Every guest worker returned home by 1973, leaving Western European cities completely homogenous',
      'Cold War treaties prohibited anyone from Asia, Africa, or Turkey from entering Western Europe before 1995',
    ],
    rationale: 'Booming postwar reconstruction outstripped domestic labor supply, prompting recruitment agreements (e.g., Turkish workers in West Germany) and Commonwealth/Maghreb migration; when families settled permanently, Europe transformed into an increasingly diverse continent debating integration, citizenship, and identity.',
    wrongReasons: [
      'Western Europe experienced acute labor shortages—not mass unemployment—during the postwar boom (Les Trente Glorieuses / Wirtschaftswunder).',
      'although recruitment slowed after the 1973 oil shock, millions of migrants brought families and built permanent European communities.',
      'postcolonial citizenship links and bilateral labor treaties actively facilitated large-scale migration during the 1950s-1960s.',
    ],
  },
  {
    unit: 9, topicId: '9.12', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did late-twentieth- and early-twenty-first-century breakthroughs in digital computing, mobile telecommunications, and green-energy engineering reshape European daily life and work?',
    answer: 'Digital networks boosted service jobs and cooperation while raising privacy and automation debates',
    distractors: [
      'Digital networks forced European workers back into nineteenth-century coal mines and handloom cottages',
      'European institutions banned the World Wide Web completely after its invention at CERN in Geneva',
      'Medical and computing technologies reduced European life expectancy sharply below 1900 levels',
    ],
    rationale: 'From Tim Berners-Lee invention of the World Wide Web at CERN to renewable energy grids and mobile connectivity, post-industrial technology shifted European jobs toward knowledge services while prompting new EU rules on data privacy, labor retraining, and climate transition.',
    wrongReasons: [
      'Europe shifted steadily away from heavy coal extraction toward high-tech manufacturing, finance, and digital services.',
      'the World Wide Web was created at Europe own CERN physics center in 1989 and widely embraced across European economies.',
      'modern antibiotics, vaccines, and biomedical imaging dramatically increased European life expectancy across the twentieth century.',
    ],
  },
  {
    unit: 9, topicId: '9.13', practiceId: 'HTS4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'How did the 2008-2012 Global Financial and Eurozone Sovereign Debt Crisis—alongside the 2015 migration crisis—test the cohesion of the European Union?',
    answer: 'Clashes over austerity bailouts, national sovereignty, and asylum burdens fueled Eurosceptic populism and contributed to Brexit (2016)',
    distractors: [
      'Every Eurozone country abolished national taxes immediately and eliminated all populist opposition parties by 2013',
      'Britain adopted the Euro currency in 2016 to deepen monetary union with Greece and Spain',
      'The financial crisis affected only non-European markets while leaving southern European unemployment untouched',
    ],
    rationale: 'Sharp tensions between northern creditor states urging fiscal austerity and southern economies facing severe unemployment—compounded by disputes over refugee quotas—weakened consensus on integration and bolstered nationalist and Eurosceptic parties, culminating in Britain 2016 vote to leave the EU.',
    wrongReasons: [
      'fiscal policy remained national, and disputes over bailout terms heightened—rather than eliminated—populist movements.',
      'Britain had never adopted the Euro and voted in June 2016 to exit the European Union altogether.',
      'Greece, Spain, Portugal, Italy, and Ireland experienced deep recessions and surging youth unemployment after 2008.',
    ],
  },
  {
    unit: 9, topicId: '9.14', practiceId: 'HTS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which major demographic and cultural trend has reshaped contemporary Western and Central Europe since the late twentieth century?',
    answer: 'Low birth rates and longer life expectancy created aging populations alongside growing secularization and religious diversity',
    distractors: [
      'Rapidly rising family sizes of eight children per household produced Europe youngest population since 1500',
      'Weekly church attendance across Western Europe climbed above ninety percent after the 1960s',
      'European cinema, television, and youth culture remained completely isolated from global and American influences',
    ],
    rationale: 'Widespread contraception, expanded female careers, and longer lifespans pushed fertility below replacement level across much of Europe—straining pension systems—while traditional Christian church attendance declined alongside vibrant secularism and immigrant religious pluralism.',
    wrongReasons: [
      'contemporary Europe faces shrinking native working-age cohorts due to low fertility, the exact opposite of eight-child families.',
      'post-1960s Western Europe experienced pronounced secularization with falling formal church attendance (despite Vatican II modernization).',
      'postwar European culture interacted dynamically with American cinema, global pop music, and transnational youth movements (such as 1968).',
    ],
  },
  {
    unit: 9, topicId: '9.15', practiceId: 'HTS6', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which historical argument best synthesizes continuity and change in European identity from 1945 to the twenty-first century?',
    answer: 'Supranational union and democracy transformed Europe, yet national sovereignty and identity debates endure',
    distractors: [
      'European integration completely erased national languages, domestic politics, and regional conflicts after 1992',
      'Europe returned unchanged to its 1914 system of overseas colonial empires and rival dynastic monarchies',
      'The fall of the Berlin Wall ended all economic disparities and geopolitical tensions across Europe permanently',
    ],
    rationale: 'Reversing centuries of Franco-German warfare and Cold War partition, the EU anchored unprecedented continental peace, mobility, and democratic norms—yet Yugoslav wars, Eurozone fiscal friction, Brexit, migration debates, and renewed Eastern European security crises show enduring national tensions.',
    wrongReasons: [
      'member states retained distinct languages, parliaments, and fierce debates over national sovereignty throughout EU history.',
      'overseas colonial empires dissolved after 1945 and parliamentary republics/constitutional democracies replaced autocratic dynasties.',
      'post-1989 Europe continued confronting regional economic gaps, ethnic conflict in the Balkans, and twenty-first-century geopolitical shocks.',
    ],
  },
];

module.exports = { APEURO_ITEMS_DEEPENING_U6_U9 };

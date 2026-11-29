#!/usr/bin/env node
'use strict';

// Full AP African American Studies study layers:
// - 8 Quick Reference Cards (2 per unit)
// - 36 Glossary Terms (9 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 5 Unscored AP AAS FRQ & Project Workshops:
//     1. FRQ 1: Text-Based Source Analysis
//     2. FRQ 2: Non-Text / Data Source Analysis
//     3. FRQ 3: Source Comparison (Argument & Evidence)
//     4. FRQ 4: Argumentative Synthesis Essay
//     5. Project: Individual Student Project (ISP) Research Design
// - Builders for flashcards (24, all back >= 80c), memoryAids (8),
//   topicDiagnosticRoutes (24), studySessionPlans (10), spacedReviewPlans (8),
//   unitReviewRoutes (4), reviewLadders (3), and practiceForms (3 x 60-MCQ forms).

const { APAAS_UNITS, unitReferences } = require('./ap_african_american_studies_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP African American Studies FRQ and Individual Student Project planning workshop with synthetic text-accessible sources. AlloFlow does not score essays or projects. Not an official College Board source, prompt, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Interdisciplinary Field, African Geography, Bantu Migrations & Ancient States',
      purpose: 'Connects 1968 Black Studies origins, Africa\'s five climate zones, Bantu iron/language diffusion, and Kush, Aksum, and Nok.',
      checklist: [
        'Anchor Black Studies in 1968 San Francisco State strikes AND earlier pioneers (Du Bois, Woodson, Schomburg).',
        'Map Africa\'s five climate zones (Mediterranean, Sahara, Sahel, savanna, rainforest) directly to complementary salt-gold-grain trade.',
        'Pair ancient societies with proof: Kush (25th Dynasty & Meroe pyramids), Aksum (Red Sea coins, Ge\'ez, Christianity), Nok (iron & terracotta).',
      ],
      formulas: [
        'Interdisciplinary Method = Written archives + Oral griots + Visual art/music + Quantitative data -> Fuller diaspora truth.',
        'Bantu Diffusion (c. 1500 BCE-500 CE) = Iron hoes/axes + tropical bananas/yams -> Shared roots across ~500 African languages.',
        'Sahel Trade Logic = Saharan salt + Savanna grain + Forest gold -> Urban wealth along the Niger River.',
      ],
      decisionRules: [
        'When a question compares Zulu, Swahili, and Kikongo cognates -> cite gradual multi-century Bantu expansion.',
        'When Nok iron furnaces appear -> refute claims that West African metallurgy waited for European arrival.',
        'When Aksumite coins or Ge\'ez texts appear -> highlight early sovereign East African Christianity and Red Sea commerce.',
      ],
      cautions: [
        'Never treat Africa as a single uniform jungle or desert without ecological variety.',
        'Never describe Bantu migrations as one sudden decade-long military conquest.',
        'Remember Christianity flourished in Aksumite Ethiopia more than a millennium before European colonialism.',
      ],
    },
    {
      unit: 1,
      title: 'Sudanic Empires, Learning Traditions, Swahili, Kongo & Global Africans',
      purpose: 'Synthesizes Ghana/Mali/Songhai, Timbuktu/griots, Swahili-Great Zimbabwe Indian Ocean ties, Kongo diplomacy, and early ladinos.',
      checklist: [
        'Sequence Ghana -> Mali (Mansa Musa 1324 hajj, 1375 Catalan Atlas) -> Songhai (Askia Muhammad, 1591 Battle of Tondibi).',
        'Pair Timbuktu Arabic/Ajami manuscript libraries with Mande griots (jeliw) preserving the Epic of Sundiata.',
        'Connect Swahili Bantu ports (Kilwa) to Great Zimbabwe gold, King Afonso I\'s 1526 protest letters, Queen Idia/Njinga, and Global Africans (Juan Latino, ladinos).',
      ],
      formulas: [
        'West African Knowledge = Sankore written manuscripts (law, astronomy, medicine) + Griot oral genealogies & diplomacy.',
        'Kongo Arc = Voluntary Afro-Catholic diplomacy (1491) -> Afonso I protests illegal slaving (1526) -> Nkangi Kiditu syncretism.',
        'Global Africans = Multilingual Afro-Iberians (ladinos like Juan Garrido & Juan Latino) active in Europe & Americas a century before 1619.',
      ],
      decisionRules: [
        'When asked why Swahili is not an Arab colonial dialect -> cite its structural Bantu grammar.',
        'When Queen Njinga or Benin\'s Queen Idia appear -> connect to matrilineal kinship and sovereign female leadership.',
        'When Juan Garrido or Estevanico appear -> extend North American African chronology back to the 1510s-1530s.',
      ],
      cautions: [
        'Never repeat debunked colonial myths claiming outsiders built Great Zimbabwe.',
        'Never assume King Afonso I welcomed unregulated Portuguese slave raiding of free Kongo nobles.',
        'Never treat 1619 Virginia as the sole starting date of African presence in North America.',
      ],
    },
    {
      unit: 2,
      title: 'Transatlantic & Domestic Trades, Plantation Labor & Slave Law',
      purpose: 'Distinguishes hemispheric transatlantic destinations, West African skills, the Second Middle Passage, and hereditary racial statutes.',
      checklist: [
        'Remember hemispheric data: ~12.5M embarked, ~10.7M survived; >80% went to Brazil/Caribbean, <5% (~388k) directly to North America.',
        'Connect departure zones to skills: Senegambia/Sierra Leone rice irrigation (task system) vs. West Central Africa (Kongo/Angola) and Bight of Biafra.',
        'Track legal milestones: 1662 partus sequitur ventrem (maternal hereditary bondage), 1740 Negro Act, 1808 import ban -> Second Middle Passage (>1M), Dred Scott (1857).',
      ],
      formulas: [
        'Second Middle Passage (1808-1860) = Foreign import ban + Cotton gin -> >1M Upper South captives marched/sold to Deep South.',
        '1662 Maternal Law = Child follows enslaved mother\'s status -> Reproduces racialized chattel labor legally.',
        'Shipboard Resistance = Amistad (1839-41), hunger strikes, Brooks diagram -> Raised slaving costs & fueled abolition.',
      ],
      decisionRules: [
        'When a Carolina broadside advertises "Windward & Rice Coast" captives -> link directly to West African tidal rice engineering.',
        'When contrasting task vs. gang systems -> link Lowcountry rice quotas to modest post-task Gullah cultural autonomy.',
        'When asked why U.S. slavery grew after the 1808 ban -> cite natural increase, maternal law, and domestic cotton auctions.',
      ],
      cautions: [
        'Never assume most transatlantic slave ships disembarked in mainland British North America.',
        'Never claim the 1808 federal import ban shrank or ended domestic U.S. slave auctions.',
        'Never forget Elizabeth Freeman (Mum Bett, 1781) and other enslaved freedom-suit plaintiffs.',
      ],
    },
    {
      unit: 2,
      title: 'Culture, Naming, Revolts, Maroons, Abolition, Civil War & Freedom Days',
      purpose: 'Unifies Black cultural creation, Stono/Haiti/German Coast revolts, maroon autonomy, colonization debates, arts, and Juneteenth.',
      checklist: [
        'Connect cultural agency: ring shouts, double-voiced spirituals, Gullah, David Drake\'s inscribed jars, Douglass/Truth photography, Harriet Jacobs.',
        'Map resistance spectrum: Fort Mose (1738) & Stono (1739), Haiti (1791-1804), 1811 German Coast, Nat Turner (1831), Great Dismal Swamp maroons, Black Seminoles.',
        'Trace northern organizing & war: AME Church, Freedom\'s Journal (1827), Maria W. Stewart (1832), David Walker (1829), Tubman/Still, 200k USCT, Juneteenth (June 19, 1865).',
      ],
      formulas: [
        '1830s Naming Shift = White-led ACS deportation push -> Free Black leaders shift from "African" to "Colored Americans" to claim birthright.',
        'Colonization vs. Emigration = White-led ACS expulsion vs. Black-led sovereign emigration (Martin Delany, Mary Ann Shadd Cary in Canada).',
        'Civil War Self-Emancipation = Contrabands + ~200k Black troops + 54th Mass pay protest + Combahee Raid -> Juneteenth (1865).',
      ],
      decisionRules: [
        'When comparing Frederick Douglass (1845) and Harriet Jacobs (1861) -> contrast autonomous manhood vs. maternal kinship and gendered sexual exploitation.',
        'When asked for the largest U.S. slave revolt -> cite the 1811 German Coast Uprising (up to 500 fighters), not solely Nat Turner.',
        'When explaining Juneteenth -> anchor to June 19, 1865 General Order No. 3 in Galveston, Texas—not Jan. 1, 1863.',
      ],
      cautions: [
        'Never confuse white-led ACS colonization with Black-led emigrationism seeking self-rule.',
        'Never assume maroon communities existed only in Brazil/Jamaica and never inside Virginia/North Carolina.',
        'Never erase Black women\'s early public political voice (Maria W. Stewart spoke 16 years before Seneca Falls).',
      ],
    },
    {
      unit: 3,
      title: 'Reconstruction, Jim Crow Rollback, Double Consciousness & Uplift',
      purpose: 'Tracks the 13th-15th Amendments, family reunions, convict leasing, Red Summer, Ida B. Wells, Du Bois, and Black women\'s organizing.',
      checklist: [
        'Know each amendment\'s gain AND limit: 13th (criminal-punishment convict-leasing loophole), 14th (reverses Dred Scott), 15th (bars race for men, omits sex).',
        'Pair grassroots priorities: "Information Wanted" family ads, legal marriages, Freedmen\'s schools, Special Field Orders No. 15 rescission, All-Black towns.',
        'Track rollback & resistance: Cruikshank (1876), Compromise of 1877, Plessy (1896), 1890s poll taxes, Red Summer (1919), Tulsa (1921), Ida B. Wells data, Du Bois, Anna Julia Cooper, NACW.',
      ],
      formulas: [
        'Jim Crow Evasion = Poll taxes + biased literacy tests + grandfather clauses + white primaries -> Bypassed 15th Amendment text.',
        'Double Consciousness (Du Bois, 1903) = Tension of dual American/Black veil + penetrating critical "second-sight."',
        'Black Women\'s Uplift = Anna Julia Cooper (1892) + NACW "Lifting as We Climb" (1896) + Nannie Helen Burroughs + Maggie Walker & Madam C.J. Walker.',
      ],
      decisionRules: [
        'When a prompt cites "Information Wanted" newspaper notices -> connect to family reunification as a top priority of freedom.',
        'When Ida B. Wells\'s pamphlets appear -> emphasize statistical data proving lynching targeted Black economic success.',
        'When comparing Washington and Du Bois -> note shared commitment to Black advancement alongside differing public strategies—and add Black women theorists.',
      ],
      cautions: [
        'Never overlook the 13th Amendment\'s punishment clause fueling southern convict leasing.',
        'Never reduce 1890s-1910s Black intellectual debate strictly to Washington vs. Du Bois without Anna Julia Cooper and Ida B. Wells.',
        'Remember Black veterans resisted 1919 Red Summer mobs with organized self-defense (voiced in Claude McKay\'s "If We Must Die").',
      ],
    },
    {
      unit: 3,
      title: 'HBCUs, Black History Education, Harlem Renaissance, Migration & UNIA',
      purpose: 'Links HBCUs, Divine Nine BGLOs, Carter G. Woodson, Harlem arts/poetry/film, Great & Afro-Caribbean Migrations, and Marcus Garvey.',
      checklist: [
        'Connect institutional pillars: pre-Civil War/1890 land-grant HBCUs, Fisk Jubilee Singers, Divine Nine BGLOs (1906+), Woodson\'s ASALH (1915) & Negro History Week (1926), Schomburg Archive.',
        'Analyze New Negro arts: Alain Locke (1925), Aaron Douglas murals, James Van Der Zee portraits, Hughes vs. Cullen envisioning Africa, Florence Price symphony, Oscar Micheaux films.',
        'Connect dual migrations: Great Migration (Pullman porters + Chicago Defender) + Afro-Caribbean migration + Marcus Garvey\'s UNIA & Black Star Line.',
      ],
      formulas: [
        'Great Migration Engine = Jim Crow terror + boll weevil (push) + WWII/WWI factory jobs + Chicago Defender via Pullman porters (pull).',
        'Harlem Literary Debate = Du Bois ("all art is propaganda") vs. Hughes/Hurston (unvarnished blues/vernacular autonomy).',
        'Garveyite Pan-Africanism (UNIA) = Mass working-class pride + Black-owned business + Red-Black-Green flag + "Africa for the Africans."',
      ],
      decisionRules: [
        'When comparing Hughes\'s "Negro Speaks of Rivers" and Cullen\'s "Heritage" -> contrast unbroken ancient continuity with poignant diasporic distance.',
        'When Oscar Micheaux\'s Within Our Gates (1920) appears -> tie directly to refuting D.W. Griffith\'s racist Birth of a Nation.',
        'When asked how 1924 vs. 1965 immigration laws shaped Black New York -> contrast 1924 quota limits with post-1965 global Black migration surge.',
      ],
      cautions: [
        'Never assume HBCUs began only after 1865 or taught solely vocational trades.',
        'Never treat 1920s Harlem as strictly U.S.-born—Afro-Caribbean newcomers transformed Harlem politics and archives.',
        'Never assume Great Migration families escaped housing segregation once arriving in northern cities.',
      ],
    },
    {
      unit: 4,
      title: 'Negritude, Anticolonialism, Double V, Redlining & Civil Rights Organizing',
      purpose: 'Bridges Francophone/Caribbean anticolonialism, WWII Double V & G.I. Bill gaps, HOLC redlining, Big Four orgs, and Black women\'s leadership.',
      checklist: [
        'Connect global anticolonialism: Negritude (Cesaire, Senghor, Nardal sisters), Negrismo (Guillen, Lam), 1945 Manchester Pan-African Congress, Frantz Fanon.',
        'Link WWII & postwar barriers: Double V Campaign (1942), Executive Order 8802 (Randolph), local G.I. Bill loan exclusion, HOLC/FHA redlining, Lorraine Hansberry.',
        'Map Civil Rights infrastructure: NAACP legal strategy (Houston/Marshall/Clark Doll Test/Brown), SCLC, CORE Freedom Rides, SNCC, Ella Baker, Fannie Lou Hamer (MFDP), Septima Clark, Freedom Songs.',
      ],
      formulas: [
        'Postwar Wealth Gap Mechanism = Local white G.I. Bill loan denial + HOLC D-grade redlining + restrictive covenants -> Blocked generational equity.',
        'Civil Rights Leadership = National legal/church fronts (NAACP/SCLC) + Grassroots women organizers (Baker, Hamer, Clark, Robinson) + Spirituals-rooted Freedom Songs.',
        'Cesaire Boomerang Thesis = Colonial violence tolerated abroad -> Returned as fascist brutality inside Europe.',
      ],
      decisionRules: [
        'When a prompt contrasts race-neutral federal text with racial outcomes -> apply to 1944 G.I. Bill local bank administration.',
        'When Ella Baker appears -> identify "group-centered participatory leadership" empowering SNCC youth and local residents.',
        'When Mamie Till-Mobley\'s 1955 open-casket decision appears -> connect visual truth-telling to galvanizing the Emmett Till generation.',
      ],
      cautions: [
        'Never claim the 1944 G.I. Bill lifted Black and white veterans into suburban homeownership equally.',
        'Never reduce Rosa Parks to a tired individual acting without Jo Ann Robinson\'s Women\'s Political Council and NAACP training.',
        'Never claim Brown v. Board desegregated southern schools immediately in 1954.',
      ],
    },
    {
      unit: 4,
      title: 'Black Power, Black Arts, Feminism, Diversity, Music, STEM & Afrofuturism',
      purpose: 'Synthesizes Black Power/Panthers/AfriCOBRA, Combahee/Womanism/Intersectionality, VRA representation, hip-hop, STEM, and global futures.',
      checklist: [
        'Unify Black Power & Arts: Malcolm X human rights, Carmichael (1966), Black Panther Ten-Point & Survival Programs (60% women, COINTELPRO), Black Arts (Baraka, Sanchez, AfriCOBRA, Wall of Respect), Kwanzaa (1966).',
        'Distinguish feminist theories: Combahee River Collective (1977 interlocking oppressions), Alice Walker (1983 womanism), Kimberle Crenshaw (1989 legal intersectionality).',
        'Connect contemporary threads: VRA (1965) -> Chisholm/CBC/Obama, linked fate + ideological/immigrant diversity, spirituals-to-1973-Bronx hip-hop, Drew/Johnson/HeLa ethics, Octavia Butler Afrofuturism, 21st-c. global diaspora.',
      ],
      formulas: [
        'Intersectionality (Crenshaw, 1989) = Overlapping race + sex legal discrimination missed when courts test each axis separately.',
        'Hip-Hop Genesis (Aug 11, 1973 Bronx) = Jamaican sound-system toasting (DJ Kool Herc) + funk breakbeats + Black/Afro-Latino youth creativity.',
        'Afrofuturism = African diaspora ancestral memory + speculative science/technology -> Liberated Black futures (Sun Ra, Octavia Butler, NMAAHC).',
      ],
      decisionRules: [
        'When Black Panther Party appears -> balance armed anti-brutality patrols with Free Breakfasts, clinics, Oakland Community School, and women\'s leadership.',
        'When Pew/Census demographic charts appear -> note growing African/Caribbean immigrant shares, Sun Belt reverse migration, and religious pluralism.',
        'When Tuskegee Study or HeLa cells appear -> connect directly to modern informed-consent laws and bioethics reform.',
      ],
      cautions: [
        'Never portray MLK Jr. and Malcolm X as static opposites—note their late-life convergence on economic justice and human rights.',
        'Never treat Black Americans as an ideological, socioeconomic, or religious monolith.',
        'Never define Afrofuturism as erasing African history—ancestral memory anchors its futuristic vision.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = APAAS_UNITS[spec.unit - 1];
    return {
      id: `ap-aas-ref-${String(idx + 1).padStart(2, '0')}`,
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
      reviewNote: 'Original AP African American Studies quick-reference card; independent subject-expert and accessibility validation remain pending.',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Unit 1 (9)
    { unit: 1, term: 'African diaspora', definition: 'The global communities of African-descended peoples formed through voluntary and forced migrations across Africa, the Americas, Europe, the Caribbean, and Asia, linked by shared history and cultural exchange.', example: 'AP African American Studies traces diaspora connections from precolonial African kingdoms to 21st-century Afrobeats and solidarity movements.' },
    { unit: 1, term: 'Sahel', definition: 'The semi-arid ecological transition belt bordering the southern Sahara Desert where northern salt caravans met savanna agriculture and southern goldfields.', example: 'Major trading cities such as Timbuktu, Gao, and Djenne flourished along the Sahel\'s Niger River crossroads.' },
    { unit: 1, term: 'Bantu migrations', definition: 'The gradual multi-century expansion of Bantu-speaking peoples from West-Central Africa across Central, Eastern, and Southern Africa starting around 1500 BCE, spreading ironworking, crops, and language roots.', example: 'Modern Swahili, Zulu, and Kikongo share grammatical structures derived from ancestral Proto-Bantu.' },
    { unit: 1, term: 'Sudanic empires', definition: 'The three successive medieval West African empires—Ghana, Mali, and Songhai—that taxed trans-Saharan gold-and-salt commerce and patronized urban scholarship along the Niger basin.', example: 'Mali under Mansa Musa and Songhai under Askia Muhammad anchored West Africa\'s global diplomatic prestige.' },
    { unit: 1, term: 'Griot (jeli)', definition: 'A revered West African oral historian, genealogist, diplomat, and musician who preserves dynastic lineages, community law, and epic narratives across generations.', example: 'Mande griots preserved the foundational Epic of Sundiata alongside Timbuktu\'s written manuscript libraries.' },
    { unit: 1, term: 'Religious syncretism', definition: 'The creative blending of indigenous African ancestral cosmologies and spiritual practices with Islam or Christianity across Africa and the Americas.', example: 'Bakongo brass crucifixes (Nkangi Kiditu), Santeria, Candomble, and Black Christian ring shouts exemplify syncretism.' },
    { unit: 1, term: 'Swahili Coast', definition: 'Cosmopolitan East African maritime city-states such as Kilwa Kisiwani and Mombasa uniting Bantu language grammar with Indian Ocean trade connecting Great Zimbabwe to Arabia, India, and China.', example: 'Archaeologists find Ming Chinese porcelain and Persian pottery beside coral-stone mosques along the Swahili Coast.' },
    { unit: 1, term: 'Matrilineal kinship', definition: 'A social and political lineage system tracing descent, property, and royal eligibility through maternal family lines, empowering queen mothers and female leaders.', example: 'Supported institutional authority for Benin\'s Iyoba Queen Idia and Ndongo-Matamba\'s Queen Njinga.' },
    { unit: 1, term: 'Ladinos (Atlantic creoles)', definition: 'Africans in the fifteenth and sixteenth centuries fluent in Spanish or Portuguese and familiar with Iberian legal and religious customs who lived in Europe and accompanied early voyages to the Americas.', example: 'Free Afro-Iberian explorer Juan Garrido and Granada professor Juan Latino exemplify early Global Africans.' },
    // Unit 2 (9)
    { unit: 2, term: 'Second Middle Passage', definition: 'The post-1808 forced domestic interstate slave trade that marched and shipped over one million enslaved African Americans from the Upper South to Deep South cotton and sugar plantations.', example: 'Shattered Black families at auction hubs such as Richmond, Charleston, and New Orleans despite the 1808 foreign import ban.' },
    { unit: 2, term: 'Partus sequitur ventrem (1662)', definition: 'The Virginia colonial statute breaking English patrilineal common law by decreeing that children inherited their mother\'s enslaved or free status permanently.', example: 'Legally reproduced racialized chattel slavery through enslaved Black women\'s childbirth.' },
    { unit: 2, term: 'Task system vs. gang system', definition: 'Two contrasting plantation labor regimes: Lowcountry rice task labor assigned fixed daily quotas leaving modest personal time, while Cotton Belt gang labor enforced continuous dusk-to-dawn supervision.', example: 'Task labor helped coastal South Carolina and Georgia communities sustain Gullah Geechee language and sweetgrass basketry.' },
    { unit: 2, term: 'Ring shout', definition: 'An enslaved African American sacred circle worship practice combining counter-clockwise flat-footed shuffling, polyrhythmic clapping, and call-and-response spirituals.', example: 'Preserved West and Central African circle spirituality while navigating evangelical bans on crossed-foot dancing.' },
    { unit: 2, term: 'Fort Mose', definition: 'Founded in 1738 near St. Augustine under free Afro-Spanish militia leader Francisco Menendez, the first legally sanctioned free Black town in what became the United States.', example: 'Spanish Florida\'s promise of sanctuary directly inspired Kongolese fighters in South Carolina\'s 1739 Stono Rebellion.' },
    { unit: 2, term: 'Maroon societies', definition: 'Self-governing autonomous communities established by self-emancipated Africans in mountains, rainforests, or swamps defending freedom against colonial regimes.', example: 'Spanned Brazil\'s Quilombo dos Palmares, Jamaica\'s Queen Nanny Maroons, and Virginia\'s Great Dismal Swamp.' },
    { unit: 2, term: 'Black Seminoles', definition: 'Self-emancipated African Americans (Estelusti) living in autonomous allied settlements alongside the Seminole Nation in Florida who fought U.S. removal and later settled in Oklahoma and Mexico.', example: 'Led by multilingual diplomats and fighters such as John Horse during the Seminole Wars.' },
    { unit: 2, term: 'Emigrationism vs. Colonization', definition: 'The sharp divide between the white-led American Colonization Society\'s push to deport free Black citizens and Black-led emigrationists like Martin Delany seeking autonomous Black sovereignty.', example: 'Frederick Douglass rejected both to assert American birthright citizenship, while Mary Ann Shadd Cary built independent Black institutions in Canada.' },
    { unit: 2, term: 'Juneteenth', definition: 'Annual commemoration of June 19, 1865, when Union General Gordon Granger issued General Order No. 3 enforcing emancipation for over 250,000 enslaved people in Galveston, Texas.', example: 'Texas freedpeople raised funds to purchase Houston\'s Emancipation Park (1872) to host permanent Freedom Day celebrations.' },
    // Unit 3 (9)
    { unit: 3, term: 'Convict leasing', definition: 'A post-Civil War southern forced-labor system exploiting the Thirteenth Amendment\'s criminal-punishment loophole by arresting Black workers under Black Codes and leasing them to mines and railroads.', example: 'Supplied states and private corporations with unpaid, brutally exploited Black penal labor well into the early 1900s.' },
    { unit: 3, term: 'Special Field Orders No. 15', definition: 'General William T. Sherman\'s January 1865 directive—following consultation with Black Savannah ministers led by Garrison Frazier—allocating 400,000 coastal acres to freed families before President Johnson rescinded it.', example: 'Origin of the enduring "forty acres and a mule" symbol of unfulfilled Reconstruction economic justice.' },
    { unit: 3, term: 'Red Summer (1919)', definition: 'A wave of more than two dozen deadly white supremacist urban attacks across northern, midwestern, and southern cities targeting Great Migration neighborhoods and assertive Black WWI veterans.', example: 'Sparked courageous armed Black self-defense immortalized in Claude McKay\'s sonnet "If We Must Die."' },
    { unit: 3, term: 'Double consciousness', definition: 'W.E.B. Du Bois\'s concept from The Souls of Black Folk (1903) describing the psychological tension of navigating dual Black and American identity behind a racial "veil" alongside penetrating "second-sight."', example: 'Remains a foundational sociological framework across African American Studies and literature.' },
    { unit: 3, term: 'Lifting as We Climb', definition: 'The motto of the National Association of Colored Women (founded 1896) linking Black women\'s education, suffrage, anti-lynching advocacy, and mutual aid to collective community elevation.', example: 'Guided leaders including Mary Church Terrell, Ida B. Wells, and Anna Julia Cooper.' },
    { unit: 3, term: 'HBCUs & Divine Nine BGLOs', definition: 'Historically Black Colleges and Universities and the nine National Pan-Hellenic Council Black Greek Letter Organizations (starting 1906-1908) forming the institutional backbone of Black education and civic leadership.', example: 'Trained civil rights attorneys at Howard Law, mobilized suffrage marchers in 1913, and ran rural Mississippi health clinics.' },
    { unit: 3, term: 'New Negro Movement', definition: 'The 1920s-1930s cultural and political awakening centered in Harlem—articulated by Alain Locke (1925)—celebrating assertive Black modernism across visual art, photography, poetry, jazz, and independent film.', example: 'Encompassed Langston Hughes, Zora Neale Hurston, Aaron Douglas, James Van Der Zee, Florence Price, and Oscar Micheaux.' },
    { unit: 3, term: 'Great Migration', definition: 'The voluntary relocation of over six million Black Southerners to northern, midwestern, and western cities between 1910 and 1970 fleeing Jim Crow terror and boll weevil ruin for industrial jobs and voting rights.', example: 'Accelerated by Pullman porters secretly circulating the Chicago Defender across southern rail towns.' },
    { unit: 3, term: 'UNIA (Garveyism)', definition: 'Marcus Garvey\'s Universal Negro Improvement Association (1914), the largest mass Pan-African movement in history, championing Black pride, economic self-reliance, the Black Star Line, and African liberation.', example: 'Introduced the red, black, and green Pan-African flag inspiring Ghana\'s Kwame Nkrumah and 1960s Black Power.' },
    // Unit 4 (9)
    { unit: 4, term: 'Negritude & Negrismo', definition: 'Interwar Francophone (Paris/Martinique/Senegal) and Hispanic Caribbean (Cuba/Puerto Rico) literary and artistic movements celebrating African heritage and challenging colonial assimilation.', example: 'United Aime Cesaire, Leopold Senghor, Paulette Nardal, Nicolas Guillen, and Wifredo Lam across Atlantic languages.' },
    { unit: 4, term: 'Double V Campaign', definition: 'The World War II mobilization launched in 1942 by the Pittsburgh Courier demanding simultaneous victory over fascism overseas and Jim Crow racism at home.', example: 'Reinforced A. Philip Randolph\'s March on Washington threat that won Executive Order 8802.' },
    { unit: 4, term: 'Redlining', definition: 'Federal HOLC and FHA underwriting practices beginning in the 1930s that coded predominantly Black neighborhoods "hazardous" in red, denying federally insured home mortgages and suppressing generational Black wealth.', example: 'Compounded local G.I. Bill mortgage exclusions to leave persistent wealth and environmental gaps today.' },
    { unit: 4, term: 'Group-centered leadership', definition: 'Civil rights organizer Ella Baker\'s participatory grassroots strategy ("Strong people don\'t need strong leaders") empowering local residents and youth to lead campaigns autonomously.', example: 'Shaped SNCC\'s founding in 1960, Mississippi Freedom Summer, and later 21st-century Black Lives Matter organizing.' },
    { unit: 4, term: 'Black Panther Survival Programs', definition: 'Over sixty free neighborhood initiatives operated by the Black Panther Party—including Free Breakfast for Children, sickle-cell screening, clinics, and Oakland Community School—meeting urgent material needs.', example: 'Led heavily by Black women members comprising roughly 60 percent of the Party\'s rank and file by 1970.' },
    { unit: 4, term: 'Black Arts Movement', definition: 'The 1965-1975 artistic sister movement to Black Power creating unapologetic Black poetry, theater, presses, murals (Wall of Respect), and visual art (AfriCOBRA) directly for Black communities.', example: 'Led by Amiri Baraka, Sonia Sanchez, Nikki Giovanni, Barbara Jones-Hogu, and Larry Neal.' },
    { unit: 4, term: 'Womanism & Intersectionality', definition: 'Black feminist frameworks authored by Alice Walker (1983, centering Black women\'s holistic cultural survival) and legal scholar Kimberle Crenshaw (1989, analyzing how overlapping race and gender systems compound harm).', example: 'Built directly on the 1977 Combahee River Collective Statement\'s analysis of interlocking oppressions.' },
    { unit: 4, term: 'Linked fate', definition: 'Political scientist Michael Dawson\'s concept explaining how shared historical experience fosters strong collective Black political cohesion even amid rich ideological, class, and generational diversity.', example: 'Helps explain how Black voters maintain high civic solidarity alongside vigorous internal policy debates.' },
    { unit: 4, term: 'Afrofuturism', definition: 'A multidisciplinary cultural aesthetic uniting African diaspora ancestral memory, cosmology, and speculative science and technology to imagine liberated global Black futures.', example: 'Spans Sun Ra\'s cosmic jazz, Octavia E. Butler\'s Kindred and Parable of the Sower, Wangechi Mutu, and modern cinema.' },
  ];

  return entries.map((entry, idx) => {
    const unit = APAAS_UNITS[entry.unit - 1];
    return {
      id: `ap-aas-glossary-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      example: entry.example,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapters[entry.unit - 1].id,
      references: unitReferences(specUnit(entry.unit)),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function specUnit(u) { return u; }

function buildMisconceptions(items) {
  const families = [
    {
      id: 'ap-aas-mf-01',
      label: 'Flattening Precolonial Africa or Starting Diaspora History Only in 1619',
      units: [1, 2],
      symptom: 'Treating Africa as a single ecologically uniform region, missing pre-1619 Global Africans (Juan Garrido, Estevanico), or claiming Swahili and Great Zimbabwe were foreign-built.',
      rootCause: 'Relying on narrow Anglocentric U.S. timelines instead of Africa\'s five climate zones, Bantu diffusion, and sixteenth-century Afro-Iberian ladino networks.',
      repair: 'Anchor Unit 1 with Africa\'s five ecological zones, Sankore + griot knowledge, Swahili Bantu grammar, Kongo sovereign diplomacy (1526), and pre-1619 Afro-Iberian explorers.',
      drillPrompt: 'Explain how Juan Garrido (1513) and King Afonso I\'s 1526 letters widen the chronology of the African diaspora beyond 1619 Virginia.',
    },
    {
      id: 'ap-aas-mf-02',
      label: 'Misreading Quantitative Slave Trade Flows and the 1808 Import Ban',
      units: [2],
      symptom: 'Assuming most transatlantic captives landed in the U.S. or believing the 1808 federal import ban shrank American chattel slavery.',
      rootCause: 'Confusing direct transatlantic arrivals (<5% to North America) with post-1808 domestic expansion driven by cotton, maternal slave law (1662), and the Second Middle Passage.',
      repair: 'Separate Transatlantic distribution (>80% Brazil/Caribbean, <5% U.S.) from U.S. domestic growth (1662 partus sequitur ventrem + >1M Second Middle Passage marches).',
      drillPrompt: 'Explain why U.S. enslaved populations quadrupled between 1808 and 1860 even after Congress banned foreign slave imports.',
    },
    {
      id: 'ap-aas-mf-03',
      label: 'Conflating White-Led Colonization with Black Emigrationism and Naming Politics',
      units: [2, 3],
      symptom: 'Treating the white-led American Colonization Society (ACS) as identical to Martin Delany\'s Black-led emigrationism or viewing Black self-naming debates as apolitical.',
      rootCause: 'Overlooking who controlled each project and why 1830s Black conventions defended U.S. birthright citizenship against forced deportation.',
      repair: 'Contrast ACS racial expulsion with Delany\'s sovereign emigration and Douglass\'s birthright claim—and link the 1830s shift from "African" to "Colored Americans" directly to countering ACS.',
      drillPrompt: 'Compare why Frederick Douglass stayed to fight for U.S. birthright citizenship while Martin Delany explored sovereign Black emigration in the 1850s.',
    },
    {
      id: 'ap-aas-mf-04',
      label: 'Overlooking Legal Loopholes, Redlining, and Race-Neutral Policy Disparities',
      units: [3, 4],
      symptom: 'Assuming the 13th Amendment ended forced labor unconditionally, Brown desegregated schools immediately in 1954, or the 1944 G.I. Bill enriched Black and white veterans equally.',
      rootCause: 'Reading federal legal text on paper without tracing discriminatory state loopholes and local administration.',
      repair: 'Trace the exact mechanism for each: 13th criminal loophole -> convict leasing; 15th evasion -> poll taxes/grandfather clauses; G.I. Bill + HOLC redlining -> blocked Black suburban equity.',
      drillPrompt: 'Explain how local administration turned the race-neutral 1944 G.I. Bill and 1930s HOLC maps into lasting postwar racial wealth gaps.',
    },
    {
      id: 'ap-aas-mf-05',
      label: 'Erasing Black Women\'s Intellectual and Grassroots Leadership',
      units: [1, 2, 3, 4],
      symptom: 'Reducing Black history solely to male spokespeople (Washington vs. Du Bois; MLK vs. Malcolm X) while overlooking women theorists, organizers, and movement builders.',
      rootCause: 'Focusing on charismatic podium speeches instead of institutional and community-level organizing archives.',
      repair: 'Integrate women across all four units: Queen Idia/Njinga, Maria W. Stewart, Harriet Jacobs, Ida B. Wells, Anna Julia Cooper, Nardal sisters, Ella Baker, Fannie Lou Hamer, Panther women, Combahee/Crenshaw.',
      drillPrompt: 'Compare Ella Baker\'s group-centered leadership with Anna Julia Cooper\'s 1892 claim about Black women\'s indispensable civic role.',
    },
    {
      id: 'ap-aas-mf-06',
      label: 'Caricaturing Black Power, Black Feminism, Diversity, or Afrofuturism',
      units: [3, 4],
      symptom: 'Reducing the Black Panther Party strictly to armed patrols, treating Black Americans as a single political monolith, or thinking Afrofuturism ignores African history.',
      rootCause: 'Relying on sensational media tropes instead of primary programs, Pew/Census demographic data, and literary/artistic primary sources.',
      repair: 'Ground Unit 4 in primary evidence: Panther Free Breakfasts/clinics, Dawson\'s linked fate + ideological/immigrant diversity, 1973 Bronx hip-hop diasporic roots, and Octavia Butler\'s history-infused Afrofuturism.',
      drillPrompt: 'Explain how the Black Panther Party\'s Survival Programs and AfriCOBRA\'s posters both put Black Power self-determination into community practice.',
    },
  ];

  const misconceptionFamilies = families.map((f) => ({
    id: f.id,
    label: f.label,
    symptom: f.symptom,
    rootCause: f.rootCause,
    unitNumbers: f.units,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  const misconceptionRemediationPlaybooks = families.map((f, idx) => {
    const unitIds = f.units.map((n) => APAAS_UNITS[n - 1].id);
    const linkedItems = items.filter((item) => unitIds.includes(item.domainId)).slice(0, 8).map((item) => item.id);
    return {
      id: `ap-aas-playbook-${String(idx + 1).padStart(2, '0')}`,
      familyId: f.id,
      title: `Repair playbook: ${f.label}`,
      summary: `${f.symptom} Root cause: ${f.rootCause}`,
      unitIds,
      linkedItemIds: linkedItems,
      stages: [
        { order: 1, id: 'recognize', label: 'Recognize the historical or analytical trap', guidance: f.symptom },
        { order: 2, id: 'repair', label: 'Rebuild the interdisciplinary evidence chain', guidance: f.repair },
        { order: 3, id: 'practice', label: 'Apply to a source-based contrast', guidance: f.drillPrompt },
        { order: 4, id: 'retry', label: 'Verify on linked items', guidance: `Retry ${linkedItems.length} targeted items and explain the primary evidence aloud.` },
      ],
      references: unitReferences(f.units[0]),
      status: 'internal-remediation-playbook',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildApaasWorkshops() {
  const specs = [
    {
      unit: 1,
      topicIds: ['1.9', '1.10', '1.11'],
      taskType: 'FRQ 1: Text-Based Source Analysis (Unscored Workshop)',
      title: 'Workshop 1 (FRQ 1 Text-Based Source Analysis): King Afonso I\'s 1526 Diplomatic Protest',
      prompt: 'Analyze a synthetic paraphrase of King Afonso I of Kongo\'s July 1526 letter to King Joao III of Portugal protesting illegal Portuguese slave raiding of freeborn Kongo nobles and merchants. Answer all three analytical tasks using specific textual and historical context from Unit 1.',
      stimulus: 'Synthetic Paraphrase of Diplomatic Letter (Mbanza Kongo, 1526): Addressing Portugal\'s monarch as a fellow Christian sovereign, King Afonso I warns that rogue Portuguese factors have bypassed royal inspectors, flooded Kongo markets with enticing foreign goods, and secretly seized even freeborn sons of nobles and kinsmen to brand and ship overseas—threatening to depopulate the kingdom unless Portugal halts slaving and sends teachers, priests, and physicians instead.',
      taskParts: [
        'Part A: Identify King Afonso I\'s explicit diplomatic purpose and the specific harm he documents inside the Kingdom of Kongo.',
        'Part B: Explain ONE historical development in Unit 1 that enabled Afonso I to address King Joao III as a literate Christian diplomatic peer.',
        'Part C: Explain how this letter complicates simplistic assumptions that precolonial African rulers universally welcomed unrestricted European slave trading.',
      ],
      planningFrame: [
        { label: 'Claim & Purpose', guidance: 'Pinpoint Afonso\'s goal: stopping rogue Portuguese merchants from kidnapping freeborn Kongo subjects while requesting educational and medical exchanges.' },
        { label: 'Historical Context (1491-1526)', guidance: 'Explain Kongo\'s voluntary adoption of Afro-Catholicism, Portuguese literacy at Mbanza Kongo, and sovereign peer-to-peer trade before Sao Tome sugar demand surged.' },
        { label: 'Source Nuance', guidance: 'Note Afonso distinguishes regulated royal commerce and Christian alliance from unlawful raiding that undermined Kongo law and depopulated provinces.' },
        { label: 'Broader Impact', guidance: 'Connect Afonso\'s unheeded 1526 protest to West Central Africa becoming the single largest embarkation zone for British North America (Unit 2).' },
      ],
      successCriteria: [
        'Cites concrete textual details from the diplomatic letter rather than making vague claims about slavery.',
        'Accurately explains Kongo\'s voluntary Afro-Catholic conversion and sovereign literacy before 1526.',
        'Clearly distinguishes Afonso I\'s desired diplomatic/educational exchange from unlawful slave raiding.',
        'Connects the letter seamlessly to broader Atlantic slaving pressures destabilizing West Central Africa.',
      ],
      commonPitfalls: [
        'Claiming Portuguese soldiers conquered Kongo and forced Afonso I to convert at gunpoint.',
        'Summarizing the letter without connecting it to the surge in Sao Tome and Atlantic plantation labor demand.',
        'Confusing King Afonso I of West Central African Kongo with Mali\'s Mansa Musa in West Africa.',
        'Overlooking Afonso\'s specific request for teachers, priests, and physicians instead of slave traders.',
      ],
      sampleOutline: [
        'Part A: Writing sovereign-to-sovereign in 1526, Afonso I demands that King Joao III halt rogue Portuguese merchants from bypassing Kongo royal law to kidnap freeborn citizens and nobles, requesting instead educators, priests, and physicians.',
        'Part B: Following Kongo\'s voluntary embrace of Catholicism around 1491, Mbanza Kongo cultivated Portuguese literacy, Afro-Catholic court schools, and reciprocal diplomacy treating Portugal as an equal Christian ally.',
        'Part C: The letter refutes generalizations that African kings passively endorsed unlimited human trafficking—showing an African sovereign actively defending legal boundaries before escalating Atlantic plantation demand overwhelmed diplomacy.',
      ],
    },
    {
      unit: 2,
      topicIds: ['2.2', '2.5', '2.6', '2.8'],
      taskType: 'FRQ 2: Non-Text / Data Source Analysis (Unscored Workshop)',
      title: 'Workshop 2 (FRQ 2 Non-Text / Data Source Analysis): Transatlantic vs. Domestic U.S. Population Data',
      prompt: 'Analyze the quantitative historical comparison below contrasting direct transatlantic arrivals in mainland North America (~388,000, under 4% of the 10.7 million surviving hemispheric arrivals) with the growth of the U.S. enslaved population from roughly 700,000 in 1790 to nearly 4,000,000 in 1860 despite the 1808 federal import ban.',
      stimulus: 'Synthetic Quantitative Summary Table: (1) Direct Transatlantic Disembarkations (1501-1866): Brazil ~4.86M (45%), Caribbean ~4.55M (42%), Mainland Spanish America ~0.88M (8%), Mainland North America / U.S. ~0.39M (3.6%). (2) U.S. Enslaved Census Growth After 1808 Import Ban: 1790 = 697,624; 1810 = 1,191,362; 1830 = 2,009,043; 1860 = 3,953,760 (>1,000,000 forcibly relocated via domestic Second Middle Passage).',
      taskParts: [
        'Part A: Identify ONE major hemispheric pattern shown in the transatlantic disembarkation data and explain ONE economic driver behind it.',
        'Part B: Explain TWO legal or economic mechanisms that caused the U.S. enslaved population to more than triple between 1810 and 1860 despite the 1808 transatlantic import ban.',
        'Part C: Explain how the massive domestic Second Middle Passage reshaped Black family life and regional culture across the antebellum United States.',
      ],
      planningFrame: [
        { label: 'Read the Numbers Precisely', guidance: 'Cite exact shares: Brazil (45%) and Caribbean (42%) received >85% of surviving captives driven by high-mortality sugar/coffee estates; mainland U.S. received <4%.' },
        { label: 'Explain U.S. Growth Paradox', guidance: 'Pair Virginia\'s 1662 partus sequitur ventrem maternal-inheritance law with higher natural increase on mainland farms and cotton-gin profit demand.' },
        { label: 'Trace Second Middle Passage', guidance: 'Explain how over 1 million Upper South enslaved people were marched/shipped to Alabama, Mississippi, and Louisiana auctions—destroying families while spreading cultural resilience.' },
        { label: 'Verify Zero Contradiction', guidance: 'Make clear the 1808 ban ended legal foreign imports while interstate domestic auctions actually surged dramatically.' },
      ],
      successCriteria: [
        'Quotes concrete figures directly from the quantitative summary to anchor every claim.',
        'Correctly contrasts brutal sugar-plantation mortality in Brazil/Caribbean with U.S. demographic reproduction.',
        'Cites Virginia\'s 1662 partus sequitur ventrem law and the cotton gin accurately to explain post-1808 growth.',
        'Connects domestic relocation statistics to lived human impact (auction trauma, kinship loss, and cultural diffusion).',
      ],
      commonPitfalls: [
        'Claiming the United States received the largest share of transatlantic slave ships.',
        'Assuming illegal smuggling alone—rather than natural increase codified by maternal slave law—accounted for the jump from 1.2M to 3.95M.',
        'Forgetting to cite specific data values from the provided table.',
        'Ignoring the human devastation of family separation inside the post-1808 domestic Second Middle Passage.',
      ],
      sampleOutline: [
        'Part A: Over 87% of surviving transatlantic captives disembarked in Brazil (~4.86M) and the Caribbean (~4.55M) versus just 3.6% (~388,000) in mainland North America, driven by immense labor demand and catastrophic mortality on tropical sugar estates.',
        'Part B: Despite Congress banning legal foreign imports in 1808, the U.S. enslaved population grew from 1.19M (1810) to 3.95M (1860) because (1) hereditary maternal slave law (1662 partus sequitur ventrem) turned every child born to an enslaved woman into lifelong property, and (2) Eli Whitney\'s cotton gin and Deep South land seizures generated relentless domestic buyer demand.',
        'Part C: To feed Cotton Belt profits, the domestic Second Middle Passage forcibly marched and sold over one million people southwestward—shattering families at auctions while carrying Chesapeake and Lowcountry spirituals, skills, and kinship resilience across the Deep South.',
      ],
    },
    {
      unit: 3,
      topicIds: ['3.7', '3.8', '3.11', '3.13'],
      taskType: 'FRQ 3: Source Comparison — Argument & Evidence (Unscored Workshop)',
      title: 'Workshop 3 (FRQ 3 Source Comparison): Envisioning Black Art & Identity in the New Negro Era',
      prompt: 'Compare the contrasting artistic and political perspectives of two synthetic 1926 New Negro sources: Source A (echoing W.E.B. Du Bois\'s "Criteria of Negro Art") and Source B (echoing Langston Hughes\'s "The Negro Artist and the Racial Mountain"). Analyze their shared commitment to Black dignity alongside their sharp aesthetic disagreement.',
      stimulus: 'Synthetic Paired Excerpts (1926): Source A (Crisis Editorialist) argues that Black artists cannot afford detached "art for art\'s sake" while lynching and Jim Crow endure; every canvas, novel, and poem must act as purposeful "propaganda" elevating noble Black character to win global respect and civil justice. Source B (Young Harlem Poet) responds that Black artists owe neither white critics nor respectable Black elites polite imitation; true creative freedom means embracing jazz, blues, working-class laughter, and imperfect humanity honestly without fear or shame.',
      taskParts: [
        'Part A: Compare ONE major similarity in the overarching goals of Source A and Source B within the 1920s New Negro Movement.',
        'Part B: Explain ONE substantive disagreement between Source A and Source B regarding the social responsibility and subject matter of Black art.',
        'Part C: Identify ONE specific Harlem Renaissance artwork, poem, photograph, or film from Unit 3 and explain which perspective it aligns with more closely.',
      ],
      planningFrame: [
        { label: 'Shared New Negro Goal', guidance: 'Both fiercely reject racist minstrel stereotypes, affirm Black creative genius, and assert Black self-definition during the 1920s Harlem Renaissance.' },
        { label: 'Core Aesthetic Divide', guidance: 'Source A (Du Bois) prioritizes uplifting middle-class respectability and explicit civil rights advocacy; Source B (Hughes) champions unfiltered vernacular blues, jazz, and working-class authenticity.' },
        { label: 'Concrete Unit 3 Evidence', guidance: 'Pair Source A with James Van Der Zee\'s dignified middle-class portraits or Oscar Micheaux\'s uplift cinema, OR pair Source B with Zora Neale Hurston\'s rural folklore or Langston Hughes\'s blues poetry.' },
        { label: 'Synthesis Nuance', guidance: 'Note how both approaches actually enriched the Harlem Renaissance—proving Black modernism thrived on lively internal debate.' },
      ],
      successCriteria: [
        'Accurately identifies both the shared New Negro dignity goal AND the sharp respectability-versus-vernacular divide.',
        'Uses explicit comparative transitions rather than summarizing Source A and Source B in isolated paragraphs.',
        'Grounds Part C in a concrete named Unit 3 artist/work (e.g., Van Der Zee, Douglas, Hughes, Hurston, Price, or Micheaux) with clear analytical linkage.',
        'Avoids stereotyping either Du Bois or Hughes as indifferent to racial justice.',
      ],
      commonPitfalls: [
        'Claiming Hughes did not care about civil rights—he simply believed authentic vernacular beauty was itself liberating.',
        'Claiming Du Bois disliked Black music or heritage—he cherished sorrow songs while fearing white audiences would misread gritty portrayals.',
        'Failing to name a concrete Harlem Renaissance work to anchor Part C.',
        'Describing only differences while forgetting to explain their shared 1920s New Negro context.',
      ],
      sampleOutline: [
        'Part A (Similarity): Both sources embody the 1920s New Negro insistence that African Americans—not white minstrel caricaturists—must author their own cultural representation and assert intellectual dignity.',
        'Part B (Difference): Source A (Du Bois\'s "Criteria of Negro Art") insists Black art must operate strategically as uplifting political advocacy against Jim Crow, whereas Source B (Hughes\'s "Racial Mountain") rejects pressure for polite middle-class respectability, demanding fearless artistic freedom to celebrate blues, jazz, and working-class Black life.',
        'Part C (Course Evidence): Zora Neale Hurston\'s folkloric writing and Langston Hughes\'s jazz-cadenced poetry align closely with Source B by elevating everyday Southern and Harlem speech, whereas James Van Der Zee\'s composed studio portraits of prosperous Harlem weddings and veterans reinforce Source A\'s mission of visual dignity countering stereotypes.',
      ],
    },
    {
      unit: 4,
      topicIds: ['4.6', '4.7', '4.9', '4.11', '4.13'],
      taskType: 'FRQ 4: Argumentative Synthesis Essay (Unscored Workshop)',
      title: 'Workshop 4 (FRQ 4 Argumentative Essay): Evolving Strategies of Post-1945 Black Freedom Movements',
      prompt: 'Develop a defensible, evidence-based argument evaluating the extent to which the African American freedom struggle between 1945 and 1980 shifted from legal desegregation toward broader structural, economic, and intersectional self-determination.',
      stimulus: 'Synthetic Synthesis Context: Between the 1945 postwar push against Jim Crow and the late 1970s, activists expanded from NAACP courtroom precedents and nonviolent Southern bus boycotts to confront northern redlining, urban poverty, global anticolonial solidarity, community survival programs, and overlapping racial and gender inequalities.',
      taskParts: [
        'Part A: Craft a clear, defensible thesis establishing a nuanced line of reasoning across continuity AND strategic evolution between 1945 and 1980.',
        'Part B: Support your argument with at least THREE specific interdisciplinary pieces of evidence spanning legal/grassroots Civil Rights, Black Power/Black Arts, and Black Feminism.',
        'Part C: Address ONE counter-perspective or continuity (such as ongoing economic demands from the 1941/1963 Marches or late-life convergence of MLK Jr. and Malcolm X).',
      ],
      planningFrame: [
        { label: 'Nuanced Thesis', guidance: 'Argue that while legal victories (Brown 1954, CRA 1964, VRA 1965) dismantled statutory Jim Crow, stubborn redlining, urban poverty, and internal gender exclusions drove activists to broaden toward Black Power survival programs and Black feminist intersectionality.' },
        { label: 'Body 1 (Legal & Grassroots Core)', guidance: 'Cite NAACP Brown v. Board (1954), Jo Ann Robinson/Montgomery Bus Boycott, Ella Baker\'s SNCC, and Fannie Lou Hamer\'s 1964 MFDP challenging statutory exclusion.' },
        { label: 'Body 2 (Black Power & Black Arts)', guidance: 'Cite Stokely Carmichael (1966), Black Panther Free Breakfasts/clinics, and AfriCOBRA/Black Arts addressing urban economic and cultural self-determination.' },
        { label: 'Body 3 (Black Feminism & Continuity)', guidance: 'Cite Combahee River Collective (1977) confronting interlocking race/sex/class barriers—while noting economic justice was ALREADY present in Randolph\'s 1941/1963 Marches and King\'s 1968 Poor People\'s Campaign.' },
      ],
      successCriteria: [
        'Establishes a specific, defensible thesis with a clear line of reasoning—not merely "there were many changes."',
        'Integrates concrete named evidence across at least three distinct movements/disciplines (law, grassroots organizing, arts/culture, feminism).',
        'Explains WHY strategies evolved (post-1965 persistence of redlining, G.I. Bill wealth gaps, urban policing, and sexism inside male-led groups).',
        'Qualifies the arc thoughtfully by recognizing economic and human-rights continuities linking 1941-1968.',
      ],
      commonPitfalls: [
        'Treating 1954-1965 Civil Rights and 1966-1975 Black Power as totally disconnected or hostile eras.',
        'Reducing the Black Panther Party solely to guns while omitting Free Breakfasts, clinics, and women\'s leadership.',
        'Ignoring the 1977 Combahee River Collective or Black women organizers like Ella Baker and Fannie Lou Hamer.',
        'Listing famous names without explaining how each piece of evidence proves the thesis.',
      ],
      sampleOutline: [
        'Thesis: Between 1945 and 1980, the Black freedom struggle evolved significantly from dismantling statutory Southern Jim Crow toward confronting northern redlining, community economic survival, and interlocking gender oppression—yet this transformation deepened rather than abandoned longstanding demands for economic justice and grassroots self-determination.',
        'Body 1 (Dismantling Statutory Jim Crow): NAACP legal strategy (Brown, 1954) paired with Black women\'s grassroots organizing—Jo Ann Robinson\'s Montgomery boycott, Septima Clark\'s Citizenship Schools, Ella Baker\'s SNCC, and Fannie Lou Hamer\'s 1964 MFDP—secured the landmark 1964 Civil Rights Act and 1965 Voting Rights Act.',
        'Body 2 (Structural, Cultural & Intersectional Expansion): Because statutory repeal left redlining, urban poverty, and internal sexism intact, the Black Panther Party operated Free Breakfasts and clinics, AfriCOBRA and Black Arts fostered cultural self-determination, and the 1977 Combahee River Collective expanded liberation to interlocking racial, gender, and class justice—continuing economic threads already championed by A. Philip Randolph and Martin Luther King Jr.',
      ],
    },
    {
      unit: 4,
      topicIds: ['4.17', '4.18', '4.19', '4.21'],
      taskType: 'Project: Individual Student Project (ISP) Research Design (Unscored Workshop)',
      title: 'Workshop 5 (ISP Research Design): Building a Four-Source Interdisciplinary Research Presentation',
      prompt: 'Design an original AP African American Studies Individual Student Project (ISP) research plan on a focused topic of your choice—such as "How 1970s Bronx Hip-Hop Synthesized Caribbean Sound Systems and Urban Resistance" or "Black Women Pioneers in NASA and Medical Bioethics"—using at least FOUR diverse, verifiable interdisciplinary sources.',
      stimulus: 'Synthetic ISP Planning Scenario: The AP African American Studies Individual Student Project asks students to define a focused research question, analyze at least four credible sources (including primary and secondary sources across distinct media such as texts, oral histories, visual art, music, or quantitative data), and present an original evidence-based claim defended in oral Q&A.',
      taskParts: [
        'Part A: Draft a focused, arguable research question and a tentative thesis narrow enough to analyze deeply across four sources.',
        'Part B: Select FOUR distinct, credible source types (e.g., primary archival text/interview, musical/visual artifact, quantitative census/economic chart, and peer-reviewed scholarly secondary source) explaining what each uniquely contributes.',
        'Part C: Anticipate TWO probing oral-defense questions regarding source bias, counter-evidence, or historical limitations and plan concise evidence-backed responses.',
      ],
      planningFrame: [
        { label: 'Focused Research Question', guidance: 'Narrow broad topics ("Hip-Hop" -> too broad) into sharp analytical questions ("How did Jamaican sound-system culture and 1970s Bronx disinvestment shape early hip-hop\'s breakbeat innovation and community voice?").' },
        { label: 'Interdisciplinary 4-Source Mix', guidance: 'Combine (1) primary oral history or 1973 Sedgwick Ave flyer, (2) musical recording/lyric analysis ("The Message"), (3) NYC housing/budget or HOLC Bronx map data, and (4) peer-reviewed scholarship (e.g., NMAAHC / Jeff Chang / Tricia Rose).' },
        { label: 'Comparative Evidence Synthesis', guidance: 'Show how sources talk to ONE ANOTHER—e.g., redlining/Cross Bronx Expressway data explains the exact economic crisis voiced in Grandmaster Flash\'s lyrics.' },
        { label: 'Oral Defense Prep', guidance: 'Prepare crisp answers on why you selected these sources, what perspectives remain underrepresented (e.g., pioneering women MCs like MC Sha-Rock), and how your thesis evolved.' },
      ],
      successCriteria: [
        'Research question is specific, open-ended, and genuinely arguable rather than a simple factual report.',
        'Four sources span multiple disciplines/media (primary + secondary, qualitative + visual/musical/quantitative) from verifiable archives.',
        'Analysis puts sources in active conversation rather than summarizing Source 1, 2, 3, and 4 separately.',
        'Oral defense preparation explicitly evaluates source credibility, perspective, and limitations.',
      ],
      commonPitfalls: [
        'Choosing an overly vast encyclopedia topic ("History of Slavery" or "Civil Rights") impossible to argue deeply in one project.',
        'Using four identical secondary websites with zero primary historical, artistic, musical, or quantitative data sources.',
        'Listing facts chronologically without advancing a central debatable analytical claim.',
        'Failing to evaluate biases, missing voices (such as women or working-class contributors), or counter-arguments for oral Q&A.',
      ],
      sampleOutline: [
        'Research Question & Claim: How did Caribbean diasporic aesthetics and post-1960s urban disinvestment converge to make 1970s South Bronx hip-hop a vehicle of youth resilience? Claim: Far from a spontaneous entertainment fad, early hip-hop fused Jamaican sound-system techniques with Black and Afro-Latino collective creativity to reclaim public space amid redlining and municipal neglect.',
        'Four-Source Interdisciplinary Portfolio: (1) Primary visual/archival: 1973 Sedgwick Avenue party flyer & DJ Kool Herc oral history; (2) Quantitative/spatial: 1930s Bronx HOLC redlining map & 1970s NYC school arts-cut budget figures; (3) Musical primary source: Grandmaster Flash & the Furious Five\'s "The Message" (1982) lyrical testimony; (4) Peer-reviewed secondary scholarship: Smithsonian NMAAHC hip-hop anthology and Tricia Rose\'s Black Noise.',
        'Oral Defense Preparation: (Q1: Whose voice was initially overlooked in early accounts? -> Highlight pioneering women like Cindy Campbell who organized the 1973 party and MC Sha-Rock of the Funky 4 + 1.) (Q2: How do quantitative maps strengthen musical analysis? -> Redlining and Cross Bronx Expressway displacement data substantiate the exact urban conditions described in 1982 lyrics.)',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = APAAS_UNITS[spec.unit - 1];
    return {
      id: `ap-aas-workshop-${String(idx + 1).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      topicIds: spec.topicIds.slice(),
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts.slice(),
      planningFrame: spec.planningFrame.map((step) => ({ ...step })),
      successCriteria: spec.successCriteria.slice(),
      commonPitfalls: spec.commonPitfalls.slice(),
      sampleOutline: spec.sampleOutline.slice(),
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
  const cards = [];
  let cardNum = 0;
  chapters.forEach((chapter, chIdx) => {
    const unit = APAAS_UNITS[chIdx];
    chapter.sections.forEach((section) => {
      cardNum += 1;
      cards.push({
        id: `ap-aas-card-${String(cardNum).padStart(2, '0')}`,
        chapterId: chapter.id,
        sectionId: section.id,
        domainId: unit.id,
        domain: unit.shortLabel,
        front: `${unit.shortLabel} — ${section.heading}: What core concepts, primary evidence, and misconceptions anchor this section?`,
        back: `${section.content.split('. ')[0]}. Key concepts: ${section.keyTerms.join(', ')}. Watch out: ${section.commonMisconceptions[0]}`,
        tags: section.keyTerms.slice(0, 4),
        references: chapter.references.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP African American Studies retrieval flashcard; independent subject-expert and accessibility validation remain pending.',
      });
    });
  });
  return cards;
}

function buildMemoryAids(chapters) {
  const specs = [
    { unit: 1, title: 'Unit 1A: Geography, Bantu Diffusion & Ancient African States', content: '1968 San Francisco State Black Studies builds on Woodson/Du Bois -> 5 African climate zones power salt-gold trade -> Bantu expansion spreads iron, bananas, & 500+ languages -> Kush (25th Dynasty), Aksum (Ge\'ez, Christianity), and Nok terracotta prove early African mastery.' },
    { unit: 1, title: 'Unit 1B: Sudanic Empires, Swahili, Kongo & Global Africans', content: 'Ghana -> Mali (Mansa Musa 1324 hajj, 1375 Catalan Atlas, Timbuktu Sankore + griots) -> Songhai (Askia Muhammad); Swahili Bantu ports link Great Zimbabwe gold to Asia; Afonso I (1526) defends Kongo sovereignty; Queen Idia & Njinga lead; ladinos (Juan Latino, Juan Garrido) span Atlantic before 1619.' },
    { unit: 2, title: 'Unit 2A: Atlantic vs. Domestic Trades, Labor & Slave Law', content: '>80% of 12.5M captives went to Brazil/Caribbean (<5% to U.S.); Rice Coast skill built Carolina task system; 1662 partus sequitur ventrem made maternal bondage hereditary; 1808 import ban triggered >1M Second Middle Passage marches; Amistad (1839-41) vs. Dred Scott (1857).' },
    { unit: 2, title: 'Unit 2B: Cultural Creation, Resistance, Abolition & Freedom Days', content: 'Ring shouts, coded spirituals, David Drake jars, Douglass photography, & Harriet Jacobs gendered narrative; Fort Mose (1738) -> Stono (1739) -> Haiti (1791-1804) -> 1811 German Coast -> Great Dismal Swamp maroons & Black Seminoles; Freedom\'s Journal (1827), Maria Stewart (1832), Walker (1829), Tubman/Still, 200k USCT, Juneteenth (June 19, 1865).' },
    { unit: 3, title: 'Unit 3A: Reconstruction, Jim Crow Rollback & Uplift Organizing', content: '13th (convict-leasing loophole), 14th (reverses Dred Scott), 15th (men only); "Information Wanted" family ads, rescinded 40 acres, Cruikshank (1876), Compromise of 1877, Plessy (1896), Red Summer (1919), Tulsa (1921); Ida B. Wells data, Du Bois double consciousness, Anna Julia Cooper, NACW, Maggie & Madam C.J. Walker.' },
    { unit: 3, title: 'Unit 3B: HBCUs, Harlem Renaissance, Migrations & UNIA', content: 'HBCUs (Cheyney -> 1890 land-grant), Fisk Jubilee Singers, Divine Nine BGLOs (1906+), Woodson\'s ASALH (1915) & Negro History Week (1926), Schomburg; Alain Locke, Aaron Douglas, Van Der Zee, Hughes vs. Cullen, Florence Price, Oscar Micheaux; Great Migration (Pullman porters + Chicago Defender), Afro-Caribbean New York, & Marcus Garvey\'s UNIA.' },
    { unit: 4, title: 'Unit 4A: Anticolonialism, Double V, Redlining & Civil Rights', content: 'Negritude (Cesaire, Senghor, Nardals) & Negrismo (Guillen, Lam) + 1945 Pan-African Congress + Fanon; WWII Double V, EO 8802, local G.I. Bill exclusion, HOLC redlining (Hansberry); NAACP Brown (1954 + Clark Doll Test), Mamie Till (1955), SCLC/CORE/SNCC, Ella Baker, Fannie Lou Hamer (MFDP), Septima Clark, & Freedom Songs.' },
    { unit: 4, title: 'Unit 4B: Black Power, Feminism, Diversity, Music, STEM & Afrofuturism', content: 'Malcolm X -> Black Power (1966) -> Black Panther Survival Programs (60% women, COINTELPRO) + Black Arts/AfriCOBRA + Kwanzaa; Combahee (1977), Walker womanism, Crenshaw intersectionality (1989); VRA (1965) -> Chisholm/CBC/Obama; linked fate + immigrant diversity; spirituals-to-1973-Bronx hip-hop; Drew/Johnson/HeLa ethics; Octavia Butler Afrofuturism & NMAAHC.' },
  ];
  return specs.map((spec, idx) => {
    const chapter = chapters[spec.unit - 1];
    return {
      id: `ap-aas-memory-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      type: 'interdisciplinary cue',
      title: spec.title,
      content: spec.content,
      tags: chapter.sections[idx % chapter.sections.length].keyTerms.slice(0, 4),
      domain: chapter.domain,
      references: chapter.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP African American Studies retrieval cue; independent subject-expert and accessibility validation remain pending.',
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APAAS_UNITS[chIdx];
    const unitMemoryAids = memoryAids.filter((m) => m.chapterId === chapter.id);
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
      const pb = playbooks[(chIdx * 2 + secIdx) % playbooks.length];
      const routeId = `ap-aas-diagnostic-u${unit.number}-s${secIdx + 1}`;
      const primaryTopic = sectionTopics[0] || unit.topics[0].split(' ')[0];
      const aid = unitMemoryAids[secIdx < 3 ? 0 : 1] || unitMemoryAids[0];
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: aid ? [aid.id] : [],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: primaryTopic,
        topicLabel: section.heading,
        frameworkTopicIds: sectionTopics.length ? sectionTopics : [primaryTopic],
        learningObjectiveId: `ap-aas-lo-${primaryTopic.replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation disciplinary concepts and chronology check',
            purpose: 'Verify core developments, institutions, cultural forms, and diaspora chronology.',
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
            label: 'Depth interdisciplinary source and data analysis check',
            purpose: 'Interpret texts, photography, poetry, music, and quantitative tables in cultural context.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section analysis table, and retry this set.`,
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
            label: 'Transfer argumentation and cross-diaspora synthesis check',
            purpose: 'Compare competing perspectives and defend claims using multi-source evidence.',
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
          { signal: 'depth-needs-repair', action: 'Rework the section interdisciplinary table and source checkpoints, then retry.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and source-comparison check, then retry.' },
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

  // Exact 10 guided study session plans matching #85 (4 unit launches + 4 source/skill clinics + 2 capstones)
  const studySessionPlans = [];
  chapters.forEach((chapter, idx) => {
    const unit = APAAS_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id);
    const refCard = quickReference[idx * 2];
    const diagram = diagrams[idx * 2];
    const pb = playbooks[idx % playbooks.length];
    studySessionPlans.push({
      id: `ap-african-american-studies-foundation-pilot-session-u${unit.number}-launch`,
      title: `${unit.label}: Foundations & Core Concepts`,
      sessionType: 'unit-launch',
      purpose: `Launch "${unit.label}" across sections 1-3 using the unit diagram, worked source tables, inline checks, and targeted drill in 45 minutes.`,
      durationMinutes: 45,
      chapterId: chapter.id,
      itemIds: unitItems.slice(0, 12).map((i) => i.id),
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and preview "${refCard.title}".` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 15, action: `Study sections 1-3 and trace "${diagram.title}" with its ordered text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: 'Complete inline checks 1-3 and recall key terms aloud without notes.' },
        { order: 4, id: 'targeted-drill', label: 'Targeted drill', durationMinutes: 10, action: `Complete 12 linked disciplinary items across the first half of "${unit.shortLabel}".` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and note one primary-source rule.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    });
    const refCard2 = quickReference[idx * 2 + 1];
    const diagram2 = diagrams[idx * 2 + 1];
    studySessionPlans.push({
      id: `ap-african-american-studies-foundation-pilot-session-u${unit.number}-deep`,
      title: `${unit.label}: Source Analysis & Deep Synthesis`,
      sessionType: 'source-clinic',
      purpose: `Consolidate sections 4-6 of "${unit.label}" with primary texts, visual/musical sources, quantitative data, and FRQ workshop framing.`,
      durationMinutes: 45,
      chapterId: chapter.id,
      itemIds: unitItems.slice(12, 24).map((i) => i.id),
      steps: [
        { order: 1, id: 'orient', label: 'Quick-ref recap', durationMinutes: 5, action: `Review "${refCard2.title}" decision rules and cautions.` },
        { order: 2, id: 'study-visual', label: 'Sections 4-6 and flow', durationMinutes: 15, action: `Study sections 4-6 and trace "${diagram2.title}".` },
        { order: 3, id: 'applied-retrieval', label: 'Checks & flashcards', durationMinutes: 10, action: 'Complete inline checks 4-6 and drill all six unit flashcards.' },
        { order: 4, id: 'targeted-drill', label: 'Source-analysis drill', durationMinutes: 15, action: `Complete 12 source-analysis and argumentation items for "${unit.shortLabel}".` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    });
  });

  const u1u2Sample = [...items.filter((i) => i.domainId === APAAS_UNITS[0].id).slice(0, 8), ...items.filter((i) => i.domainId === APAAS_UNITS[1].id).slice(0, 8)].map((i) => i.id);
  const u3u4Sample = [...items.filter((i) => i.domainId === APAAS_UNITS[2].id).slice(0, 8), ...items.filter((i) => i.domainId === APAAS_UNITS[3].id).slice(0, 8)].map((i) => i.id);
  studySessionPlans.push(
    {
      id: 'ap-african-american-studies-foundation-pilot-session-mixed-01',
      title: 'Units 1-2 Capstone: Diaspora Origins Through Emancipation',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave precolonial African states, Atlantic trades, maroon resistance, abolition, and Juneteenth across 16 mixed items and FRQ 1/2 planning.',
      durationMinutes: 45,
      chapterId: chapters[0].id,
      itemIds: u1u2Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Diaspora timeline check', durationMinutes: 5, action: 'Review Sankore/Kongo diplomacy (1526), 1662 maternal law, 1808 Second Middle Passage, and Juneteenth (1865).' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete all 16 interleaved Units 1-2 items without topic hints.' },
        { order: 3, id: 'workshop', label: 'FRQ 1/2 outline', durationMinutes: 15, action: 'Outline Workshop 1 (Afonso I letter) or Workshop 2 (Transatlantic vs. Domestic Data).' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-african-american-studies-foundation-pilot-session-mixed-02',
      title: 'Units 3-4 Capstone: Reconstruction to 21st-Century Black Futures',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave Reconstruction, Harlem Renaissance, Great Migration, Civil Rights, Black Power, Black Feminism, STEM, and Afrofuturism plus ISP design.',
      durationMinutes: 45,
      chapterId: chapters[3].id,
      itemIds: u3u4Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Modern movements check', durationMinutes: 5, action: 'Compare Du Bois/Cooper/Woodson, Redlining/G.I. Bill gaps, Ella Baker/SNCC, Panthers, Combahee/Crenshaw, and Afrofuturism.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete all 16 interleaved Units 3-4 items spanning history, arts, and data.' },
        { order: 3, id: 'workshop', label: 'FRQ 3/4 & ISP prep', durationMinutes: 15, action: 'Outline Workshop 4 (1945-1980 synthesis) and Workshop 5 (Individual Student Project 4-source plan).' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  // Exact 8 spacedReviewPlans (2 per unit matching #85)
  const spacedReviewPlans = [];
  chapters.forEach((chapter, idx) => {
    const unit = APAAS_UNITS[idx];
    const halves = [
      { suffix: 'a', label: `${unit.number}A. ${unit.shortLabel} (Sections 1-3)` },
      { suffix: 'b', label: `${unit.number}B. ${unit.shortLabel} (Sections 4-6)` },
    ];
    halves.forEach((half) => {
      spacedReviewPlans.push({
        id: `ap-african-american-studies-foundation-pilot-spaced-u${unit.number}-${half.suffix}`,
        topicId: `${chapter.id}-${half.suffix}`,
        topicLabel: half.label,
        unitId: unit.id,
        chapterId: chapter.id,
        cadenceStages: [
          { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed inline checks and trace the unit concept-flow diagram', completionEvidence: `Record one corrected primary-source or conceptual rule for "${half.label}".` },
          { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall glossary terms, memory cues, and linked flashcards from memory', completionEvidence: 'Retrieve key figures, dates, legal frameworks, and cultural works without notes.' },
          { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Outline a claim and 3-part response for a linked AP AAS FRQ or ISP workshop', completionEvidence: 'Connect at least two distinct disciplinary sources directly to a defensible thesis.' },
          { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Complete an interleaved set spanning across adjacent diaspora units', completionEvidence: 'Confirm independent accuracy across Applying Knowledge, Source Analysis, and Argumentation.' },
        ],
        intervalHours: [0, 24, 72, 168],
        status: 'internal-spaced-review-plan',
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = APAAS_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-african-american-studies-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 15),
      purpose: `Consolidate "${unit.label}" across 6 lessons and ${unitItemIds.length} linked interdisciplinary items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-african-american-studies-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation diaspora chronology, institutions, and key concepts',
      studyMode: 'foundation',
      purpose: 'Build strong fluency across precolonial Africa, slavery/resistance, Reconstruction/Harlem, and postwar freedom movements.',
      focus: ['Disciplinary Knowledge', 'Key Figures & Statutes', 'Cultural Institutions'],
      itemIds: foundationalIds.length ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-african-american-studies-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Interdisciplinary source analysis: texts, art, music, and quantitative data',
      studyMode: 'depth',
      purpose: 'Strengthen close evaluation of letters, slave narratives, photography, poetry, song lyrics, and demographic/economic tables.',
      focus: ['Primary Text Analysis', 'Visual & Musical Sources', 'Quantitative Data Reading'],
      itemIds: moderateIds.length ? moderateIds : items.slice(60, 120).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-african-american-studies-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Cross-diaspora comparison, historiographical revision, and FRQ/ISP synthesis',
      studyMode: 'transfer',
      purpose: 'Master nuanced argumentation comparing competing perspectives across time, gender, geography, and disciplines.',
      focus: ['Source Comparison', 'Intersectional Argumentation', 'Diaspora Synthesis'],
      itemIds: challengingIds.length ? challengingIds : items.slice(-60).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  // Build 3 balanced 60-item internal practice forms (matching official 60-MCQ AP AAS Section I length)
  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 60; i += 4) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-african-american-studies-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP African American Studies Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: APAAS_UNITS.map((u) => u.id),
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
  buildApaasWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

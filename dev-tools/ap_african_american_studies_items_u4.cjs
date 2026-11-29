#!/usr/bin/env node
'use strict';

// AP African American Studies Original Item Bank: Unit 4 (66 items, topics 4.1-4.21, min 3/topic)
// Unit 4: Movements and Debates

const APAAS_ITEMS_U4 = [
  // Topic 4.1 (4 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Launched in 1930s Paris by Francophone intellectuals Aime Cesaire (Martinique), Leopold Sedar Senghor (Senegal), and Leon-Gontran Damas (French Guiana)—alongside vital salon hosts Jane and Paulette Nardal—what core cultural mission defined the Negritude movement?',
    answer: 'Reclaiming African heritage and Black dignity against French colonial cultural assimilation',
    distractors: [
      'Urging West African writers to erase indigenous rhythms and copy French royal court verse',
      'Supporting permanent French colonial administration across Martinique and Senegal',
      'Isolating Francophone poets completely from Harlem Renaissance literature and jazz',
    ],
    rationale: 'Drawing direct inspiration from Harlem Renaissance writers and the Nardal sisters\' Parisian salons, Negritude boldly reclaimed the formerly derogatory term "negre" to celebrate Black beauty, ancestral memory, and anticolonial solidarity.',
    wrongReasons: [
      'Negritude explicitly rejected French colonial assimilation policies that pressured Black subjects to deny their African heritage.',
      'Negritude writers became fierce critics of European empire, with Senghor later serving as independent Senegal\'s first president.',
      'the Nardal sisters translated Harlem Renaissance authors directly into French, forging vibrant Paris-Harlem dialogue.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Flourishing across Cuba, Puerto Rico, and the Spanish-speaking Caribbean during the 1920s-1940s through poet Nicolas Guillen and painter Wifredo Lam, how did the Negrismo movement reshape Caribbean national identity?',
    answer: 'Centering Afro-Caribbean music, Yoruba spirituality, and Black voices in Latin American culture',
    distractors: [
      'Claiming Cuban and Puerto Rican identity derived exclusively from medieval Castilian Spain',
      'Banning Afro-Cuban son rhythms and Santeria imagery from modern literature and art',
      'Translating only English Victorian novels without addressing Caribbean racial history',
    ],
    rationale: 'Through Guillen\'s percussion-driven son poetry and Lam\'s Afro-Cuban modernist painting The Jungle, Negrismo challenged white-focused Hispanic nationalism by celebrating African roots as central to Caribbean identity.',
    wrongReasons: [
      'Negrismo specifically refuted narrow Eurocentric Hispanic myths by foregrounding Africa\'s foundational role in Caribbean life.',
      'Afro-Cuban musical cadences (son, rumba) and Yoruba-derived orisha symbolism stood at the vibrant heart of Negrismo.',
      'Negrismo writers crafted distinctly Caribbean rhythms addressing plantation legacy, race, and anti-imperial pride.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Martinican sisters Paulette and Jane Nardal and Surrealist thinker Suzanne Cesaire contribute to the intellectual architecture of Negritude despite often being overshadowed by male founders?',
    answer: 'They hosted cross-diaspora Paris salons, edited journals, and bridged Harlem with Caribbean thought',
    distractors: [
      'They opposed translating Langston Hughes or Alain Locke into French periodicals',
      'They argued Black women writers should stay absent from Caribbean cultural criticism',
      'They collaborated with French censors to shut down anticolonial Martinique journals',
    ],
    rationale: 'Paulette Nardal\'s bilingual journal La Revue du Monde Noir connected Harlem Renaissance figures with Francophone Black students, while Suzanne Cesaire\'s essays in Tropiques articulated sharp anticolonial Caribbean aesthetics.',
    wrongReasons: [
      'Paulette Nardal actively translated Alain Locke and Harlem writers to foster Black internationalism in Paris.',
      'both the Nardal sisters and Suzanne Cesaire authored bold essays asserting Black women\'s intellectual leadership.',
      'Suzanne and Aime Cesaire published Tropiques in Vichy-controlled Martinique despite colonial censorship threats.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Compare the Harlem Renaissance (Unit 3), Francophone Negritude, and Hispanic Caribbean Negrismo. What shared diasporic thread connects all three twentieth-century movements?',
    answer: 'Using modernist poetry, visual art, and music to reject white supremacy and affirm Black identity',
    distractors: [
      'All three movements operated strictly in English inside northern U.S. cities',
      'All three rejected African musical rhythm and ancestral memory as outdated',
      'All three were funded by European colonial ministries to preserve overseas empires',
    ],
    rationale: 'Spanning English, French, and Spanish Atlantic worlds, Harlem Renaissance, Negritude, and Negrismo cross-pollinated one another—elevating Black folk rhythms, ancestral pride, and artistic self-determination globally.',
    wrongReasons: [
      'Negritude flourished in French (Paris, Martinique, Senegal) and Negrismo in Spanish (Cuba, Puerto Rico) across the Atlantic.',
      'every movement consciously celebrated African heritage, rhythmic cadence, and Black vernacular expression.',
      'all three movements challenged racial hierarchy and colonial cultural domination rather than serving imperial ministries.',
    ],
  },
  // Topic 4.2 (4 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In his searing 1950 essay Discourse on Colonialism, Martinican writer Aime Cesaire shocked European intellectuals by linking Nazi atrocities in World War II directly to European imperial rule in Africa and Asia. What was his core argument?',
    answer: 'Fascism applied inside Europe the exact racial brutality empires had long practiced on colonies',
    distractors: [
      'European colonialism brought peaceful democratic prosperity everywhere before 1939',
      'Nazi racial ideology arose in total isolation from centuries of European imperial racism',
      'African independence movements should wait patiently for European parliaments to grant liberty',
    ],
    rationale: 'Cesaire\'s "boomerang effect" thesis argued Europe had tolerated dehumanizing colonial violence against non-white peoples for centuries until Hitler turned those same imperial methods back onto Europeans.',
    wrongReasons: [
      'Cesaire condemned colonialism fiercely as "thingification" driven by violent resource extraction rather than benevolent progress.',
      'Cesaire explicitly traced totalitarian racism directly back to colonial massacres and racial hierarchies in Africa and Asia.',
      'Discourse on Colonialism galvanized urgent worldwide anticolonial liberation rather than patient wait-and-see gradualism.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 1945 Fifth Pan-African Congress in Manchester, England—attended by W.E.B. Du Bois, Amy Ashwood Garvey, Kwame Nkrumah, and Jomo Kenyatta—mark a decisive turning point in global Black political thought?',
    answer: 'African and Caribbean delegates pivoted from polite colonial reform to demanding immediate independence',
    distractors: [
      'Delegates voted to endorse permanent British and French trusteeship over Africa',
      'African Americans severed all political ties with African liberation movements',
      'Congress leaders rejected labor unions and grassroots organizing across African cities',
    ],
    rationale: 'Moving beyond earlier elite petitions, the 1945 Manchester Congress mobilized trade unionists and future presidents like Nkrumah (Ghana) and Kenyatta (Kenya) around mass anticolonial action, sparking Africa\'s postwar independence wave.',
    wrongReasons: [
      'the 1945 delegates issued uncompromising demands for full sovereign independence across colonized Africa and the Caribbean.',
      'W.E.B. Du Bois chaired sessions while African American leaders—including Martin Luther King Jr. in 1957—celebrated Ghana\'s independence.',
      'mass worker strikes, boycotts, and popular organizing formed the centerpiece strategy of the Manchester Congress.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In The Wretched of the Earth (1961), Martinican psychiatrist and Algerian liberation thinker Frantz Fanon analyzed both the psychological scars of colonization and decolonization\'s demands. How did Fanon influence 1960s U.S. Black Power activists?',
    answer: 'Activists read his analysis of internalized oppression and self-defense to frame U.S. urban struggle',
    distractors: [
      'Fanon advised colonized peoples to imitate European elites to earn gradual acceptance',
      'Black Panther leaders ignored Fanon because he wrote exclusively about medieval history',
      'Fanon argued psychological trauma vanished instantly without structural political change',
    ],
    rationale: 'Widely studied by SNCC and Black Panther Party organizers, Fanon\'s diagnosis of colonial violence, psychological alienation, and mental liberation helped link African American freedom struggles directly to global Third World decolonization.',
    wrongReasons: [
      'in Black Skin, White Masks and Wretched of the Earth, Fanon sharply critiqued colonial mimicry and called for radical mental decolonization.',
      'Huey Newton, Bobby Seale, and Stokely Carmichael famously treated Fanon\'s Wretched of the Earth as essential political reading.',
      'as a practicing psychiatrist in Algeria, Fanon proved deep systemic liberation was needed to heal colonial psychological wounds.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why did the Cold War create both a powerful diplomatic lever AND dangerous political repression for African American civil rights and anticolonial activists in the 1940s-1950s?',
    answer: 'Global embarrassment over Jim Crow aided U.S. reforms while Red Scare targeted radicals like Paul Robeson',
    distractors: [
      'The federal government rewarded anti-colonial activists like Du Bois with free passports',
      'Soviet propaganda ignored U.S. segregation completely throughout the Cold War',
      'Cold War fears persuaded southern governors to abolish Jim Crow voluntarily in 1948',
    ],
    rationale: 'While U.S. diplomats backed Brown v. Board (1954) to win newly independent African and Asian nations away from Moscow, Cold War anticommunism revoked passports from W.E.B. Du Bois and Paul Robeson and harassed radical anticolonial critics.',
    wrongReasons: [
      'the State Department actually confiscated the passports of both W.E.B. Du Bois and Paul Robeson during the 1950s Red Scare.',
      'Soviet media publicized American lynchings and Little Rock photos globally, creating intense diplomatic pressure on Washington.',
      'southern segregationists mounted fierce "Massive Resistance" well into the 1960s despite Cold War international embarrassment.',
    ],
  },
  // Topic 4.3 (4 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Inspired by cafeteria worker James G. Thompson\'s January 1942 letter to the Pittsburgh Courier, what dual demand did the World War II "Double V Campaign" champion?',
    answer: 'Victory over fascist tyranny abroad paired with victory over Jim Crow racism at home',
    distractors: [
      'Victory in Europe first while postponing all U.S. civil rights protests until 1970',
      'Victory for segregated military units remaining permanently separated by race',
      'Victory over northern labor unions to keep wartime defense factories closed to Black youth',
    ],
    rationale: 'Refusing to pause domestic equality during WWII, the Pittsburgh Courier\'s Double V emblem mobilized Black newspapers, soldiers, and civilians to demand democratic rights at home while over one million Black Americans served in uniform.',
    wrongReasons: [
      'Double V explicitly rejected postponing civil rights, insisting both fronts had to be fought simultaneously.',
      'Black soldiers and newspapers campaigned relentlessly against military segregation, culminating in Truman\'s 1948 Executive Order 9981.',
      'A. Philip Randolph and Double V advocates fought directly to open high-paying wartime defense plants to Black workers.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In June 1941, how did labor leader A. Philip Randolph compel President Franklin D. Roosevelt to issue Executive Order 8802 banning racial discrimination in defense industries and creating the FEPC?',
    answer: 'By threatening to lead 100,000 Black Americans in a mass March on Washington',
    distractors: [
      'By filing a private patent lawsuit inside segregated Mississippi state courts',
      'By endorsing segregation inside wartime shipyards in exchange for rural loans',
      'By calling off union organizing permanently across Pullman railway lines',
    ],
    rationale: 'Fearing global embarrassment if 100,000 Black citizens protested in wartime Washington, FDR signed Executive Order 8802—the first major federal executive civil rights action since Reconstruction—opening defense jobs to hundreds of thousands of Black workers.',
    wrongReasons: [
      'Randolph leveraged organized mass direct-action pressure rather than an unrelated private patent suit.',
      'Executive Order 8802 explicitly banned racial hiring discrimination in federal defense contracts.',
      'Randolph built the March on Washington Movement directly upon the organizing strength of the Brotherhood of Sleeping Car Porters.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Despite serving heroically in segregated units—including the Tuskegee Airmen and Major Charity Adams\'s all-Black female 6888th Central Postal Directory Battalion—what barrier confronted Black WWII veterans returning home under the 1944 G.I. Bill?',
    answer: 'Local white banks, FHA rules, and segregated colleges blocked most Black veterans from loans and degrees',
    distractors: [
      'Federal law openly excluded Black soldiers by name from the text of the 1944 G.I. Bill',
      'Black veterans received larger suburban home mortgages than white veterans nationwide',
      'Segregated southern flagship universities voluntarily integrated all programs in 1945',
    ],
    rationale: 'Southern segregationists ensured the G.I. Bill was administered locally rather than federally: white VA counselors steered Black veterans toward low-tier trade tracks, HBCUs overflowed from underfunding, and banks denied nearly all Black VA mortgages in white suburbs.',
    wrongReasons: [
      'the statute\'s text appeared race-neutral—disparities stemmed from discriminatory local administration by southern and northern banks and schools.',
      'for example, of 67,000 G.I. Bill mortgages insured in New York and northern New Jersey suburbs, fewer than 100 went to non-white veterans.',
      'southern white flagship universities resisted Black veteran admissions fiercely, requiring NAACP lawsuits like Sweatt v. Painter (1950).',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AAS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In July 1948, President Harry S. Truman signed Executive Order 9981 mandating "equality of treatment and opportunity" in the armed forces. Which combined domestic and global pressures pushed Truman toward military desegregation?',
    answer: 'Black voter clout, draft protest threats, and outrage over veteran attacks',
    distractors: [
      'Unanimous endorsement from southern Dixiecrats welcoming military integration',
      'Absence of any Black veterans protesting post-WWII racial violence in the South',
      'A Supreme Court order dissolving the U.S. Army unless units merged immediately',
    ],
    rationale: 'Horrified by the 1946 blinding of uniformed veteran Isaac Woodard, pressed by A. Philip Randolph\'s threat of Black draft refusal, and needing northern Black votes in 1948 alongside Cold War credibility, Truman ordered armed forces desegregation.',
    wrongReasons: [
      'southern segregationist Dixiecrats bolted the 1948 Democratic Party specifically in furious protest against Truman\'s civil rights plank.',
      'returning Black veterans—including Medgar Evers and Hosea Williams—bravely led postwar voter and anti-violence campaigns.',
      'desegregation of the military came via Truman\'s presidential Executive Order 9981 rather than a court dissolution order.',
    ],
  },
  // Topic 4.4 (3 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did Howard University Law School dean Charles Hamilton Houston and NAACP counsel Thurgood Marshall spend twenty years winning graduate-school cases (Gaines, Sweatt, McLaurin) before arguing Brown v. Board of Education (1954)?',
    answer: 'To prove systematically that "separate" professional schooling could never be genuinely equal',
    distractors: [
      'Because the NAACP wanted to preserve segregated elementary schools permanently',
      'Because federal law prohibited filing lawsuits regarding K-12 public schools before 1953',
      'Because southern states voluntarily built equal law schools for Black students everywhere',
    ],
    rationale: 'Houston\'s methodical legal roadmap chipped away at Plessy\'s foundation case by case—demonstrating that intangible reputation, alumni networks, and facilities rendered separate education inherently unequal before triumphing in Brown (1954).',
    wrongReasons: [
      'graduate-school precedents were carefully planned stepping stones expressly designed to topple K-12 segregation in Brown.',
      'no federal law barred elementary school challenges; targeting flagrantly unequal state law schools first minimized judicial resistance.',
      'southern states scrambled hastily to create tiny underfunded "basement law schools" precisely to evade integration—which Sweatt v. Painter rejected.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the 1954 Brown v. Board of Education litigation, how did Black psychologists Kenneth and Mamie Clark\'s "Doll Test" research introduce innovative interdisciplinary evidence into constitutional law?',
    answer: 'Their empirical experiments showed segregation inflicted measurable psychological harm on Black children',
    distractors: [
      'Their studies proved segregated elementary schools boosted Black children\'s self-esteem',
      'They argued courts should ignore social-science data when evaluating equal protection',
      'They focused strictly on northern industrial factory wages rather than school children',
    ],
    rationale: 'Cited explicitly in Chief Justice Earl Warren\'s famous Footnote 11, the Clarks\' doll studies demonstrated how state-mandated segregation internalized feelings of inferiority, helping unify a 9-0 Supreme Court ruling.',
    wrongReasons: [
      'the Clarks found segregated Black children disproportionately associated positive traits with white dolls, exposing segregation\'s psychological injury.',
      'Thurgood Marshall deliberately introduced the Clarks\' empirical psychological research directly into federal trial records.',
      'their landmark experiments studied young children\'s racial self-perception in segregated versus integrated settings.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In August 1955, why did Mamie Till-Mobley insist on an open-casket funeral in Chicago and Jet magazine publication of photographs of her fourteen-year-old son Emmett Till, brutally murdered in Mississippi?',
    answer: 'So the entire world could witness the undeniable horror of Jim Crow racial terror',
    distractors: [
      'Because Mississippi courts had already convicted his killers fairly before the funeral',
      'To hide her son\'s injuries politely from northern newspaper readers',
      'Because Chicago churches banned public memorials for lynching victims',
    ],
    rationale: 'Mamie Till-Mobley\'s courageous decision ("Let the people see what they did to my boy") drew tens of thousands to Roberts Temple Church and galvanized the "Emmett Till generation"—including Rosa Parks and future SNCC activists.',
    wrongReasons: [
      'an all-white Mississippi jury acquitted Roy Bryant and J.W. Milam in just sixty-seven minutes before they later confessed to Look magazine.',
      'Till-Mobley insisted on an open casket expressly so Americans could not look away from the brutal reality of racial violence.',
      'Chicago\'s Black church and press (Jet and Chicago Defender) mobilized massively around her public stand.',
    ],
  },
  // Topic 4.5 (3 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In addition to federal HOLC redlining maps, what legal mechanism did private developers and white homeowner associations use prior to Shelley v. Kraemer (1948) to lock Black families out of growing suburbs?',
    answer: 'Racially restrictive real-estate covenants written directly into property deeds',
    distractors: [
      'Federal Fair Housing fines punishing developers who built segregated towns',
      'Mandatory mixed-income integration clauses inside FHA underwriting manuals',
      'Tax rebates rewarding banks that lent exclusively in redlined Black districts',
    ],
    rationale: 'Deed covenants legally barred owners from selling or leasing homes to Black buyers—actively required by FHA underwriting standards to qualify suburban developments like Levittown for federal mortgage insurance.',
    wrongReasons: [
      'the federal Fair Housing Act was not enacted until twenty years later in April 1968.',
      'mid-century FHA underwriting manuals explicitly recommended restrictive covenants to maintain "harmonious" all-white neighborhoods.',
      'federal redlining starved predominantly Black districts of credit rather than rewarding investment there.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When urban sociologists overlay 1930s HOLC "D-grade" redlined city maps onto twenty-first-century environmental and economic data, what enduring structural pattern appears across dozens of U.S. metropolitan areas?',
    answer: 'Formerly redlined districts face lower home equity, fewer trees, higher heat, and underfunded schools',
    distractors: [
      'Formerly redlined districts consistently possess the highest median property wealth today',
      'All racial homeownership disparities vanished completely within five years of 1968',
      'Urban highway routes avoided formerly redlined Black neighborhoods completely',
    ],
    rationale: 'Decades of denied mortgage capital, interstate highway demolitions slicing through thriving Black business districts, and property-tax-based school funding compounded 1930s redlining into lasting wealth, health, and climate disparities.',
    wrongReasons: [
      'empirical studies consistently show substantially lower median home values and generational wealth in historically redlined zones.',
      'a massive Black-white homeownership and wealth gap persists over half a century after the 1968 Fair Housing Act.',
      'postwar urban renewal and interstate highway planners disproportionately routed expressways right through Black neighborhoods.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Lorraine Hansberry\'s landmark 1959 Broadway play A Raisin in the Sun, the Younger family tries to move from a cramped South Side Chicago kitchenette apartment into all-white Clybourne Park. How did Hansberry\'s own family history inspire this drama?',
    answer: 'Her father\'s Supreme Court battle (Hansberry v. Lee, 1940) challenged Chicago racial housing covenants',
    distractors: [
      'Her family peacefully integrated suburban Levittown with enthusiastic white neighbor support',
      'She adapted a fictional European medieval folktale unrelated to Chicago real estate',
      'Her father supported restrictive covenants to keep Black families inside tenements',
    ],
    rationale: 'Drawing on her childhood trauma when white mobs hurled a concrete brick through her window during Carl Hansberry\'s Supreme Court covenant battle, Lorraine Hansberry dramatized Black dignity and housing justice on Broadway.',
    wrongReasons: [
      'white neighborhood associations sued and threw violent projectiles to drive the Hansberry family out of Washington Park.',
      'the play rooted directly in Chicago\'s South Side housing segregation and Hansberry\'s personal family legal struggle.',
      'Carl Hansberry fought courageously all the way to the U.S. Supreme Court to break Chicago\'s racial covenants.',
    ],
  },
  // Topic 4.6 (3 items)
  {
    unit: 4, topicId: '4.6', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the "Big Four" civil rights organizations—NAACP, SCLC, CORE, and SNCC—complement one another strategically during the 1950s and 1960s?',
    answer: 'NAACP led legal battles while SCLC, CORE, and SNCC mobilized churches, rides, sit-ins, and voters',
    distractors: [
      'All four groups merged into one single centralized agency controlled by Congress',
      'Each organization refused to participate in the 1963 March on Washington',
      'SNCC handled strictly Supreme Court briefs while NAACP led youth bus rides',
    ],
    rationale: 'Together—often working with the National Urban League—they exerted coordinated multi-front pressure combining courtroom dismantling of Jim Crow, nonviolent direct action, interstate Freedom Rides, and rural voter drives.',
    wrongReasons: [
      'the organizations remained distinct independent bodies that sometimes debated tactics vigorously while collaborating in coalitions.',
      'leaders across all major organizations (plus Randolph and Bayard Rustin) united to organize the historic 1963 March on Washington.',
      'the roles are reversed: NAACP Legal Defense handled courts while CORE pioneered Freedom Rides and SNCC led youth sit-ins and voter campaigns.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When white supremacists firebombed a Congress of Racial Equality (CORE) bus in Anniston, Alabama during the May 1961 Freedom Rides, how did Nashville Student Movement and SNCC activists (including Diane Nash and John Lewis) respond?',
    answer: 'They sent fresh student riders immediately so violent mobs could not halt desegregation',
    distractors: [
      'They canceled the Freedom Rides permanently and advised riders to leave the South',
      'They urged Attorney General Robert Kennedy to repeal interstate bus rulings',
      'They switched tactics to endorse segregated terminal waiting rooms indefinitely',
    ],
    rationale: 'Diane Nash insisted that letting violence stop the rides would teach segregationists that terror worked; filling Parchman Prison with hundreds of resolute Freedom Riders forced the Interstate Commerce Commission to ban bus-terminal segregation in November 1961.',
    wrongReasons: [
      'refusing to yield to mob firebombing, Diane Nash organized wave after wave of young riders into Alabama and Mississippi.',
      'the Freedom Rides specifically forced federal authorities to enforce Boynton v. Virginia\'s ban on segregated interstate travel.',
      'their persistence secured binding federal ICC regulations tearing down "White" and "Colored" terminal signs across the South.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the 1963 March on Washington for Jobs and Freedom—masterminded logistically by Bayard Rustin and A. Philip Randolph—connect civil rights directly to economic justice?',
    answer: 'Demanding a fair minimum wage, full employment, and job training alongside voting and desegregation laws',
    distractors: [
      'Focusing solely on symbolic speeches without any concrete economic or labor demands',
      'Opposing labor union participation so industrial workers stayed away from Washington',
      'Rejecting federal civil rights legislation in favor of voluntary local goodwill only',
    ],
    rationale: 'Too often reduced solely to Dr. King\'s "I Have a Dream" peroration, the march\'s official ten demands united federal civil rights statutes with a $2 minimum wage, federal job creation, and fair employment—directly paving the way for the 1964 Civil Rights Act and 1965 Voting Rights Act.',
    wrongReasons: [
      'the march\'s full title ("for Jobs and Freedom") and ten official demands explicitly centered economic justice alongside legal rights.',
      'labor leaders like Randolph and UAW allies funded buses and mobilized tens of thousands of union workers.',
      'organizers demanded swift passage of strong federal civil rights, desegregation, and fair-employment legislation.',
    ],
  },
  // Topic 4.7 (3 items)
  {
    unit: 4, topicId: '4.7', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Before Rosa Parks\'s December 1, 1955 arrest sparked the Montgomery Bus Boycott, which Black women\'s organization had spent over a year mapping boycott logistics and then printed 52,000 leaflets overnight?',
    answer: 'Jo Ann Robinson and the Women\'s Political Council of Montgomery',
    distractors: [
      'The federal Supreme Court\'s judicial clerk committee in Washington',
      'The all-white Montgomery City Commission supporting bus integration',
      'The 1977 Combahee River Collective operating in Boston',
    ],
    rationale: 'Following earlier arrests of teenager Claudette Colvin and Mary Louise Smith, Alabama State professor Jo Ann Robinson and the Women\'s Political Council mobilized their preexisting network overnight—launching a 381-day boycott powered largely by Black women domestic workers.',
    wrongReasons: [
      'local Montgomery Black women organized the boycott from the ground up rather than relying on federal judicial clerks.',
      'Montgomery\'s white city commission fiercely defended bus segregation and arrested boycott carpool leaders.',
      'the Combahee River Collective formed twenty-two years later in 1970s Boston.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At the August 1964 Democratic National Convention in Atlantic City, sharecropper-turned-organizer Fannie Lou Hamer testified on live television for the Mississippi Freedom Democratic Party (MFDP), asking, "Is this America?" Why did MFDP reject President Johnson\'s two-seat compromise?',
    answer: 'Hamer declared they had risked their lives for full voting equality, not token seats',
    distractors: [
      'Because Mississippi\'s all-white regular delegation had already elected Black delegates',
      'Because Hamer opposed registering rural Black Mississippians to vote',
      'Because the MFDP demanded segregationists keep total control over state primaries',
    ],
    rationale: 'Having been beaten nearly to death in Winona jail simply for trying to register voters, Hamer famously declared "We didn\'t come all this way for no two seats"—forcing national Democratic Party rules reforms banning all-white delegations by 1968.',
    wrongReasons: [
      'Mississippi\'s official 1964 Democratic delegation excluded Black voters completely despite Black residents making up over 40 percent of the state.',
      'Hamer sacrificed her job, home, and physical safety specifically to win Black voting rights across Mississippi.',
      'the MFDP challenged the segregationist regular delegation directly to integrate national party representation.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Known respectfully as the "Mother of the Movement," how did South Carolina educator Septima Clark\'s Citizenship Schools empower thousands of rural Black Southerners during the 1950s and 1960s?',
    answer: 'Teaching adult literacy using real voter ballots and tax forms inside hidden community backrooms',
    distractors: [
      'Offering strictly theoretical graduate seminars confined to northern Ivy League halls',
      'Encouraging rural farmers to wait for white county registrars to waive literacy tests',
      'Closing local community classes to focus solely on television commercials',
    ],
    rationale: 'Fired from Charleston public schools for refusing to renounce her NAACP membership, Clark partnered with Esau Jenkins and Bernice Robinson at Highlander and SCLC—training hundreds of local teachers whose Citizenship Schools registered tens of thousands of voters.',
    wrongReasons: [
      'Citizenship Schools met inside beauty shops, grocery backrooms, and churches across the rural Deep South.',
      'Clark designed practical everyday lessons directly around reading state constitutions and passing biased voter registration tests.',
      'grassroots face-to-face community teaching was the exact engine making Citizenship Schools transformative.',
    ],
  },
  // Topic 4.8 (3 items)
  {
    unit: 4, topicId: '4.8', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the Black church serve as the foundational institutional and spiritual anchor of the Southern Civil Rights Movement?',
    answer: 'Black-owned meeting spaces, fundraising networks, and moral leadership',
    distractors: [
      'Preventing civil rights activists from holding voter meetings inside sanctuaries',
      'Relying exclusively on white municipal auditoriums for movement strategy sessions',
      'Separating Christian prophetic justice traditions completely from protest speeches',
    ],
    rationale: 'Because Black churches were self-owned spaces outside white employer control, sanctuaries like Dexter Avenue Baptist, 16th Street Baptist, and Brown Chapel hosted rallies, trained nonviolent marchers, and sustained courage amid bombings.',
    wrongReasons: [
      'Black sanctuaries opened their doors continuously for mass meetings, carpool dispatch, and voter-education clinics.',
      'white-controlled city halls barred civil rights gatherings, making Black-owned church spaces indispensable.',
      'Exodus theology, Social Gospel ethics, and prophetic sermons infused civil rights rhetoric from Montgomery to Selma.',
    ],
  },
  {
    unit: 4, topicId: '4.8', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the SNCC Freedom Singers—co-founded by Bernice Johnson Reagon—adapt older enslaved spirituals and gospel hymns such as "Keep Your Eyes on the Prize" and "Ain\'t Gonna Let Nobody Turn Me \'Round"?',
    answer: 'Updating sacred lyrics with local sheriffs\' names to unite crowds and steady nerves during arrests',
    distractors: [
      'Performing only wordless classical symphonies inside quiet concert halls',
      'Replacing communal singing with strict silent marches banning vocal expression',
      'Deleting all connections to traditional African American spirituals and call-and-response',
    ],
    rationale: 'Drawing on centuries-old call-and-response singing, Freedom Songs turned fear inside jail cells and police barricades into fearless collective rhythm while touring nationally to raise vital funds for SNCC.',
    wrongReasons: [
      'Freedom Songs were participatory, unamplified vocal anthems sung collectively on picket lines, buses, and jail floors.',
      'singing together aloud was one of the most powerful emotional shields sustaining nonviolent discipline.',
      'activists explicitly rooted Freedom Songs directly in enslaved spirituals, church meter, and call-and-response.',
    ],
  },
  {
    unit: 4, topicId: '4.8', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Beyond Protestant churches, how did gospel icon Mahalia Jackson and jazz/soul artists like Nina Simone ("Mississippi Goddam") and Sam Cooke ("A Change Is Gonna Come") amplify the soundscape of the freedom movement?',
    answer: 'They translated grief, urgency, and hope into powerful public anthems reaching national audiences',
    distractors: [
      'They avoided mentioning racial injustice in songs to protect commercial radio sales',
      'They opposed Dr. Martin Luther King Jr. and boycotted civil rights benefit concerts',
      'They performed strictly instrumental dance tracks lacking political or spiritual lyrics',
    ],
    rationale: 'Mahalia Jackson famously urged Dr. King to "Tell them about the dream, Martin!" at the 1963 March on Washington, while Nina Simone\'s fierce anger after the 16th Street Baptist Church bombing and Sam Cooke\'s soulful anthem moved millions.',
    wrongReasons: [
      'Simone and Cooke risked commercial boycotts and radio bans directly by confronting lynching and segregation head-on in song.',
      'Mahalia Jackson, Harry Belafonte, and Nina Simone raised crucial funds and marched alongside civil rights leaders.',
      'unmistakable prophetic lyrics confronting Birmingham, Medgar Evers, and segregation made these songs iconic movement anthems.',
    ],
  },
  // Topic 4.9 (3 items)
  {
    unit: 4, topicId: '4.9', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'When SNCC chairman Stokely Carmichael (Kwame Ture) popularized the slogan "Black Power!" during the June 1966 Meredith March Against Fear in Mississippi, what core shift in movement emphasis did it signal?',
    answer: 'Urgent focus on Black political self-determination, economic control, pride, and armed self-defense',
    distractors: [
      'Total abandonment of Black voter registration across rural southern counties',
      'Agreement with white segregationists that Black Americans should avoid politics',
      'Acceptance of gradual polite integration without addressing northern urban poverty',
    ],
    rationale: 'Building on Malcolm X\'s legacy and Lowndes County\'s independent Black Panther political organization, Black Power confronted persistent northern ghetto poverty, police brutality, and white political gatekeeping after the 1964-1965 laws.',
    wrongReasons: [
      'Black Power organizers actually launched independent Black voting parties—like the Lowndes County Freedom Organization—to win local offices.',
      'the movement centered on building independent Black political and economic power rather than withdrawing from politics.',
      'Black Power surged precisely because legal desegregation had not ended urban unemployment, redlining, or police violence.',
    ],
  },
  {
    unit: 4, topicId: '4.9', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his famous April 1964 speech "The Ballot or the Bullet" and after founding the Organization of Afro-American Unity (OAAU), how did Malcolm X reframe the African American freedom struggle globally?',
    answer: 'Elevating U.S. racial oppression from a domestic civil rights issue to international human rights',
    distractors: [
      'Arguing African Americans had zero political kinship with newly independent African nations',
      'Urging Black citizens to reject both voting rights and community self-defense',
      'Praising European colonial governments across Africa as peaceful allies',
    ],
    rationale: 'Touring independent African nations and meeting heads of state in 1964, Malcolm X urged bringing U.S. racial abuses before the United Nations as human rights violations—deeply inspiring SNCC and Black Power internationalism.',
    wrongReasons: [
      'Malcolm X explicitly linked African Americans with global decolonizing African and Asian nations at the OAU and UN.',
      'in "The Ballot or the Bullet," he urged Black citizens to wield independent voting power alongside the right of self-defense.',
      'Malcolm X delivered incisive critiques of European and American imperialism worldwide.',
    ],
  },
  {
    unit: 4, topicId: '4.9', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do modern scholars revise the simplistic binary portraying Martin Luther King Jr. (Civil Rights) and Malcolm X (Black Power) as irreconcilable opposites?',
    answer: 'Both converged on economic justice, anti-war critique, and Black dignity',
    distractors: [
      'Both rejected religious faith and abandoned grassroots organizing by 1965',
      'King adopted armed guerrilla warfare while Malcolm X banned racial pride',
      'Neither leader ever spoke about urban housing segregation or northern poverty',
    ],
    rationale: 'Late in life, Malcolm X broadened toward multiracial human-rights coalitions after Mecca, while Dr. King embraced structural anti-poverty redistribution (Poor People\'s Campaign), opposed the Vietnam War, and affirmed proud Black identity.',
    wrongReasons: [
      'deep spiritual faith—Christian prophetic love for King, Sunni Islam for Malcolm X—anchored both leaders\' moral vision.',
      'King remained committed to nonviolent direct action while Malcolm X never abandoned proud Black self-determination.',
      'both confronted northern slums, economic inequality, and systemic racism urgently during 1964-1968.',
    ],
  },
  // Topic 4.10 (3 items)
  {
    unit: 4, topicId: '4.10', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Described by theorist Larry Neal as the "aesthetic and spiritual sister of the Black Power concept," what core creative goal united Black Arts Movement writers and artists (1965-1975) such as Amiri Baraka, Sonia Sanchez, and Nikki Giovanni?',
    answer: 'Creating uncompromising, politically engaged art rooted in Black speech for Black audiences',
    distractors: [
      'Seeking polite approval from mainstream white Broadway and museum gatekeepers',
      'Separating poetry and painting strictly from neighborhood liberation struggles',
      'Returning to nineteenth-century European Victorian lyric rhyme schemes',
    ],
    rationale: 'Launching independent Black theaters (BARTS in Harlem), small publishing presses (Broadside Press, Third World Press), and street murals, Black Arts creators forged a self-defining "Black Aesthetic" speaking directly to community empowerment.',
    wrongReasons: [
      'Black Arts leaders explicitly rejected seeking white critical validation, building Black-owned presses and theaters instead.',
      'fusing revolutionary artistic beauty directly with community empowerment stood at the heart of the Black Arts Movement.',
      'poets infused jazz cadence, blues vernacular, spoken-word urgency, and African percussion into bold free verse.',
    ],
  },
  {
    unit: 4, topicId: '4.10', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Founded in Chicago in 1968 by artists including Jeff Donaldson, Barbara Jones-Hogu, and Wadsworth Jarrell, how did the AfriCOBRA visual collective translate Black Arts ideals onto posters and murals?',
    answer: 'Radiant "Kool-Aid" colors, rhythmic lettering, and empowering Black figures in affordable prints',
    distractors: [
      'Muted pale grey geometric minimalism avoiding all human faces and text',
      'Exclusive million-dollar marble statues locked inside private suburban vaults',
      'Nostalgic sepia reproductions of colonial European military victories',
    ],
    rationale: 'AfriCOBRA (African Commune of Bad Relevant Artists) championed "shine," luminous high-intensity colors, bold positive messages (like Barbara Jones-Hogu\'s Unite), and affordable screenprints designed for ordinary Black homes.',
    wrongReasons: [
      'AfriCOBRA burst with vivid electric colors, kinetic lettering, and proud Black faces celebrating family and liberation.',
      'the collective deliberately produced accessible affordable screenprints so working families could own uplifting Black art.',
      'AfriCOBRA drew on African textile geometry, jazz rhythm, and contemporary Black heroism rather than European imperial battles.',
    ],
  },
  {
    unit: 4, topicId: '4.10', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Painted collaboratively in 1967 on a South Side Chicago building by the Organization of Black American Culture (OBAC), why did the Wall of Respect launch a nationwide public mural movement?',
    answer: 'Its outdoor portraits of Black heroes claimed neighborhood space for collective pride and memory',
    distractors: [
      'City officials paid corporate advertisers to erase community portraits overnight',
      'It hung privately inside a downtown museum charging high admission fees',
      'It depicted strictly ancient Roman emperors unrelated to Chicago residents',
    ],
    rationale: 'Portraying jazz icons, athletes, writers, and leaders like Malcolm X, Aretha Franklin, and W.E.B. Du Bois right on 43rd and Langley streets, the Wall of Respect sparked hundreds of community murals across Black, Chicano, and urban neighborhoods nationwide.',
    wrongReasons: [
      'OBAC artists created the mural directly with neighborhood consent and input as a living outdoor gathering hub.',
      'painting directly on an exterior South Side corner wall made empowering Black art free and visible to every passerby.',
      'the mural honored iconic African American cultural, athletic, religious, and political leaders chosen by the community.',
    ],
  },
  // Topic 4.11 (3 items)
  {
    unit: 4, topicId: '4.11', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Founded in Oakland, California in October 1966 by Huey P. Newton and Bobby Seale, what range of goals appeared in the Black Panther Party\'s Ten-Point Program ("What We Want Now!")?',
    answer: 'Jobs, decent housing, honest education, fair juries, and ending police brutality',
    distractors: [
      'Abolishing free community clinics and children\'s meal programs across California',
      'Supporting U.S. military escalation in Vietnam to expand defense factory jobs',
      'Restricting party membership exclusively to wealthy college professors',
    ],
    rationale: 'Blending constitutional rights (even quoting the Declaration of Independence) with socialist community care, the Ten-Point Program addressed housing, healthcare, education, employment, and armed legal monitoring of Oakland police.',
    wrongReasons: [
      'operating over sixty free community "Survival Programs" (breakfasts, clinics, ambulances, schools) became the Party\'s signature daily work.',
      'the Black Panther Party strongly opposed the Vietnam War and demanded exemption of Black men from military service.',
      'the Party organized directly among working-class urban youth and neighborhoods nationwide.',
    ],
  },
  {
    unit: 4, topicId: '4.11', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'By 1970, Black women—including Kathleen Cleaver, Ericka Huggins, and later Party Chair Elaine Brown—comprised roughly 60 percent of the Black Panther Party\'s rank-and-file membership. What vital roles did Panther women lead?',
    answer: 'Running Oakland Community School, free breakfasts, clinics, and leadership',
    distractors: [
      'Serving strictly outside the organization because women were banned from joining',
      'Opposing children\'s nutrition programs to concentrate solely on armed rallies',
      'Preventing the Party from printing its nationwide weekly newspaper',
    ],
    rationale: 'While confronting internal sexism candidly, Panther women directed the acclaimed Oakland Community School, coordinated free breakfasts and sickle-cell testing, edited The Black Panther paper, and led chapters nationally.',
    wrongReasons: [
      'women formed the majority of active Black Panther members and rose to top leadership including Party Chair Elaine Brown.',
      'Panther women championed the Survival Programs, especially education, free breakfasts, and community healthcare.',
      'The Black Panther newspaper—reaching over 100,000 readers weekly—relied heavily on women journalists, artists, and distributors.',
    ],
  },
  {
    unit: 4, topicId: '4.11', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the FBI\'s covert COINTELPRO campaign under J. Edgar Hoover target the Black Panther Party—and especially its Free Breakfast for Children program—during the late 1960s and early 1970s?',
    answer: 'Using informants, forged letters, and raids to disrupt community goodwill',
    distractors: [
      'Awarding federal funding grants to expand Panther clinics across fifty states',
      'Ignoring the Black Panther Party completely as a harmless neighborhood club',
      'Protecting Illinois chairman Fred Hampton during a peaceful Chicago rally',
    ],
    rationale: 'Hoover labeled the Free Breakfast Program a top threat because it built massive grassroots support; declassified Church Committee files proved COINTELPRO used sabotage, agent provocateurs, and deadly raids (including the 1969 killing of Fred Hampton) to dismantle the Party.',
    wrongReasons: [
      'rather than funding Panther programs, federal agents actively tried to smear donors and shut down community breakfasts.',
      'COINTELPRO devoted vast covert surveillance and disruption resources specifically against Black Panther chapters.',
      'FBI informants supplied floor plans used in the predawn December 1969 Chicago police raid that killed Fred Hampton and Mark Clark.',
    ],
  },
  // Topic 4.12 (3 items)
  {
    unit: 4, topicId: '4.12', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'During the 1960s and 1970s, how did the "Black Is Beautiful" cultural movement challenge centuries of Eurocentric beauty standards across the African diaspora?',
    answer: 'Celebrating natural Afros, braids, dark skin, and African-inspired textiles as emblems of pride',
    distractors: [
      'Pressuring Black models and musicians to straighten hair to fit mainstream ads',
      'Banning West African dashikis and kente cloth from college campuses',
      'Treating personal style and music as unrelated to psychological liberation',
    ],
    rationale: 'Sparked by Grandassa Models (Kwame Brathwaite\'s 1962 "Naturally" shows), James Brown\'s "Say It Loud—I\'m Black and I\'m Proud," and everyday style, "Black Is Beautiful" transformed self-love into visible political affirmation.',
    wrongReasons: [
      'the movement explicitly celebrated natural unstraightened hair textures, braids, and diverse Black complexions proudly.',
      'wearing colorful African dashikis, kente patterns, and natural Afros became iconic expressions of diasporic pride.',
      'activists recognized reclaiming aesthetic dignity as vital to healing internalized racism.',
    ],
  },
  {
    unit: 4, topicId: '4.12', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Created in 1966 by scholar-activist Maulana Karenga amid the cultural ferment following the Watts uprising, what purpose does the week-long Pan-African cultural holiday Kwanzaa (December 26-January 1) serve?',
    answer: 'Honoring African harvest roots and seven community principles (Nguzo Saba) like unity and creativity',
    distractors: [
      'Replacing all Christian and Muslim religious holidays across Black churches',
      'Commemorating nineteenth-century European colonial trade agreements in East Africa',
      'Promoting commercial holiday shopping through exclusive corporate department stores',
    ],
    rationale: 'Grounded in Swahili terms and Pan-African "first fruits" harvest festivals, Kwanzaa\'s Nguzo Saba (Umoja/Unity, Kujichagulia/Self-Determination, Ujima, Ujamaa, Nia, Kuumba, Imani) offers a non-religious cultural anchor celebrating family and collective uplift.',
    wrongReasons: [
      'Kwanzaa was designed explicitly as a cultural—not religious—celebration compatible with any faith tradition.',
      'it draws proudly on indigenous African harvest traditions and Swahili values rather than European colonialism.',
      'Kwanzaa emphasizes handmade meaningful gifts (zawadi) and cooperative economics (Ujamaa) over commercial consumerism.',
    ],
  },
  {
    unit: 4, topicId: '4.12', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the intellectual framework of Afrocentricity—articulated prominently by Molefi Kete Asante in the 1980s—reorient African diaspora scholarship?',
    answer: 'Positioning African peoples as active historical subjects centered in their own cultural agency',
    distractors: [
      'Viewing African history solely as a passive footnote to European expansion',
      'Erasing all study of African languages, ancient Egypt, and diaspora oral traditions',
      'Arguing African American Studies should eliminate African continent history',
    ],
    rationale: 'Challenging Eurocentric narratives that treated Europe as the universal norm, Afrocentric scholarship centered African perspectives, ancient Nile-to-West-Africa continuity, and Black cultural agency across disciplines.',
    wrongReasons: [
      'Afrocentricity explicitly overturned Eurocentric models that cast Africans as passive objects of European history.',
      'centering African linguistics, ancient civilizations, and cultural continuity sits at the heart of Afrocentric analysis.',
      'connecting African continental heritage directly to African American experience is foundational to Afrocentricity.',
    ],
  },
  // Topic 4.13 (3 items)
  {
    unit: 4, topicId: '4.13', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did the Boston-based Black lesbian feminist organization behind the 1977 Combahee River Collective Statement name itself after Harriet Tubman\'s 1863 South Carolina military raid?',
    answer: 'To honor Black women\'s radical collective liberation work addressing interlocking oppressions',
    distractors: [
      'To separate Black women\'s struggles completely from antebellum abolitionist history',
      'To endorse narrow single-issue politics ignoring class and gender hierarchies',
      'To criticize Harriet Tubman\'s wartime leadership as overly collaborative',
    ],
    rationale: 'Honoring Tubman\'s collective armed liberation of over 700 enslaved people, Barbara Smith, Beverly Smith, and Demita Frazier articulated "identity politics" and interlocking racial, sexual, heterosexual, and class oppressions.',
    wrongReasons: [
      'choosing the Combahee name explicitly rooted 1970s Black feminism in a proud unbroken lineage of Black women\'s liberation.',
      'the statement famously insisted systems of race, gender, sexuality, and class are interlocking and must be confronted together.',
      'the Collective revered Harriet Tubman as a towering model of courageous Black female leadership.',
    ],
  },
  {
    unit: 4, topicId: '4.13', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In her 1983 collection In Search of Our Mothers\' Gardens, why did author Alice Walker coin the term "womanist" to describe Black feminist consciousness?',
    answer: 'To root Black women\'s activism in cultural warmth, community wholeness, and women\'s everyday courage',
    distractors: [
      'To argue Black women should abandon concern for Black men and children',
      'To replace Black literature strictly with seventeenth-century European legal treatises',
      'To align Black women exclusively with white middle-class corporate feminism',
    ],
    rationale: 'Deriving "womanish" from Black folk expressions praising bold, responsible young women, Walker crafted womanism to celebrate Black women\'s love of culture, spirituality, and commitment to the survival and wholeness of entire people—male and female.',
    wrongReasons: [
      'Walker explicitly defined a womanist as "committed to survival and wholeness of entire people, male and female."',
      'womanism grew directly out of Black women\'s lived Southern folk wisdom, maternal artistry, and literature.',
      'Walker introduced womanism specifically because mainstream white feminism often overlooked race and class.',
    ],
  },
  {
    unit: 4, topicId: '4.13', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In her foundational 1989 legal essay "Demarginalizing the Intersection of Race and Sex," what real courtroom flaw led legal scholar Kimberle Crenshaw to coin the term "intersectionality"?',
    answer: 'A court dismissed Black women workers\' bias suit because the firm hired Black men and white women',
    distractors: [
      'Courts already granted automatic double damages to every Black woman plaintiff',
      'Federal judges banned employers from hiring white women or Black men before 1976',
      'Crenshaw argued race and gender laws worked identically for every demographic group',
    ],
    rationale: 'Analyzing DeGraffenreid v. General Motors (1976), Crenshaw showed how single-axis legal tests missed compounded discrimination hitting specifically Black women—likening it to standing in an intersection struck simultaneously from two streets.',
    wrongReasons: [
      'courts rejected Black women\'s combined race-plus-sex claims as "super-remedies" rather than granting automatic double damages.',
      'General Motors hired Black men for factory floor roles and white women for office roles while excluding Black women from both.',
      'Crenshaw proved distinct compounded barriers affect people situated at intersecting axes of identity.',
    ],
  },
  // Topic 4.14 (3 items)
  {
    unit: 4, topicId: '4.14', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Political scientist Michael Dawson introduced the concept of "linked fate" to explain a striking pattern in Black American public opinion. What does "linked fate" describe?',
    answer: 'Many Black citizens perceive their individual life chances as tied closely to collective group progress',
    distractors: [
      'Every Black voter holds identical views on all economic, religious, and social policies',
      'Individual Black socioeconomic mobility immediately erases awareness of racial history',
      'Black Americans rarely participate in community churches or civic associations',
    ],
    rationale: 'Shared historical memory of slavery, Jim Crow, and structural barriers fosters broad political cohesion ("linked fate") across class lines—even while rich ideological, generational, and regional debates flourish within Black communities.',
    wrongReasons: [
      'polling consistently shows vibrant ideological diversity among Black Americans—conservative, moderate, liberal, and progressive—alongside shared cohesion.',
      'Dawson found even high-income Black professionals frequently retained a strong sense of linked fate with broader Black communities.',
      'churches, HBCUs, BGLOs, and neighborhood associations remain vigorous hubs of Black civic cohesion.',
    ],
  },
  {
    unit: 4, topicId: '4.14', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the 1972 National Black Political Convention in Gary, Indiana—bringing together 8,000 elected officials, Black nationalists, labor leaders, and feminists—illustrate both solidarity and diversity inside Black politics?',
    answer: 'Delegates united around a bold Black Agenda while debating integration, busing, and party strategy',
    distractors: [
      'Attendees agreed unanimously on every plank without any ideological disagreement',
      'The convention barred Black elected mayors and congresspeople from participating',
      'Delegates voted to dissolve all Black civil rights groups permanently',
    ],
    rationale: 'Co-chaired by Mayor Richard Hatcher, Congressman Charles Diggs, and poet Amiri Baraka, the Gary Convention proved Black Americans could forge historic collective priorities while engaging sharp democratic debate over tactics.',
    wrongReasons: [
      'vigorous disagreements erupted over school busing, independent third parties versus Democratic leverage, and foreign policy.',
      'elected officials, grassroots organizers, nationalists, and women activists deliberated side by side in Gary.',
      'the Gary Declaration aimed to strengthen and coordinate Black political power rather than disbanding advocacy organizations.',
    ],
  },
  {
    unit: 4, topicId: '4.14', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'What evidence from late twentieth- and twenty-first-century Black public life best refutes the stereotype of a single uniform Black political or cultural voice?',
    answer: 'Coexistence of Black conservatives, democratic socialists, centrists, entrepreneurs, and grassroots activists',
    distractors: [
      'Complete absence of ideological debate inside Black newspapers or universities since 1965',
      'Uniform identical income levels across every urban and rural Black household',
      'Single-party legal mandates prohibiting Black candidates from running across parties',
    ],
    rationale: 'From debates among thinkers like Thomas Sowell, Cornel West, bell hooks, and Barack Obama to generational shifts over policing, entrepreneurship, and faith, contemporary Black public life encompasses wide plural perspectives.',
    wrongReasons: [
      'Black journals, podcasts, universities, and conventions host some of America\'s liveliest ideological and strategic debates.',
      'post-1965 economic shifts produced both an expanding Black middle/professional class and persistent working-class wealth gaps.',
      'Black elected leaders and intellectuals have operated across major parties and independent movements throughout U.S. history.',
    ],
  },
  // Topic 4.15 (3 items)
  {
    unit: 4, topicId: '4.15', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did passage of the Voting Rights Act of 1965—outlawing literacy tests and authorizing federal oversight in discriminatory jurisdictions—transform Black political representation over the following decades?',
    answer: 'Black elected officials surged from roughly 1,400 in 1970 to over 10,000 nationwide',
    distractors: [
      'Black voter registration in Mississippi remained below ten percent through 1990',
      'No Black mayors won office in major U.S. cities until the twenty-first century',
      'Congressional Black Caucus membership dropped to zero after 1971',
    ],
    rationale: 'Federal voting protection unlocked historic breakthroughs—electing pioneering mayors Carl Stokes (Cleveland) and Richard Hatcher (Gary) in 1967, Congresswoman Shirley Chisholm (1968), the Congressional Black Caucus (1971), and President Barack Obama (2008).',
    wrongReasons: [
      'Mississippi Black voter registration vaulted from under 7 percent in 1964 to over 60 percent within a few years of the VRA.',
      'Carl Stokes, Richard Hatcher, Maynard Jackson (Atlanta), and Tom Bradley (Los Angeles) won landmark big-city mayoralties in 1967-1973.',
      'founded by thirteen members in 1971, the Congressional Black Caucus expanded to over sixty members.',
    ],
  },
  {
    unit: 4, topicId: '4.15', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When Brooklyn Congresswoman Shirley Chisholm launched her historic 1972 campaign under the slogan "Unbought and Unbossed," what dual milestone did she set in American politics?',
    answer: 'First Black woman elected to Congress and first Black major-party presidential contender',
    distractors: [
      'First woman appointed Chief Justice of the U.S. Supreme Court in 1972',
      'First leader to pass the Nineteenth Amendment granting women\'s suffrage',
      'First governor of Mississippi elected immediately following Reconstruction',
    ],
    rationale: 'Overcoming skepticism from both male Black power brokers and mainstream white feminists, Chisholm won 152 delegates at the 1972 Democratic Convention—blazing a trail honored decades later by Barack Obama and Kamala Harris.',
    wrongReasons: [
      'Chisholm served seven terms in the U.S. House of Representatives rather than sitting on the Supreme Court.',
      'the Nineteenth Amendment was ratified in 1920, four years before Chisholm was even born.',
      'Chisholm represented Brooklyn, New York in Congress rather than serving as governor of Mississippi.',
    ],
  },
  {
    unit: 4, topicId: '4.15', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Looking at U.S. economic statistics from 1970 to the 2020s, what dual trend characterizes post-Civil Rights Black economic life?',
    answer: 'Major gains in degrees, middle-class jobs, and firms alongside a wealth gap',
    distractors: [
      'Complete disappearance of the Black middle class after 1970 nationwide',
      'Total elimination of the racial net-worth gap between white and Black households by 1995',
      'Zero growth in Black-owned enterprises, corporate executives, or suburban homeownership',
    ],
    rationale: 'Fair employment laws and higher education expanded Black professional, entrepreneurial, and suburban ranks markedly, yet inherited redlining, G.I. Bill disparities, and 2008 foreclosure losses left a wide net-wealth gap.',
    wrongReasons: [
      'the Black middle class, college graduation rates, and Black-owned firms grew markedly after the 1960s.',
      'Federal Reserve data continues to document stark racial disparities in median household net worth.',
      'Black entrepreneurs, STEM professionals, and suburban communities grew significantly despite persistent structural hurdles.',
    ],
  },
  // Topic 4.16 (3 items)
  {
    unit: 4, topicId: '4.16', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'According to Pew Research Center and U.S. Census demographic profiles of twenty-first-century Black America, how has post-1965 immigration reshaped the U.S. Black population?',
    answer: 'Over one in five Black U.S. residents today are immigrants or children of immigrants',
    distractors: [
      'Foreign-born Black residents dropped to under one percent nationwide after 1965',
      'Nearly all Black U.S. residents remain confined strictly to rural southern farms',
      'African and Caribbean immigration halted permanently following the 1965 Act',
    ],
    rationale: 'Growing migration from Nigeria, Ethiopia, Ghana, Jamaica, Haiti, and the Dominican Republic—alongside rising multiracial identification and "reverse migration" back to southern metros like Atlanta and Houston—has dramatically enriched Black U.S. diversity.',
    wrongReasons: [
      'Census data shows the foreign-born Black population more than quadrupled since 1980, now exceeding 10 percent directly (and over 20 percent including second generation).',
      'contemporary Black Americans live predominantly in metropolitan areas across the South, Northeast, Midwest, and West.',
      'the 1965 Immigration Act removed racial quotas and accelerated vibrant African and Caribbean migration.',
    ],
  },
  {
    unit: 4, topicId: '4.16', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What pattern describes religious affiliation across contemporary Black American communities?',
    answer: 'Vital Black Protestant churches alongside growing Muslim, Catholic, and unaffiliated shares',
    distractors: [
      'Every Black American congregation belongs to a single unified Protestant denomination',
      'Islam and African-derived traditions such as Santeria or Vodou have zero U.S. presence',
      'Historically Black churches closed nationwide following the 1965 Voting Rights Act',
    ],
    rationale: 'While Black Protestant denominations (Baptist, AME, COGIC) remain influential civic anchors, contemporary Black faith life spans vibrant Sunni and Nation of Islam communities, Black Catholics, Ethiopian Orthodox, Orisha/Vodou practitioners, and religiously unaffiliated younger generations.',
    wrongReasons: [
      'Black religious life has always been pluralistic and spans dozens of Protestant, Catholic, Islamic, Jewish, and diaspora traditions.',
      'Black Muslims represent roughly a fifth of U.S. Muslims, and Caribbean/African diaspora faiths thrive across U.S. cities.',
      'historically Black churches continue serving as major spiritual, educational, and voter-mobilization institutions.',
    ],
  },
  {
    unit: 4, topicId: '4.16', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why have demographers tracked a "New Great Migration" since the 1970s reversing the direction of the early twentieth-century Great Migration?',
    answer: 'Sun Belt job growth, family roots, and political clout drew millions South',
    distractors: [
      'Northern cities legally banned Black families from owning urban homes in 1980',
      'Millions of college-educated Black workers relocated back to rural sharecropping',
      'Southern states reinstated Jim Crow poll taxes attracting northern newcomers',
    ],
    rationale: 'Following civil rights dismantling of legal Jim Crow and industrial job shifts away from Rust Belt cities, millions of Black professionals and families moved to thriving southern metros like Atlanta, Charlotte, Dallas, and Houston.',
    wrongReasons: [
      'the 1968 Fair Housing Act outlawed racial home sales bans; economic opportunity and cultural roots drove southern growth.',
      'newcomers overwhelmingly settled in booming metropolitan suburbs and Sun Belt corporate/tech centers rather than sharecropping.',
      'it was the abolition—not return—of Jim Crow alongside rising Black political representation that drew migrants South.',
    ],
  },
  // Topic 4.17 (3 items)
  {
    unit: 4, topicId: '4.17', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Tracing African American musical evolution from enslaved spirituals through blues, ragtime, jazz, gospel, R&B, soul, funk, and hip-hop, which structural elements sustain unbroken continuity across four centuries?',
    answer: 'Polyrhythm, syncopation, call-and-response, improvisation, and lyrical social testimony',
    distractors: [
      'Strict rejection of improvisation in favor of rigid unvarying European sheet scores',
      'Exclusion of percussion and rhythmic basslines from urban twentieth-century genres',
      'Isolation of every Black music genre strictly inside rural southern parishes',
    ],
    rationale: 'Rooted in West and Central African musical aesthetics, call-and-response, rhythmic layering, blue notes, and storytelling knit spirituals, Ma Rainey\'s blues, John Coltrane\'s jazz, Aretha Franklin\'s soul, and hip-hop into a living global continuum.',
    wrongReasons: [
      'creative improvisation and spontaneous rhythmic dialogue are hallmark strengths across jazz, gospel, funk, and freestyle rap.',
      'polyrhythmic percussion and driving bass grooves sit right at the sonic core of funk, R&B, and hip-hop.',
      'Black music shaped global popular culture across every continent while continuously reinventing urban soundscapes.',
    ],
  },
  {
    unit: 4, topicId: '4.17', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On August 11, 1973 in a South Bronx recreation room at 1520 Sedgwick Avenue, how did Jamaican-born DJ Kool Herc (Clive Campbell) and his sister Cindy spark hip-hop music amidst severe urban disinvestment?',
    answer: 'By using twin turntables to extend funk percussion "breaks" for dancers and rhyming MCs',
    distractors: [
      'By launching a multimillion-dollar Hollywood studio soundtrack for suburban theaters',
      'By banning Caribbean sound-system speakers and graffiti artists from Bronx parks',
      'By discouraging Black and Latino youth from collaborating across the four elements',
    ],
    rationale: 'Even as redlining, highway construction, and budget cuts stripped Bronx school music programs, Black and Afro-Latino youth forged hip-hop\'s four foundational elements—DJing, MCing, breakdancing, and graffiti—turning turntables into instruments of global expression.',
    wrongReasons: [
      'hip-hop began as a grassroots neighborhood youth movement in a Bronx apartment rec room years before major labels noticed.',
      'DJ Kool Herc explicitly brought massive Jamaican sound-system speakers and toasting traditions directly into Bronx block parties.',
      'Black, Afro-Caribbean, and Puerto Rican youth built hip-hop\'s four elements collaboratively across the Bronx.',
    ],
  },
  {
    unit: 4, topicId: '4.17', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did landmark 1980s and 1990s conscious hip-hop artists—such as Grandmaster Flash\'s "The Message" (1982), Public Enemy, and Queen Latifah ("U.N.I.T.Y.")—extend African American protest traditions?',
    answer: 'Delivering sharp urban social critique, Black pride, and feminist empowerment to global youth',
    distractors: [
      'Avoiding any mention of urban poverty, policing, or gender respect in lyrics',
      'Rejecting sampling of older soul, funk, and civil rights speeches completely',
      'Restricting hip-hop recordings strictly to silent instrumental jazz albums',
    ],
    rationale: 'Sampling James Brown, Malcolm X, and Martin Luther King Jr. while chronicling deindustrialization, structural racism, and women\'s dignity, hip-hop became what Chuck D famously termed "the Black CNN."',
    wrongReasons: [
      '"The Message," Public Enemy\'s albums, and Queen Latifah\'s anthems confronted urban neglect, racism, and misogyny directly.',
      'creative sampling deliberately honored and introduced older soul, jazz, and funk masters to new generations worldwide.',
      'rhythmic spoken storytelling (MCing) stood directly at the heart of hip-hop\'s global social testimony.',
    ],
  },
  // Topic 4.18 (3 items)
  {
    unit: 4, topicId: '4.18', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did pioneering Black NASA mathematicians—including Katherine Johnson, Dorothy Vaughan, and Mary Jackson ("human computers" at Langley Research Center)—shape U.S. spaceflight despite Jim Crow workplace segregation?',
    answer: 'Computing critical Mercury and Apollo orbital trajectories and mastering early Fortran computing',
    distractors: [
      'Working strictly as unpaid volunteers barred from calculating orbital launch equations',
      'Focusing exclusively on hospital blood-bank refrigeration rather than aerodynamics',
      'Avoiding early electronic IBM computers in favor of purely artistic illustrations',
    ],
    rationale: 'Working initially in Langley\'s segregated West Area Computing unit, Katherine Johnson verified John Glenn\'s orbital math and Apollo lunar rendezvous, Mary Jackson became NASA\'s first Black female engineer, and Dorothy Vaughan led early Fortran programming.',
    wrongReasons: [
      'these trailblazing mathematicians authored technical NASA research reports and computed mission-critical flight trajectories.',
      'blood plasma preservation was pioneered by physician Dr. Charles Drew rather than NASA\'s Langley mathematicians.',
      'Dorothy Vaughan foresaw electronic computing\'s rise and taught herself and her team Fortran to lead NASA\'s digital transition.',
    ],
  },
  {
    unit: 4, topicId: '4.18', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What medical breakthrough did Howard University surgeon Dr. Charles R. Drew achieve during World War II—and why did he famously resign from the American Red Cross blood program in 1942?',
    answer: 'He pioneered blood plasma storage banks and resigned protesting racist segregation of Black blood',
    distractors: [
      'He invented laser cataract probes and endorsed segregating hospital plasma supplies',
      'He opposed blood transfusion technology as unsafe for battlefield trauma care',
      'He retired voluntarily after the Red Cross desegregated blood banks in 1941',
    ],
    rationale: 'Developing large-scale blood plasma preservation and mobile "bloodmobiles" that saved thousands of WWII soldiers, Dr. Drew resigned in principle when military and Red Cross policies insisted on segregating Black donors\' blood despite zero scientific basis.',
    wrongReasons: [
      'laser cataract surgery (Laserphaco Probe) was invented decades later by ophthalmologist Dr. Patricia Bath, and Drew fiercely opposed blood segregation.',
      'Drew\'s plasma storage breakthroughs revolutionized battlefield and civilian trauma medicine worldwide.',
      'the Red Cross maintained racially segregated blood policies throughout WWII, prompting Drew\'s principled protest resignation.',
    ],
  },
  {
    unit: 4, topicId: '4.18', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the revelations of the forty-year U.S. Public Health Service Tuskegee Syphilis Study (1932-1972) and the unconsented harvesting of Henrietta Lacks\'s HeLa cells (1951) transform modern medical bioethics?',
    answer: 'They spurred strict informed-consent laws and Institutional Review Boards protecting human research subjects',
    distractors: [
      'They proved nineteenth-century medical schools never discriminated against Black patients',
      'They caused doctors to discontinue using human cell cultures in cancer research forever',
      'They eliminated federal oversight over clinical trials to speed drug approvals',
    ],
    rationale: 'Exposing how federal doctors withheld lifesaving penicillin from Black men in Macon County and used Henrietta Lacks\'s immortal cervical cells without family consent led directly to the 1974 National Research Act, Belmont Report, and informed-consent protections.',
    wrongReasons: [
      'both cases revealed profound systemic racism and ethical exploitation inside twentieth-century U.S. medical research.',
      'HeLa cells enabled polio vaccines and modern genetics while inspiring contemporary bioethics agreements honoring the Lacks family.',
      'public outrage actually created far stricter federal oversight and Institutional Review Boards to safeguard patients.',
    ],
  },
  // Topic 4.19 (3 items)
  {
    unit: 4, topicId: '4.19', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Coined by critic Mark Dery in 1993 yet rooted in earlier visionaries like jazz composer Sun Ra and novelist Octavia E. Butler, what defines the cultural aesthetic of Afrofuturism?',
    answer: 'Blending African diaspora history, mythology, and technology to imagine liberated Black futures',
    distractors: [
      'Erasing African ancestral memory to portray strictly Eurocentric space empires',
      'Focusing exclusively on nineteenth-century rural farming without speculative imagination',
      'Rejecting visual art, science fiction, and music in favor of purely statistical tables',
    ],
    rationale: 'From Sun Ra\'s cosmic Arkestra and Octavia Butler\'s Kindred to Parliament-Funkadelic, Wangechi Mutu\'s collages, and Ryan Coogler\'s Black Panther, Afrofuturism reclaims Black agency across past, present, and future.',
    wrongReasons: [
      'Afrofuturism intentionally weaves African cosmology, textiles, and diaspora memory right into futuristic technology.',
      'speculative imagination—spanning sci-fi novels, cosmic jazz, visual art, and cinema—is Afrofuturism\'s defining creative vehicle.',
      'literature, music, fashion, cinema, and visual arts form the vibrant core of Afrofuturist expression.',
    ],
  },
  {
    unit: 4, topicId: '4.19', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In her landmark 1979 time-travel novel Kindred and her 1993 dystopian novel Parable of the Sower, how did MacArthur "Genius" author Octavia E. Butler reshape speculative fiction?',
    answer: 'Centering resourceful Black women protagonists confronting historical memory, climate crisis, and survival',
    distractors: [
      'Excluding themes of slavery, race, and social hierarchy from science fiction entirely',
      'Portraying passive helpless characters unable to adapt to future environmental change',
      'Writing strictly nostalgic biographies of European colonial explorers',
    ],
    rationale: 'Breaking racial and gender barriers in science fiction, Butler pulled a modern Black woman back to antebellum Maryland in Kindred and imagined climate-crisis community resilience ("Earthseed") in Parable of the Sower.',
    wrongReasons: [
      'Butler placed slavery\'s enduring trauma, power dynamics, and social justice directly at the center of speculative fiction.',
      'her protagonists—like Dana and Lauren Olamina—model keen intellect, empathy, and adaptive resilience.',
      'Butler wrote groundbreaking original science fiction centering Black women rather than European colonial biographies.',
    ],
  },
  {
    unit: 4, topicId: '4.19', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How does twenty-first-century Black Studies connect the founding vision of the 1968 San Francisco State student strikers directly to contemporary Afrofuturist and digital scholarship?',
    answer: 'Both insist Black communities define their own archives, curricula, technologies, and futures',
    distractors: [
      'Modern Black Studies abandoned interdisciplinary arts to focus solely on ancient maps',
      'Contemporary scholars reject community engagement outside locked campus libraries',
      'Afrofuturism argues the 1968 Black Studies movement lacked any lasting cultural impact',
    ],
    rationale: 'From 1968 campus departments to digital humanities archives (like the Transatlantic Slave Trade Database and Freedom on the Move) and Afrofuturist art, Black Studies continuously pairs rigorous research with community empowerment and future vision.',
    wrongReasons: [
      'contemporary Black Studies expands interdisciplinary synthesis across digital archives, STEM ethics, music, art, and literature.',
      'public-facing museum exhibitions, digital archives, and community partnerships keep Black Studies deeply connected to public life.',
      'Afrofuturist thinkers celebrate and build directly upon the intellectual freedom won by 1968 Black Studies founders.',
    ],
  },
  // Topic 4.20 (3 items)
  {
    unit: 4, topicId: '4.20', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What structural legal and policy developments since the 1970s have prompted scholars such as Michelle Alexander (The New Jim Crow) and civil rights advocates to examine mass incarceration and voting access?',
    answer: 'Harsh sentencing disparities, felony disenfranchisement, and the 2013 Shelby County VRA ruling',
    distractors: [
      'Complete elimination of felony voting restrictions across all fifty states in 1975',
      'Federal expansion of Voting Rights Act preclearance to every U.S. county in 2013',
      'Rapid decline in U.S. incarceration rates dropping by ninety percent during the 1980s',
    ],
    rationale: 'War on Drugs mandatory minimums disproportionately incarcerated Black communities while Shelby County v. Holder (2013) invalidated the Voting Rights Act\'s federal preclearance formula—sparking renewed twenty-first-century justice and voting advocacy.',
    wrongReasons: [
      'felony disenfranchisement laws continued barring millions of citizens—disproportionately Black voters—long after 1975.',
      'the 2013 Shelby County decision struck down Section 4(b)\'s preclearance coverage formula rather than expanding it.',
      'U.S. incarceration actually expanded dramatically between 1975 and 2005 before modest reforms began.',
    ],
  },
  {
    unit: 4, topicId: '4.20', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Co-founded in 2013 by Black women organizers Alicia Garza, Patrisse Cullors, and Opal Tometi, how did the Black Lives Matter network deliberately echo Ella Baker\'s 1960s organizing philosophy?',
    answer: 'Decentralized grassroots leadership amplified by social media networks',
    distractors: [
      'Centralizing all decisions under one appointed national male minister',
      'Excluding Black women and LGBTQ activists from chapter leadership roles',
      'Rejecting street marches and local policy organizing completely',
    ],
    rationale: 'Explicitly inspired by Ella Baker\'s group-centered tradition and Combahee intersectionality, Black Lives Matter mobilized decentralized local chapters worldwide protesting police violence and systemic inequity.',
    wrongReasons: [
      'organizers deliberately built a "leader-full" decentralized movement contrasting with top-down single-charismatic-leader models.',
      'Black women and queer Black activists founded and anchored the network\'s explicitly intersectional vision.',
      'the summer 2020 demonstrations became among the largest grassroots street protests in U.S. and global history.',
    ],
  },
  {
    unit: 4, topicId: '4.20', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do contemporary discussions over reparations—citing historical precedents like Georgetown University\'s GU272 initiatives, Evanston\'s local housing grants, and congressional H.R. 40 proposals—connect Unit 4 back to Unit 3?',
    answer: 'They link modern racial wealth gaps back to unpaid enslaved labor, rescinded land, and redlining',
    distractors: [
      'They claim enslaved labor had zero economic value before the Civil War',
      'They argue federal redlining began only after the 2008 financial crisis',
      'They overlook Special Field Orders No. 15 and post-Civil War economic history',
    ],
    rationale: 'Advocates and scholars trace unbroken economic continuity from chattel slavery and Andrew Johnson\'s cancellation of "40 acres" through Jim Crow, G.I. Bill exclusion, and FHA redlining, debating varied educational, housing, and policy remedies.',
    wrongReasons: [
      'economic historians document billions in unpaid value extracted from generations of enslaved labor.',
      'federal HOLC redlining maps began in the 1930s, compounding inequalities for decades prior to 2008.',
      'reparations debates frequently cite Special Field Orders No. 15 (1865) as an early unfulfilled federal land commitment.',
    ],
  },
  // Topic 4.21 (3 items)
  {
    unit: 4, topicId: '4.21', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How do twenty-first-century cultural and economic flows—such as Nigerian Afrobeats, Nollywood cinema, Ghanaian "Year of Return" heritage tourism (2019), and global hip-hop—redefine the modern African diaspora?',
    answer: 'Multi-directional creative and economic exchange circulates dynamically between Africa and the Americas',
    distractors: [
      'Cultural influence flows strictly in one direction from U.S. studios into passive African cities',
      'Digital media severed communication between African Americans and West African artists',
      'Modern African heritage tourism banned African American visitors from visiting Ghana',
    ],
    rationale: 'Global artists like Burna Boy, Wizkid, Beyoncé, and diaspora filmmakers collaborate seamlessly across Lagos, Accra, London, Kingston, and Atlanta—while Ghana\'s 2019 Year of Return welcomed hundreds of thousands of diaspora visitors marking 400 years since 1619.',
    wrongReasons: [
      'Afrobeats, Amapiano, Nollywood, and African fashion actively shape global pop culture in the U.S., Europe, and the Caribbean.',
      'streaming platforms and social media have accelerated real-time cultural collaboration across the global Black world.',
      'Ghana actively invited African diaspora visitors and even granted citizenship to returning descendants during the 2019 Year of Return.',
    ],
  },
  {
    unit: 4, topicId: '4.21', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the summer of 2020, solidarity murals and demonstrations echoed across London, Paris, Rio de Janeiro, Toronto, and Accra alongside U.S. cities. What longstanding theme of AP African American Studies did this global response confirm?',
    answer: 'Transnational Black solidarity confronting shared legacies of Atlantic slavery and anti-Blackness',
    distractors: [
      'That racial justice struggles exist strictly inside the United States with zero global resonance',
      'That Afro-Brazilians and Black Britons face identical legal histories with no local issues',
      'That twenty-first-century activism abandoned internationalism established by Du Bois and Garvey',
    ],
    rationale: 'From toppling slave-trader Edward Colston\'s statue in Bristol, England to Afro-Brazilian and Afro-Colombian justice movements, twenty-first-century activists continue a centuries-long diasporic network linking local struggles globally.',
    wrongReasons: [
      'global marches across dozens of countries showed how deeply interconnected Atlantic legacies of anti-Blackness remain.',
      'each region connected global solidarity directly to its own local histories—such as British colonial monuments or Brazilian policing.',
      'contemporary global solidarity directly carries forward the Pan-African internationalism of Du Bois, Garvey, and Malcolm X.',
    ],
  },
  {
    unit: 4, topicId: '4.21', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How does the Smithsonian National Museum of African American History and Culture (NMAAHC, opened 2016 in Washington, D.C.)—designed by Ghanaian-British architect David Adjaye—embody the full arc of AP African American Studies?',
    answer: 'Its Yoruban-inspired bronze corona rises from underground slavery galleries to luminous global triumphs',
    distractors: [
      'Its architecture erases all African visual references in favor of white Greek columns',
      'Its exhibits stop chronologically in 1865 without addressing contemporary Black culture',
      'It displays strictly written congressional acts while excluding music, art, and family objects',
    ],
    rationale: 'Inspired by a three-tiered Yoruba crown (Olowe of Ise) and enslaved Charleston ironwork filigree, Adjaye\'s building guides visitors upward from subterranean Middle Passage history into radiant galleries celebrating music, STEM, sports, and global diaspora life.',
    wrongReasons: [
      'Adjaye intentionally designed the tiered bronze lattice corona after Yoruba royal crowns and skilled Black southern ironwork.',
      'NMAAHC\'s upper galleries vibrantly showcase Civil Rights, Black Power, hip-hop, STEM pioneers, and 21st-century global Black culture.',
      'the museum exemplifies AP AAS\'s interdisciplinary spirit by uniting family artifacts, Harriet Tubman\'s shawl, Chuck Berry\'s car, art, and documents.',
    ],
  },
];

module.exports = { APAAS_ITEMS_U4 };

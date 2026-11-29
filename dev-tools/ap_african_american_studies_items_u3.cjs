#!/usr/bin/env node
'use strict';

// AP African American Studies Original Item Bank: Unit 3 (60 items, topics 3.1-3.18, min 3/topic)
// Unit 3: The Practice of Freedom

const APAAS_ITEMS_U3 = [
  // Topic 3.1 (4 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the Fourteenth Amendment (1868) fundamentally reverse Chief Justice Roger Taney\'s 1857 Dred Scott v. Sandford ruling?',
    answer: 'It guaranteed birthright citizenship and equal legal protection to all U.S.-born people',
    distractors: [
      'It restricted federal citizenship strictly to property-owning white men born before 1800',
      'It eliminated federal judicial review over discriminatory state segregation statutes',
      'It granted automatic congressional voting seats to former Confederate governors',
    ],
    rationale: 'By declaring all persons born or naturalized in the United States citizens entitled to due process and equal protection, the 14th Amendment permanently overturned Dred Scott\'s exclusion of Black citizenship.',
    wrongReasons: [
      'the Fourteenth Amendment abolished racial exclusions from birthright citizenship rather than narrowing them to white property owners.',
      'the amendment expanded federal constitutional authority to challenge discriminatory state laws under the Equal Protection Clause.',
      'Section 3 of the Fourteenth Amendment actually barred oath-breaking former Confederates from holding public office without congressional waiver.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did the ratification of the Fifteenth Amendment (1870) provoke a fierce strategic split inside the postwar women\'s suffrage movement?',
    answer: 'It barred racial voting limits for men while omitting sex, leaving women—including Black women—unenfranchised',
    distractors: [
      'It abolished universal male suffrage across northern states until 1920',
      'It enfranchised Black women immediately while barring Black men from voting',
      'It prohibited Frederick Douglass and Frances Ellen Watkins Harper from debating suffrage',
    ],
    rationale: 'While Frances Ellen Watkins Harper and Frederick Douglass supported urgent Black male enfranchisement amid lethal Southern terror, white suffragists Elizabeth Cady Stanton and Susan B. Anthony opposed the amendment using divisive racial rhetoric, splitting the movement.',
    wrongReasons: [
      'the Fifteenth Amendment expanded voting protections to Black men nationwide rather than stripping northern male ballots.',
      'neither Black nor white women received federal constitutional voting protection until the Nineteenth Amendment in 1920.',
      'both Douglass and Harper participated actively in fiery Equal Rights Association debates over race and gender suffrage.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Read the text of the Thirteenth Amendment (1865): "Neither slavery nor involuntary servitude, except as a punishment for crime whereof the party shall have been duly convicted, shall exist within the United States." How did post-Reconstruction southern states manipulate that exception clause?',
    answer: 'Enacting broad vagrancy laws to arrest Black workers and lease them to private industries',
    distractors: [
      'Abolishing all state prisons across the former Confederacy by 1870',
      'Using the clause to pay equal industrial wages to every incarcerated citizen',
      'Banning private railroad and coal companies from employing state convicts',
    ],
    rationale: 'Southern legislatures combined vague Black Codes with the 13th Amendment\'s criminal-punishment exception to arrest thousands of Black men and women on petty charges and lease their unpaid forced labor to mines, timber camps, and railroads.',
    wrongReasons: [
      'southern states dramatically expanded penal camps and prison plantations after 1865 rather than closing them.',
      'convict leasing paid state treasuries while prisoners endured brutal unpaid forced labor with staggering mortality rates.',
      'private railroads, coal mines, and plantations were the primary corporate buyers profiting from state convict leases.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which concrete political outcome best demonstrates how Black Americans immediately exercised the Reconstruction Amendments between 1867 and 1877?',
    answer: 'Elected over 1,500 Black officeholders, including U.S. Senators Hiram Revels and Blanche Bruce',
    distractors: [
      'Refused to register to vote or attend southern state constitutional conventions',
      'Voted unanimously to repeal the Freedmen\'s Bureau and public school funding',
      'Appointed exclusively former Confederate generals to southern state supreme courts',
    ],
    rationale: 'Seizing constitutional citizenship rapidly, Black voters formed majority-Black delegations in several state conventions, created the South\'s first universal public school systems, and elected sixteen Black U.S. congressmen and two senators.',
    wrongReasons: [
      'newly enfranchised Black men registered at extraordinary rates—often above 80 percent—and turned out eagerly despite intimidation.',
      'Black Reconstruction legislators championed public education, civil rights bills, and state-funded schools for Black and white children alike.',
      'Reconstruction coalitions elected multiracial Republican administrations opposing former Confederate control.',
    ],
  },
  // Topic 3.2 (4 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Throughout the 1860s through 1890s, Black newspapers such as The Christian Recorder ran thousands of "Information Wanted" advertisements placed by formerly enslaved people describing sold spouses, mothers, and children. What core priority of freedom do these primary sources reveal?',
    answer: 'Rebuilding torn kinship bonds stood at the heart of newly emancipated Black life',
    distractors: [
      'Freedpeople immediately forgot biological families once auctions separated them',
      'Federal agencies automatically reunited every separated family by July 1865',
      'Black newspapers refused to publish personal family inquiries from rural Southerners',
    ],
    rationale: 'Traveling hundreds of miles on foot and pooling scarce savings for newspaper notices, freedpeople demonstrated fierce enduring love and determination to locate loved ones scattered by the Second Middle Passage.',
    wrongReasons: [
      'decades-long newspaper searches prove enslaved families treasured deep memories of kin sold generations earlier.',
      'while the Freedmen\'s Bureau assisted some reunions, tens of thousands relied on Black churches and newspapers for decades.',
      'AME papers like The Christian Recorder dedicated entire columns read aloud from church pulpits specifically to reunite families.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Established by Congress in March 1865, what vital social services did the Freedmen\'s Bureau provide to newly emancipated communities—and what major constraint limited its success?',
    answer: 'It aided schools, legal marriages, and rations, yet suffered severe underfunding and short tenure',
    distractors: [
      'It redistributed forty acres permanently to every single Black household across twelve states',
      'It operated continuously with unlimited military budgets through the 1920s',
      'It banned northern missionary teachers from opening classrooms in Georgia',
    ],
    rationale: 'Partnering with Black communities who built and financed hundreds of schools themselves, the Freedmen\'s Bureau legitimized marriages, ran hospitals, and mediated labor contracts, yet President Johnson\'s hostility and congressional funding cuts ended most operations by 1872.',
    wrongReasons: [
      'President Andrew Johnson quickly rescinded General Sherman\'s coastal land grants and returned confiscated estates to white Confederates.',
      'Congress terminated most Freedmen\'s Bureau operations in 1872 with fewer than 900 agents ever covering the entire South.',
      'the Bureau actively coordinated with Black churches and northern aid societies to establish thousands of schools.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did thousands of formerly enslaved couples flock to Freedmen\'s Bureau offices and Black churches in 1865-1866 to formalize existing unions through state marriage certificates?',
    answer: 'Legalizing marriage affirmed parental custody, inheritance rights, and dignity denied under slavery',
    distractors: [
      'Because enslaved people had never formed committed family partnerships before 1865',
      'Because marriage certificates exempted husbands from paying all local property taxes',
      'Because state laws forced couples to separate unless they relocated to Canada',
    ],
    rationale: 'Because chattel slave codes refused to recognize enslaved marriages legally, obtaining official marriage licenses protected families against forced separation, secured veterans\' widow pensions, and established legal parental authority.',
    wrongReasons: [
      'enslaved couples formed deeply committed unions ("jumping the broom") despite lacking state legal recognition.',
      'marriage registration conferred civil family rights and pension eligibility rather than tax exemptions.',
      'legal marriage strengthened family permanence directly inside southern communities rather than requiring Canadian relocation.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do historians today revise older accounts that gave northern white philanthropists sole credit for creating Reconstruction Black public schools?',
    answer: 'Freedpeople taxed themselves, donated land, built schoolhouses, and demanded universal education',
    distractors: [
      'Southern white planters willingly built integrated high schools before federal laws',
      'No Black teachers ever taught inside Freedmen\'s Bureau classrooms before 1900',
      'Freedpeople opposed literacy training because they preferred plantation gang labor',
    ],
    rationale: 'As Booker T. Washington and W.E.B. Du Bois both documented, formerly enslaved people treated literacy as liberation—pooling meager wages, building "native schools" before northern societies arrived, and staffing classrooms with Black teachers.',
    wrongReasons: [
      'most former Confederate elites resisted public taxation for Black education fiercely during and after Reconstruction.',
      'thousands of Black educators—including Charlotte Forten, Mary Peake, and newly trained HBCU graduates—led classrooms across the South.',
      'the post-emancipation hunger for reading across all ages was one of the most dramatic grassroots educational surges in U.S. history.',
    ],
  },
  // Topic 3.3 (4 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Enacted across southern states in 1865-1866 under Presidential Reconstruction, what primary economic goal united the "Black Codes"?',
    answer: 'Forcing newly freed Black workers back onto plantations under coercive annual contracts',
    distractors: [
      'Granting freedpeople low-interest state mortgages to buy former Confederate estates',
      'Establishing minimum industrial wages equal across Black and white urban trades',
      'Protecting Black laborers\' unrestricted right to hunt, own firearms, and strike',
    ],
    rationale: 'By requiring annual labor contracts, fining "vagrants," binding Black children into unpaid "apprenticeships," and barring independent non-farm trades, Black Codes sought to recreate plantation subordination without the name of slavery.',
    wrongReasons: [
      'Black Codes explicitly restricted Black land ownership in several states rather than offering affordable state mortgages.',
      'codes imposed special fees on Black artisans and suppressed wages rather than protecting equal industrial pay.',
      'Black Codes routinely prohibited Black Southerners from owning firearms, testifying against whites, or breaking harsh contracts.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Following his January 1865 Savannah meeting with twenty Black ministers led by Garrison Frazier, General William T. Sherman issued Special Field Orders No. 15 setting aside 400,000 coastal acres for freed families. What happened to this "40 acres" land initiative?',
    answer: 'President Andrew Johnson pardoned Confederates and ordered the land returned to former owners',
    distractors: [
      'Congress expanded the order to distribute two million acres across all southern states',
      'Black ministers rejected land ownership because they preferred lifelong sharecropping',
      'Federal troops protected Sea Island titles permanently until World War II',
    ],
    rationale: 'Garrison Frazier told Sherman that freedom meant "having land and turning it and tilling it by our own labor," yet President Johnson\'s autumn 1865 restoration order evicted tens of thousands of settled Black families.',
    wrongReasons: [
      'Congress rejected Thaddeus Stevens\'s broader land-redistribution proposals, leaving most freedpeople landless.',
      'Garrison Frazier and freed families explicitly prioritized independent land ownership as the bedrock of real freedom.',
      'aside from scattered Sea Island parcels, federal troops forcibly returned most Special Field Orders No. 15 tracts to white planters.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the postbellum crop-lien and sharecropping system trap landless Black farm families in generational debt even though they rejected supervised gang labor?',
    answer: 'Landlords controlled credit, inflated store prices, and kept unfair accounts leaving year-end debt',
    distractors: [
      'Sharecroppers owned deeded farm land and set cotton market prices independently',
      'Federal banks guaranteed every sharecropper debt-free retirement pensions after five years',
      'Sharecropping operated solely inside industrial factories in New England cities',
    ],
    rationale: 'While sharecropping allowed families to live in separate cabins rather than gang quarters, high interest at plantation furnishing stores and landlord-controlled math ensured most families ended each harvest deeper in debt.',
    wrongReasons: [
      'sharecroppers owned neither land nor tools and had to pledge future cotton crops to white landlords and merchants.',
      'no federal pension system existed for rural sharecroppers—who were even excluded from 1935 Social Security.',
      'sharecropping was an agrarian southern cotton and tobacco tenant system rather than northern industrial manufacturing.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'What economic difference distinguished post-emancipation Black landownership pockets—such as Mound Bayou, Mississippi or Nicodemus, Kansas—from typical southern sharecropping?',
    answer: 'All-Black towns fostered independent land deeds, Black-run governance, and community wealth',
    distractors: [
      'All-Black towns prohibited Black churches and schools from operating independently',
      'Residents surrendered voting rights voluntarily to white neighboring sheriffs',
      'Both towns relied solely on enslaved convict labor leased from state prisons',
    ],
    rationale: 'Founding over 60 autonomous All-Black towns across the South, Great Plains (Exodusters), and Oklahoma enabled Black families to control local taxes, banks, schools, and self-defense away from plantation bosses.',
    wrongReasons: [
      'Black churches, schools, mutual-aid lodges, and independent newspapers anchored every All-Black settlement.',
      'local self-governance—electing Black mayors, town councils, and marshals—was the defining attraction of All-Black towns.',
      'these settlements were built on free Black homesteading, pooled capital, and cooperative labor rather than convict leasing.',
    ],
  },
  // Topic 3.4 (4 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which combination of forces dismantled multiracial Reconstruction democracy across the South by 1877?',
    answer: 'Paramilitary racial terror, narrowing Supreme Court rulings, and northern political retreat',
    distractors: [
      'Voluntary decisions by Black voters to stop casting ballots after 1872',
      'Unanimous passage of new constitutional amendments repealing the 14th Amendment',
      'Invasion of southern ports by European colonial armies ending federal authority',
    ],
    rationale: 'Groups like the KKK, White League, and Red Shirts assassinated Black voters and officials (such as the 1873 Colfax Massacre), while Supreme Court cases like United States v. Cruikshank (1876) and the Compromise of 1877 ended federal protection.',
    wrongReasons: [
      'Black men risked their lives persistently to cast ballots whenever federal marshals or local solidarity made voting possible.',
      'the 14th and 15th Amendments remained in the Constitution—they were subverted through violence, narrow court rulings, and state evasion.',
      'no foreign European invasion occurred; Reconstruction fell to domestic white supremacist counterrevolution and northern exhaustion.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In United States v. Cruikshank (1876), following the brutal Easter 1873 Colfax Massacre of Black militia defending a Louisiana courthouse, how did the Supreme Court cripple federal enforcement of Black civil rights?',
    answer: 'It ruled the 14th Amendment checked only state governments, shielding private white mobs',
    distractors: [
      'It upheld federal death sentences against every paramilitary attacker in Colfax',
      'It expanded federal troops permanently across all southern parish courthouses',
      'It declared Louisiana\'s state government dissolved until 1900',
    ],
    rationale: 'Overturning Enforcement Act convictions of white Colfax perpetrators, Cruikshank gutted federal power to prosecute private racial terrorism—inviting unchecked paramilitary intimidation at southern polls.',
    wrongReasons: [
      'Cruikshank threw out federal convictions of the Colfax attackers, signaling federal retreat from prosecuting white mobs.',
      'rather than expanding troop protection, federal intervention shrank sharply and ended completely in 1877.',
      'white "Redeemer" Democrats soon consolidated total one-party control over Louisiana state government.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What political bargain sealed the end of federal military enforcement of Reconstruction in the Compromise of 1877?',
    answer: 'Rutherford B. Hayes gained the presidency in exchange for withdrawing remaining federal troops',
    distractors: [
      'Southern Democrats passed federal anti-lynching statutes to retain Congress',
      'President Hayes expanded federal marshals to enforce Black voting across Mississippi',
      'Congress distributed western homestead farms exclusively to Black Southerners',
    ],
    rationale: 'Resolving the disputed 1876 presidential election, Republicans secured the White House for Hayes while ending federal troop backing for the last Republican state governments in South Carolina, Florida, and Louisiana.',
    wrongReasons: [
      'Southern Democrats blocked federal anti-lynching legislation relentlessly for decades after regaining regional control.',
      'withdrawing federal military backing left southern Black voters exposed directly to Redeemer suppression.',
      'the 1877 bargain delivered southern home rule and railroad subsidies rather than federal land grants for freedpeople.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the "Lost Cause" and Dunning School historiography developed after Reconstruction reinforce Jim Crow power well into the twentieth century?',
    answer: 'They falsely portrayed Reconstruction as corrupt failure to justify stripping Black voting rights',
    distractors: [
      'They celebrated Black Reconstruction legislators for pioneering southern public schooling',
      'They condemned the Ku Klux Klan and advocated immediate school integration in 1905',
      'They based textbook narratives strictly on W.E.B. Du Bois\'s Black Reconstruction',
    ],
    rationale: 'Academic Dunning School texts, Confederate monuments, and films like The Birth of a Nation (1915) distorted Reconstruction as "tragic misrule"—myths powerfully dismantled by W.E.B. Du Bois\'s Black Reconstruction in America (1935).',
    wrongReasons: [
      'Dunning School writers maliciously erased Black achievements in public schooling and smeared multiracial democracy.',
      'Lost Cause mythology romanticized Confederate valor and even glorified the Ku Klux Klan as heroic redeemers.',
      'W.E.B. Du Bois wrote Black Reconstruction (1935) specifically to refute the racist Dunning School consensus.',
    ],
  },
  // Topic 3.5 (4 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Because the Fifteenth Amendment explicitly prohibited denying the vote "on account of race," how did southern state constitutional conventions between 1890 and 1908 strip voting rights from over 90 percent of Black men?',
    answer: 'Through poll taxes, biased literacy tests, white primaries, and grandfather clauses',
    distractors: [
      'By formally deleting the Fifteenth Amendment from the U.S. Constitution in 1890',
      'By holding secret elections inside northern cities far from southern counties',
      'By banning all white and Black citizens equally from casting municipal ballots',
    ],
    rationale: 'Starting with the 1890 "Mississippi Plan," Jim Crow drafters wrote facially race-neutral barriers—enforced subjectively by white registrars while exempting poor whites via grandfather clauses—collapsing Black voter rolls.',
    wrongReasons: [
      'southern states could not repeal a federal constitutional amendment, so they engineered clever statutory loopholes around it.',
      'disenfranchisement operated directly at southern county courthouses and state constitutional conventions.',
      'grandfather clauses and understanding clauses were crafted expressly to keep white men voting while blocking Black men.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did New Orleans\'s multiracial Comite des Citoyens deliberately arrange for light-skinned shoemaker Homer Plessy to board a "whites-only" Louisiana railcar in 1892?',
    answer: 'To mount an organized constitutional test case challenging Jim Crow rail segregation',
    distractors: [
      'Because Plessy accidentally boarded the wrong train without knowing Louisiana law',
      'To endorse separate railcars as long as ticket fares stayed identical',
      'To protest high federal income taxes levied on New Orleans shoe shops',
    ],
    rationale: 'Working closely with the railroad conductor and legal team, Black Creole activists engineered Plessy v. Ferguson intentionally to challenge the 1890 Separate Car Act under the 13th and 14th Amendments—though the 1896 Court upheld "separate but equal."',
    wrongReasons: [
      'Plessy\'s arrest was a carefully planned civil-disobedience test case organized by New Orleans Black activists.',
      'the Citizens\' Committee sought to strike down racial segregation entirely rather than endorsing separate cars.',
      'the legal challenge targeted Louisiana\'s racial segregation statute under the Reconstruction Amendments, not income taxes.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his lone dissent in Plessy v. Ferguson (1896), Justice John Marshall Harlan famously declared "Our Constitution is color-blind." How did reality across the Jim Crow South over the next fifty-eight years expose the hollowness of the majority\'s "separate but equal" doctrine?',
    answer: 'Segregated Black schools, libraries, parks, and hospitals received drastically inferior funding',
    distractors: [
      'Southern states spent twice as much per pupil on Black schools as white schools',
      'Jim Crow statutes affected strictly interstate railroad cars without touching schools',
      'Federal marshals closed every underfunded segregated school immediately in 1897',
    ],
    rationale: 'Under Jim Crow, "separate" was enforced ruthlessly by law and violence while "equal" was systematically ignored—leaving Black public schools starved of textbooks, buses, and per-pupil funds until Brown (1954).',
    wrongReasons: [
      'state spending records document massive per-pupil funding gaps favoring white schools by margins of 3-to-1 or higher.',
      'Plessy\'s doctrine rapidly expanded legal segregation across schools, hospitals, cemeteries, courts, and workplaces.',
      'federal courts did not overturn Plessy\'s school doctrine until Brown v. Board of Education fifty-eight years later in 1954.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Beyond legal statutes restricting railcars and ballots, how did unwritten Jim Crow racial etiquette police everyday Black life in the South?',
    answer: 'Forcing sidewalk deference, denying courtesy titles, and violent retaliation',
    distractors: [
      'Guaranteeing Black citizens polite equal access to downtown restaurants and hotels',
      'Encouraging Black residents to serve freely as foremen over white work crews',
      'Eliminating racial segregation inside northern and western housing markets',
    ],
    rationale: 'Daily codes of forced deference—requiring Black adults to address whites as "Mr./Mrs." while being called by first names or stepping aside on walks—reinforced white supremacy alongside formal laws.',
    wrongReasons: [
      'Jim Crow law and custom excluded Black patrons from white dining rooms, hotels, and front-window counters.',
      'racial job ceilings deliberately barred Black workers from supervisory authority over white employees.',
      'unwritten southern racial etiquette coexisted with northern restrictive housing covenants and workplace barriers.',
    ],
  },
  // Topic 3.6 (4 items)
  {
    unit: 3, topicId: '3.6', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What triggered the wave of over two dozen deadly anti-Black urban attacks across northern, midwestern, and southern cities known as the "Red Summer" of 1919?',
    answer: 'White backlash against migration, postwar jobs, and assertive Black veterans',
    distractors: [
      'A sudden drop in southern cotton prices caused by the 1929 stock market crash',
      'Peaceful federal integration of Chicago beaches and housing blocks in 1918',
      'Foreign naval shelling of Elaine, Arkansas and Washington, D.C. in summer 1919',
    ],
    rationale: 'Returning Black WWI soldiers who had fought for democracy abroad refused Jim Crow submission at home; white resentment over jobs, housing, and Black civic assertion sparked lethal mobs in Chicago, Washington, D.C., and Elaine, Arkansas.',
    wrongReasons: [
      'the 1929 stock crash occurred a full decade after the 1919 Red Summer riots.',
      'Chicago\'s 1919 riot actually ignited when a white man stoned Black teenager Eugene Williams for drifting across an unofficial Lake Michigan beach line.',
      'Red Summer violence consisted of domestic white supremacist mob attacks rather than foreign military shelling.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the 1921 Tulsa Race Massacre in Oklahoma, why did white mobs—including deputized rioters and private airplanes dropping incendiaries—devastate the thirty-five-block Greenwood neighborhood ("Black Wall Street")?',
    answer: 'Resentment of Greenwood\'s thriving Black banks and businesses erupted after a false arrest',
    distractors: [
      'Greenwood was an impoverished rural tenant camp lacking independent Black businesses',
      'Federal troops ordered Greenwood demolished to construct a national rail terminal',
      'Insurance companies fully reimbursed every Black property owner within one month',
    ],
    rationale: 'Sparked by a false accusation against Dick Rowland and Black veterans defending him at the courthouse, white mobs murdered up to 300 residents and burned over 1,200 homes and businesses—destroying generations of Black wealth while insurers denied claims.',
    wrongReasons: [
      'Greenwood was one of America\'s most prosperous self-contained Black commercial districts, boasting theaters, hospitals, newspapers, and banks.',
      'the destruction was carried out by white mobs and hostile local authorities rather than a federal rail project.',
      'insurance firms invoked "riot exclusion" clauses to deny virtually all Black rebuilding claims, compounding generational loss.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his fiery 1919 sonnet "If We Must Die," Jamaican-born poet Claude McKay wrote, "Like men we\'ll face the murderous, cowardly pack, / Pressed to the wall, dying, but fighting back!" What Black response during Red Summer does this poem capture?',
    answer: 'Militant, dignified armed self-defense by Black veterans and communities against lynch mobs',
    distractors: [
      'Quiet submission urging Black residents to surrender weapons during mob attacks',
      'Nostalgic romantic praise for antebellum southern plantation harmony',
      'Rejection of English poetic forms in favor of wordless orchestral jazz',
    ],
    rationale: 'Using the classic Shakespearean sonnet form to frame Black bravery as universal nobility, McKay captured the fearless "New Negro" spirit of Black veterans defending neighborhoods in Washington, Chicago, and Tulsa.',
    wrongReasons: [
      'McKay explicitly called for courageous collective self-defense rather than passive submission to racist mobs.',
      'the poem confronted contemporary 1919 anti-Black terror with urgent militant dignity rather than plantation nostalgia.',
      'McKay wielded formal Shakespearean sonnet meter and rhyme deliberately to elevate Black resistance.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What prompted Memphis newspaper editor Ida B. Wells in 1892 to launch her lifelong investigative anti-lynching crusade in Southern Horrors and The Red Record?',
    answer: 'A white mob lynched three prosperous friends who ran the rival People\'s Grocery store',
    distractors: [
      'Federal senators hired her to draft the 1896 Plessy v. Ferguson majority opinion',
      'White Memphis merchants invited her to lead the city\'s Jim Crow chamber of commerce',
      'She observed that lynching had already vanished across Tennessee by 1890',
    ],
    rationale: 'When a white mob murdered Thomas Moss, Calvin McDowell, and Will Stewart simply because their Black-owned grocery outcompeted a white store, Wells documented lynching statistics systematically—sparking a boycott and international outcry.',
    wrongReasons: [
      'Wells fiercely opposed Jim Crow and Plessy rather than serving segregated senators.',
      'white Memphis mobs destroyed her Free Speech press office and threatened her life, forcing her into northern exile.',
      'the 1890s witnessed the bloodiest peak of lynchings in U.S. history, which Wells exposed quantitatively.',
    ],
  },
  // Topic 3.7 (3 items)
  {
    unit: 3, topicId: '3.7', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In The Souls of Black Folk (1903), W.E.B. Du Bois famously declared that "the problem of the Twentieth Century is the problem of the color-line" and introduced "double consciousness." What psychological and social insight does double consciousness describe?',
    answer: 'Navigating dual identity as Black and American while holding keen critical "second-sight"',
    distractors: [
      'Complete inability of African Americans to remember any pre-1865 cultural heritage',
      'Eager acceptance of white supremacist definitions of Black intellectual inferiority',
      'Belief that racial barriers existed strictly inside rural cotton towns before 1900',
    ],
    rationale: 'Du Bois captured both the painful strain of measuring oneself through a hostile society\'s racial "veil" and the penetrating moral insight ("second-sight") that allowed Black Americans to see American democracy\'s contradictions clearly.',
    wrongReasons: [
      'Du Bois celebrated rich Black cultural memory—especially sorrow songs—as a priceless gift to American civilization.',
      'double consciousness analyzed the painful conflict caused by racism while passionately affirming Black dignity and genius.',
      'Du Bois framed the "color-line" globally across Asia, Africa, and the Americas throughout the twentieth century.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'For the 1900 Paris Exposition, W.E.B. Du Bois and Atlanta University students created over sixty bold hand-drawn infographics—spiraling bars, colorful maps, and demographic charts—documenting Black progress since emancipation. What disciplinary strategy did these "Du Bois Data Portraits" pioneer?',
    answer: 'Using modern empirical data visualization to dismantle racist pseudo-science globally',
    distractors: [
      'Hiding Black literacy and business growth to avoid attracting European visitors',
      'Reproducing Dunning School caricatures portraying Black poverty as natural destiny',
      'Rejecting sociology in favor of purely fictional adventure novels',
    ],
    rationale: 'Winning a gold medal in Paris, Du Bois\'s pioneering sociological infographics translated census numbers on landownership, literacy, and occupations into striking modernist visuals refuting global racial stereotypes.',
    wrongReasons: [
      'Du Bois showcased soaring post-emancipation Black literacy, property ownership, and entrepreneurship proudly before international audiences.',
      'the charts directly dismantled racist social Darwinism and Dunning School stereotypes with verifiable statistical evidence.',
      'Du Bois pioneered empirical American urban sociology (The Philadelphia Negro, 1899) alongside visual data innovation.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Contrast W.E.B. Du Bois\'s critique in "Of Mr. Booker T. Washington and Others" (1903) with Booker T. Washington\'s 1895 Atlanta Exposition Address. What core disagreement separated their public strategies?',
    answer: 'Washington prioritized vocational self-help; Du Bois demanded voting rights and liberal-arts leadership',
    distractors: [
      'Washington demanded immediate armed revolt while Du Bois urged accepting Jim Crow forever',
      'Both leaders agreed Black students should be barred from studying university humanities',
      'Du Bois opposed establishing Black colleges while Washington funded the Niagara Movement',
    ],
    rationale: 'Washington urged Black Southerners to build economic independence through trades and defer public protest, whereas Du Bois argued economic gains could not survive without the ballot, civil equality, and a broadly educated "Talented Tenth."',
    wrongReasons: [
      'the roles are reversed: Washington counseled public patience and industrial uplift, while Du Bois demanded immediate civic and voting rights.',
      'Du Bois vigorously defended classical university education in philosophy, sciences, and literature for Black leaders.',
      'Du Bois co-founded the Niagara Movement (1905) and NAACP (1909) while supporting premier Black higher education.',
    ],
  },
  // Topic 3.8 (3 items)
  {
    unit: 3, topicId: '3.8', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In her landmark 1892 collection A Voice from the South, scholar Anna Julia Cooper wrote, "Only the BLACK WOMAN can say \'when and where I enter... then and there the whole Negro race enters with me.\'" What foundational principle did Cooper articulate?',
    answer: 'Black women\'s education and leadership are essential to advancing the entire community',
    distractors: [
      'Black women should step back from public schooling until men achieve equality first',
      'Racial uplift depended strictly on wealthy white southern women\'s charitable societies',
      'Higher education in Greek and mathematics was unsuitable for young Black girls',
    ],
    rationale: 'One of the first Black women to earn a PhD (Sorbonne, 1925) and principal of Washington\'s renowned M Street High School, Cooper championed Black women\'s intellectual authority as indispensable to racial and democratic progress.',
    wrongReasons: [
      'Cooper explicitly rejected placing women secondary, insisting Black women stood at the indispensable vanguard of collective uplift.',
      'Cooper critiqued white feminist racism and centered Black women\'s independent moral and intellectual leadership.',
      'Cooper fought fiercely at M Street High School to keep rigorous classical college-prep curricula open to Black youth.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did educator Nannie Helen Burroughs\'s National Training School for Women and Girls (founded 1909 in Washington, D.C.) combine practical self-reliance with uncompromising Black pride?',
    answer: 'Pairing vocational independence ("Bible, Bath, and Broom") with mandatory Black history classes',
    distractors: [
      'Training young women solely to accept unpaid domestic servitude without wages',
      'Banning all discussion of African heritage or Black women\'s suffrage on campus',
      'Relying exclusively on segregationist southern state legislatures for annual budgets',
    ],
    rationale: 'Financed predominantly by small donations from working-class Black Baptist women rather than white philanthropists, Burroughs\'s school taught marketable trades alongside rigorous Black history and political self-respect.',
    wrongReasons: [
      'Burroughs worked to professionalize, unionize, and elevate Black women\'s wages and dignity rather than endorsing unpaid servitude.',
      'every student at Burroughs\'s school was required to pass coursework in African American history.',
      'Burroughs proudly kept her school Black-funded and Black-governed to preserve complete curricular autonomy.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When white suffrage organizers told Black women to march at the back of the 1913 Woman Suffrage Procession in Washington, D.C., how did Ida B. Wells and Alpha Suffrage Club leaders respond?',
    answer: 'Wells stepped boldly into the Illinois delegation mid-march to integrate the parade',
    distractors: [
      'Black suffragists cancelled their voting campaigns permanently across Illinois',
      'Wells agreed willingly to march segregated behind all white state delegations',
      'Black clubwomen joined southern anti-suffrage leagues opposing the 19th Amendment',
    ],
    rationale: 'Refusing segregated relegation, Ida B. Wells emerged from the crowd to join the white Illinois marchers seamlessly—and Delta Sigma Theta sorority women marched proudly as well—insisting suffrage belong equally to Black women.',
    wrongReasons: [
      'Wells founded Chicago\'s pioneering Alpha Suffrage Club, helping elect Chicago\'s first Black alderman in 1915.',
      'Wells publicly refused to accept Jim Crow segregation inside the national suffrage procession.',
      'Black women fought tirelessly for the 19th Amendment and then continued fighting Jim Crow barriers after 1920.',
    ],
  },
  // Topic 3.9 (3 items)
  {
    unit: 3, topicId: '3.9', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Excluded from white banks, insurance companies, and civic clubs under Jim Crow, how did Black organizations—such as the Independent Order of St. Luke under Maggie Lena Walker—sustain community resilience?',
    answer: 'They pooled community savings into Black-owned banks, insurance, newspapers, and mutual aid',
    distractors: [
      'They discouraged Black families from opening savings accounts or owning homes',
      'They waited for Jim Crow state boards to integrate white commercial banks',
      'They banned women from serving as executives or treasurers in Black businesses',
    ],
    rationale: 'Becoming the first Black woman to charter and serve as president of a U.S. bank (St. Luke Penny Savings Bank, Richmond, 1903), Maggie Lena Walker mobilized nickels and dimes from working families into home loans and lasting Black economic power.',
    wrongReasons: [
      'promoting thrift, homeownership, and Black-controlled capital stood directly at the center of Walker\'s St. Luke Penny Savings Bank.',
      'rather than waiting passively for white banks, Black institutions created parallel self-sustaining financial ecosystems.',
      'Black women like Maggie Lena Walker and Madam C.J. Walker pioneered executive business leadership nationwide.',
    ],
  },
  {
    unit: 3, topicId: '3.9', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did entrepreneur Madam C.J. Walker (Sarah Breedlove) train thousands of Black women across the U.S. and Caribbean as independent "Walker Agents" selling her scalp and hair-care products?',
    answer: 'To give Black women financial independence beyond low-wage domestic work and fund civil rights',
    distractors: [
      'To pressure Black women into abandoning education for unpaid rural farm labor',
      'To sell products strictly through segregated white-owned department store chains',
      'To avoid contributing any profits toward anti-lynching drives or HBCU scholarships',
    ],
    rationale: 'Rising from poverty as a washerwoman to become America\'s first self-made female millionaire, Walker empowered over 20,000 Black saleswomen economically while donating generously to the NAACP\'s anti-lynching fund and Black schools.',
    wrongReasons: [
      'Walker\'s beauty-agent model specifically liberated thousands of Black women from exhausting domestic laundry and farm work.',
      'Walker built a direct-sales network of Black women agents, salons, and beauty colleges owned within the community.',
      'Walker hosted annual agent conventions emphasizing philanthropy and gave major gifts to the NAACP, Tuskegee, and Bethune-Cookman.',
    ],
  },
  {
    unit: 3, topicId: '3.9', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Brotherhood of Sleeping Car Porters (founded 1925 under A. Philip Randolph) mark a watershed milestone for Black labor organizing?',
    answer: 'It became the first Black-led union chartered by the AFL, winning a 1937 Pullman contract',
    distractors: [
      'It dissolved within six months after porters voted against collective bargaining',
      'It excluded African American railway workers from union membership until 1965',
      'It refused to support broader civil rights marches or fair-employment activism',
    ],
    rationale: 'Enduring twelve years of fierce Pullman Company retaliation, Randolph and porters like Milton Webster and E.D. Nixon won historic wage and hour gains in 1937—creating an organizational backbone for the 1941 and 1963 Marches on Washington.',
    wrongReasons: [
      'the union persevered for twelve tough years to secure a historic 1937 collective bargaining agreement with the Pullman Company.',
      'the Brotherhood was founded specifically by and for Black sleeping-car porters barred from white rail unions.',
      'Brotherhood veterans—including E.D. Nixon in Montgomery—became premier leaders of the modern Civil Rights Movement.',
    ],
  },
  // Topic 3.10 (3 items)
  {
    unit: 3, topicId: '3.10', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the Second Morrill Act of 1890 accelerate the expansion of public Historically Black Colleges and Universities (HBCUs) across southern and border states?',
    answer: 'It required states using federal land-grant funds to admit Black students or fund Black colleges',
    distractors: [
      'It immediately integrated all southern flagship white universities by autumn 1891',
      'It closed pre-Civil War private Black colleges such as Cheyney and Wilberforce',
      'It restricted HBCU degrees strictly to medieval European languages',
    ],
    rationale: 'Rather than integrating white state schools, seventeen southern and border states created or designated public land-grant HBCUs (such as Florida A&M, North Carolina A&T, and Prairie View A&M)—expanding Black higher education even amid chronic state underfunding.',
    wrongReasons: [
      'southern states chose the "separate land-grant" loophole rather than admitting Black students to white flagship campuses.',
      'private HBCUs such as Cheyney, Wilberforce, Fisk, Howard, and Spelman continued thriving alongside new public land-grant institutions.',
      '1890 land-grant HBCUs broadened training in agriculture, engineering, teaching, and sciences across the South.',
    ],
  },
  {
    unit: 3, topicId: '3.10', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Starting with Alpha Phi Alpha at Cornell (1906) and Alpha Kappa Alpha at Howard (1908), why did Black college students establish the "Divine Nine" Black Greek Letter Organizations (BGLOs)?',
    answer: 'To build lifelong academic support, racial uplift, public service, and civic leadership networks',
    distractors: [
      'To replace university academic classes with purely secret recreational athletic clubs',
      'To bar Black women from forming independent collegiate sororities until 1950',
      'To discourage graduates from entering voting-rights or public-health activism',
    ],
    rationale: 'Facing isolation on predominantly white campuses and mobilizing collective excellence at HBCUs, the nine National Pan-Hellenic Council fraternities and sororities launched mobile health clinics (AKA\'s Mississippi Health Project), voter drives, and scholarships.',
    wrongReasons: [
      'BGLOs fused academic excellence and community uplift—such as public health, literacy, and suffrage—rather than mere campus recreation.',
      'Alpha Kappa Alpha (1908), Delta Sigma Theta (1913), Zeta Phi Beta (1920), and Sigma Gamma Rho (1922) pioneered Black women\'s collegiate leadership early.',
      'BGLO members—including Martin Luther King Jr., Thurgood Marshall, and Fannie Lou Hamer—stood at the forefront of civil rights.',
    ],
  },
  {
    unit: 3, topicId: '3.10', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the 1870s, how did the Fisk Jubilee Singers—mostly formerly enslaved students touring the United States and Europe—simultaneously save Fisk University and transform global music history?',
    answer: 'Concert proceeds funded Jubilee Hall while elevating spirituals into revered concert art',
    distractors: [
      'They abandoned enslaved spirituals completely to perform minstrel comedy songs',
      'They refused to perform outside Nashville so spirituals stayed private',
      'They petitioned European courts to close Fisk University permanently',
    ],
    rationale: 'Facing bankruptcy in 1871, Fisk students toured America and Britain—even singing before Queen Victoria—raising funds to erect iconic Jubilee Hall while proving spirituals were majestic art rather than caricature.',
    wrongReasons: [
      'the Jubilee Singers boldly rejected degrading minstrelsy and presented sacred spirituals with soaring choral dignity.',
      'their international tours across America and Europe introduced African American spirituals to millions worldwide.',
      'the tour was launched expressly to save financially struggling Fisk University and build permanent brick Jubilee Hall.',
    ],
  },
  // Topic 3.11 (3 items)
  {
    unit: 3, topicId: '3.11', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In his landmark 1925 anthology The New Negro, how did philosopher Alain Locke describe the cultural transformation unfolding in Harlem and urban Black America?',
    answer: 'A confident self-defined Black renaissance uniting modern art, pride, and diaspora heritage',
    distractors: [
      'A passive rural retreat urging Black writers to stop publishing in northern magazines',
      'An effort to erase African visual motifs in favor of Victorian plantation nostalgia',
      'A short-lived government welfare program ending immediately in 1926',
    ],
    rationale: 'Locke celebrated the "New Negro" shedding imposed stereotypes—bringing together Southern migrants, Afro-Caribbean intellectuals, poets, painters (Aaron Douglas), and musicians to forge assertive Black modernism.',
    wrongReasons: [
      'the New Negro Renaissance thrived in vibrant urban print journals like The Crisis, Opportunity, and Survey Graphic.',
      'artists like Aaron Douglas and Meta Vaux Warrick Fuller actively drew on African sculptural geometry and heritage.',
      'it was a grassroots Black artistic and intellectual blossoming rather than a brief federal welfare program.',
    ],
  },
  {
    unit: 3, topicId: '3.11', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In visual murals such as Aspects of Negro Life (1934), how did Harlem Renaissance painter Aaron Douglas blend modern European aesthetics with African diaspora heritage?',
    answer: 'Fusing angular African mask silhouettes and jazz rhythms with concentric Art Deco light waves',
    distractors: [
      'Copying glossy photographic portraits of white European aristocrats faithfully',
      'Rejecting human figures completely to paint blank white minimalist canvases',
      'Painting humorous minstrel caricatures for segregated vaudeville posters',
    ],
    rationale: 'Pioneering a signature modernist style, Douglas layered flat angular silhouettes recalling West African sculpture across glowing concentric circles evoking jazz soundwaves to narrate Black history from Africa through emancipation to Harlem.',
    wrongReasons: [
      'Douglas crafted bold flattened modernist silhouettes celebrating Black labor, music, and African memory rather than European aristocrats.',
      'expressive stylized Black figures—musicians, dancers, workers, and leaders—anchor every panel of Aspects of Negro Life.',
      'Douglas explicitly dismantled degrading minstrel caricature by rendering Black bodies with monumental geometric grace.',
    ],
  },
  {
    unit: 3, topicId: '3.11', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'What vibrant internal debate divided W.E.B. Du Bois and younger Harlem Renaissance writers like Langston Hughes and Zora Neale Hurston during the late 1920s?',
    answer: 'Whether Black art should serve explicit political "propaganda" or unvarnished vernacular truth',
    distractors: [
      'Whether Black Americans deserved constitutional voting rights in northern cities',
      'Whether Harlem theaters should allow jazz musicians to perform live music',
      'Whether enslaved spirituals had any historical ties to African traditions',
    ],
    rationale: 'In "Criteria of Negro Art" (1926), Du Bois declared "all art is propaganda" for racial justice, while younger Fire!! editors Hughes, Hurston, and Wallace Thurman championed artistic freedom to depict everyday working-class joy and complexity.',
    wrongReasons: [
      'every Harlem Renaissance writer supported full Black voting and civil equality without debate.',
      'jazz, blues, and theater flourished across Harlem—the disagreement concerned literary respectability versus raw folk authenticity.',
      'both Du Bois and Hurston revered spirituals and African cultural retentions deeply.',
    ],
  },
  // Topic 3.12 (3 items)
  {
    unit: 3, topicId: '3.12', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did Harlem studio photographer James Van Der Zee use lighting, backdrop props, and retouching during the 1920s and 1930s to advance New Negro social change?',
    answer: 'Staging dignified, prosperous portraits of Black families, brides, and veterans refuting racist tropes',
    distractors: [
      'Photographing exclusively destitute rural cabins to win white charitable pity',
      'Refusing to photograph working-class Harlemites, weddings, or Marcus Garvey parades',
      'Destroying photo negatives so Black communities lacked visual family archives',
    ],
    rationale: 'From glamorous couple portraits like Couple in Raccoon Coats (1932) to uniformed Harlem Hellfighters and UNIA parades, Van Der Zee\'s studio gave Black New Yorkers self-authored visual proof of beauty, joy, and modern citizenship.',
    wrongReasons: [
      'Van Der Zee intentionally countered poverty-only and racist caricature tropes by capturing Harlem\'s vibrant pride and elegance.',
      'he photographed the full rich sweep of Harlem—brides, families, church choirs, athletes, and Marcus Garvey\'s massive UNIA processions.',
      'Van Der Zee preserved tens of thousands of negatives creating one of the twentieth century\'s premier visual archives of Black urban life.',
    ],
  },
  {
    unit: 3, topicId: '3.12', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare Frederick Douglass\'s nineteenth-century advocacy for photography with James Van Der Zee\'s 1920s Harlem portraits. What unbroken continuity links their visual strategy across seventy years?',
    answer: 'Both harnessed controlled photographic portraiture to assert Black humanity against media bias',
    distractors: [
      'Both rejected studio posing in favor of candid unposed street photojournalism only',
      'Both worked exclusively for white federal agencies documenting cotton harvests',
      'Both argued visual arts mattered less than European classical Latin poetry',
    ],
    rationale: 'Across emancipation and the Harlem Renaissance, Black leaders and photographers intentionally used composed studio portraiture to reclaim visual authorship from racist cartoons and sensational press imagery.',
    wrongReasons: [
      'both Douglass and Van Der Zee deliberately embraced composed, dignified studio portraiture to shape public perception.',
      'both operated independently within Black abolitionist and Harlem community institutions rather than white federal farm agencies.',
      'Douglass delivered celebrated lectures elevating photography as a premier democratic force for social justice.',
    ],
  },
  {
    unit: 3, topicId: '3.12', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Farm Security Administration photographer Gordon Parks later build on the tradition of socially conscious Black photography in iconic 1942 images such as American Gothic, Washington, D.C.?',
    answer: 'Pairing cleaning woman Ella Watson with a mop and U.S. flag exposed everyday capital racism',
    distractors: [
      'Celebrating segregated federal offices as models of equal economic opportunity',
      'Using soft pastel retouching to hide the reality of Ella Watson\'s custodial labor',
      'Avoiding American national symbols completely to paint abstract nature scenes',
    ],
    rationale: 'Deliberately echoing Grant Wood\'s famous painting while posing federal charwoman Ella Watson stoically with broom and mop before the American flag, Parks wielded his camera as his self-described "weapon of choice" against Jim Crow.',
    wrongReasons: [
      'Parks\'s biting visual irony exposed glaring hypocrisy between American democratic symbols and segregated Washington workplaces.',
      'Parks photographed Watson\'s dignified unretouched realism directly inside her workplace rather than masking her labor.',
      'positioning the American flag prominently behind Watson was the exact visual anchor of Parks\'s quiet indictment.',
    ],
  },
  // Topic 3.13 (3 items)
  {
    unit: 3, topicId: '3.13', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In his famous 1925 poem "Heritage," Harlem Renaissance poet Countee Cullen repeats the haunting question "What is Africa to me?" What nuanced diasporic tension does Cullen explore?',
    answer: 'Longing for ancestral roots alongside lived American Christian identity',
    distractors: [
      'Complete denial that African Americans share any historical link to Africa',
      'Literal eyewitness journalism written after living forty years inside Timbuktu',
      'Hostile mockery rejecting African landscapes, history, and artistic dignity',
    ],
    rationale: 'Cullen probes both magnetic imaginative pull toward an ancestral homeland known only through books and the poignant gap created by centuries of forced separation and American upbringing.',
    wrongReasons: [
      'Cullen wrestles deeply and emotionally with ancestral memory rather than dismissing African ties.',
      'like most 1920s Harlem writers, Cullen imagined Africa from afar through literature, music, and art rather than lifelong residence there.',
      'the poem conveys reverence, awe, and poignant yearning rather than hostility toward African heritage.',
    ],
  },
  {
    unit: 3, topicId: '3.13', practiceId: 'AAS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare Langston Hughes\'s 1921 poem "The Negro Speaks of Rivers" (linking the Euphrates, Congo, Nile, and Mississippi) with Countee Cullen\'s "Heritage." How does Hughes envision Africa differently?',
    answer: 'Hughes claims unbroken timeless spiritual kinship spanning ancient Nile civilizations to America',
    distractors: [
      'Hughes rejects ancient Egyptian and Congo history as irrelevant to modern Black youth',
      'Hughes writes strictly in Latin hexameter ignoring American rivers like the Mississippi',
      'Cullen emphasizes joyful easy certainty while Hughes denies any connection to America',
    ],
    rationale: 'Written at age nineteen on a train crossing the Mississippi, Hughes\'s free-verse anthem binds ancient Nile pyramids and Congo waters directly into Black American soul—offering serene ancestral continuity compared with Cullen\'s conflicted questioning.',
    wrongReasons: [
      'Hughes proudly names bathing in the Euphrates, building beside the Congo, and raising pyramids above the Nile.',
      'Hughes uses flowing Whitmanesque free verse weaving the Mississippi directly into global diaspora river memory.',
      'it is Cullen who dramatizes conflicted questioning ("What is Africa to me?"), while Hughes affirms deep unbroken spiritual continuity.',
    ],
  },
  {
    unit: 3, topicId: '3.13', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In poems such as "Sonnet to a Negro in Harlem" and "Poem," how did young Harlem Renaissance poet Helene Johnson broaden literary portrayals of Black identity?',
    answer: 'Blending proud African-rooted majesty with bold vibrant 1920s Harlem slang and urban confidence',
    distractors: [
      'Urging young Black Harlem residents to speak only formal nineteenth-century British prose',
      'Excluding urban street life from poetry to describe strictly European pastoral meadows',
      'Endorsing racial accommodation to avoid challenging white literary critics',
    ],
    rationale: 'Johnson celebrated unapologetic urban Black swagger ("gee, boy, when you sing") alongside regal ancestral poise—capturing young Black women\'s modern vitality during the New Negro era.',
    wrongReasons: [
      'Johnson boldly fused crisp poetic craft with playful contemporary Harlem vernacular slang.',
      'her vivid portraits centered proudly on bustling Harlem streets, music, and proud Black youth.',
      'her confident celebratory tone directly defied racist stereotypes and Victorian deference.',
    ],
  },
  // Topic 3.14 (3 items)
  {
    unit: 3, topicId: '3.14', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the 1921 Broadway musical Shuffle Along—written, composed, and performed by an all-Black creative team including Noble Sissle and Eubie Blake—transform American theater?',
    answer: 'It brought sophisticated jazz choreography and serious Black romance to Broadway stages',
    distractors: [
      'It banned syncopated jazz rhythms in favor of silent European mime dramas',
      'It barred Black women performers such as Florence Mills and Josephine Baker from casts',
      'It closed after two nights without influencing later Harlem musicals or dance',
    ],
    rationale: 'Running over 500 performances and launching stars like Josephine Baker, Paul Robeson, and Florence Mills, Shuffle Along broke Broadway\'s racial barriers, normalized Black orchestra seats, and popularized vibrant jazz theater nationwide.',
    wrongReasons: [
      'Eubie Blake\'s infectious jazz score ("I\'m Just Wild About Harry") and dynamic tap choreography became Broadway sensations.',
      'Shuffle Along catapulted groundbreaking Black women performers like Florence Mills, Adelaide Hall, and Josephine Baker to fame.',
      'its massive box-office triumph sparked a decade-long surge of Black musicals and reshaped American musical theater.',
    ],
  },
  {
    unit: 3, topicId: '3.14', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In 1933, composer Florence Price achieved a historic classical music milestone when the Chicago Symphony Orchestra premiered her Symphony No. 1 in E minor. How did Price weave Black heritage into symphonic form?',
    answer: 'Integrating spiritual melodies and West African juba dance rhythms into European orchestration',
    distractors: [
      'Eliminating all syncopation and folk idioms to copy German baroque harpsichords',
      'Refusing to compose orchestral music in protest against symphony concert halls',
      'Recording solely improvised electric guitar blues tracks in southern barns',
    ],
    rationale: 'The first Black woman to have a symphony performed by a major U.S. orchestra, Price honored Antonin Dvorak\'s call for American national music by uniting classical symphonic mastery with spirituals and plantation juba rhythms.',
    wrongReasons: [
      'Price proudly centered the syncopated Juba dance in her third movement and pentatonic spiritual inflections throughout.',
      'Price composed over 300 concert works—symphonies, concertos, and art songs—breaking racial and gender barriers in classical music.',
      'her signature achievement lay in orchestral symphonic composition rather than electric barn blues.',
    ],
  },
  {
    unit: 3, topicId: '3.14', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When D.W. Griffith\'s racist 1915 blockbuster The Birth of a Nation glorified the Ku Klux Klan, how did pioneering Black independent filmmaker Oscar Micheaux respond in his 1920 silent feature Within Our Gates?',
    answer: 'He filmed an unflinching counter-narrative exposing lynching, Jim Crow, and Black uplift',
    distractors: [
      'He copied Griffith\'s racist plantation stereotypes to win white southern distributors',
      'He abandoned motion pictures entirely to run a segregationist newspaper',
      'He depicted Reconstruction solely as violent failure caused by Black educators',
    ],
    rationale: 'Directing over forty independent "race films" for Black theater circuits, Micheaux used Within Our Gates to center an educated Black woman fundraising for a southern school while exposing brutal white mob violence directly.',
    wrongReasons: [
      'Micheaux created Within Our Gates explicitly to dismantle Griffith\'s white supremacist lies on screen.',
      'he pioneered independent Black cinema across both silent and sound eras for three decades.',
      'Micheaux celebrated Black educational uplift, resilience, and courageous dignity in direct opposition to Griffith.',
    ],
  },
  // Topic 3.15 (3 items)
  {
    unit: 3, topicId: '3.15', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did Harvard-trained historian Carter G. Woodson found the Association for the Study of Negro Life and History (ASALH) in 1915 and publish The Journal of Negro History?',
    answer: 'To build a rigorous peer-reviewed scholarly archive countering racist omissions in U.S. education',
    distractors: [
      'To replace university historical research with unverified oral rumors lacking citations',
      'To argue African history held zero connection to African American culture',
      'To limit Black historical reading strictly to private white research universities',
    ],
    rationale: 'Known as the "Father of Black History," Woodson created ASALH, scholarly journals, textbooks, and Negro History Week (1926) so teachers, schoolchildren, and scholars possessed documented truth refuting white supremacist curricula.',
    wrongReasons: [
      'The Journal of Negro History enforced strict archival citations and academic rigor respected nationwide.',
      'Woodson\'s textbooks (such as The Negro in Our History) explicitly connected African civilizations directly to diaspora history.',
      'Woodson partnered directly with Black public school teachers, churches, and women\'s clubs to reach everyday families.',
    ],
  },
  {
    unit: 3, topicId: '3.15', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his influential 1933 book The Mis-Education of the Negro, what structural critique did Carter G. Woodson level against mainstream American schooling?',
    answer: 'Eurocentric curricula trained Black students to doubt their own heritage and serve others\' interests',
    distractors: [
      'Too many American public schools taught mandatory African history courses in 1930',
      'Black students should stop attending college or learning professional trades altogether',
      'Reading history books had no impact on Black self-determination or economic power',
    ],
    rationale: 'Woodson argued that education erasing African and African American achievements mentally colonized Black youth—calling for culturally grounded education that inspired entrepreneurship, civic pride, and independent leadership.',
    wrongReasons: [
      '1930s mainstream U.S. textbooks overwhelmingly omitted or demeaned Black history rather than teaching African heritage.',
      'Woodson passionately championed higher education and practical excellence—specifically transforming its cultural purpose.',
      'Woodson insisted historical self-knowledge was the essential catalyst for economic and political liberation.',
    ],
  },
  {
    unit: 3, topicId: '3.15', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Puerto Rican-born Afro-Latino bibliophile Arturo Alfonso Schomburg contribute to the institutional foundation of Black History Education and African American Studies?',
    answer: 'He amassed over 10,000 global diaspora books and artifacts forming Harlem\'s premier archive',
    distractors: [
      'He argued Afro-Latino and Caribbean writers belonged outside African American archives',
      'He restricted access to his rare book collection strictly to private European monarchs',
      'He destroyed nineteenth-century slave narratives to focus solely on modern jazz',
    ],
    rationale: 'Driven after a childhood teacher claimed Black people had no history, Schomburg collected rare global manuscripts, art, and books—purchased by the New York Public Library in 1926 to anchor today\'s world-famous Schomburg Center.',
    wrongReasons: [
      'as an Afro-Puerto Rican scholar, Schomburg deliberately unified African, Caribbean, Latin American, and U.S. Black archives.',
      'Schomburg ensured his priceless collection entered Harlem\'s public library free for every student, artist, and citizen.',
      'rare abolitionist tracts, Juan Latino\'s poetry, and global diaspora books stood at the core of Schomburg\'s library.',
    ],
  },
  // Topic 3.16 (3 items)
  {
    unit: 3, topicId: '3.16', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Between 1910 and 1970, over six million Black Southerners moved north and west in the Great Migration. Which pair of "push" and "pull" factors drove the initial World War I surge (1916-1920)?',
    answer: 'Jim Crow terror and boll weevil crop ruin pushed; wartime northern factory shortages pulled',
    distractors: [
      'Complete northern abolition of housing segregation pushed; southern oil booms pulled',
      'Federal laws deported southern sharecroppers northward; European farms pulled them',
      'Collapse of northern steel mills pushed; expansion of southern poll taxes pulled',
    ],
    rationale: 'WWI cut off European immigration just as northern meatpacking, steel, and auto plants expanded desperately—pulling Black Southerners fleeing lynching, disenfranchisement, and boll weevil cotton devastation.',
    wrongReasons: [
      'northern cities enforced restrictive covenants and segregation rather than abolishing housing discrimination.',
      'the Great Migration was a courageous grassroots voluntary movement of Black families, not federal deportation.',
      'booming northern industrial labor demand pulled migrants northward away from southern disenfranchisement.',
    ],
  },
  {
    unit: 3, topicId: '3.16', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his iconic sixty-panel Migration Series (1940-1941), painter Jacob Lawrence paired bold geometric tempera panels with stark one-line captions showing crowded rail stations, southern lynchings, and northern housing riots. How did this migration reshape U.S. national politics?',
    answer: 'Growing northern Black voting blocs gained leverage to press federal civil rights action',
    distractors: [
      'Black migrants lost all ability to cast votes in Chicago, Detroit, and Harlem',
      'Migration immediately eliminated racial wealth gaps across northern industrial suburbs',
      'Southern states repealed Jim Crow voting tests voluntarily in 1920 to keep workers',
    ],
    rationale: 'Because Black citizens could vote without Jim Crow poll taxes in northern and western swing states, urban Black constituencies elected Congressman Oscar De Priest (1928) and helped realign national party politics toward civil rights.',
    wrongReasons: [
      'unlike the disenfranchised Jim Crow South, northern urban migrants voted actively and built formidable political influence.',
      'northern restrictive covenants, redlining, and job ceilings perpetuated severe racial economic disparities.',
      'southern states clung fiercely to Jim Crow disenfranchisement until the federal Voting Rights Act of 1965.',
    ],
  },
  {
    unit: 3, topicId: '3.16', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the Second Great Migration (1940-1970) differ geographically and economically from the First Great Migration (1910-1940)?',
    answer: 'It drew larger numbers toward West Coast defense hubs like Los Angeles and Oakland',
    distractors: [
      'It reversed direction completely so virtually all Black migrants returned to cotton farms',
      'It involved strictly single rural farmers moving only into small Maine coastal towns',
      'It ended Black cultural influence on urban music such as blues, gospel, and R&B',
    ],
    rationale: 'Sparked by WWII shipyard and aircraft jobs, the Second Great Migration moved roughly five million Black people—expanding major Black communities in California, Seattle, and Phoenix alongside Chicago, Detroit, and New York.',
    wrongReasons: [
      'while a later reverse migration grew after 1970, the 1940-1970 wave remained overwhelmingly outward from the South to industrial cities.',
      'millions of families—including skilled urban Southerners—settled in major western and northern metropolises.',
      'migrants carried southern gospel and Delta blues directly into electric Chicago blues, Detroit Motown, and Los Angeles jazz.',
    ],
  },
  // Topic 3.17 (3 items)
  {
    unit: 3, topicId: '3.17', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Between 1900 and 1930, over 140,000 Afro-Caribbean immigrants—principally from Jamaica, Barbados, Cuba, and Panama Canal work sites—migrated to New York, Boston, and Florida. How did their arrival reshape Black American communities?',
    answer: 'They enriched Black neighborhoods with anticolonial radicalism, businesses, and cultural diversity',
    distractors: [
      'They integrated immediately into white suburbs while avoiding Harlem entirely',
      'They erased African American church and blues traditions across New York',
      'Federal laws gave Caribbean immigrants immediate exemption from U.S. Jim Crow rules',
    ],
    rationale: 'Figures such as Marcus Garvey, Claude McKay, Arturo Schomburg, and Hubert Harrison infused Harlem with global anticolonial solidarity, entrepreneurship, and vibrant linguistic, religious, and culinary diversity.',
    wrongReasons: [
      'U.S. racial segregation channeled Afro-Caribbean newcomers directly into Black urban centers like Harlem and Brooklyn.',
      'Afro-Caribbean and U.S.-born Black residents blended cultures dynamically—from poetry and journalism to later hip-hop.',
      'U.S. racial laws subjected Black Caribbean immigrants to the same Jim Crow color line faced by U.S.-born African Americans.',
    ],
  },
  {
    unit: 3, topicId: '3.17', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did many Afro-Caribbean immigrants arriving in early twentieth-century New York experience a jarring shock regarding racial classification compared with Jamaica or Barbados?',
    answer: 'U.S. binary Jim Crow lumped all African-descended people together regardless of class or shade',
    distractors: [
      'Because Caribbean colonies had already achieved complete racial equality without class divisions',
      'Because New York City outlawed all Black residents from riding public subways',
      'Because Caribbean immigrants spoke exclusively ancient Latin rather than English or Spanish',
    ],
    rationale: 'Coming from majority-Black islands with stratified color-and-class hierarchies where educated Black professionals held civil-service roles, newcomers encountered rigid U.S. Jim Crow exclusion—often fueling fierce shared Black political solidarity.',
    wrongReasons: [
      'British and Spanish Caribbean colonies maintained sharp colonial racial and class hierarchies, though structured differently from U.S. Jim Crow.',
      'New York subways were not legally segregated like southern railcars, though housing, jobs, and social life enforced stark racial barriers.',
      'most early Caribbean migrants spoke English, Spanish, or French Creole alongside vibrant island patois.',
    ],
  },
  {
    unit: 3, topicId: '3.17', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the U.S. Immigration Act of 1924 (Johnson-Reed Act) affect Afro-Caribbean migration flows compared with the later Immigration and Nationality Act of 1965?',
    answer: 'The 1924 quota restrictions slowed British Caribbean entry until 1965 reopened global Black migration',
    distractors: [
      'The 1924 Act actively recruited one million African immigrants into southern farms',
      'The 1965 Act permanently banned all Caribbean and African nationals from U.S. visas',
      'Neither federal immigration statute had any measurable effect on foreign-born Black demographics',
    ],
    rationale: 'Strict 1924 national-origin quotas curtailed British West Indian immigration sharply for four decades until the civil-rights-era 1965 Immigration Act abolished racial quotas, sparking massive late-20th-century Caribbean and African immigration.',
    wrongReasons: [
      'the 1924 Johnson-Reed Act was designed explicitly to slash non-Northern European immigration, including British Caribbean colonies.',
      'the 1965 Hart-Celler Act repealed racist national quotas and opened historic family and skilled immigration from Africa and the Caribbean.',
      'census data shows foreign-born Black U.S. residents surged dramatically following the 1965 statutory reform.',
    ],
  },
  // Topic 3.18 (3 items)
  {
    unit: 3, topicId: '3.18', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Founded in Jamaica in 1914 and expanding dramatically from Harlem across over forty countries by 1920, what core vision drove Marcus Garvey\'s Universal Negro Improvement Association (UNIA)?',
    answer: 'Global Pan-African unity, racial pride, Black-owned enterprise, and African liberation from colonialism',
    distractors: [
      'Gradual racial assimilation led exclusively by white northern philanthropic trustees',
      'Supporting European colonial empires in Africa to expand British rail lines',
      'Dissolving Black-owned newspapers and ships to rely solely on white corporations',
    ],
    rationale: 'Through its motto "One God! One Aim! One Destiny!", the red-black-and-green Pan-African flag, Negro World newspaper, and Black Star Line shipping company, the UNIA built the largest mass Black movement in modern history.',
    wrongReasons: [
      'Garvey fiercely championed Black economic and political self-reliance free from white paternalist control.',
      'the UNIA declared "Africa for the Africans" demanding an end to European imperial rule across the continent.',
      'UNIA funded Black-owned groceries, laundries, publishing houses, and the Black Star Line steamship venture.',
    ],
  },
  {
    unit: 3, topicId: '3.18', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did women leaders—including Amy Ashwood Garvey, Amy Jacques Garvey, and Henrietta Vinton Davis—shape the daily organization and global reach of the UNIA?',
    answer: 'They edited Negro World\'s women\'s pages, organized Black Cross Nurses, and led international branches',
    distractors: [
      'UNIA bylaws prohibited women from holding leadership offices or addressing conventions',
      'Women participated strictly as silent spectators barred from parades or publishing',
      'Amy Jacques Garvey opposed Pan-Africanism and campaigned to shut down UNIA',
    ],
    rationale: 'While UNIA\'s formal structure paired male and female titles, women formed the movement\'s indispensable backbone—editing Negro World, directing Black Cross Nurses, sustaining chapters after Garvey\'s 1925 imprisonment, and advancing Black women\'s global solidarity.',
    wrongReasons: [
      'UNIA explicitly mandated female leadership posts (Lady Presidents, Black Cross Nurses, international officers) alongside men.',
      'uniformed Black Cross Nurses and women speakers were iconic centerpieces of massive Harlem UNIA parades.',
      'Amy Jacques Garvey edited Garvey\'s Philosophy and Opinions and led UNIA publicity tirelessly during his imprisonment.',
    ],
  },
  {
    unit: 3, topicId: '3.18', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Even after federal mail-fraud prosecution and Garvey\'s 1927 deportation weakened the UNIA organizationally, how did Garveyism leave a lasting imprint on twentieth-century Black movements?',
    answer: 'Its red-black-green flag, self-reliance ethos, and Pan-Africanism inspired Malcolm X and African leaders',
    distractors: [
      'Subsequent Black leaders rejected the Pan-African flag and African independence completely',
      'Ghana\'s Kwame Nkrumah criticized Garvey\'s writings as irrelevant to anticolonialism',
      'Black Power activists in the 1960s abandoned all concepts of Black pride and autonomy',
    ],
    rationale: 'Malcolm X\'s parents were devoted UNIA organizers, Kwame Nkrumah credited Garvey\'s philosophy with inspiring Ghana\'s Black Star independence flag, and 1960s Black Power adopted UNIA\'s red, black, and green liberation banner.',
    wrongReasons: [
      'the UNIA red, black, and green flag became the enduring global emblem of Pan-African and Black Power pride.',
      'Ghana\'s first president Kwame Nkrumah explicitly named his national shipping line the Black Star Line in direct tribute to Garvey.',
      '1960s Black Power drew directly on Garveyite racial pride, economic autonomy, and diasporic consciousness.',
    ],
  },
];

module.exports = { APAAS_ITEMS_U3 };

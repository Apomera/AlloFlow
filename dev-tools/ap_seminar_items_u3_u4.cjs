#!/usr/bin/env node
'use strict';

// 80 Original AP Seminar Items: Unit 3 EMP (40 items: 3.1=14, 3.2=13, 3.3=13) & Unit 4 SYN (40 items: 4.1=14, 4.2=13, 4.3=13).
// 100% original mini-excerpts, CRAAP/RAVENS audits, fallacy checks, synthesis passages, and citation-ethics scenarios.

const SEMINAR_ITEMS_U3_U4 = [
  // ===================== UNIT 3: EVALUATE MULTIPLE PERSPECTIVES (40 items) =====================
  // Topic 3.1 (14 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Two stakeholder groups debate extending nighttime airport flight curfews: nearby residents cite pediatric sleep-disruption studies, while regional freight carriers cite perishable medical-cargo delays. What core value tension divides them?',
    answer: 'Neighborhood public health versus regional logistics continuity',
    distractors: [
      'Historical aviation preservation versus pilot uniform design standards',
      'Commercial passenger ticket discounts versus airport parking garage lighting',
      'International maritime shipping treaties versus domestic rail maintenance',
    ],
    rationale: 'Both groups offer legitimate evidence anchored in competing priorities: residents prioritize local nighttime health and sleep, while freight operators prioritize time-critical regional supply chains.',
    wrongReasons: [
      'Neither stakeholder raises historical aviation preservation or pilot uniform styling in the dispute.',
      'Ticket pricing and garage lighting are unrelated to overnight freight curfews and sleep disruption.',
      'Maritime treaties and domestic railways fall completely outside airport noise-curfew debates.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a debate over state tuition-free community college, a labor economist notes higher completion among low-income students, while a state budget director warns of funding cuts to four-year public universities. Where might these perspectives CONVERGE?',
    answer: 'Both seek sustainable public funding models that maximize degree completion per tax dollar',
    distractors: [
      'Both agree that four-year public universities should be closed to fund community colleges',
      'Both deny that state tax revenues have any budgetary limit during recessions',
      'Both oppose tracking college graduation rates or student earnings outcomes',
    ],
    rationale: 'Identifying shared convergence — maximizing equitable student completion within finite public budgets — enables nuanced hybrid solutions (such as last-dollar need-based grants) instead of rigid polarization.',
    wrongReasons: [
      'The budget director specifically wants to protect four-year university funding rather than closing campuses.',
      'The budget director explicitly highlights finite revenue trade-offs rather than ignoring limits.',
      'Both economists and fiscal officers rely heavily on completion and earnings metrics.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student researching automated warehouse robotics includes perspectives from tech executives, robotics engineers, and venture-capital investors. Which major stakeholder perspective is glaringly absent?',
    answer: 'Warehouse workers and labor-safety representatives affected by job redesign and pace monitoring',
    distractors: [
      'Additional venture-capital firms backing identical warehouse automation startups',
      'Software marketing consultants promoting faster parcel-sorting conveyor belts',
      'Corporate real-estate developers building larger automated logistics centers',
    ],
    rationale: 'Executives, engineers, and investors all represent capital and technical supply sides; omitting frontline workers and safety advocates creates a severe blind spot in perspective evaluation.',
    wrongReasons: [
      'Adding more venture-capital investors duplicates an already represented investor perspective.',
      'Marketing consultants reinforce the exact same commercial pro-automation viewpoint.',
      'Industrial real-estate developers align with the same corporate expansion perspective.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Agricultural hydrologists stress that drip irrigation saves 35% more groundwater per acre than flood irrigation. Yet rural water-district elders warn that ditch seepage from traditional flood canals recharges community drinking wells downstream." What does juxtaposing these perspectives reveal?',
    answer: 'An engineering efficiency gain at one farm scale can trigger unintended hydrological trade-offs downstream',
    distractors: [
      'Hydrologists and community elders agree that flood irrigation should be banned immediately',
      'Groundwater aquifers never interact with surface agricultural canals or wells',
      'Drip irrigation uses 35% more water per acre than open-ditch flooding',
    ],
    rationale: 'Placing scientific efficiency data alongside local ecological knowledge exposes a real watershed trade-off — saving water on one parcel may reduce return-flow recharge for downstream wells.',
    wrongReasons: [
      'Community elders specifically caution against abandoning flood canals without addressing well recharge.',
      'The elders\' warning hinges precisely on physical seepage connecting canals to community aquifers.',
      'The hydrologists explicitly report drip irrigation saves 35% MORE water, not uses more.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why does AP Seminar treat "corroboration" (two scholars agreeing) as distinct from "multiple perspectives"?',
    answer: 'Corroboration verifies reliability; multiple perspectives examine genuinely distinct stakeholder stances',
    distractors: [
      'Corroboration is forbidden in the IWA because every scholar must disagree with every other scholar',
      'Multiple perspectives means inventing fictional quotes whenever published scholars agree',
      'Corroboration applies only to historical dates while multiple perspectives applies only to art',
    ],
    rationale: 'Strong research uses BOTH: corroborating key facts across independent experts while also comparing genuinely contrasting stakeholder priorities, frameworks, and interpretations.',
    wrongReasons: [
      'Corroborating empirical data across independent studies strengthens credibility and is highly encouraged.',
      'All AP Seminar perspectives must come from authentic attributed sources, never fabricated quotes.',
      'Both corroboration and multi-perspective comparison operate across every discipline and lens.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In debates over open-access scientific publishing, university libraries favor free public readership while scholarly societies warn that shifting to author-pays fees shuts out underfunded researchers. What structural tension appears?',
    answer: 'Removing reader paywalls can inadvertently shift financial barriers onto low-budget authors',
    distractors: [
      'University libraries oppose letting researchers publish peer-reviewed studies online',
      'Scholarly societies believe scientific journals should remain printed strictly on paper',
      'Author-pays fees make publishing completely free for every underfunded university lab',
    ],
    rationale: 'Comparing library and scholarly-society viewpoints reveals a classic cost-shifting dilemma: eliminating reader barriers via article-processing charges creates new author equity barriers.',
    wrongReasons: [
      'Libraries champion open digital readership rather than opposing online publication.',
      'The societies\' concern is financial equity for underfunded authors, not paper versus digital format.',
      'Author-pays fees impose upfront charges on researchers, creating the exact barrier societies warn about.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When mapping stakeholder perspectives on banning non-compete employment clauses, which pair best captures opposing economic incentives?',
    answer: 'Early-career workers seeking job mobility versus firms protecting specialized training investments',
    distractors: [
      'Two human-resources consultants reading identical summaries of federal labor law',
      'High-school biology teachers versus municipal water-treatment plant chemists',
      'Retired librarians versus commercial airline baggage handlers',
    ],
    rationale: 'Worker mobility/wage competition versus employer incentives to invest in proprietary training captures the central economic trade-off debated by labor economists and legal scholars.',
    wrongReasons: [
      'Two consultants reading the exact same summary provide no opposing stakeholder incentives.',
      'Biology teachers and water chemists have no direct competing stake in corporate non-compete disputes.',
      'Retired librarians and baggage handlers do not frame the core training-versus-mobility debate.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A coastal city debates building a $400M storm-surge seawall. Engineers model 50-year property protection, ecological biologists warn of lost estuary nurseries, and inland taxpayers question subsidizing beachfront homes. How should an AP Seminar writer synthesize these three views?',
    answer: 'Weigh engineering protection alongside ecological loss and fiscal equity to assess hybrid options',
    distractors: [
      'Ignore the biologists and taxpayers so the paper reads smoothly as an engineering brochure',
      'Declare all three groups equally wrong and refuse to state any conclusion',
      'Present three separate summaries without ever comparing their conflicting criteria',
    ],
    rationale: 'High-scoring evaluation places competing criteria (flood engineering, ecological damage, taxpayer equity) in direct dialogue to test whether living shorelines or tiered assessments resolve the tension.',
    wrongReasons: [
      'Omitting major stakeholders produces a one-sided advocacy piece rather than rigorous AP Seminar inquiry.',
      'Refusing to evaluate or take a qualified position weakens both the TMP and IWA.',
      'Listing three isolated summaries without comparing criteria misses true perspective evaluation.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'How can cultural context shape two communities\' differing perspectives on genetic ancestry testing?',
    answer: 'Historical experiences with medical exploitation and definitions of kinship shape trust and meaning differently',
    distractors: [
      'DNA base-pair chemistry operates under different molecular rules across geographic regions',
      'Cultural context eliminates any ethical questions regarding informed biometric consent',
      'Ancestry testing companies prohibit customers outside North America from reading reports',
    ],
    rationale: 'While DNA sequencing biochemistry is uniform, historical trauma, privacy norms, and cultural definitions of belonging profoundly shape how communities evaluate genetic testing.',
    wrongReasons: [
      'DNA biochemistry is biologically identical across human populations worldwide.',
      'Cultural context heightens rather than eliminates ethical scrutiny of biometric consent.',
      'Divergent community attitudes stem from lived history and kinship norms, not report bans.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Pediatricians emphasize that banning youth tackle football lowers concussion incidence, while rural athletic directors stress that small towns lack funds to staff alternative fall sports and rely on football gate receipts to fund girls\' volleyball and track." What makes this conflict genuinely complex?',
    answer: 'Concussion prevention collides with athletic budget dependence in under-resourced districts',
    distractors: [
      'Pediatricians openly deny that high-school sports teams incur equipment costs',
      'Rural athletic directors claim concussions are beneficial for adolescent cognition',
      'Neither stakeholder cares about student safety or extracurricular participation',
    ],
    rationale: 'The tension is authentic precisely because preventing brain trauma is vital while small-town athletic budgets structurally depend on football revenue — calling for creative funding or flag-football transitions.',
    wrongReasons: [
      'Pediatricians focus on injury risk without denying that school sports require funding.',
      'Athletic directors raise budget and community-access concerns, never claiming concussions are beneficial.',
      'Both groups prioritize youth well-being along different dimensions (neurological health vs. sports access).',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When comparing an optimistic 2021 corporate forecast on remote-work real estate with a 2025 municipal tax-base audit, why is temporal perspective important?',
    answer: 'Shifting office attendance and lease expirations altered real municipal tax outcomes over time',
    distractors: [
      'Older forecasts are always legally binding on city councils regardless of later data',
      'Municipal tax audits cannot measure commercial office vacancy percentages',
      'Comparing two different years violates chronological consistency rules in AP Seminar',
    ],
    rationale: 'Tracking how perspectives evolve over time (2021 projections vs. 2025 observed lease outcomes) exposes flawed early assumptions and grounds evaluation in updated evidence.',
    wrongReasons: [
      'Early private forecasts carry zero legal force over later municipal policy decisions.',
      'Commercial property vacancies and tax receipts are core metrics of municipal audits.',
      'Comparing earlier projections against later empirical outcomes is prized analytical synthesis.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In AP Seminar terminology, what does "nuance" mean when evaluating competing perspectives?',
    answer: 'Recognizing valid evidence, scope limits, and trade-offs across viewpoints without extremes',
    distractors: [
      'Avoiding a clear thesis by agreeing simultaneously with mutually contradictory claims',
      'Using vague hedging words like "maybe" and "kind of" in every sentence',
      'Refusing to critique weak methodology even when a study has glaring flaws',
    ],
    rationale: 'Nuance means distinguishing where each perspective holds genuine explanatory power and where its limits begin, allowing a sharply reasoned, qualified synthesis.',
    wrongReasons: [
      'Nuance strengthens a clear qualified thesis rather than collapsing into fence-sitting.',
      'Vague conversational fillers weaken precision; nuance relies on specific boundary conditions.',
      'Nuanced analysts still rigorously call out weak sampling, bias, and logical fallacies.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'advanced', cognitiveProcess: 'analyze',
    prompt: 'Why do global climate-adaptation debates often reveal sharp divergence between "time horizons" across perspectives?',
    answer: 'Short-term budget cycles discount multi-decade infrastructure risks emphasized by scientists',
    distractors: [
      'Scientists measure time strictly in lunar calendars while economists use solar years',
      'Municipal infrastructure projects never require upfront construction financing',
      'Short-term and long-term cost curves always yield identical investment rankings',
    ],
    rationale: 'Elected officials facing 2-to-4-year budget cycles weigh immediate taxpayer costs heavily, whereas hydrologists and actuaries model 50-year flood damages — driving structural policy tension.',
    wrongReasons: [
      'Time-horizon divergence reflects economic discounting and electoral incentives, not calendar systems.',
      'Upfront capital cost is precisely why short-term budgets resist multi-decade adaptation projects.',
      'High upfront cost with delayed payoff reverses rankings depending on the time horizon chosen.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student studying multilingual hospital signage includes patient-safety nurses, hospital CFOs, and immigrant advocacy groups. How does adding a fourth perspective — certified medical interpreters — refine the evaluation?',
    answer: 'Distinguishes hallway signs from mandatory live clinical interpretation',
    distractors: [
      'Proves signage and live interpreters perform the exact same legal task',
      'Eliminates all financial constraints raised by the hospital CFO',
      'Removes the need to cite patient-safety studies from hospital nurses',
    ],
    rationale: 'Certified interpreters distinguish basic hallway signage from high-stakes informed consent, sharpening the boundary between low-cost visual aids and mandatory clinical interpretation.',
    wrongReasons: [
      'Static directional signs cannot answer patient questions or verify informed surgical consent.',
      'Adding interpreter staffing actually highlights real budget trade-offs alongside CFO concerns.',
      'Interpreter testimony complements rather than replaces clinical patient-safety data.',
    ],
  },

  // Topic 3.2 (13 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'Under the CRAAP framework, which criterion is MOST directly violated if a 2026 essay on electric-vehicle battery recycling relies heavily on a 2011 magazine article?',
    answer: 'Currency',
    distractors: ['Authority of journal formatting', 'Alphabetical bibliography order', 'Grammatical clarity'],
    rationale: 'Battery recycling chemistry and industrial capacity changed dramatically between 2011 and 2026; relying on a 15-year-old magazine piece fails Currency for a fast-moving technical claim.',
    wrongReasons: [
      'Formatting style has nothing to do with outdated 2011 technical data.',
      'Alphabetical reference ordering does not assess source recency or credibility.',
      'Clear prose in an obsolete 2011 article still fails modern technical accuracy.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'In the RAVENS credibility test, what does "Ability to observe" evaluate?',
    answer: 'Whether the author had direct access to primary data, events, or empirical observation',
    distractors: [
      'Whether the author has 20/20 eyesight without corrective prescription glasses',
      'Whether the website uses bright photography and animated banner charts',
      'Whether the author shares the reader\'s personal political party registration',
    ],
    rationale: 'Ability to observe assesses proximity to evidence — e.g., an on-site field researcher or firsthand archival witness versus a distant commentator repeating third-hand rumors.',
    wrongReasons: [
      'Ability to observe refers to evidentiary proximity and access, not physical optometry.',
      'Visual web styling never proves firsthand access to primary events or datasets.',
      'Political alignment does not measure whether an author directly observed the subject.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A think tank funded primarily by commercial airlines publishes a brief claiming high-speed rail subsidies waste public money. How should an AP Seminar researcher treat this source?',
    answer: 'Flag airline funding, verify costs via independent audits, and attribute transparently as industry view',
    distractors: [
      'Cite its numbers as completely neutral scientific consensus without mentioning airline funding',
      'Refuse to verify any numbers while declaring every single sentence automatically false',
      'Remove the think tank\'s name from the citation so readers will not notice its sponsorship',
    ],
    rationale: 'Sophisticated RAVENS evaluation discloses vested interest explicitly, cross-checks empirical claims against neutral government/academic audits, and contextualizes the source as an industry stakeholder.',
    wrongReasons: [
      'Treating a competitor-funded brief as neutral consensus ignores a major conflict of interest.',
      'Dismissing claims without checking underlying cost data misses potential valid budget critiques.',
      'Hiding a source\'s institutional sponsor misleads readers and violates transparent attribution.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which source demonstrates the HIGHEST overall authority and accuracy for evaluating the effectiveness of a new reading-intervention curriculum in public elementary schools?',
    answer: 'A 2024 peer-reviewed multi-district randomized trial with transparent open methodology',
    distractors: [
      'A glowing testimonial brochure published on the curriculum vendor\'s sales website',
      'An anonymous parent forum thread praising the colorful phonics flashcards',
      'A 1998 newspaper editorial discussing general literacy trends in high schools',
    ],
    rationale: 'A recent (2024), peer-reviewed, multi-district randomized evaluation with transparent methods maximizes Currency, Relevance, Authority, Accuracy, and independent Neutrality.',
    wrongReasons: [
      'A vendor brochure carries direct commercial vested interest and lacks independent peer review.',
      'Anonymous forum posts lack verifiable authority, methodology, and representative sampling.',
      'A 1998 high-school editorial fails both Currency and elementary-curriculum Relevance.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'What is "selection bias by omission" (cherry-picking) in a persuasive policy report?',
    answer: 'Highlighting favorable timeframes or metrics while omitting contradicting baseline evidence',
    distractors: [
      'Using concise topic sentences to organize a three-page literature review cleanly',
      'Disclosing raw data tables in an online appendix for independent replication',
      'Defining technical vocabulary clearly for an educated general readership',
    ],
    rationale: 'Cherry-picking creates a distorted impression of truth even when every printed number is technically real — for instance, starting a chart right after a temporary dip to fabricate a steep rise.',
    wrongReasons: [
      'Concise organization is good academic writing practice rather than evidentiary omission.',
      'Publishing raw replication tables enhances transparency and prevents cherry-picking.',
      'Defining specialized jargon clarifies meaning for general readers without distorting underlying policy evidence.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A well-known physicist with a Nobel Prize in particle physics writes a viral blog post claiming a specific municipal zoning law will cure homelessness, citing zero urban-economics studies. Which credibility principle applies?',
    answer: 'Domain-specific expertise: prestige in particle physics does not confer authority in urban housing economics',
    distractors: [
      'Nobel laureates are automatically peer-reviewed authorities on every public-policy subject',
      'Physicists are barred from ever reading urban-planning literature',
      'Blog posts automatically outweigh peer-reviewed economics journals when signed by scientists',
    ],
    rationale: 'Under CRAAP (Authority) and RAVENS (Expertise), credentials are domain-specific; citing an eminent physicist on zoning without housing-economics evidence risks appeal to false authority.',
    wrongReasons: [
      'Expertise does not automatically transfer across unrelated scholarly disciplines.',
      'Anyone may read urban studies, yet authority requires verifiable domain training or rigorous cited data.',
      'Unvetted personal blogs without citations never outweigh peer-reviewed domain scholarship.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In the RAVENS framework, why is the final letter "S" (Support / Corroboration) indispensable even when a source appears reputable?',
    answer: 'Cross-checking claims across independent credible sources guards against isolated errors or bias',
    distractors: [
      'Support checks whether the author supports the exact same thesis the student already chose',
      'Support counts how many social-media likes and reposts an article received',
      'Support verifies whether the PDF uses double-spaced twelve-point serif typography',
    ],
    rationale: 'Even respected outlets occasionally publish errors or contested interpretations; verifying whether independent sources corroborate key data and claims locks in evidentiary reliability.',
    wrongReasons: [
      'Corroboration tests independent factual verification, not agreement with the student\'s bias.',
      'Viral social-media engagement measures popularity rather than empirical accuracy.',
      'Typography and line spacing have zero bearing on evidentiary corroboration.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt from an op-ed: "Anyone who inspects our failing coastal bridges knows privatization is the only sensible path forward." What two textual cues signal weak evidentiary rigor and hidden bias?',
    answer: 'Sweeping appeal to "everyone knows" plus unsubstantiated absolutist claim ("only sensible path")',
    distractors: [
      'Transparent disclosure of municipal bridge-inspection engineering scores',
      'Balanced comparison of public bond financing against private toll concessions',
      'Direct citation of peer-reviewed civil engineering maintenance audits',
    ],
    rationale: 'Phrases like "anyone knows" and "the only sensible path" substitute rhetorical certitude for actual evidence while silently ruling out public-financing reforms.',
    wrongReasons: [
      'No engineering inspection scores appear anywhere in the sentence.',
      'The sentence dismisses public infrastructure financing outright without comparing alternative policy models.',
      'Zero peer-reviewed civil engineering audits are cited in this assertion.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When evaluating a government agency statistical report (e.g., U.S. Bureau of Labor Statistics or CDC), what is an appropriate AP Seminar credibility assessment?',
    answer: 'High primary data authority and transparent methods, while still checking scope definitions',
    distractors: [
      'Automatically unusable because all government agencies fabricate employment statistics',
      'Exempt from checking definitions, collection dates, or geographic coverage',
      'Inferior to anonymous commercial survey websites with undisclosed funding',
    ],
    rationale: 'Public statistical agencies provide gold-standard primary datasets with published methodologies, yet critical researchers still inspect operational definitions (e.g., how unemployment is counted) and recency.',
    wrongReasons: [
      'Nonpartisan statistical agencies undergo strict methodological audits and anchor academic research.',
      'Even gold-standard datasets require verifying operational definitions and survey timeframes.',
      'Transparent public datasets are vastly more verifiable than anonymous commercial sites.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student notices a sleek online "Institute for Clean Packaging" website has no listed staff bios, no disclosed funding donors, and cites only its own press releases. Which credibility red flags stand out immediately?',
    answer: 'Opaque authorship, undisclosed sponsors, and circular self-citation without external support',
    distractors: [
      'Excessive reliance on double-blind peer review from external university chemists',
      'Overly transparent disclosure of corporate funding and raw experimental datasets',
      'Too many contrasting stakeholder perspectives included on the homepage',
    ],
    rationale: 'Opaque authorship, undisclosed sponsors (potential astroturf/front group), and self-referential citations fail Authority, Neutrality, Vested Interest, and Support simultaneously.',
    wrongReasons: [
      'The website cites only its own press releases rather than external peer-reviewed chemists.',
      'The red flag is the exact opposite — total absence of sponsor and author transparency.',
      'No competing stakeholder views appear; the site echoes solely its own press releases.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why is an investigative newspaper series (e.g., Pulitzer-recognized reporting with named documents and expert interviews) often credible in AP Seminar even though it is NOT a peer-reviewed academic journal?',
    answer: 'Fact-checking, named public records, and on-record interviews yield verifiable evidence',
    distractors: [
      'Newspapers never contain editorial slants or space limitations',
      'Investigative articles completely replace the need for peer-reviewed scholarly journals',
      'Any printed article automatically counts as peer-reviewed scientific proof',
    ],
    rationale: 'High-standard investigative journalism supplies timely primary reporting, public-records audits, and real-world stakeholder voices that complement peer-reviewed scholarship.',
    wrongReasons: [
      'Even rigorous newspapers face deadline and framing constraints and should be corroborated.',
      'Strong AP Seminar bibliographies blend scholarly peer-reviewed research with credible journalism.',
      'Editorial fact-checking is valuable but distinct from academic double-blind peer review.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Under CRAAP, why does "Purpose" ask whether a document was written to inform, persuade, entertain, or sell?',
    answer: 'Checking intent alerts researchers to selective framing, commercial sales, or satire',
    distractors: [
      'Because informative sources can never be quoted alongside persuasive sources',
      'Because any source written to persuade is automatically plagiarized',
      'Because humorous or satirical pieces should always be cited as literal statistics',
    ],
    rationale: 'Recognizing purpose distinguishes neutral empirical reporting from advocacy white papers, commercial sales copy, or parody — preventing embarrassing misreadings and guiding corroboration.',
    wrongReasons: [
      'Persuasive scholarly arguments are routinely analyzed and synthesized alongside empirical reports.',
      'Writing with a persuasive advocacy purpose does not imply copied prose or plagiarism.',
      'Mistaking satire for literal fact is a classic credibility failure that checking Purpose prevents.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-2', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'Two peer-reviewed journals publish conflicting results on a new asthma inhaler: Trial A (n = 1,200, publicly funded by NIH) finds modest 6% improvement; Trial B (n = 140, funded by the inhaler manufacturer) finds 28% improvement. How should a researcher weigh them?',
    answer: 'Weight Trial A\'s larger NIH sample higher while noting Trial B\'s small n and sponsor conflict',
    distractors: [
      'Average 6% and 28% naively into 17% without noting sample size or sponsorship differences',
      'Cite only Trial B because 28% sounds more dramatic and supports a stronger thesis',
      'Discard both peer-reviewed trials because scientists should never produce differing numbers',
    ],
    rationale: 'Weighing methodological strength (1,200 vs. 140) alongside funding independence (NIH vs. manufacturer) exemplifies mature AP Seminar evidence evaluation.',
    wrongReasons: [
      'Simple unweighted averaging treats a tiny industry trial as equal to a huge independent NIH trial.',
      'Choosing Trial B solely because 28% sounds dramatic is textbook confirmation bias.',
      'Divergent clinical findings are normal in science and invite careful methodological comparison.',
    ],
  },

  // Topic 3.3 (13 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "My opponent proposes requiring biodegradable packaging for takeout meals, which proves she wants to shut down every family-owned restaurant in our state." Which logical fallacy is committed?',
    answer: 'Straw man fallacy',
    distractors: ['Post hoc fallacy', 'Appeal to tradition', 'Circular reasoning'],
    rationale: 'Distorting a modest biodegradable-packaging proposal into an extreme caricature ("wants to shut down every family restaurant") attacks a fabricated straw man rather than the real proposal.',
    wrongReasons: [
      'Post hoc confuses chronological sequence with causation rather than caricaturing an opponent\'s policy.',
      'Appeal to tradition argues something is right simply because it was always done that way.',
      'Circular reasoning repeats a premise as its own conclusion rather than distorting a rival claim.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Either the school board eliminates all interscholastic athletics next autumn or our math proficiency scores will remain stagnant forever." Which logical fallacy appears?',
    answer: 'False dilemma',
    distractors: ['Ad hominem attack', 'Appeal to pity', 'Hasty generalization'],
    rationale: 'Presenting only two extreme options (cut all sports vs. permanent math stagnation) erases realistic middle paths like targeted math tutoring, scheduling reforms, or curriculum upgrades.',
    wrongReasons: [
      'No personal attack against an individual speaker\'s character appears in the statement.',
      'The claim pressures via binary ultimatum rather than manipulating emotional sympathy.',
      'No small anecdote is generalized to a whole population here.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "If the town council allows even one rooftop solar array in the historic district, within five years every Victorian house will be demolished and replaced by neon casinos." Which fallacy is illustrated?',
    answer: 'Slippery slope fallacy',
    distractors: ['Circular reasoning', 'Ad hominem fallacy', 'Equivocation'],
    rationale: 'Claiming one limited, regulated step (one rooftop solar panel) will inevitably trigger an extreme, causally unsupported chain reaction (demolishing historic homes for casinos) is a textbook slippery slope.',
    wrongReasons: [
      'Circular reasoning begs the question by restating the claim as proof, rather than chaining extreme predictions.',
      'No personal insult is directed at council members\' private character.',
      'Equivocation shifts the meaning of a single ambiguous word mid-argument.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Dr. Patel\'s peer-reviewed watershed report cannot be trusted because she once dressed sloppily at a neighborhood picnic and drives an old sedan." Which fallacy is committed?',
    answer: 'Ad hominem attack',
    distractors: ['False dilemma', 'Hasty generalization', 'Appeal to ignorance'],
    rationale: 'Dismissing a scientist\'s peer-reviewed hydrology data by mocking her clothing and car attacks the person\'s unrelated traits instead of addressing her methodology or evidence.',
    wrongReasons: [
      'No binary either-or choice is forced upon the audience in this excerpt.',
      'The flaw targets personal appearance rather than generalizing from a tiny sample.',
      'Appeal to ignorance argues a claim is true simply because no one has disproved it.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "I spoke with two students in the hallway who disliked the new hybrid math schedule; clearly, the entire 2,400-student district hates hybrid scheduling." Which fallacy undermines this conclusion?',
    answer: 'Hasty generalization',
    distractors: ['Circular reasoning', 'Straw man fallacy', 'Red herring'],
    rationale: 'Extrapolating a sweeping claim about 2,400 students from a non-random convenience chat with two hallway students commits hasty generalization (insufficient, unrepresentative sample).',
    wrongReasons: [
      'The speaker uses two anecdotal interviews as evidence rather than repeating the conclusion as its own proof.',
      'No opponent\'s policy argument is misrepresented or caricatured in this hallway survey claim.',
      'The two students\' opinions are on-topic (not a distraction), just grossly insufficient in size.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Mandatory standardized licensing exams are essential because requiring every candidate to pass a uniform exam is strictly necessary." Which logical fallacy occurs?',
    answer: 'Circular reasoning',
    distractors: ['Post hoc fallacy', 'Slippery slope fallacy', 'Appeal to popularity'],
    rationale: 'The "because" clause merely restates the opening claim ("mandatory exams are essential") in slightly reworded synonyms without supplying any independent evidence or warrant.',
    wrongReasons: [
      'No chronological "after X, therefore because of X" sequence appears here.',
      'No escalating chain of unsupported catastrophic future consequences is predicted in this sentence.',
      'The sentence does not claim exams are right simply because most people favor them.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Over four million shoppers bought this herbal memory tea online last quarter; therefore, its cognitive benefits are scientifically proven." Which fallacy is committed?',
    answer: 'Appeal to popularity',
    distractors: ['Ad hominem fallacy', 'False dilemma', 'Straw man fallacy'],
    rationale: 'Equating widespread commercial sales volume (four million buyers) with clinical scientific proof commits the bandwagon fallacy (popularity does not verify medical efficacy).',
    wrongReasons: [
      'No personal attack on a critic\'s character appears anywhere in the claim.',
      'No two-option binary ultimatum is posed to the audience.',
      'No opposing argument is distorted or caricatured in this excerpt.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During a city hearing on lead pipe replacement costs, a utility spokesperson responds, "Why focus on lead pipes when our downtown summer jazz festival just won a regional tourism award?" Which rhetorical distraction fallacy occurs?',
    answer: 'Red herring',
    distractors: ['Post hoc fallacy', 'Hasty generalization', 'Appeal to authority'],
    rationale: 'Diverting attention away from lead-pipe replacement costs toward an unrelated civic tourism award introduces a classic red herring to derail scrutiny.',
    wrongReasons: [
      'The spokesperson does not claim the jazz award caused or followed pipe replacements.',
      'No small sample is generalized to a broader population here.',
      'No expert authority is invoked to substantiate a claim about pipe budgets.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is "steel-manning" when incorporating a counterargument into an IWA or EOC Part B essay?',
    answer: 'Presenting the opposing perspective in its strongest, most credible evidence-backed form before engaging it',
    distractors: [
      'Selecting the weakest, most absurd internet comment from the opposing side to mock easily',
      'Deleting every mention of opposing perspectives so your thesis sounds uncontested',
      'Abandoning your own thesis completely and adopting the counterargument halfway through',
    ],
    rationale: 'Steel-manning is the deliberate opposite of straw-manning: engaging the opponent\'s strongest scholarly case demonstrates intellectual fairness and makes your refutation or qualification far more persuasive.',
    wrongReasons: [
      'Attacking the weakest caricature of an opposing view is straw-manning, not steel-manning.',
      'Omitting counterarguments altogether forfeits evaluation rubric credit on both EOC Part B and the IWA.',
      'Steel-manning strengthens your response to objections rather than surrendering your thesis.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Read the mini-excerpt: "Critics rightly note that shifting to heat-pump heating carries higher upfront installation fees for older homes. However, federal rebates and 30-45% lower annual heating bills recoup upfront costs within six years across cold-climate field trials." What argumentative strategy is shown?',
    answer: 'Explicit concession followed by evidence-backed refutation',
    distractors: [
      'Straw man caricature followed by personal insult',
      'Total capitulation abandoning the heat-pump thesis',
      'Red herring diversion ignoring installation costs completely',
    ],
    rationale: 'Opening with "Critics rightly note..." concedes the genuine upfront cost hurdle fairly, then "However..." refutes the long-term affordability objection with rebates and six-year payback data.',
    wrongReasons: [
      'The author accurately concedes a real financial barrier without distorting or insulting critics.',
      'The author defends heat pumps decisively after addressing the upfront-cost concern.',
      'Installation fees are confronted head-on rather than diverted away from.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "No clinical trial has ever conclusively disproved that sleeping under copper-threaded blankets cures insomnia; therefore, copper blankets must cure insomnia." Which fallacy is committed?',
    answer: 'Appeal to ignorance',
    distractors: ['False analogy', 'Straw man fallacy', 'Equivocation'],
    rationale: 'Treating the mere absence of conclusive disproof as positive proof of medical efficacy commits the appeal to ignorance fallacy (reversing the burden of evidence).',
    wrongReasons: [
      'No flawed comparison between two dissimilar objects appears in the statement.',
      'No opposing medical researcher\'s argument is distorted or caricatured in this blanket claim.',
      'No ambiguous key term shifts meaning mid-sentence to create an equivocation fallacy.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'When is citing a chain of future consequences a VALID causal warning rather than a Slippery Slope fallacy?',
    answer: 'When each intermediate link in the chain is backed by documented causal mechanisms or empirical precedent',
    distractors: [
      'Whenever the speaker uses dramatic punctuation and urgent emotional tone',
      'Whenever the final predicted catastrophe sounds frightening enough to persuade voters',
      'Whenever the speaker refuses to cite any historical precedents or economic models',
    ],
    rationale: 'A slippery slope is fallacious ONLY when intermediate causal links are asserted without mechanism or proof; documented tipping-point dynamics (e.g., actuarial insurance death spirals) are valid causal reasoning.',
    wrongReasons: [
      'Urgent emotional punctuation never substitutes for empirical causal links.',
      'Fear appeal without causal justification is precisely what makes a slippery slope fallacious.',
      'Refusing to cite models or precedents leaves the chain unsupported.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Running a federal currency-issuing government is identical to managing a family credit card: any deficit always ends in personal bankruptcy." Which logical fallacy weakens this comparison?',
    answer: 'False analogy',
    distractors: ['Appeal to popularity', 'Ad hominem', 'Post hoc fallacy'],
    rationale: 'Equating a sovereign currency issuer with taxation powers to a household credit card ignores decisive structural differences in borrowing mechanics — a textbook false analogy.',
    wrongReasons: [
      'No majority crowd opinion is invoked to prove the fiscal claim.',
      'No personal attack against an individual economist occurs here.',
      'No chronological sequence is mistaken for cause and effect.',
    ],
  },

  // ===================== UNIT 4: SYNTHESIZE IDEAS (40 items) =====================
  // Topic 4.1 (14 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'On AP Seminar EOC Part B, a student receives four stimulus sources exploring silence, solitude, digital distraction, and architectural acoustics. Which thesis best satisfies the EOC Part B synthesis requirement?',
    answer: 'Although digital tools aid collaboration, institutions should protect quiet zones to restore deep focus',
    distractors: [
      'Sources A, B, C, and D all discuss different interesting aspects of noise and quiet rooms',
      'Source A proves silence is good for musicians, and Source C mentions smartphones in libraries',
      'Every single smartphone and audio speaker in modern society should be destroyed permanently',
    ],
    rationale: 'The winning thesis forges an original, qualified, defensible claim unified around the stimulus theme (cognitive value of protected quiet spaces) rather than summarizing sources or making extreme claims.',
    wrongReasons: [
      'Listing that four sources discuss noise and quiet is a topic announcement, not an arguable thesis.',
      'Summarizing Source A and Source C separately fails to advance an original student claim.',
      'Demanding destruction of all speakers is an extreme, indefensible absolutist claim.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the MINIMUM number of provided stimulus sources a student must incorporate into their argument on AP Seminar EOC Part B?',
    answer: 'At least two of the four provided stimulus sources',
    distractors: [
      'Exactly one stimulus source paired with five memorized outside websites',
      'Zero stimulus sources as long as the student writes 1,500 words',
      'All four sources quoted in full verbatim paragraphs in the introduction',
    ],
    rationale: 'EOC Part B officially requires synthesizing at least two of the four provided stimulus materials into a coherent, original evidence-based argument (using 3-4 often enriches nuance when integrated organically).',
    wrongReasons: [
      'Citing only one stimulus source fails the multi-source synthesis threshold of EOC Part B.',
      'Omitting stimulus materials entirely fails to address the EOC Part B prompt.',
      'Quoting four sources verbatim in the introduction produces summary bloat rather than synthesis.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'How does the required thesis/purpose of the Performance Task 1 IRR (1,200 words) differ fundamentally from the Performance Task 2 IWA (2,000 words)?',
    answer: 'The IRR examines one lens objectively across perspectives; the IWA argues an original thesis',
    distractors: [
      'The IRR argues passionately for one policy while the IWA avoids stating any claim',
      'The IRR requires zero scholarly citations while the IWA requires no research question',
      'The IRR must connect directly to official College Board stimulus sources while the IWA forbids them',
    ],
    rationale: 'The IRR serves as neutral, multi-perspective background research feeding into the team TMP, whereas the IWA is an independent stimulus-linked evidence-based argument culminating in a defensible claim or resolution.',
    wrongReasons: [
      'This reverses the exact purposes of the objective IRR and argumentative IWA.',
      'Both the IRR and IWA require focused research questions and rigorous scholarly attribution.',
      'It is the IWA (PT2) that anchors in the official College Board stimulus packet, not the IRR (PT1).',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student drafting an IWA on urban heat mitigation writes: "Cities should plant trees to cool neighborhoods." How can they elevate this basic claim into a high-scoring AP Seminar synthesis thesis?',
    answer: 'Pair targeted shade canopies with cool roofs and irrigation upkeep in high-heat neighborhoods',
    distractors: [
      'Add exclamation points and repeat the word "definitely" three times for stronger passion',
      'Replace "cities" with "everyone on Earth" to make the claim as sweeping as possible',
      'Delete the policy recommendation entirely and merely list ten botanical tree species',
    ],
    rationale: 'Specifying equity targeting (historically redlined heat islands), complementary tools (cool roofs), and upkeep constraints (irrigation) demonstrates sophisticated multi-source synthesis and realistic trade-off awareness.',
    wrongReasons: [
      'Exclamation points and emphatic adverbs add tone without adding analytical specificity or nuance.',
      'Broadening scope to "everyone on Earth" destroys feasibility and makes the claim less defensible.',
      'Listing botanical names turns an argument into a descriptive field guide.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an IWA linked to stimulus sources on "Conformity, Ritual, and Belonging," a student writes an entire 2,000-word essay on coral-reef bleaching and pastes one sentence at the end saying "Coral polyps also belong together." Why will this score poorly on stimulus connection?',
    answer: 'The stimulus reference is a superficial tacked-on metaphor rather than substantive integration',
    distractors: [
      'Marine biology topics are prohibited across all AP Capstone assessments',
      'Stimulus materials may only be mentioned in the Works Cited and never in body text',
      'Using 2,000 words automatically violates the maximum IWA word ceiling',
    ],
    rationale: 'High-band IWAs organically derive their inquiry from a genuine thematic thread running through the stimulus packet and integrate at least one stimulus source substantively into the line of reasoning.',
    wrongReasons: [
      'Scientific and environmental inquiries are completely welcome when genuinely tied to the stimulus theme.',
      'At least one stimulus material MUST be integrated substantively inside the IWA body itself.',
      '2,000 words is the exact target length of the IWA (2,200 words is the 10% ceiling).',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What makes a proposed resolution or conclusion in an IWA or TMP "realistic and nuanced"?',
    answer: 'Addresses concrete implementation steps, funding or legal limits, and unintended trade-offs',
    distractors: [
      'Promises instant 100% perfection with zero financial cost or stakeholder pushback',
      'Avoids mentioning who would fund, enforce, or evaluate the proposed action',
      'Copies a generic slogan from a single advocacy website without checking feasibility',
    ],
    rationale: 'Real-world policy and scholarly conclusions earn top rubric credit when they weigh feasibility, institutional actors, budget trade-offs, and concrete limitations candidly.',
    wrongReasons: [
      'Utopian zero-cost perfection signals shallow analysis that ignores competing perspectives.',
      'Leaving actors, funding, and enforcement blank creates a vague wish rather than an evaluated resolution.',
      'Uncritically repeating one advocacy lobby\'s slogan skips multi-perspective synthesis and feasibility checks.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Review three draft EOC Part B theses synthesized from stimulus briefs on algorithmic hiring, human bias in interviews, and audit laws. Which thesis best captures complexity without sitting on the fence?',
    answer: 'While hiring algorithms reduce screening inconsistency, firms should pair them with bias audits and appeals',
    distractors: [
      'Algorithms have both pros and cons, so employers can decide whatever they personally prefer',
      'Human interviews and hiring algorithms are equally discussed across the four provided texts',
      'All software tools must be banned from human-resources departments immediately without exception',
    ],
    rationale: 'Option A integrates tension across sources (efficiency gains vs. disparate-impact risks) into one clear, actionable, qualified thesis specifying concrete safeguards.',
    wrongReasons: [
      'Saying "both sides have pros and cons" refuses to take a defensible argumentative position.',
      'Noting that texts discuss two topics merely summarizes rather than advancing a claim.',
      'A blanket ban ignores the stimulus evidence documenting human interview inconsistency.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is discovering a shared CONCEPTUAL TENSION across stimulus materials (e.g., "innovation versus precaution" or "access versus preservation") the fastest way to launch EOC Part B?',
    answer: 'A shared conceptual tension bridges diverse stimulus genres into one coherent thesis',
    distractors: [
      'It lets the writer skip reading two of the four stimulus sources completely',
      'It guarantees that every stimulus author secretly holds the exact same opinion',
      'It eliminates the need to write body paragraphs or address counterarguments',
    ],
    rationale: 'EOC Part B stimulus packets intentionally span disparate fields and genres; anchoring on their underlying conceptual tension unlocks authentic cross-source synthesis immediately.',
    wrongReasons: [
      'Skimming all four sources briefly ensures you pick the strongest 2-4 sources for your tension.',
      'Stimulus packets deliberately include contrasting viewpoints rather than uniform agreement.',
      'Identifying the tension launches body synthesis and counterarguments rather than replacing them.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'What is the maximum allowed word count (including the 10% grace buffer) for the AP Seminar IWA, and what happens if a paper runs to 2,600 words?',
    answer: '2,200 words (2,000 + 10%); text beyond the ceiling is not read or scored by evaluators',
    distractors: [
      '5,000 words; longer essays automatically receive bonus complexity points',
      '1,000 words; anything above 1,000 words is automatically awarded a score of 5',
      'Unlimited length; AP Seminar enforces no word ceilings on Performance Tasks',
    ],
    rationale: 'The official IWA target is 2,000 words (+/-10%, so 2,200 ceiling; IRR is 1,200 words, 1,320 ceiling); exceeding the ceiling risks cutting off your conclusion and limitations from scoring.',
    wrongReasons: [
      'AP Seminar strictly caps Performance Task word counts rather than rewarding 5,000-word essays.',
      '2,000 words (not 1,000) is the IWA target, and exceeding caps never earns automatic high marks.',
      'Strict word ceilings are core rules of both Performance Task 1 (IRR) and Performance Task 2 (IWA).',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s IWA argues that municipal libraries should loan Wi-Fi hotspots. After finding evidence that 22% of loaned hotspots go unreturned each year, how should the thesis adapt?',
    answer: 'Qualify hotspot lending by adding remote SIM deactivation and tiered renewal check-ins',
    distractors: [
      'Hide the 22% non-return figure so the original unqualified claim looks cleaner',
      'Abandon the entire essay the night before submission and start an unrelated topic',
      'Claim 22% loss is actually 0% loss by deleting the rural branch records',
    ],
    rationale: 'Adapting a thesis to incorporate operational risks (22% device loss) via realistic mitigation (SIM deactivation + check-ins) elevates an ordinary claim into a resilient synthesis.',
    wrongReasons: [
      'Hiding contradictory evidence weakens credibility and leaves the essay vulnerable to obvious objections.',
      'Empirical complications improve a thesis rather than forcing you to abandon a solid topic.',
      'Altering or deleting branch records falsifies data and violates academic integrity.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In EOC Part B, why is it permissible — and often effective — to include a brief, accurate real-world example alongside the provided stimulus sources?',
    answer: 'Accurate outside examples can enrich context while provided stimulus sources stay central',
    distractors: [
      'Outside knowledge completely replaces the requirement to cite at least two stimulus sources',
      'Students are required to bring printed textbooks and smartphones into the EOC exam room',
      'EOC Part B forbids mentioning any historical event not printed word-for-word in the packet',
    ],
    rationale: 'EOC Part B prioritizes synthesizing at least two stimulus texts, while judicious, accurate real-world examples can clarify real-world implications when clearly secondary to stimulus evidence.',
    wrongReasons: [
      'At least two provided stimulus texts MUST remain foundational to the EOC Part B argument.',
      'The End-of-Course Exam is a closed-book, no-device 2-hour written exam.',
      'Accurate contextual knowledge is permitted as long as it supports rather than supplants stimulus synthesis.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which structural blueprint best aligns with a cohesive 2,000-word IWA?',
    answer: 'Context & Stimulus -> Thesis -> Multi-Source Synthesis -> Counterargument -> Evaluated Resolution',
    distractors: [
      'Eight consecutive one-source article summaries -> One-sentence personal opinion at the very end',
      'Personal diary entry -> Five unintroduced block quotes -> Bibliography with no in-text tags',
      'Thesis statement -> Two pages attacking opposing scholars personally -> Abrupt stop mid-thought',
    ],
    rationale: 'Moving cleanly from contextualized stimulus link and thesis through idea-driven multi-source synthesis, counterargument, and realistic limitation evaluation satisfies every IWA rubric dimension.',
    wrongReasons: [
      'Sequential one-source summaries fail true synthesis and bury the student\'s line of reasoning.',
      'Personal diaries, dropped block quotes, and missing in-text citations fail rigor and integrity gates.',
      'Personal attacks and abrupt endings lack academic register, nuance, and logical closure.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student writes an EOC Part B essay that skillfully summarizes all four stimulus sources accurately, yet never connects them to an original argument of their own. What score ceiling does this hit?',
    answer: 'Caps in lower-to-middle bands because EOC Part B requires an original argument, not summary',
    distractors: [
      'Earns the maximum possible score automatically because all four sources were mentioned',
      'Earns full credit as long as the summaries contain zero spelling mistakes',
      'Scores higher than essays that advance an original thesis using three stimulus sources',
    ],
    rationale: 'EOC Part B explicitly evaluates the student\'s OWN line of reasoning and original thesis; accurate summary alone leaves the core synthesis and argument rows unfulfilled.',
    wrongReasons: [
      'Mentioning four sources without synthesizing them into an original claim falls far short of top bands.',
      'Clean grammar supports readability but cannot substitute for an original line of reasoning.',
      'Synthesizing three sources into a strong original argument vastly outperforms four passive summaries.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'advanced', cognitiveProcess: 'analyze',
    prompt: 'When evaluating two competing solutions inside an IWA (e.g., carbon taxes versus clean-technology subsidies), why is establishing EXPLICIT EVALUATION CRITERIA upfront (such as emissions per dollar, administrative feasibility, and household equity) so effective?',
    answer: 'Explicit criteria give readers a clear yardstick showing why your synthesis ranks one option higher',
    distractors: [
      'Criteria eliminate the need to cite any economic or environmental studies at all',
      'Criteria force both policies to look equally flawed so you can avoid a thesis',
      'Criteria replace the need to acknowledge limitations in your preferred policy',
    ],
    rationale: 'Explicit evaluation criteria turn subjective preference ("I like subsidies") into disciplined comparative judgment across multiple lenses and evidence streams.',
    wrongReasons: [
      'Criteria frame HOW evidence is weighed; credible empirical studies are still essential for scoring each criterion.',
      'Clear criteria sharpen your final qualified judgment rather than preventing a thesis.',
      'Even the winning policy under clear criteria still retains trade-offs that must be disclosed.',
    ],
  },

  // Topic 4.2 (13 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Read the mini-excerpt: "Historian Elena Vance documents how nineteenth-century public bathhouses lowered urban typhoid mortality by 30%. Extending that infrastructure insight today, public-health engineer Dr. Omar Haddad demonstrates that neighborhood cooling centers cut heat-stroke hospitalizations most steeply when co-located with trusted transit hubs." What synthesis move connects these two sources?',
    answer: 'Cross-historical extension linking past public-health infrastructure to modern cooling placement',
    distractors: [
      'Ad hominem dismissal pitting an engineer against a nineteenth-century historian',
      'Disconnected source-by-source listing with zero conceptual bridge between sentences',
      'Plagiarized patchwriting copying identical phrasing across both studies',
    ],
    rationale: 'The transitional phrase "Extending that infrastructure insight today..." explicitly puts historical epidemiology and modern urban engineering into dialogue around one unifying concept.',
    wrongReasons: [
      'Both scholars complement and reinforce each other rather than attacking one another.',
      'The explicit bridge links bathhouse accessibility directly to transit-linked cooling centers.',
      'Both findings are crisply paraphrased with transparent inline author attribution.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'Which topic sentence best launches an IDEA-DRIVEN synthesis paragraph rather than a source-driven summary paragraph?',
    answer: 'Expanding rural telemedicine requires solving upload bottlenecks alongside physician licensing',
    distractors: [
      'Source A is a 2024 article written by Dr. Miller about rural internet cables',
      'In this paragraph, I will summarize three quotations from the FCC broadband report',
      'According to Source B, state medical boards renew licenses every two years',
    ],
    rationale: 'Leading with YOUR debatable analytical claim ("Expanding rural telemedicine requires...") lets Sources A and B converse inside the paragraph as supporting evidence rather than dictating structure.',
    wrongReasons: [
      'Opening with "Source A is..." signals a source-by-source book report rather than idea-driven synthesis.',
      'Announcing "I will summarize three quotations" replaces analytical argument with passive summary.',
      'Starting with a narrow isolated fact from Source B fails to establish an overarching paragraph claim.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is a "dropped quotation," and how do AP Seminar writers fix it?',
    answer: 'An unintroduced quote; fix with a credentialed signal phrase and analytical commentary',
    distractors: [
      'A quotation deleted accidentally when saving a document; fix by re-typing longer block quotes',
      'A quotation placed inside a footnote; fix by moving every citation into the essay title',
      'A quotation shorter than five words; fix by expanding every quote to at least forty words',
    ],
    rationale: 'A dropped quote sits isolated between periods without framing or explanation; anchoring it with an attributed signal phrase ("As urban economist Dr. Cho notes...") and follow-up warrant integrates it seamlessly.',
    wrongReasons: [
      'Longer block quotes worsen integration unless framed with signal phrases and commentary.',
      'Citations belong inline and in the bibliography, never crammed into an essay title.',
      'Brief, surgical 4-to-12-word integrated quotations are actually STRONGER than bloated 40-word blocks.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Although national survey data (Pew, 2024) indicate 68% of parents favor phone-free classrooms, qualitative interviews with rural school nurses (Gomez, 2025) warn that blanket bans without office emergency protocols delay diabetic-monitor alerts." How do Pew (2024) and Gomez (2025) interact?',
    answer: 'Frontline nurse testimony qualifies majority polling by exposing a medical-safety exception',
    distractors: [
      'Gomez (2025) disproves that 68% of parents answered the Pew national survey',
      'Pew (2024) and Gomez (2025) repeat the exact same statistical percentage verbatim',
      'Both sources argue that diabetic monitors should be banned from rural school clinics',
    ],
    rationale: 'Putting broad quantitative consensus in dialogue with targeted clinical fieldwork produces classic synthesis: supporting phone-free classrooms WHILE carving out medical-device protocols.',
    wrongReasons: [
      'Gomez\'s interviews do not dispute Pew\'s polling count; they add an essential operational caveat.',
      'Pew provides broad parent polling while Gomez provides medical-nurse qualitative insight.',
      'Gomez specifically defends preserving diabetic-monitor alerts rather than banning them.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why does naming an author\'s relevant credential inside a signal phrase (e.g., "Glaciologist Dr. Hannah Park\'s 12-year satellite survey shows...") strengthen synthesis compared with writing "Park says..."?',
    answer: 'Signals domain authority and study scope inline so readers see why the evidence merits weight',
    distractors: [
      'Eliminates the need to include Park\'s study in the final References or Works Cited page',
      'Increases total word count artificially by listing the author\'s middle name and hobbies',
      'Proves that Park\'s findings can never be questioned or qualified by later researchers',
    ],
    rationale: 'Brief contextual attribution communicates Authority and Method right inside the sentence without interrupting argumentative flow.',
    wrongReasons: [
      'Inline signal phrases still require full corresponding bibliography entries at the end.',
      'Relevant credentials ("Glaciologist," "12-year satellite survey") convey rigor, not fluff.',
      'Even authoritative studies remain open to replication, limitation checks, and competing evidence.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which pair of transition signals BEST expresses "complication / qualification" between Source A and Source B inside a synthesis paragraph?',
    answer: '"While Source A establishes..., Source B complicates this picture by revealing..."',
    distractors: [
      '"First Source A says..., and next Source B says..."',
      '"Source A is on page 2, and Source B is on page 5..."',
      '"In addition, Source A exists, and furthermore Source B exists..."',
    ],
    rationale: 'Subordinating conjunctions like "While..., Source B complicates..." explicitly articulate analytical tension between two sources instead of merely stacking them sequentially.',
    wrongReasons: [
      '"First... and next..." describes chronological reading order without naming any logical link.',
      'Page locations provide zero analytical synthesis between two authors\' claims.',
      'Additive filler like "exists" fails to connect evidence meaningfully.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A draft IWA body paragraph consists of 180 words: 145 words are two long indented block quotations, and only 35 words are the student\'s own prose. What revision is most urgently needed?',
    answer: 'Paraphrase core data, trim quotes to key phrases, and expand your analytical commentary',
    distractors: [
      'Add a third block quotation so the paragraph reaches 300 total words',
      'Delete the citations on the block quotations so they look like student prose',
      'Remove the student\'s 35 words so the two scholars speak completely uninterrupted',
    ],
    rationale: 'Over-quoting drowns out the student\'s line of reasoning; concise paraphrasing, surgical short quotes, and substantive commentary put the writer firmly in command of the synthesis.',
    wrongReasons: [
      'Adding a third block quote worsens the lack of student voice and synthesis.',
      'Deleting source citations from directly quoted text constitutes severe academic plagiarism.',
      'Removing student prose leaves zero original argument or warrant.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When synthesizing a quantitative economic dataset with a qualitative community oral-history interview, what unique strength does the pairing produce?',
    answer: 'Quantitative scale verifies broad trends while qualitative testimony explains local mechanisms',
    distractors: [
      'Qualitative interviews mathematically erase all statistical error bars from datasets',
      'Quantitative datasets make interviewing affected residents completely unnecessary',
      'Combining quantitative and qualitative evidence violates AP Seminar disciplinary purity',
    ],
    rationale: 'Mixed-methods synthesis pairs statistical breadth (showing HOW MUCH or HOW WIDELY a trend occurs) with human depth (showing HOW and WHY communities experience it).',
    wrongReasons: [
      'Interviews illuminate context and mechanisms rather than altering statistical confidence intervals.',
      'Numbers alone frequently miss lived barriers and local implementation realities.',
      'AP Seminar actively prizes interdisciplinary, mixed-evidence synthesis across sources.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Source A (a 2023 Danish study) reports universal preschool boosted maternal labor participation 11%. Source B (a 2024 Texas policy brief) notes rural child-care deserts lack certified teachers to staff new classrooms. What synthesized conclusion emerges?',
    answer: 'Tuition subsidies alone will not match Denmark\'s gains in rural Texas without teacher pipelines',
    distractors: [
      'Denmark and Texas have identical rural workforce demographics and staffing supply',
      'Source A proves Texas already has a surplus of certified preschool teachers',
      'Source B proves universal preschool never increases maternal employment anywhere',
    ],
    rationale: 'Putting Source A\'s demand-side potential together with Source B\'s supply-side staffing bottleneck produces a crisp, original policy insight neither source stated alone.',
    wrongReasons: [
      'The synthesis hinges precisely on the structural staffing difference between Denmark and rural Texas.',
      'Source B explicitly documents a teacher shortage, not a surplus.',
      'Source B highlights a local staffing constraint without disproving Denmark\'s observed gains.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'How does "corroborative synthesis" work when two independent studies using DIFFERENT methods reach the same conclusion?',
    answer: 'Converging results across distinct methods strengthen confidence beyond a single-method artifact',
    distractors: [
      'Using two different methods automatically cancels both studies out to zero validity',
      'Citing two agreeing studies eliminates the need to examine opposing stakeholder views',
      'Corroborative synthesis requires both studies to copy the exact same survey sample',
    ],
    rationale: 'Methodological triangulation (e.g., an experimental lab study and a multi-city natural experiment converging on the same outcome) builds far stronger evidentiary credibility than one study alone.',
    wrongReasons: [
      'Converging evidence from independent research methodologies multiplies rather than cancels overall validity.',
      'Strong essays still pair corroborated claims with competing perspectives and limitations.',
      'True corroboration draws on independent samples rather than reusing one identical sample.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Read the mini-excerpt: "Source A states bike-share ridership grew 40% in summer. Source B states winter snowstorms cut bus speeds. Source C states helmets reduce head injury." Why does this passage FAIL as synthesis?',
    answer: 'Juxtaposes three isolated facts with no unifying claim or logical bridge',
    distractors: [
      'It cites three sources instead of restricting the paragraph to one source',
      'It mentions weather and transit within the same academic essay',
      'It avoids using direct quotations longer than fifty words',
    ],
    rationale: 'Dropping three unlinked sentences from Sources A, B, and C side by side is mere fact-stacking; synthesis requires a unifying sub-claim and commentary articulating how those pieces interact.',
    wrongReasons: [
      'Citing three sources in one paragraph is ideal WHEN an overarching claim connects them.',
      'Transit and seasonal weather link naturally once the writer explains their analytical relationship.',
      'Concise paraphrasing is a strength; the flaw here is total absence of connective commentary.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an IRR on youth sports specialization (Scientific lens), how should a student handle two peer-reviewed orthopedic studies that disagree on exact overuse-injury thresholds?',
    answer: 'Compare sample ages, sports, and metrics objectively to explain why thresholds diverge',
    distractors: [
      'Delete the study with the less dramatic number so the report sounds unanimous',
      'Declare one orthopedic surgeon dishonest without examining either Methods section',
      'Conclude that orthopedic medicine is pure guesswork with zero valid evidence',
    ],
    rationale: 'Reconciling scholarly disagreement by inspecting methodological differences (e.g., swimmers vs. baseball pitchers, ages 10-12 vs. 15-17) is gold-standard objective IRR synthesis.',
    wrongReasons: [
      'Suppressing valid peer-reviewed scholarly disagreement distorts the real evidence landscape in an IRR.',
      'Accusing scholars of dishonesty without evidence violates academic fairness.',
      'Boundary differences across sports reflect nuance rather than invalidating the entire field.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'advanced', cognitiveProcess: 'analyze',
    prompt: 'When weaving a historical primary source (e.g., a 1935 Dust Bowl conservation memo) into a 2026 IWA on modern regenerative agriculture, what analytical bridge makes the synthesis seamless?',
    answer: 'Connect 1935 erosion lessons to recurring ecological principles modern farm subsidies still face',
    distractors: [
      'Insert the entire 1935 memo without comment and assume readers connect it to 2026 policy',
      'Claim 1935 farming tractors are mechanically identical to 2026 GPS-guided planters',
      'Cite the 1935 memo strictly to prove twentieth-century farmers had no soil knowledge',
    ],
    rationale: 'Connecting enduring ecological/policy principles across eras — while respecting historical differences — turns archival primary texts into powerful conceptual synthesis.',
    wrongReasons: [
      'Uncommented historical insertions leave readers guessing why a 1935 memo matters in 2026.',
      'Claiming 1935 and 2026 tractors are identical creates an anachronistic false equivalence.',
      'Dust Bowl conservation memos actually reflected pioneering soil-science responses rather than ignorance.',
    ],
  },

  // Topic 4.3 (13 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'Original text (Rivera, 2024): "Municipal bond markets penalize coastal counties that delay flood-mapping updates by charging higher borrowing spreads." Student draft: "City bond markets punish coastal counties that postpone flood-map revisions by demanding steeper borrowing spreads (Rivera, 2024)." What citation-ethics flaw appears?',
    answer: 'Patchwriting — mimics exact syntax with synonym swaps despite the citation',
    distractors: [
      'Valid independent paraphrasing requiring zero further revision',
      'Proper direct quotation missing only italics around the author\'s surname',
      'Acceptable common knowledge that requires no citation at all',
    ],
    rationale: 'Swapping "Municipal->City," "penalize->punish," and "delay->postpone" while preserving the identical syntax is patchwriting (plagiarism even with a citation); either quote verbatim or rewrite fresh syntax.',
    wrongReasons: [
      'Legitimate paraphrasing requires genuinely restructured syntax and fresh expression, not thesaurus swaps.',
      'Direct quotations require quotation marks around exact words, never synonym substitutions.',
      'Specific municipal-bond spread findings are specialized research requiring proper attribution.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which of the following requires an explicit in-text citation in an AP Seminar IRR or IWA?',
    answer: 'A paraphrased 2023 Brookings transit ridership estimate, even without quotation marks',
    distractors: [
      'The uncontroversial fact that water freezes at 0 degrees Celsius at standard pressure',
      'The student\'s own original thesis statement synthesizing five cited authors',
      'The general historical fact that the U.S. Constitution was ratified in 1788',
    ],
    rationale: 'Every borrowed statistic, research finding, argument, or specialized concept requires an inline citation whether quoted directly OR paraphrased in original words.',
    wrongReasons: [
      'Basic scientific constants like water\'s freezing point count as universal common knowledge.',
      'A student\'s own original analytical thesis does not cite itself.',
      'Widely known basic historical dates like 1788 ratification are standard common knowledge.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student wants to cite an important 2019 study by Kim that they have NOT read directly, but saw summarized inside Alvarez (2024). What is the most rigorous ethical practice?',
    answer: 'Read Kim (2019) directly first; if unavailable, cite transparently as "Kim, 2019, as cited in Alvarez, 2024"',
    distractors: [
      'List Kim (2019) directly in the bibliography as if you read it yourself without checking',
      'Attribute Kim\'s 2019 data entirely to Alvarez (2024) without mentioning Kim at all',
      'Omit both Kim and Alvarez and present the 2019 numbers as your own original fieldwork',
    ],
    rationale: 'Verifying the original primary paper prevents repeating another author\'s misreading; when truly inaccessible, indirect citation transparently shows which text you actually consulted.',
    wrongReasons: [
      'Claiming direct reading of an unread source risks propagating errors and misrepresents your bibliography.',
      'Erasing Kim\'s authorship misattributes Kim\'s empirical work to Alvarez.',
      'Presenting another scholar\'s study as your own fieldwork is severe plagiarism.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student formats paragraphs 1-4 in APA style `(Chen, 2024)` and paragraphs 5-8 in MLA style `(Patel 118)`, with Chicago-style numbered footnotes at the bottom. What documentation standard is violated?',
    answer: 'Citation consistency: apply ONE recognized academic style uniformly throughout',
    distractors: [
      'AP Seminar permits APA style exclusively and bans MLA and Chicago styles',
      'Footnotes are illegal in every university humanities discipline',
      'Using author surnames inside parentheses is forbidden in academic research',
    ],
    rationale: 'AP Seminar allows any recognized academic style (APA, MLA, Chicago), provided the writer applies that single style consistently across every in-text citation and bibliography entry.',
    wrongReasons: [
      'APA, MLA, and Chicago are all accepted in AP Seminar when applied consistently.',
      'Chicago footnotes are a respected standard across history and humanities scholarship.',
      'Parenthetical author citations are standard practice in both APA and MLA.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Original sentence: "Although mandatory recycling improved glass recovery by 12%, contamination from unwashed plastics doubled sorting costs." Student quote: "Mandatory recycling \'improved glass recovery by 12%\' with no downside." What ethical citation violation occurred?',
    answer: 'Quote mining (decontextualized quoting distorting the author\'s meaning)',
    distractors: [
      'Correct elliptical quotation preserving full scholarly nuance',
      'Appropriate paraphrase combining two independent sentences accurately',
      'Standard use of a signal phrase introducing author credentials',
    ],
    rationale: 'Snipping out a positive sub-clause while stripping the author\'s explicit cost-doubling caveat and falsely adding "with no downside" violates intellectual honesty and misrepresents the source.',
    wrongReasons: [
      'Valid ellipses may trim filler ONLY when the original author\'s core meaning remains intact.',
      'The student altered the author\'s actual conclusion from mixed/cautionary to purely glowing.',
      'No author name or credentialed signal phrase even appears in the distorted snippet.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When modifying a single pronoun or verb tense inside a direct quotation so it fits smoothly into your sentence grammar, what punctuation signals the editorial adjustment transparently?',
    answer: 'Square brackets `[ ]` around the adjusted word(s)',
    distractors: [
      'Parentheses `( )` around the entire paragraph',
      'Silent edits with no punctuation mark so readers do not notice',
      'Quotation marks removed from the modified half of the sentence',
    ],
    rationale: 'Square brackets (e.g., `"[The city] expanded rapid bus corridors"`) alert readers transparently that a minor grammatical adjustment was made without altering the author\'s meaning.',
    wrongReasons: [
      'Parentheses denote the original author\'s asides or citations, not your editorial insertions.',
      'Silently altering text inside quotation marks falsifies verbatim attribution.',
      'Dropping quotation marks around copied phrasing creates unquoted plagiarism.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What does "1-to-1 in-text to bibliography parity" mean during final proofreading of an IRR or IWA?',
    answer: 'Every in-text citation appears in the bibliography, and every listed work is cited in text',
    distractors: [
      'Every paragraph in the paper must contain exactly one citation and zero additional facts',
      'The bibliography must contain the exact same total word count as the essay body',
      'Every cited author may appear only one time across the entire 2,000-word IWA',
    ],
    rationale: 'Parity prevents both orphan in-text citations (untraceable claims) and padded bibliographies (listing unread or uncited works to inflate source count).',
    wrongReasons: [
      'Strong synthesis paragraphs routinely cite TWO or more sources in conversation.',
      'Bibliography length depends on source count and format, never matching body word count.',
      'Anchor sources may be cited multiple times across sections as their evidence engages new claims.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student copies a clean bar chart from a 2024 Pew Research report onto Slide 4 of their Individual Multimedia Presentation without adding a citation beneath the chart. Why is this a serious error?',
    answer: 'Visual data, graphs, and photographs require explicit inline attribution just like written text',
    distractors: [
      'Charts from public research institutes are exempt from attribution on visual slides',
      'Oral presentations never require citing sources unless the audience asks afterward',
      'Adding a small source credit beneath a chart ruins visual contrast automatically',
    ],
    rationale: 'Intellectual property and academic honesty cover charts, tables, maps, and photos identically to prose; every borrowed visual must carry clear source attribution right on the slide.',
    wrongReasons: [
      'Public research institutes still hold authorship requiring clear credit for borrowed graphics.',
      'Both spoken attribution and on-slide credits are mandatory in TMP and IMP scoring.',
      'A crisp 12-to-14-point credit line along the slide footer preserves clean visual hierarchy.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How do you accurately paraphrase a dense academic paragraph WITHOUT falling into patchwriting?',
    answer: 'Read for meaning, set the source aside, draft fresh syntax, then verify accuracy and cite',
    distractors: [
      'Keep the source open side by side and right-click synonyms on every third word',
      'Copy the first half verbatim without quotes and summarize only the last three words',
      'Delete the author\'s citation so readers assume the idea originated with you',
    ],
    rationale: 'Stepping away from the source text forces genuine cognitive synthesis in your own natural syntax, and double-checking afterward confirms both factual accuracy and zero copied phrasing.',
    wrongReasons: [
      'Swapping synonyms while mirroring the original sentence structure produces textbook patchwriting plagiarism.',
      'Unquoted verbatim copying of half a sentence is direct plagiarism.',
      'Omitting attribution appropriates another scholar\'s intellectual work unethically and violates citation rules.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why does AP Seminar enforce strict academic-integrity attestation regarding generative AI and external unauthorized editing on Performance Tasks?',
    answer: 'Performance Tasks evaluate authentic student inquiry, synthesis, and writing voice',
    distractors: [
      'Because digital word processors and spell-checkers are completely banned from classrooms',
      'Because teachers cannot grade typed PDFs and require handwritten parchment essays',
      'Because AP Seminar forbids researching technology or AI policy as an essay topic',
    ],
    rationale: 'Submitting AI-generated prose or ghostwritten analysis misrepresents authorship and bypasses the exact critical inquiry, source evaluation, and synthesis competencies AP Seminar certifies.',
    wrongReasons: [
      'Standard word processors and basic spelling mechanics remain routine tools.',
      'Performance Tasks are submitted digitally as typed documents to the AP Digital Portfolio.',
      'AI policy is a completely valid research topic when researched and written authentically by the student.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When using an ellipsis (`...`) inside a direct quotation, what rule protects scholarly integrity?',
    answer: 'Omit only non-essential words without reversing, hiding, or distorting the author\'s original meaning',
    distractors: [
      'Delete words like "not" or "rarely" to make an opposing author appear to support your claim',
      'Replace an entire middle page of counter-evidence with three dots to hide qualifications',
      'Place ellipses at the end of every sentence even when quoting a complete thought',
    ],
    rationale: 'Ethical ellipses trim wordy parenthetical examples for concision while faithfully preserving the original author\'s intent and qualifiers.',
    wrongReasons: [
      'Deleting negations ("not," "rarely") falsifies the source\'s meaning completely.',
      'Hiding crucial counter-evidence inside an ellipsis misleads readers about the source.',
      'Unnecessary trailing ellipses confuse readers when a sentence already ended cleanly.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an APA-style paper, a student cites a 2023 journal article authored by four researchers (Martinez, Osei, Tran, and Weber). How is the standard APA 7th-edition in-text parenthetical citation formatted from the first citation onward?',
    answer: '(Martinez et al., 2023)',
    distractors: [
      '(Martinez, Osei, Tran, Weber 2023 p.1)',
      '(et al. Martinez 2023)',
      '(Journal of Public Policy, 2023)',
    ],
    rationale: 'Under APA 7th edition, works with three or more authors use the first author\'s surname followed by `et al.` and the year from the very first in-text citation: `(Martinez et al., 2023)`.',
    wrongReasons: [
      'APA 7th abbreviates 3+ authors immediately to `et al.` and uses a comma before the year.',
      '`et al.` always follows the first author\'s surname rather than preceding it.',
      'In-text citations use author surname(s), not the journal title, whenever authors are named.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-5', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'In an academic paper, a student cites a single webpage five times across two paragraphs by writing only one parenthetical citation at the very end of Paragraph 2. Why is this risky?',
    answer: 'Readers cannot tell where borrowed claims end and where original student commentary begins',
    distractors: [
      'Citing a source more than once per paper is prohibited by MLA and APA rules',
      'Adding a signal phrase at the start of borrowed material creates automatic plagiarism',
      'Only direct block quotes ever need clear boundaries between source ideas and student voice',
    ],
    rationale: 'Clear attribution frames the START of borrowed ideas with a signal phrase and closes with a parenthetical tag so readers distinguish source material from original student analysis at every sentence.',
    wrongReasons: [
      'Important sources are routinely cited across multiple sentences or paragraphs whenever needed.',
      'Signal phrases clarify attribution cleanly and prevent boundary confusion.',
      'Paraphrased multi-sentence ideas especially need clear opening and closing boundary markers.',
    ],
  },
];

module.exports = { SEMINAR_ITEMS_U3_U4 };

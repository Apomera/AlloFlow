#!/usr/bin/env node
'use strict';

// 100 100% original, text-accessible ATI TEAS 7 Wave 2 deepening items:
// - Section 1 Reading (unit 1, T1): +25 items (1.1: 5, 1.2: 5, 1.3: 5, 1.4: 5, 1.5: 5) -> 80 total
// - Section 2 Mathematics (unit 2, T2): +25 items (2.1: 5, 2.2: 5, 2.3: 5, 2.4: 5, 2.5: 5) -> 80 total
// - Section 3 Science (unit 3, T3): +30 items (3.1: 6, 3.2: 6, 3.3: 6, 3.4: 6, 3.5: 6) -> 100 total
// - Section 4 English & Language Usage (unit 4, T4): +20 items (4.1: 4, 4.2: 4, 4.3: 4, 4.4: 4, 4.5: 4) -> 60 total
// Includes 47 executable Node-verified mathCheck() routines (Math + Physiology + Genetics + Chemistry + Reasoning).

const assert = (cond, msg) => {
  if (!cond) throw new Error('TEAS 7 Wave 2 mathCheck failed: ' + msg);
};
const approx = (a, b, eps = 1e-4) => Math.abs(a - b) <= eps;

const TEAS_ITEMS_WAVE2 = [
  // =========================================================================
  // SECTION 1: READING (+25: 1.1=5, 1.2=5, 1.3=5, 1.4=5, 1.5=5)
  // =========================================================================
  // --- 1.1 Key Ideas, Main Topics, Summaries & Supporting Details (+5) ---
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'comprehend',
    prompt: 'A community clinic bulletin explains that extending evening walk-in hours from 5:00 PM to 8:00 PM increased childhood vaccination completion by 28% among working-parent households while lowering non-urgent emergency-room visits. Which sentence best captures the central idea of the bulletin?',
    answer: 'Evening clinic hours improved pediatric immunization rates and reduced avoidable ER use',
    distractors: [
      'Parents who work daytime shifts rarely value routine preventive childhood vaccines',
      'Emergency departments should permanently close their pediatric waiting areas at night',
      'Community clinics must stop offering daytime appointments in favor of evening shifts',
    ],
    rationale: 'The bulletin directly connects extended evening hours to two measured outcomes—higher pediatric vaccination completion and fewer non-urgent ER visits—making that causal summary the central idea.',
    wrongReasons: [
      'the bulletin attributes prior gaps to daytime scheduling barriers rather than lack of parental interest in vaccines.',
      'the text describes reducing non-urgent ER visits rather than proposing closing pediatric emergency departments.',
      'extending hours until 8:00 PM adds evening access without suggesting eliminating regular daytime clinic shifts.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A short nursing newsletter notes: "Because older adults often experience a blunted thirst reflex, waiting until a resident asks for water can delay hydration. Offering small cups of water or broth during routine medication rounds helps maintain fluid balance." Which detail directly supports offering scheduled sips?',
    answer: 'Age-related blunting of the thirst reflex delays self-initiated drinking',
    distractors: [
      'Most assisted-living kitchens lack refrigeration for chilled beverages',
      'Routine medication rounds always require three full liters of water',
      'Older adults uniformly prefer savory broth over plain drinking water',
    ],
    rationale: 'The passage explicitly identifies a diminished thirst reflex as the physiological reason staff should proactively offer fluids rather than waiting for residents to ask.',
    wrongReasons: [
      'kitchen refrigeration capacity is never mentioned anywhere in the nursing newsletter excerpt.',
      'the passage specifies small cups during rounds rather than demanding three full liters at once.',
      'offering water or broth illustrates flexible choices rather than claiming residents uniformly prefer broth.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A hospital sustainability report states that switching surgical recovery units from single-use plastic pitchers to sanitized reusable stainless-steel carafes cut landfill waste by 4.2 tons annually and saved $19,000 in supply costs after the first year. What is the best objective summary?',
    answer: 'Reusable steel carafes lowered both annual surgical-unit waste and supply expenses',
    distractors: [
      'Plastic pitchers were banned statewide due to widespread chemical contamination',
      'Stainless-steel carafes doubled nursing labor hours across every hospital department',
      'Surgical recovery units eliminated all beverage service to conserve budget funds',
    ],
    rationale: 'An accurate summary synthesizes the core intervention (reusable stainless-steel carafes) and both documented results (4.2 tons less waste and $19,000 annual savings) without adding unstated claims.',
    wrongReasons: [
      'the report cites waste and cost reductions rather than any statewide ban or chemical contamination.',
      'no increase in nursing labor hours is reported in the sustainability summary.',
      'changing beverage containers maintains patient hydration rather than eliminating drink service.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'infer',
    prompt: 'A rural telehealth pilot reports that patients living over 40 miles from a cardiologist kept 91% of scheduled video follow-ups compared with 62% of prior in-person visits, yet 14% of seniors still relied on phone-only calls because home broadband speeds were too low for video. What logical inference follows?',
    answer: 'Expanding rural broadband access could help more seniors use video visits',
    distractors: [
      'Cardiologists refuse to speak with patients over standard telephone lines',
      'In-person cardiology clinics should never reopen in metropolitan areas',
      'Every rural senior owns fiber-optic internet capable of high-definition video',
    ],
    rationale: 'Because 14% of seniors fell back to audio-only calls specifically due to insufficient home broadband, improving rural internet bandwidth logically addresses the remaining barrier to full video follow-ups.',
    wrongReasons: [
      'the fact that 14% completed phone-only calls demonstrates that clinicians did accommodate telephone consultations.',
      'rural follow-up data does not support closing urban in-person cardiology offices.',
      'the passage explicitly contradicts universal broadband ownership by noting 14% lacked adequate home speeds.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'T1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An article about sleep hygiene begins with a brief anecdote about a nurse drinking espresso at 11:00 PM, then devotes three paragraphs to controlled studies showing caffeine consumed within six hours of bedtime shortens deep slow-wave sleep by 30 to 45 minutes. Why does the author include the opening anecdote?',
    answer: 'To introduce a relatable real-world scenario before presenting controlled sleep evidence',
    distractors: [
      'To prove that anecdotal stories outweigh clinical sleep-laboratory measurements',
      'To argue that hospital cafeterias should discontinue all coffee sales permanently',
      'To show that nurses are immune to caffeine\'s biological half-life effects',
    ],
    rationale: 'Authors commonly open health articles with a concise, relatable vignette to engage readers before transitioning to empirical research that establishes the broader scientific claim.',
    wrongReasons: [
      'spending three paragraphs on controlled studies shows the author relies on clinical evidence rather than anecdote alone.',
      'the excerpt examines bedtime timing within six hours rather than advocating a total cafeteria coffee ban.',
      'the anecdote introduces the exact timing problem studied afterward rather than claiming immunity to caffeine.',
    ],
  },

  // --- 1.2 Procedural Sequences, Multi-Step Directions & Informational Graphics (+5) ---
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A lab-specimen intake poster gives four steps: (1) Verify two patient identifiers before drawing blood; (2) Label the collection tube immediately at the bedside; (3) Place the sealed tube inside a biohazard bag with the requisition slip in the outer pouch; (4) Log the courier pickup timestamp. When must the technician label the tube?',
    answer: 'Immediately at the bedside right after collecting the sample and before bagging',
    distractors: [
      'After the courier arrives and signs the transport log at the front desk',
      'Before checking the patient\'s name and date of birth on the wristband',
      'Only after the specimen reaches the central laboratory testing analyzer',
    ],
    rationale: 'Step 2 places bedside labeling immediately after Step 1 (identifier verification and draw) and strictly before Step 3 (biohazard bagging), preventing mislabeled tubes from ever leaving the bedside.',
    wrongReasons: [
      'waiting until courier pickup leaves an unlabeled tube vulnerable to mix-ups during Step 3 bagging.',
      'Step 1 mandates confirming two patient identifiers prior to collection and labeling.',
      'central laboratories automatically reject unlabeled specimens rather than labeling them upon arrival.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An asthma peak-flow action card lists zones by percentage of personal best: Green (80%–100%: continue daily controller), Yellow (50%–79%: take rescue inhaler and recheck in 20 minutes), Red (below 50%: take rescue inhaler and seek urgent medical care). A patient whose personal best is 500 L/min blows 320 L/min. Which zone and action apply?',
    answer: 'Yellow zone (64%): use rescue inhaler and recheck peak flow in 20 minutes',
    distractors: [
      'Green zone (84%): continue routine daily controller with no changes',
      'Red zone (44%): bypass the rescue inhaler and wait until tomorrow morning',
      'Yellow zone (64%): stop the daily controller medication for one full week',
    ],
    rationale: 'Dividing `320 / 500 = 0.64` (64%) places the reading squarely inside the Yellow zone (`50%–79%`), directing the patient to administer the rescue inhaler and reassess in 20 minutes.',
    wrongReasons: [
      '320 out of 500 equals 64%, not 84%, so the patient is below the 80% Green-zone floor.',
      '64% is above the 50% Red-zone cutoff, and Red-zone guidance never says to skip rescue medicine and wait.',
      'the Yellow-zone instructions call for rescue medication and rechecking, not discontinuing daily controllers.',
    ],
    mathCheck: () => assert(approx((320 / 500) * 100, 64.0), 'peak flow 64%'),
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A clinic appointment directory table lists: Audiology (Suite 210, Mon/Wed), Dermatology (Suite 305, Tue/Thu), Ophthalmology (Suite 312, Mon–Fri), and Physical Therapy (Suite 104, Mon–Sat). A patient needs a Friday afternoon vision checkup. Which suite should the receptionist direct the patient to?',
    answer: 'Suite 312 (Ophthalmology)',
    distractors: [
      'Suite 210 (Audiology)',
      'Suite 305 (Dermatology)',
      'Suite 104 (Physical Therapy)',
    ],
    rationale: 'Cross-referencing both service need (vision checkup -> Ophthalmology) and day availability (Friday -> Mon–Fri) identifies Suite 312 unambiguously.',
    wrongReasons: [
      'Suite 210 houses Audiology for hearing care and operates only on Mondays and Wednesdays.',
      'Suite 305 houses Dermatology for skin care and is closed on Fridays.',
      'Suite 104 operates on Fridays but provides Physical Therapy rather than vision examinations.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A public-health bar chart compares monthly flu-clinic turnout across four sites: North (180), South (240), East (150), and West (230). A footnote reads: "East site closed for weather on two of four Saturdays." Why is the footnote essential for interpreting the chart accurately?',
    answer: 'It explains a scheduling disruption that lowers East site\'s raw monthly count',
    distractors: [
      'It proves East-side residents are legally exempt from seasonal flu vaccines',
      'It shows that the North site counted every visitor twice during Saturdays',
      'It requires discarding the South and West site numbers as fabricated data',
    ],
    rationale: 'Informational graphics footnotes supply crucial methodological context; knowing East lost half its Saturday clinics prevents readers from misattributing its lower total (150) solely to low community demand.',
    wrongReasons: [
      'weather closures describe clinic operating availability rather than any legal exemption for residents.',
      'the footnote mentions only East site weather closures and implies nothing about North site counting errors.',
      'contextualizing one site\'s missed Saturdays does not invalidate accurate counts from South and West sites.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'T1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A sterile-dressing instruction sheet warns: "Do not open the inner gauze pouch until after donning sterile gloves; if the pouch wrapper touches a non-sterile countertop, discard the packet and obtain a fresh one." A student opens the inner pouch bare-handed, then puts on sterile gloves. What rule was violated?',
    answer: 'The required sequence was reversed, contaminating the sterile inner pouch',
    distractors: [
      'The countertop should have been wiped with dry gauze after opening the pouch',
      'Sterile gloves are optional whenever the inner pouch remains inside its box',
      'Opening the pouch bare-handed is acceptable if the student works within ten seconds',
    ],
    rationale: 'Procedural instructions impose strict order dependencies: touching the inner sterile pouch before donning sterile gloves violates the explicit "not until after" sequence and breaks asepsis.',
    wrongReasons: [
      'wiping a countertop with dry gauze does not sterilize surfaces or restore a breached sterile package.',
      'the procedure explicitly mandates sterile gloves prior to handling the inner pouch.',
      'sterile technique has no ten-second grace rule; bare-handed contact contaminates sterile supplies immediately.',
    ],
  },

  // --- 1.3 Craft, Text Structure, Point of View & Author's Purpose (+5) ---
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A patient-education brochure opens with "How does a pulse oximeter differ from a blood-pressure cuff? While an oximeter uses red and infrared light to estimate arterial oxygen saturation, a sphygmomanometer measures arterial wall pressure in millimeters of mercury." Which text structure organizes this paragraph?',
    answer: 'Compare and contrast',
    distractors: [
      'Chronological historical timeline',
      'Problem and policy solution',
      'Personal narrative memoir',
    ],
    rationale: 'The signal phrasing "differ from" and "While..." systematically contrasts the mechanism and measurement output of two clinical instruments, defining a compare-and-contrast structure.',
    wrongReasons: [
      'no sequence of historical dates or step-by-step time progression appears in the excerpt.',
      'neither device is framed as a defect or problem needing a proposed corrective policy.',
      'the explanation uses neutral third-person exposition rather than personal storytelling.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A medical-journal editorial writes: "Although electronic checklists reduced central-line infections dramatically, hospitals must still fund adequate nurse-to-patient staffing if those gains are to endure." What is the author\'s primary purpose?',
    answer: 'To persuade hospital leaders to sustain staffing alongside digital safety tools',
    distractors: [
      'To entertain readers with humorous stories about hospital software updates',
      'To instruct patients step by step on inserting their own intravenous lines',
      'To define basic Latin anatomy terms for introductory college students',
    ],
    rationale: 'The modal imperative "must still fund" paired with a concession ("Although...") signals a persuasive editorial advocating policy investment in staffing.',
    wrongReasons: [
      'the tone is serious and policy-focused rather than humorous or entertaining.',
      'the editorial addresses hospital funding priorities rather than patient self-care instructions.',
      'no Latin etymology or vocabulary definitions appear in the passage.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A textbook chapter traces antibiotic discovery from Alexander Fleming\'s 1928 Penicillium observation, through 1940s mass fermentation, to modern antimicrobial stewardship committees monitoring resistance trends. Which organizational pattern structures the chapter?',
    answer: 'Chronological sequence showing historical development over time',
    distractors: [
      'Spatial layout describing rooms inside a pharmaceutical factory',
      'Cause-and-effect argument blaming physicians for all viral colds',
      'Order-of-importance list ranking hospital parking garages',
    ],
    rationale: 'Progressing explicitly from 1928 to the 1940s to modern practice organizes events along a temporal timeline, characteristic of chronological sequence.',
    wrongReasons: [
      'spatial organization arranges physical locations rather than decades of medical history.',
      'the chapter outlines historical milestones and stewardship rather than blaming clinicians for viral colds.',
      'nothing in the passage ranks physical facilities by order of importance.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an occupational-therapy handbook, the author writes: "First, position your wheelchair brakes in the locked setting. Next, scoot forward until your feet rest flat on the floor before standing." Which point of view and tone are used?',
    answer: 'Second-person instructional point of view with a clear, practical tone',
    distractors: [
      'First-person reflective point of view with a nostalgic, poetic tone',
      'Third-person omniscient point of view with a sarcastic, skeptical tone',
      'First-person plural point of view with an argumentative, confrontational tone',
    ],
    rationale: 'Using "your" and direct imperative verbs ("position," "scoot") addresses the reader in second person with a calm, practical safety-instruction tone.',
    wrongReasons: [
      'first-person narration uses "I" or "my" rather than directly instructing "you/your."',
      'the passage provides straightforward safety guidance with zero sarcasm or fictional omniscience.',
      'no "we/our" pronouns or confrontational arguments appear in the transfer instructions.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'T1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A public-health pamphlet contrasts two sentences: Version A reads "Patients noncompliant with renal diets often sabotage their own dialysis outcomes," whereas Version B reads "Patients facing grocery-cost barriers may find sodium-restricted renal diets difficult to maintain." How does word choice shift the tone from A to B?',
    answer: 'Version B replaces blaming language with objective, person-centered phrasing',
    distractors: [
      'Version B removes all mention of dietary sodium and kidney care entirely',
      'Version A uses more empathetic medical terminology than Version B',
      'Version B turns an informative pamphlet into a humorous comedic dialogue',
    ],
    rationale: 'Words like "noncompliant" and "sabotage" carry judgmental blame, whereas Version B frames structural grocery-cost barriers neutrally and respectfully without attributing malicious intent.',
    wrongReasons: [
      'Version B explicitly retains sodium-restricted renal diets while reframing barriers neutrally.',
      'calling patients "noncompliant" and accusing them of "sabotage" is far less empathetic than noting cost barriers.',
      'Version B maintains serious clinical clarity rather than adding humor or dialogue.',
    ],
  },

  // --- 1.4 Distinguishing Facts, Opinions, Bias & Stereotypes in Health Texts (+5) ---
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'Which sentence from a wellness blog post is a verifiable factual statement rather than a subjective opinion?',
    answer: 'A standard 8-fluid-ounce serving of plain skim milk provides about 8 grams of protein',
    distractors: [
      'Morning smoothies taste vastly better than any hot oatmeal breakfast could ever be',
      'Everyone who skips strength training on weekends lacks true athletic dedication',
      'Herbal tea is undeniably the most comforting beverage ever invented by humanity',
    ],
    rationale: 'Nutritional protein content per 8 fluid ounces of plain skim milk can be measured objectively against USDA food-composition tables, making it a verifiable fact.',
    wrongReasons: [
      'taste preferences ("vastly better") are subjective value judgments that cannot be empirically proved.',
      'characterizing people who rest on weekends as lacking dedication is an unsupported stereotype and opinion.',
      'calling herbal tea "the most comforting beverage ever invented" expresses personal taste rather than measurable data.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A glossy magazine article praises a $95 electrolyte powder as "far superior to plain tap water for every daily activity." In fine print at the bottom, the author discloses serving as paid brand ambassador for the powder\'s manufacturer. Which critical-reading concern is most directly raised?',
    answer: 'Financial conflict of interest introducing commercial bias into the claim',
    distractors: [
      'Violation of peer-reviewed double-blind randomization standards in hospital ICUs',
      'Insufficient use of medical Greek suffixes inside the magazine headline',
      'Excessive reliance on neutral government nutrition guidelines',
    ],
    rationale: 'Paid sponsorship by the product\'s maker creates a direct financial incentive to exaggerate benefits over inexpensive alternatives like tap water, signaling clear commercial bias.',
    wrongReasons: [
      'the excerpt is a commercial magazine piece rather than an ICU randomized clinical trial.',
      'lack of Greek medical suffixes has no bearing on an author\'s paid promotional bias.',
      'promoting an expensive brand over plain water for all activities contradicts neutral public nutrition guidance.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A comment on a community health forum asserts: "Younger nurses only stare at tablets and never connect emotionally with patients." Which reasoning flaw does this statement exemplify?',
    answer: 'Overgeneralization and age-based stereotyping without supporting evidence',
    distractors: [
      'Accurate statistical meta-analysis of national patient-satisfaction scores',
      'Objective clinical documentation of electronic health record uptime',
      'Balanced comparison of bedside charting software interfaces',
    ],
    rationale: 'Using absolute qualifiers ("only," "never") to assign negative traits to an entire age cohort of nurses without evidence constitutes an age-based stereotype and sweeping overgeneralization.',
    wrongReasons: [
      'a meta-analysis pools quantitative findings from multiple studies rather than making sweeping personal claims.',
      'EHR uptime measures software reliability rather than stereotyping nurse empathy by age.',
      'the comment criticizes younger nurses broadly rather than comparing charting software features.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A dietary supplement website cites only two tiny 10-person testimonials claiming weight loss while omitting three larger randomized trials that showed zero difference versus placebo. Which form of bias is demonstrated?',
    answer: 'Selection bias (cherry-picking anecdotes over contrary trials)',
    distractors: [
      'Instrument calibration drift in laboratory analytical balances',
      'Placebo blinding error inside surgical operating rooms',
      'Geographic sampling balance across every continent',
    ],
    rationale: 'Deliberately showcasing tiny favorable testimonials while suppressing larger negative clinical trials distorts the evidence base through cherry-picking / selection bias.',
    wrongReasons: [
      'analytical balance calibration affects physical weighing accuracy rather than selective citation of studies.',
      'surgical blinding errors do not explain a marketing site omitting negative weight-loss trials.',
      'balanced global sampling would broaden representativeness rather than hiding negative evidence.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'T1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A hospital newsletter reports: "Unit 3 achieved a 96% hand-hygiene audit score in October, up from 88% in September. Unit 3 clearly has the finest clinicians in the entire state." How should a careful reader classify the two sentences?',
    answer: 'Sentence 1 is a verifiable audit fact; Sentence 2 is an unsupported opinion',
    distractors: [
      'Both sentences are purely verifiable facts confirmed by state health registries',
      'Sentence 1 is an emotional opinion; Sentence 2 is a peer-reviewed measurement',
      'Both sentences are biased stereotypes targeting Unit 3 nursing staff',
    ],
    rationale: 'Monthly audit percentages (`88%` to `96%`) can be verified from compliance logs, whereas declaring Unit 3 "the finest clinicians in the entire state" leaps far beyond hand-hygiene data into subjective superlative opinion.',
    wrongReasons: [
      'no state registry objectively ranks one unit as "the finest clinicians" from a single month\'s hygiene audit.',
      'reversing the two sentences mislabels numeric audit records as opinion and superlative praise as measurement.',
      'praising Unit 3 is complimentary bias rather than a negative stereotype against its staff.',
    ],
  },

  // --- 1.5 Integrating Evidence, Primary Sources & Evaluating Medical Claims (+5) ---
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'A nursing student researching updated 2026 blood-pressure screening guidelines finds four documents. Which document is the strongest primary or authoritative evidence source for clinical practice?',
    answer: 'A peer-reviewed systematic review and guideline published in a cardiology journal',
    distractors: [
      'An anonymous user post on a public social-media discussion board',
      'A personal lifestyle blog summarizing a podcast episode from 2012',
      'A promotional flyer from a company selling herbal blood-pressure drops',
    ],
    rationale: 'Peer-reviewed systematic reviews and formal professional-society clinical guidelines synthesize vetted primary trials using transparent methods, far outranking anonymous forums, outdated blogs, or commercial flyers.',
    wrongReasons: [
      'anonymous forum posts lack verified credentials, peer review, and clinical accountability.',
      'a blog recapping a 2012 podcast is both secondary hearsay and severely outdated for 2026 guidelines.',
      'promotional product flyers carry commercial bias rather than independent clinical validation.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Study A (a 5-year cohort of 4,000 adults) finds people who walk 30 minutes daily have 22% fewer hospitalizations for heart failure. Study B (a 12-week randomized trial of 240 adults) shows supervised walking lowers resting systolic blood pressure by 6 mmHg. How do Study A and Study B work together?',
    answer: 'Study B supplies a causal physiological mechanism supporting Study A\'s long-term association',
    distractors: [
      'Study B directly disproves Study A because 12 weeks is shorter than 5 years',
      'Both studies prove walking cures genetic heart-valve defects without surgery',
      'Study A invalidates Study B because cohort studies always override randomized trials',
    ],
    rationale: 'Synthesizing multiple sources integrates complementary designs: Study A demonstrates long-term real-world correlation at scale, while Study B\'s randomized trial demonstrates a causal blood-pressure reduction mechanism.',
    wrongReasons: [
      'shorter randomized trials measuring intermediate biomarkers complement rather than disprove longer cohort outcomes.',
      'neither study makes any claim about curing structural congenital heart-valve defects.',
      'randomized controlled trials provide stronger causal control than observational cohorts rather than being invalidated by them.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A historian examining nursing conditions during the 1918 influenza pandemic compares a nurse\'s original 1918 shift diary with a 2024 textbook chapter summarizing pandemic nursing. How are these two documents classified?',
    answer: 'The 1918 diary is a primary source; the 2024 textbook chapter is a secondary source',
    distractors: [
      'Both documents are primary sources because both discuss the 1918 pandemic',
      'The 2024 textbook is a primary source; the 1918 diary is a tertiary index',
      'Both documents are promotional advertisements unsuitable for historical research',
    ],
    rationale: 'A diary written firsthand during the 1918 pandemic is direct contemporaneous evidence (primary source), whereas a modern textbook analyzing and synthesizing past records is a secondary source.',
    wrongReasons: [
      'writing about 1918 more than a century later makes a textbook secondary synthesis rather than a primary account.',
      'reversing the definitions misclassifies firsthand 1918 observations and modern textbook summaries.',
      'both diaries and scholarly textbooks are valid historical research sources rather than commercial ads.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A headline claims: "Drinking Green Tea Guarantees Zero Memory Loss in Old Age!" Reading the actual university paper reveals that mice given concentrated tea extract scored 12% higher on a maze test over six weeks. What gap separates the headline from the actual evidence?',
    answer: 'The headline overstates a short mouse maze study as guaranteed human prevention',
    distractors: [
      'The university paper tested exclusively human centenarians over fifty years',
      'The headline understates the findings because mice solved mazes with 100% accuracy',
      'There is no gap because animal maze scores translate identically into human guarantees',
    ],
    rationale: 'Evaluating medical claims requires checking species, dosage, duration, and effect size: a six-week concentrated-extract maze gain in mice never supports an absolute guarantee of zero human memory loss.',
    wrongReasons: [
      'the underlying paper studied mice over six weeks, not human centenarians over five decades.',
      'a 12% improvement in mice does not represent 100% accuracy or understate the headline\'s absolute guarantee.',
      'preclinical rodent models frequently fail to replicate identically in complex human aging trials.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'T1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A medical-office manager wants to evaluate whether installing acoustic ceiling tiles actually lowered waiting-room stress. Which combination of evidence would best validate the renovation\'s effectiveness?',
    answer: 'Pre- and post-renovation decibel readings paired with anonymized patient survey scores',
    distractors: [
      'A single invoice from the ceiling-tile contractor showing the purchase price',
      'One positive remark from the contractor\'s sales representative during installation',
      'A 1998 brochure listing colors available for commercial carpeting',
    ],
    rationale: 'Pairing objective before-and-after acoustic decibel measurements with structured patient-experience surveys directly tests both physical noise reduction and perceived waiting-room stress.',
    wrongReasons: [
      'a purchase invoice confirms money was spent without measuring noise levels or patient stress.',
      'a single sales representative\'s remark is biased anecdotal opinion rather than objective outcome data.',
      'an outdated carpeting brochure provides zero evidence about newly installed ceiling acoustics.',
    ],
  },

  // =========================================================================
  // SECTION 2: MATHEMATICS (+25: 2.1=5, 2.2=5, 2.3=5, 2.4=5, 2.5=5; ALL 25 mathCheck)
  // =========================================================================
  // --- 2.1 Numbers, Fractions, Decimals, Percentages & Order of Operations (+5) ---
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Evaluate the expression using standard order of operations (PEMDAS): `48 / 6 + 3 * (9 - 5)^2 - 10`.',
    answer: '46',
    distractors: ['34', '58', '134'],
    rationale: 'Simplify parentheses first (`9 - 5 = 4`), then exponents (`4^2 = 16`), then division and multiplication left to right (`48 / 6 = 8` and `3 * 16 = 48`), and finally addition/subtraction (`8 + 48 - 10 = 46`).',
    wrongReasons: [
      '34 results from multiplying `3 * 4 = 12` before squaring incorrectly or miscomputing the subtraction step.',
      '58 drops the trailing `- 10` subtraction or miscalculates `48 / 6`.',
      '134 comes from adding `8 + 3 = 11` before multiplying by `16` instead of respecting multiplication precedence.',
    ],
    mathCheck: () => assert(48 / 6 + 3 * Math.pow(9 - 5, 2) - 10 === 46, 'pemdas 46'),
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A pharmacy technician combines `2 3/8` liters of base saline with `1 5/6` liters of additive solution. What is the exact total volume as a simplified mixed number?',
    answer: '4 5/24 liters',
    distractors: ['3 8/14 liters', '4 1/4 liters', '3 19/24 liters'],
    rationale: 'Find the least common denominator `24` for eighths and sixths: `2 9/24 + 1 20/24 = 3 29/24`, which simplifies by carrying `24/24 = 1` to `4 5/24` liters.',
    wrongReasons: [
      '3 8/14 incorrectly adds numerators (`3 + 5`) and denominators (`8 + 6`) directly instead of finding a common denominator.',
      '4 1/4 equals `4 6/24`, overestimating the fractional sum by `1/24` liter.',
      '3 19/24 miscalculates `9/24 + 20/24` as `19/24` instead of `29/24`.',
    ],
    mathCheck: () => assert(approx((2 + 3 / 8) + (1 + 5 / 6), 4 + 5 / 24, 1e-9), 'mixed fraction 4 5/24'),
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Arrange the four laboratory decimal/fraction values in ascending order from LEAST to GREATEST: `7/12`, `0.56`, `5/8`, `0.585`.',
    answer: '0.56, 7/12, 0.585, 5/8',
    distractors: [
      '7/12, 0.56, 0.585, 5/8',
      '0.56, 0.585, 7/12, 5/8',
      '0.56, 7/12, 5/8, 0.585',
    ],
    rationale: 'Converting all four to decimals gives `0.560`, `7/12 ≈ 0.5833`, `0.585`, and `5/8 = 0.625`, which order strictly as `0.56 < 7/12 < 0.585 < 5/8`.',
    wrongReasons: [
      'placing `7/12` (`0.5833`) before `0.56` puts a larger value ahead of a smaller decimal.',
      'placing `0.585` before `7/12` (`0.5833`) reverses the third decimal place (`5 > 3`).',
      'placing `5/8` (`0.625`) before `0.585` mistakes `0.625` for a value smaller than `0.585`.',
    ],
    mathCheck: () => assert(0.56 < 7 / 12 && 7 / 12 < 0.585 && 0.585 < 5 / 8, 'ordering decimals'),
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A medical-supply invoice totals $480.00 before discounts. A clinic receives a 15% bulk discount first, and then 5% local sales tax is applied to the discounted price. What is the final amount owed?',
    answer: '$428.40',
    distractors: ['$432.00', '$408.00', '$456.00'],
    rationale: 'Applying the 15% discount yields `$480.00 * 0.85 = $408.00`; applying 5% sales tax to `$408.00` gives `$408.00 * 1.05 = $428.40`.',
    wrongReasons: [
      '$432.00 mistakenly subtracts 5% from 15% for a flat 10% reduction (`480 * 0.90`) instead of applying tax sequentially to the discounted subtotal.',
      '$408.00 is the pre-tax discounted subtotal before adding the 5% local sales tax.',
      '$456.00 applies only a 5% net reduction (`480 * 0.95`) rather than 15% off followed by 5% tax.',
    ],
    mathCheck: () => assert(approx(480 * 0.85 * 1.05, 428.4, 1e-6), 'discount then tax 428.40'),
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'T2', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A nursing cohort has 160 applicants. Exactly 3/5 pass the written pre-screen, and 75% of those who pass the pre-screen complete clinical onboarding. How many applicants complete clinical onboarding?',
    answer: '72 applicants',
    distractors: ['96 applicants', '60 applicants', '84 applicants'],
    rationale: 'First compute `160 * (3/5) = 96` applicants passing the pre-screen; then `96 * 0.75 = 72` applicants finish clinical onboarding.',
    wrongReasons: [
      '96 is the intermediate number who pass the written pre-screen before taking 75% for onboarding.',
      '60 miscomputes `75%` of `80` instead of `75%` of `96`.',
      '84 adds an extra 12 applicants by misapplying `3/5` or `3/4` multiplication.',
    ],
    mathCheck: () => assert(160 * (3 / 5) * 0.75 === 72, 'multi-step fraction percent 72'),
  },

  // --- 2.2 Linear Equations, Word Problems & Algebraic Inequalities (+5) ---
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A biomedical lab budget model balances supply costs using the linear equation `4(2x - 3) = 5x + 15`, where `x` represents weekly kit packs. What value of `x` satisfies this equation?',
    answer: 'x = 9',
    distractors: ['x = 3', 'x = 6', 'x = 12'],
    rationale: 'Distribute on the left to get `8x - 12 = 5x + 15`; subtract `5x` and add `12` to both sides yielding `3x = 27`, so `x = 9`.',
    wrongReasons: [
      'x = 3 comes from forgetting to multiply `-3` by `4` (writing `8x - 3 = 5x + 15` and subtracting 3 instead of adding 12).',
      'x = 6 yields `4(9) = 36` on the left versus `5(6) + 15 = 45` on the right, failing equality.',
      'x = 12 yields `84` on the left versus `75` on the right, failing equality.',
    ],
    mathCheck: () => { const x = 9; assert(4 * (2 * x - 3) === 5 * x + 15, 'linear x=9'); },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Solve the linear inequality for `n`: `-3n + 14 >= 29`.',
    answer: 'n <= -5',
    distractors: ['n >= -5', 'n <= 5', 'n >= 14.3'],
    rationale: 'Subtract `14` from both sides to get `-3n >= 15`; divide by `-3` and reverse the inequality sign because you divided by a negative number, giving `n <= -5`.',
    wrongReasons: [
      '`n >= -5` forgets to flip the inequality sign when dividing both sides by `-3`.',
      '`n <= 5` drops the negative sign when dividing `15` by `-3`.',
      '`n >= 14.3` adds `14` to `29` (`43 / 3`) instead of subtracting `14` from `29`.',
    ],
    mathCheck: () => assert((-3 * (-5) + 14 >= 29) && (-3 * (-6) + 14 >= 29) && !(-3 * (-4) + 14 >= 29), 'inequality n<=-5'),
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A mobile phlebotomy service charges a flat $35 travel fee plus $18 per blood draw. If a clinic\'s total bill for one afternoon visit is $179, how many blood draws were performed?',
    answer: '8 blood draws',
    distractors: ['6 blood draws', '10 blood draws', '12 blood draws'],
    rationale: 'Model the invoice with `35 + 18d = 179`; subtract the `$35` travel fee to get `18d = 144`, then divide by `$18` per draw to find `d = 8` blood draws.',
    wrongReasons: [
      '6 draws would cost `35 + 108 = $143`, which is `$36` below the `$179` invoice.',
      '10 draws would cost `35 + 180 = $215`, exceeding the `$179` total.',
      '12 draws comes from dividing `179 + 35` by `18` instead of subtracting the `$35` flat fee.',
    ],
    mathCheck: () => assert((179 - 35) / 18 === 8 && 35 + 18 * 8 === 179, 'phlebotomy 8 draws'),
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A medical-office supply order includes `b` boxes of gloves at $14 per box and 4 more boxes of masks than gloves (`b + 4`) at $10 per box. If the combined cost is $280, how many boxes of gloves were ordered?',
    answer: '10 boxes of gloves',
    distractors: ['14 boxes of gloves', '8 boxes of gloves', '12 boxes of gloves'],
    rationale: 'Solve `14b + 10(b + 4) = 280` -> `24b + 40 = 280` -> `24b = 240` -> `b = 10` boxes of gloves (and `14` boxes of masks).',
    wrongReasons: [
      '14 is the number of mask boxes (`b + 4`), not the requested number of glove boxes.',
      '8 boxes of gloves plus 12 boxes of masks costs only `112 + 120 = $232`.',
      '12 boxes of gloves plus 16 boxes of masks costs `168 + 160 = $328`, overshooting `$280`.',
    ],
    mathCheck: () => { const b = (280 - 40) / 24; assert(b === 10 && 14 * b + 10 * (b + 4) === 280, 'gloves b=10'); },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'T2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Solve the formula for Celsius temperature `C` in terms of Fahrenheit `F`, starting from `F = (9/5)C + 32`, and then evaluate `C` when `F = 68°F`.',
    answer: 'C = (5/9)(F - 32); C = 20°C',
    distractors: [
      'C = (9/5)(F - 32); C = 64.8°C',
      'C = (5/9)F - 32; C = 5.8°C',
      'C = (5/9)(F + 32); C = 55.6°C',
    ],
    rationale: 'Subtract `32` first (`F - 32 = (9/5)C`) and then multiply both sides by the reciprocal `5/9` to obtain `C = (5/9)(F - 32)`; plugging in `68` gives `(5/9)(36) = 20°C`.',
    wrongReasons: [
      'multiplying by `9/5` instead of `5/9` fails to invert the fraction when isolating `C`.',
      'omitting parentheses around `F - 32` subtracts 32 AFTER multiplying by `5/9`, producing an invalid temperature.',
      'adding `32` instead of subtracting `32` moves the constant term with the wrong sign.',
    ],
    mathCheck: () => assert(approx(((68 - 32) * 5) / 9, 20, 1e-9), 'F=68 -> C=20'),
  },

  // --- 2.3 Ratios, Proportions, Unit Rates & Percent Change (+5) ---
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A liquid oral antibiotic is supplied at 125 mg per 5 mL. If a pediatrician orders a 300 mg dose, how many milliliters should be measured?',
    answer: '12 mL',
    distractors: ['10 mL', '15 mL', '24 mL'],
    rationale: 'Set up the proportion `125 mg / 5 mL = 300 mg / x mL` (`25 mg/mL`); dividing `300 / 25` yields exactly `12 mL`.',
    wrongReasons: [
      '10 mL supplies only `250 mg`, underdosing the prescribed `300 mg` order.',
      '15 mL supplies `375 mg`, exceeding the ordered dose by `75 mg`.',
      '24 mL doubles the required volume and delivers `600 mg`.',
    ],
    mathCheck: () => assert(approx((300 * 5) / 125, 12, 1e-9), '300mg -> 12mL'),
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An outpatient clinic saw 320 patients in January and 368 patients in February. What was the exact percent increase in patient visits from January to February?',
    answer: '15% increase',
    distractors: ['13% increase', '48% increase', '115% increase'],
    rationale: 'Percent change divides the difference by the original baseline: `(New - Old) / Old * 100 = (368 - 320) / 320 * 100 = (48 / 320) * 100 = 15%` increase.',
    wrongReasons: [
      '13% mistakenly divides `48` by the new February value (`368`) instead of the January baseline (`320`).',
      '48% confuses the raw increase of `48` patients with a percentage.',
      '115% is February\'s visits expressed as a total percentage of January rather than the percent increase.',
    ],
    mathCheck: () => assert(approx(((368 - 320) / 320) * 100, 15, 1e-9), 'percent increase 15%'),
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A disinfectant concentrate mixes with water in a `1 : 19` (concentrate : water) ratio by volume. How many milliliters of concentrate are needed to prepare 2,000 mL (2.0 L) of final working solution?',
    answer: '100 mL of concentrate',
    distractors: ['105.3 mL of concentrate', '200 mL of concentrate', '380 mL of concentrate'],
    rationale: 'A `1 : 19` part-to-part ratio has `1 + 19 = 20` total parts; concentrate represents `1/20` of the total `2,000 mL` solution, which equals `2,000 / 20 = 100 mL` (plus `1,900 mL` water).',
    wrongReasons: [
      '105.3 mL divides `2,000` by `19` instead of by the `20` total parts (`1 + 19`).',
      '200 mL corresponds to a `1 : 9` (10%) mixture rather than a `1 : 19` (5%) mixture.',
      '380 mL confuses 19% with 1 part in 20.',
    ],
    mathCheck: () => assert(2000 / (1 + 19) === 100, 'ratio 1:19 -> 100mL'),
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An infusion pump delivers 750 mL of normal saline over 6 hours. What is the unit infusion rate in milliliters per hour (mL/hr)?',
    answer: '125 mL/hr',
    distractors: ['115 mL/hr', '150 mL/hr', '90 mL/hr'],
    rationale: 'Calculate the hourly unit rate by dividing total infused saline volume by total infusion hours: `750 mL / 6 hr = 125 mL/hr` continuously.',
    wrongReasons: [
      '115 mL/hr over 6 hours delivers only `690 mL`, falling `60 mL` short.',
      '150 mL/hr corresponds to infusing `750 mL` in 5 hours rather than 6 hours.',
      '90 mL/hr over 6 hours delivers only `540 mL`.',
    ],
    mathCheck: () => assert(750 / 6 === 125, '750mL / 6hr = 125'),
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'T2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A clinic\'s average monthly paper usage dropped from 625 reams to 500 reams after adopting digital intake tablets. What percent decrease occurred?',
    answer: '20% decrease',
    distractors: ['25% decrease', '12.5% decrease', '80% decrease'],
    rationale: 'Percent decrease divides the reduction by the original 625-ream baseline: `(625 - 500) / 625 * 100 = (125 / 625) * 100 = 20%` decrease.',
    wrongReasons: [
      '25% divides the `125`-ream reduction by the new `500`-ream value instead of the original `625`-ream baseline.',
      '12.5% misplaces a decimal point on the `125`-ream reduction.',
      '80% represents the remaining paper usage (`500 / 625`), not the percentage reduction.',
    ],
    mathCheck: () => assert(approx(((625 - 500) / 625) * 100, 20, 1e-9), '20% decrease'),
  },

  // --- 2.4 Metric, Household, Weight & Temperature Conversions (+5) ---
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A laboratory protocol calls for 0.045 grams of reagent powder. How many milligrams (mg) is 0.045 g?',
    answer: '45 mg',
    distractors: ['4.5 mg', '450 mg', '0.45 mg'],
    rationale: 'Because `1 g = 1,000 mg` in the metric SI system, multiplying `0.045 * 1,000` shifts the decimal three places right to yield exactly `45 mg`.',
    wrongReasons: [
      '4.5 mg shifts the decimal only two places (`* 100`) instead of three (`* 1,000`).',
      '450 mg shifts four places (`* 10,000`), overdosing the reagent tenfold.',
      '0.45 mg shifts only one place (`* 10`) instead of three.',
    ],
    mathCheck: () => assert(approx(0.045 * 1000, 45, 1e-9), '0.045g = 45mg'),
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A patient weighs 187 pounds (lb). Using the standard clinical conversion `1 kg = 2.2 lb`, what is the patient\'s weight in kilograms?',
    answer: '85 kg',
    distractors: ['75 kg', '93.5 kg', '411.4 kg'],
    rationale: 'Because kilograms are larger units than pounds (`1 kg = 2.2 lb`), divide `187 lb` by `2.2 lb/kg` to obtain exactly `85.0 kg`.',
    wrongReasons: [
      '75 kg equals `165 lb`, understating the patient\'s weight by `22 lb`.',
      '93.5 kg divides by `2.0` instead of the accurate `2.2` conversion factor.',
      '411.4 kg multiplies `187 * 2.2` instead of dividing by `2.2`.',
    ],
    mathCheck: () => assert(approx(187 / 2.2, 85, 1e-9), '187 lb = 85 kg'),
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an 8-hour shift, a patient drinks one 6-fluid-ounce cup of juice, one 8-fluid-ounce glass of water, and 2 tablespoons of liquid supplement. Using `1 fl oz = 30 mL` and `1 tbsp = 15 mL`, what is the patient\'s total oral intake in milliliters?',
    answer: '450 mL',
    distractors: ['420 mL', '430 mL', '480 mL'],
    rationale: 'Convert each item to milliliters: `(6 + 8) * 30 = 14 * 30 = 420 mL` from cups, plus `2 * 15 = 30 mL` from tablespoons, totaling `420 + 30 = 450 mL`.',
    wrongReasons: [
      '420 mL omits the 30 mL contributed by the two tablespoons of liquid supplement.',
      '430 mL mistakenly uses `5 mL` (one teaspoon) instead of `15 mL` (one tablespoon).',
      '480 mL counts each tablespoon as `30 mL` (one full ounce) instead of `15 mL`.',
    ],
    mathCheck: () => assert((6 + 8) * 30 + 2 * 15 === 450, 'intake 450 mL'),
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A pediatric clinic records a child\'s temperature at `38.5°C`. Convert `38.5°C` to degrees Fahrenheit using `F = (9/5)C + 32`.',
    answer: '101.3°F',
    distractors: ['99.5°F', '103.1°F', '69.3°F'],
    rationale: 'Substitute `C = 38.5` into `F = (9/5)C + 32`: multiply `38.5 * 1.8 = 69.3`, then add the `32` offset to obtain `101.3°F`.',
    wrongReasons: [
      '99.5°F corresponds to `37.5°C`, one full Celsius degree (1.8°F) lower than `38.5°C`.',
      '103.1°F corresponds to `39.5°C`, one full Celsius degree higher than `38.5°C`.',
      '69.3°F forgets to add the `+ 32` Fahrenheit offset after multiplying by `9/5`.',
    ],
    mathCheck: () => assert(approx((38.5 * 9) / 5 + 32, 101.3, 1e-6), '38.5C = 101.3F'),
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'T2', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A physical-therapy walking track is 0.35 kilometers long. If a recovering patient completes 4 full laps, how many meters did the patient walk?',
    answer: '1,400 meters',
    distractors: ['140 meters', '350 meters', '14,000 meters'],
    rationale: 'Four full laps cover `4 * 0.35 = 1.4 km`; multiplying by `1,000 m/km` converts kilometers cleanly to `1,400 meters` walked.',
    wrongReasons: [
      '140 meters multiplies by `100` instead of `1,000` meters per kilometer.',
      '350 meters equals the distance of only one single lap rather than four laps.',
      '14,000 meters shifts the decimal an extra place (`* 10,000`) instead of `* 1,000`.',
    ],
    mathCheck: () => assert(approx(0.35 * 4 * 1000, 1400, 1e-9), '1400m'),
  },

  // --- 2.5 Geometry (Perimeter, Area, Volume) & Descriptive Statistics (+5) ---
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A rectangular examination room measures 12 feet long by 9 feet wide. What are its floor area and wall perimeter respectively?',
    answer: 'Area 108 sq ft; perimeter 42 ft',
    distractors: [
      'Area 42 sq ft; perimeter 108 ft',
      'Area 108 sq ft; perimeter 21 ft',
      'Area 54 sq ft; perimeter 42 ft',
    ],
    rationale: 'Rectangle area equals `length * width = 12 * 9 = 108 sq ft`, and perimeter equals `2(12 + 9) = 2(21) = 42 ft`.',
    wrongReasons: [
      'swapping 42 and 108 reverses perimeter (linear distance around the room) and area (square footage).',
      '21 ft is only the semi-perimeter (`12 + 9`), covering two sides instead of all four walls.',
      '54 sq ft is half the rectangle\'s area (the area of a triangle with base 12 and height 9).',
    ],
    mathCheck: () => assert(12 * 9 === 108 && 2 * (12 + 9) === 42, 'rect 108/42'),
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A rectangular sharps-disposal carton measures 25 cm long, 16 cm wide, and 20 cm tall. What is its internal volume in cubic centimeters (`cm^3`)?',
    answer: '8,000 cm^3',
    distractors: ['4,000 cm^3', '2,440 cm^3', '610 cm^3'],
    rationale: 'Rectangular prism volume equals `length * width * height = 25 * 16 * 20 = 400 * 20 = 8,000 cm^3` (8.0 liters).',
    wrongReasons: [
      '4,000 cm^3 halves the true volume by miscomputing `25 * 16 = 200` instead of `400`.',
      '2,440 cm^2 is the exterior surface area `2(400 + 500 + 320)`, not the internal volume.',
      '610 confuses adding the three dimensions (`61 * 10`) with multiplying all three dimensions.',
    ],
    mathCheck: () => assert(25 * 16 * 20 === 8000, 'volume 8000'),
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A right-triangular wheelchair ramp rises 3 feet vertically over a horizontal run of 4 feet. What is the sloped length (hypotenuse) of the ramp?',
    answer: '5 feet',
    distractors: ['7 feet', '6 feet', '3.5 feet'],
    rationale: 'By the Pythagorean theorem, `c = sqrt(3^2 + 4^2) = sqrt(9 + 16) = sqrt(25) = 5 feet` (the classic 3-4-5 right triangle).',
    wrongReasons: [
      '7 feet simply adds the two legs (`3 + 4`) rather than taking the square root of the sum of squares.',
      '6 feet represents `0.5 * 3 * 4` (area) rather than the hypotenuse length.',
      '3.5 feet averages the legs and is shorter than the 4-foot horizontal leg, impossible for a hypotenuse.',
    ],
    mathCheck: () => assert(Math.hypot(3, 4) === 5, '3-4-5 right triangle'),
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Six patients in a physical-therapy group record resting heart rates (bpm) of `62, 68, 70, 74, 76, 94`. What are the exact median and mean of this dataset?',
    answer: 'Median 72 bpm; mean 74 bpm',
    distractors: [
      'Median 74 bpm; mean 72 bpm',
      'Median 70 bpm; mean 74 bpm',
      'Median 72 bpm; mean 78 bpm',
    ],
    rationale: 'For an even count of 6 sorted values, the median averages the middle two (`(70 + 74) / 2 = 72 bpm`), and the mean equals `(62 + 68 + 70 + 74 + 76 + 94) / 6 = 444 / 6 = 74 bpm` (pulled slightly above the median by the 94 bpm outlier).',
    wrongReasons: [
      'swapping 74 and 72 reverses the right-skewed mean (`74`) and central median (`72`).',
      '70 is only the third value rather than the average of the third and fourth values (`70` and `74`).',
      '78 overstates the sum by 24 beats per minute.',
    ],
    mathCheck: () => {
      const a = [62, 68, 70, 74, 76, 94];
      const med = (a[2] + a[3]) / 2;
      const mean = a.reduce((s, v) => s + v, 0) / a.length;
      assert(med === 72 && mean === 74, 'median 72 mean 74');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'T2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A circular sterilization autoclave chamber has a diameter of 12 inches. Using `pi ≈ 3.14`, what is the cross-sectional area of the circular door in square inches?',
    answer: '113.04 sq in',
    distractors: ['452.16 sq in', '37.68 sq in', '75.36 sq in'],
    rationale: 'First halve the diameter to find the radius (`r = 12 / 2 = 6 in`); then apply `A = pi * r^2 = 3.14 * 6^2 = 3.14 * 36 = 113.04 sq in`.',
    wrongReasons: [
      '452.16 sq in mistakenly squares the full 12-inch diameter (`3.14 * 144`) instead of the 6-inch radius.',
      '37.68 in is the circumference (`pi * d = 3.14 * 12`) rather than the area.',
      '75.36 confuses `2 * pi * d` with circular area.',
    ],
    mathCheck: () => assert(approx(3.14 * 6 * 6, 113.04, 1e-6), 'circle area 113.04'),
  },

  // =========================================================================
  // SECTION 3: SCIENCE (+30: 3.1=6, 3.2=6, 3.3=6, 3.4=6, 3.5=6; 22 mathCheck)
  // =========================================================================
  // --- 3.1 Human A&P I: Cardio, Resp, Nervous, Muscular & Skeletal (+6) ---
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A resting adult has a heart rate (HR) of 72 beats/min and a stroke volume (SV) of 70 mL/beat. What is the individual\'s cardiac output (CO) in liters per minute?',
    answer: '5.04 L/min (5,040 mL/min)',
    distractors: [
      '1.42 L/min (1,420 mL/min)',
      '10.08 L/min (10,080 mL/min)',
      '0.50 L/min (504 mL/min)',
    ],
    rationale: 'Cardiac output equals `HR * SV = 72 beats/min * 70 mL/beat = 5,040 mL/min`, which converts (`÷ 1,000`) to `5.04 L/min`, matching normal adult resting output (~5 L/min).',
    wrongReasons: [
      '1.42 L/min adds 72 and 70 (`142 * 10`) instead of multiplying heart rate by stroke volume.',
      '10.08 L/min doubles the calculated cardiac output (`5.04 L/min`) by applying an extra factor of two.',
      '0.50 L/min misplaces the metric decimal point by a factor of ten when converting mL to liters.',
    ],
    mathCheck: () => assert(approx((72 * 70) / 1000, 5.04, 1e-6), 'CO 5.04 L/min'),
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult breathes at a respiratory rate of 14 breaths/min with a tidal volume of 500 mL per breath, of which 150 mL occupies anatomical dead space. What is the person\'s alveolar ventilation rate in mL/min?',
    answer: '4,900 mL/min (4.9 L/min)',
    distractors: [
      '7,000 mL/min (7.0 L/min)',
      '2,100 mL/min (2.1 L/min)',
      '6,850 mL/min (6.85 L/min)',
    ],
    rationale: 'Alveolar ventilation subtracts dead space per breath first: `(500 - 150) mL * 14 breaths/min = 350 * 14 = 4,900 mL/min` reaching gas-exchange alveoli.',
    wrongReasons: [
      '7,000 mL/min (`500 * 14`) is total minute ventilation before subtracting anatomical dead space.',
      '2,100 mL/min (`150 * 14`) measures only dead-space ventilation rather than effective alveolar air.',
      '6,850 mL/min subtracts `150 mL` only once instead of subtracting it from every single breath.',
    ],
    mathCheck: () => assert((500 - 150) * 14 === 4900, 'alveolar vent 4900'),
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Trace oxygen-poor blood returning from the systemic veins into the heart on its way to the lungs. Which exact chamber and valve sequence does blood pass through on the right side of the heart?',
    answer: 'Right atrium -> tricuspid valve -> right ventricle -> pulmonary semilunar valve',
    distractors: [
      'Left atrium -> bicuspid valve -> left ventricle -> aortic semilunar valve',
      'Right atrium -> mitral valve -> right ventricle -> aortic semilunar valve',
      'Right ventricle -> tricuspid valve -> right atrium -> pulmonary veins',
    ],
    rationale: 'Deoxygenated blood enters the right atrium from the venae cavae, crosses the right AV (tricuspid) valve into the right ventricle, and exits through the pulmonary semilunar valve into the pulmonary trunk.',
    wrongReasons: [
      'the left atrium, bicuspid (mitral) valve, left ventricle, and aortic valve pump oxygenated blood to the systemic body.',
      'the mitral valve and aortic valve belong strictly to the left side of the heart, not the right.',
      'blood flows from atrium to ventricle and out the pulmonary artery, never backward through the tricuspid valve into veins.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During skeletal muscle contraction, which ion is released from the sarcoplasmic reticulum to bind troponin, shifting tropomyosin off actin\'s myosin-binding sites so cross-bridge cycling can begin?',
    answer: 'Calcium ions (Ca2+)',
    distractors: [
      'Chloride ions (Cl-)',
      'Iron ions (Fe2+)',
      'Bicarbonate ions (HCO3-)',
    ],
    rationale: 'An action potential traveling down T-tubules triggers sarcoplasmic reticulum release of `Ca2+`, which binds troponin to expose actin binding sites for myosin heads.',
    wrongReasons: [
      'chloride ions mediate inhibitory neuronal hyperpolarization rather than binding skeletal troponin.',
      'iron ions bind oxygen inside hemoglobin and myoglobin rather than triggering troponin conformational change.',
      'bicarbonate ions buffer blood pH in plasma rather than initiating sarcomere cross-bridge attachment.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In the peripheral nervous system, Schwann cells wrap myelin sheaths around axons with small unmyelinated gaps called nodes of Ranvier. How does this myelinated arrangement speed action-potential conduction?',
    answer: 'Saltatory conduction jumps depolarization rapidly from node to node',
    distractors: [
      'Myelin dissolves voltage-gated sodium channels across the entire neuron',
      'Continuous slow ion leakage moves backward toward the dendrites',
      'Myelin converts electrical impulses into bloodborne endocrine hormones',
    ],
    rationale: 'Insulating myelin prevents current leakage along internodes so voltage-gated `Na+` channels fire only at the nodes of Ranvier, allowing rapid saltatory ("jumping") conduction.',
    wrongReasons: [
      'voltage-gated sodium channels remain densely concentrated at every node of Ranvier to regenerate action potentials.',
      'action potentials propagate forward from axon hillock to synaptic terminals via saltatory jumps, not backward.',
      'myelin insulates electrical axonal conduction rather than converting impulses into endocrine hormones.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A patient\'s blood pressure measures 120/75 mmHg. Using the standard physiological approximation `MAP ≈ (SBP + 2 * DBP) / 3`, what is the patient\'s Mean Arterial Pressure (MAP)?',
    answer: '90 mmHg',
    distractors: ['97.5 mmHg', '105 mmHg', '45 mmHg'],
    rationale: 'Because the heart spends roughly two-thirds of the cardiac cycle in diastole, `MAP ≈ (120 + 2 * 75) / 3 = (120 + 150) / 3 = 270 / 3 = 90 mmHg` (healthy organ perfusion >= 65 mmHg).',
    wrongReasons: [
      '97.5 mmHg takes the simple unweighted average `(120 + 75) / 2`, ignoring longer diastolic duration.',
      '105 mmHg mistakenly weights systolic pressure twice (`(240 + 75) / 3`) instead of diastolic pressure.',
      '45 mmHg is the pulse pressure (`120 - 75`), not the mean arterial pressure.',
    ],
    mathCheck: () => assert((120 + 2 * 75) / 3 === 90, 'MAP 90'),
  },

  // --- 3.2 Human A&P II: Endocrine, GI, Renal, Immune, Integumentary & Repro (+6) ---
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'After a high-carbohydrate meal raises blood glucose, which endocrine organ and hormone act to stimulate liver glycogenesis and cellular glucose uptake to restore homeostasis?',
    answer: 'Pancreatic beta cells secreting insulin',
    distractors: [
      'Pancreatic alpha cells secreting glucagon',
      'Parathyroid glands secreting parathyroid hormone',
      'Posterior pituitary secreting antidiuretic hormone',
    ],
    rationale: 'Elevated blood glucose stimulates beta cells in the pancreatic islets of Langerhans to release insulin, promoting cellular uptake and glycogen storage via negative feedback.',
    wrongReasons: [
      'glucagon from pancreatic alpha cells raises low blood glucose by breaking down liver glycogen.',
      'parathyroid hormone regulates serum calcium and phosphate rather than lowering post-meal blood glucose.',
      'antidiuretic hormone promotes renal water reabsorption rather than stimulating cellular glucose uptake.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Inside a functional kidney nephron, where does initial pressure-driven filtration of water, glucose, amino acids, and urea out of blood plasma into the renal tubule occur?',
    answer: 'Glomerulus into Bowman\'s (glomerular) capsule',
    distractors: [
      'Collecting duct into the urinary bladder',
      'Urethra into the renal pelvis',
      'Distal convoluted tubule into the adrenal cortex',
    ],
    rationale: 'High hydrostatic pressure in the glomerular capillary tuft forces water and small solutes across the filtration membrane into Bowman\'s capsule while retaining large plasma proteins and blood cells.',
    wrongReasons: [
      'the collecting duct adjusts final urine concentration under ADH control rather than performing initial blood filtration.',
      'the urethra drains urine out of the body from the bladder rather than filtering blood.',
      'the adrenal cortex is an endocrine gland sitting atop the kidney, not part of nephron filtration.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A healthy adult\'s kidneys generate a Glomerular Filtration Rate (GFR) of 125 mL/min, yet produce only 1.5 liters of urine over 24 hours (1,440 minutes). Approximately what percentage of the 180 liters of daily glomerular filtrate is reabsorbed back into the bloodstream?',
    answer: 'About 99.2% reabsorbed',
    distractors: ['About 50.0% reabsorbed', 'About 85.0% reabsorbed', 'About 12.5% reabsorbed'],
    rationale: 'Daily filtrate volume equals `125 mL/min * 1,440 min = 180,000 mL = 180 L`; reabsorbing `180 - 1.5 = 178.5 L` equals `(178.5 / 180) * 100 ≈ 99.17%` (about 99.2%) reclaimed by renal tubules.',
    wrongReasons: [
      '50% reabsorption would cause fatal dehydration by excreting 90 liters of urine daily.',
      '85% reabsorption would still excrete 27 liters of urine per day.',
      '12.5% confuses the numerical value of GFR (`125 mL/min`) with a percentage.',
    ],
    mathCheck: () => {
      const filtL = (125 * 1440) / 1000;
      const reabsPct = ((filtL - 1.5) / filtL) * 100;
      assert(filtL === 180 && approx(reabsPct, 99.1667, 0.05), 'renal reabsorption 99.2%');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A newborn receives protective IgG antibodies across the placenta before birth and IgA antibodies through breast milk without making those antibodies yet. Which exact immunity classification describes this protection?',
    answer: 'Naturally acquired passive immunity',
    distractors: [
      'Artificially acquired active immunity',
      'Naturally acquired active immunity',
      'Artificially acquired passive immunity',
    ],
    rationale: 'Receiving preformed maternal antibodies through natural biological transfer (placenta or breast milk) without generating one\'s own memory B cells defines naturally acquired passive immunity.',
    wrongReasons: [
      'artificially acquired active immunity results from vaccination stimulating the recipient\'s own memory response.',
      'naturally acquired active immunity develops after recovering from an actual infection.',
      'artificially acquired passive immunity comes from clinical injection of antitoxin or immune-globulin serum.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In the digestive tract, bile is synthesized by the liver, stored and concentrated in the gallbladder, and released into the duodenum. What is bile\'s primary physiological role in digestion?',
    answer: 'Emulsifying large dietary lipid globules into tiny droplets for pancreatic lipase',
    distractors: [
      'Chemically hydrolyzing starch polymers into maltose inside the mouth',
      'Lowering gastric stomach pH to 1.5 to activate pepsinogen directly',
      'Synthesizing intrinsic factor required for colonic water absorption',
    ],
    rationale: 'Bile salts are amphipathic detergents—not digestive enzymes—that mechanically disperse fat globules into tiny micelles, dramatically increasing surface area for enzymatic breakdown by pancreatic lipase.',
    wrongReasons: [
      'salivary amylase initiates carbohydrate starch breakdown in the oral cavity, not bile.',
      'parietal cells in the stomach secrete hydrochloric acid (`HCl`) to activate pepsinogen, whereas bile enters the alkaline duodenum.',
      'gastric parietal cells produce intrinsic factor for vitamin B12 absorption in the ileum, not colonic water uptake.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Which skin layer contains dense irregular connective tissue, blood vessels, sweat glands, hair follicles, and sensory nerve endings beneath the avascular stratified squamous epidermis?',
    answer: 'Dermis',
    distractors: [
      'Stratum corneum',
      'Stratum basale',
      'Periosteum',
    ],
    rationale: 'The dermis sits directly beneath the avascular epidermis and supplies nutrients, thermoregulatory sweat glands, vasculature, collagen/elastin resilience, and sensory receptors.',
    wrongReasons: [
      'the stratum corneum is the outermost dead keratinized layer of the epidermis and lacks blood vessels.',
      'the stratum basale is the deepest single mitotic cell layer of the epidermis rather than the vascular connective-tissue layer.',
      'the periosteum is the fibrous membrane wrapping bones, not a layer of the integumentary system.',
    ],
  },

  // --- 3.3 Cell Biology, Macromolecules, Mitosis/Meiosis, DNA & Punnett Genetics (+6) ---
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A double-stranded DNA segment contains 22% guanine (G) bases. Applying Chargaff\'s base-pairing rules (`G = C`, `A = T`), what percentage of the DNA segment consists of adenine (A)?',
    answer: '28% adenine',
    distractors: ['22% adenine', '56% adenine', '78% adenine'],
    rationale: 'Because `G = C = 22%`, guanine and cytosine together account for `44%`; the remaining `100% - 44% = 56%` splits equally between adenine and thymine (`56% / 2 = 28%` each).',
    wrongReasons: [
      '22% is the percentage of cytosine (`C`), which pairs with guanine rather than adenine.',
      '56% is the combined total of BOTH adenine and thymine (`A + T`), not adenine alone.',
      '78% equals `100% - 22%`, forgetting to subtract cytosine and halve the `A + T` remainder.',
    ],
    mathCheck: () => { const g = 22, c = g, a = (100 - g - c) / 2; assert(a === 28, 'Chargaff A=28%'); },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two parents are both heterozygous carriers (`Aa`) for an autosomal recessive metabolic trait. Using a Punnett square, what exact probability do they have of having an affected child (`aa`) and a carrier child (`Aa`) respectively?',
    answer: '25% affected (aa) and 50% carrier (Aa)',
    distractors: [
      '50% affected (aa) and 25% carrier (Aa)',
      '25% affected (aa) and 25% carrier (Aa)',
      '75% affected (aa) and 25% unaffected (AA)',
    ],
    rationale: 'Crossing `Aa x Aa` produces genotypes `AA` (1/4 = 25%), `Aa` (2/4 = 50% carrier), and `aa` (1/4 = 25% affected).',
    wrongReasons: [
      'reversing 50% and 25% swaps the heterozygous carrier fraction (`2/4`) with the homozygous recessive fraction (`1/4`).',
      'there are TWO heterozygous boxes (`Aa` and `aA`), giving 50% carriers rather than 25%.',
      '75% is the probability of displaying the dominant unaffected phenotype (`AA` or `Aa`), not the recessive condition.',
    ],
    mathCheck: () => {
      const combos = ['AA', 'Aa', 'aA', 'aa'];
      const aaPct = (combos.filter((g) => g === 'aa').length / 4) * 100;
      const hetPct = (combos.filter((g) => g === 'Aa' || g === 'aA').length / 4) * 100;
      assert(aaPct === 25 && hetPct === 50, 'Punnett 25/50');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A human somatic cell (`2n = 46` chromosomes) undergoes one complete cycle of meiosis to produce gametes. How many daughter cells are produced, and how many chromosomes does each gamete contain?',
    answer: '4 genetically distinct haploid daughter cells with 23 chromosomes each',
    distractors: [
      '2 genetically identical diploid daughter cells with 46 chromosomes each',
      '4 genetically identical diploid daughter cells with 46 chromosomes each',
      '2 genetically distinct haploid daughter cells with 92 chromosomes each',
    ],
    rationale: 'Meiosis executes one round of DNA replication followed by two sequential nuclear divisions (Meiosis I and II) with crossing over, yielding 4 genetically unique haploid (`n = 23`) gametes.',
    wrongReasons: [
      'producing 2 genetically identical diploid (`2n = 46`) daughter cells describes somatic mitosis, not meiosis.',
      'meiosis halves chromosome number to `n = 23` and creates genetic diversity rather than diploid clones.',
      '92 chromosomes would double the diploid set instead of halving `46` to `23`.',
    ],
    mathCheck: () => assert(46 / 2 === 23 && Math.pow(2, 2) === 4, 'meiosis 4 cells x 23'),
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An mRNA coding sequence (excluding the stop codon) contains 450 nucleotides. Because each amino acid is specified by a 3-nucleotide codon, how many amino acids long is the resulting polypeptide chain?',
    answer: '150 amino acids',
    distractors: ['1,350 amino acids', '225 amino acids', '450 amino acids'],
    rationale: 'Dividing the `450`-nucleotide mRNA coding sequence by `3` nucleotides per triplet codon yields exactly `450 / 3 = 150` amino acids in the polypeptide.',
    wrongReasons: [
      '1,350 multiplies `450 * 3` instead of dividing nucleotides by 3 per codon.',
      '225 divides by 2 instead of by the 3-base genetic triplet codon.',
      '450 assumes one single nucleotide encodes an entire amino acid.',
    ],
    mathCheck: () => assert(450 / 3 === 150, '450 nt -> 150 aa'),
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A template DNA strand reads `3\'-TAC GGA CTT-5\'`. What complementary mRNA sequence is synthesized during transcription (`5\' -> 3\'`)?',
    answer: '5\'-AUG CCU GAA-3\'',
    distractors: [
      '5\'-ATG CCT GAA-3\'',
      '5\'-UAC GGA CUU-3\'',
      '5\'-GCA TTC AGG-3\'',
    ],
    rationale: 'RNA polymerase pairs DNA `A -> U`, `T -> A`, `C -> G`, and `G -> C` antiparallel: `3\'-TAC GGA CTT-5\'` transcribes directly into `5\'-AUG CCU GAA-3\'`.',
    wrongReasons: [
      'RNA uses uracil (`U`) in place of thymine (`T`), so `ATG` and `CCT` are DNA rather than mRNA.',
      '`UAC GGA CUU` merely replaced `T` with `U` on the template strand instead of writing the complementary base pairs.',
      '`GCA TTC AGG` violates standard Watson-Crick pairing and retains DNA thymine.',
    ],
    mathCheck: () => {
      const map = { T: 'A', A: 'U', C: 'G', G: 'C', ' ': ' ' };
      const mrna = 'TAC GGA CTT'.split('').map((ch) => map[ch]).join('');
      assert(mrna === 'AUG CCU GAA', 'mRNA transcription');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'If a bacterial population divides synchronously by binary fission every 20 minutes starting from 500 cells under ideal nutrient conditions, how many bacterial cells exist after 2 hours (120 minutes)?',
    answer: '32,000 cells',
    distractors: ['3,000 cells', '16,000 cells', '64,000 cells'],
    rationale: 'Over 120 minutes, `120 / 20 = 6` exponential doubling generations occur, multiplying `500` cells by `2^6 = 64` to yield `32,000` bacterial cells.',
    wrongReasons: [
      '3,000 multiplies `500 * 6` linearly instead of applying exponential `2^6` doubling.',
      '16,000 computes only 5 generations (`500 * 32`) instead of 6 generations.',
      '64,000 computes 7 generations (`500 * 128`), overshooting 120 minutes by one full division cycle.',
    ],
    mathCheck: () => assert(500 * Math.pow(2, 120 / 20) === 32000, 'binary fission 32000'),
  },

  // --- 3.4 General Chemistry: Atomic Structure, Bonding, pH, Molarity & Reactions (+6) ---
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A neutral magnesium-25 isotope (`25_12 Mg`, atomic number 12, mass number 25) forms a `Mg2+` cation. How many protons, neutrons, and electrons are in one `Mg2+` ion?',
    answer: '12 protons, 13 neutrons, and 10 electrons',
    distractors: [
      '12 protons, 13 neutrons, and 14 electrons',
      '10 protons, 15 neutrons, and 12 electrons',
      '12 protons, 25 neutrons, and 10 electrons',
    ],
    rationale: 'Atomic number `12` fixes `12` protons; neutrons equal `mass - protons = 25 - 12 = 13`; a `+2` cation loses 2 electrons from neutral `12`, leaving `12 - 2 = 10` electrons.',
    wrongReasons: [
      '14 electrons corresponds to gaining two electrons (a `-2` anion), not losing two for `Mg2+`.',
      'changing protons from 12 to 10 transforms magnesium into neon rather than forming a magnesium ion.',
      '25 is the total mass number (protons + neutrons), not the neutron count alone.',
    ],
    mathCheck: () => { const p = 12, n = 25 - 12, e = 12 - 2; assert(p === 12 && n === 13 && e === 10, 'Mg2+ 12/13/10'); },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Gastric juice has a pH of 2, whereas black coffee has a pH of 5. How many times greater is the hydrogen-ion concentration `[H+]` in gastric juice compared with black coffee?',
    answer: '1,000 times greater',
    distractors: ['3 times greater', '30 times greater', '100 times greater'],
    rationale: 'Because pH is a base-10 logarithmic scale (`pH = -log10[H+]`), a difference of `5 - 2 = 3` pH units represents `10^3 = 1,000` times higher `[H+]` concentration.',
    wrongReasons: [
      '3 times treats the logarithmic pH scale as a simple linear subtraction (`5 - 2`).',
      '30 times multiplies `3 * 10` instead of raising 10 to the 3rd power.',
      '100 times corresponds to a 2-unit pH shift (`10^2`), not a 3-unit shift.',
    ],
    mathCheck: () => assert(Math.pow(10, 5 - 2) === 1000, 'pH 2 vs 5 = 1000x'),
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A lab technician needs to prepare 500 mL of a `0.40 M` sodium chloride solution from a `2.0 M` stock bottle using the dilution equation `M1V1 = M2V2`. What volume of `2.0 M` stock solution is required?',
    answer: '100 mL of stock solution (diluted to 500 mL total)',
    distractors: [
      '200 mL of stock solution (diluted to 500 mL total)',
      '250 mL of stock solution (diluted to 500 mL total)',
      '40 mL of stock solution (diluted to 500 mL total)',
    ],
    rationale: 'Solving `V1 = (M2 * V2) / M1 = (0.40 M * 500 mL) / 2.0 M = 200 / 2.0 = 100 mL` of stock solution, then adding distilled water to reach `500 mL` total volume.',
    wrongReasons: [
      '200 mL of `2.0 M` stock diluted to `500 mL` produces a `0.80 M` solution, double the target concentration.',
      '250 mL of `2.0 M` stock diluted to `500 mL` yields `1.0 M` rather than `0.40 M`.',
      '40 mL produces only `0.16 M`, less than half the target molarity.',
    ],
    mathCheck: () => assert(approx((0.4 * 500) / 2.0, 100, 1e-9), 'M1V1=M2V2 -> 100mL'),
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Balance the combustion reaction of propane using the smallest whole-number coefficients: `_ C3H8 + _ O2 -> _ CO2 + _ H2O`. What coefficient goes in front of `O2`?',
    answer: '5 (giving C3H8 + 5 O2 -> 3 CO2 + 4 H2O)',
    distractors: [
      '3 (giving C3H8 + 3 O2 -> 3 CO2 + 4 H2O)',
      '7 (giving C3H8 + 7 O2 -> 3 CO2 + 4 H2O)',
      '10 (giving C3H8 + 10 O2 -> 3 CO2 + 4 H2O)',
    ],
    rationale: '3 carbons require `3 CO2` (6 O atoms) and 8 hydrogens require `4 H2O` (4 O atoms), totaling `6 + 4 = 10` oxygen atoms on the right, which equals `5 O2` molecules on the left.',
    wrongReasons: [
      '`3 O2` supplies only 6 oxygen atoms, leaving 4 oxygen atoms unbalanced on the product side.',
      '`7 O2` supplies 14 oxygen atoms, creating 4 excess oxygen atoms.',
      '`10 O2` counts oxygen atoms (`10`) instead of diatomic `O2` pairs (`10 / 2 = 5`).',
    ],
    mathCheck: () => {
      const cL = 3, hL = 8, oL = 5 * 2;
      const cR = 3 * 1, hR = 4 * 2, oR = 3 * 2 + 4 * 1;
      assert(cL === cR && hL === hR && oL === oR, 'propane combustion balanced');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A medical-imaging tracer isotope has a physical half-life of 6 hours. If a syringe contains 80 mg of the isotope at 08:00 AM, how much remains undecayed 18 hours later?',
    answer: '10 mg',
    distractors: ['20 mg', '5 mg', '26.7 mg'],
    rationale: 'Eighteen hours spans `18 / 6 = 3` sequential half-lives; halving the `80 mg` isotope three times (`80 -> 40 -> 20 -> 10`) leaves `10 mg` undecayed.',
    wrongReasons: [
      '20 mg corresponds to only 2 half-lives (12 hours) rather than 3 half-lives (18 hours).',
      '5 mg corresponds to 4 half-lives (24 hours) instead of 18 hours.',
      '26.7 mg divides `80` linearly by `3` instead of dividing by `2^3 = 8`.',
    ],
    mathCheck: () => assert(approx(80 * Math.pow(0.5, 18 / 6), 10, 1e-9), 'half-life 10mg'),
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A student dissolves `18.0 g` of glucose (`C6H12O6`, molar mass `180 g/mol`) in enough water to make `0.25 L` of solution. What is the molarity (mol/L) of the glucose solution?',
    answer: '0.40 M',
    distractors: ['0.10 M', '0.025 M', '4.0 M'],
    rationale: 'First convert grams to moles (`18.0 g / 180 g/mol = 0.10 mol`); then divide moles by liters of solution (`0.10 mol / 0.25 L = 0.40 M`).',
    wrongReasons: [
      '0.10 M gives only the number of moles (`0.10 mol`) without dividing by `0.25 L`.',
      '0.025 M multiplies `0.10 * 0.25` instead of dividing moles by volume in liters.',
      '4.0 M misplaces the decimal when converting `18.0 g` to `0.10 mol`.',
    ],
    mathCheck: () => assert(approx((18 / 180) / 0.25, 0.4, 1e-9), 'glucose 0.40 M'),
  },

  // --- 3.5 Scientific Reasoning: Variables, Controls, Hypotheses & Validity (+6) ---
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A microbiologist tests whether three concentrations of tea-tree oil (1%, 2%, 5%) inhibit Staphylococcus growth on agar plates, measuring the diameter of the clear inhibition zone (mm) after 24 hours at 37°C. What are the independent and dependent variables?',
    answer: 'Independent: oil concentration; dependent: inhibition-zone diameter (mm)',
    distractors: [
      'Independent: inhibition-zone diameter; dependent: 37°C incubator temperature',
      'Independent: 24-hour incubation time; dependent: tea-tree oil concentration',
      'Independent: agar dish brand; dependent: bacterial species identity',
    ],
    rationale: 'The experimenter intentionally manipulates oil concentration (independent variable) and measures the resulting clear-zone diameter (dependent variable) while holding time and 37°C temperature constant.',
    wrongReasons: [
      'reversing the two swaps the measured outcome (zone diameter) with a constant controlled condition (37°C).',
      'incubation time is a controlled constant rather than the manipulated treatment variable.',
      'agar dish brand and bacterial species are kept identical across groups as controlled variables.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In the agar antimicrobial experiment above, why must the microbiologist include a disk soaked strictly in sterile carrier solvent (0% tea-tree oil) alongside the 1%, 2%, and 5% disks?',
    answer: 'As a negative control verifying the carrier solvent alone does not inhibit growth',
    distractors: [
      'To increase the sample temperature inside the incubator above 45°C',
      'To eliminate the need to repeat measurements across multiple replicate plates',
      'To prove that every concentration kills 100% of all human viruses',
    ],
    rationale: 'A 0% solvent-only negative control isolates the true antimicrobial effect of tea-tree oil by ruling out inhibition caused by the paper disk or carrier solvent itself.',
    wrongReasons: [
      'adding a solvent-only disk does not alter incubator temperature.',
      'controls validate baseline comparisons but never replace replication for statistical reliability.',
      'bacterial agar plates test antibacterial inhibition rather than human antiviral efficacy.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An exercise physiologist tests a new hydration drink by giving Group A the drink at 65°F indoor lab temperature and giving Group B plain water during an outdoor 95°F run, then concludes the drink lowered heart rate by 18 bpm. What major experimental flaw invalidates this conclusion?',
    answer: 'Confounding environmental temperature differed systematically between the two groups',
    distractors: [
      'Heart rate cannot be measured accurately in beats per minute',
      'Plain water should never be used as a control beverage in hydration studies',
      'Running outdoors always reduces core body temperature below indoor lab levels',
    ],
    rationale: 'Varying ambient temperature (65°F vs 95°F) at the same time as beverage type introduces a severe confounding variable, making it impossible to separate heat stress from the drink\'s effect.',
    wrongReasons: [
      'heart rate in beats per minute is a standard, reliable physiological measurement.',
      'plain water is an appropriate control when all environmental conditions are held equal.',
      'exercising in 95°F heat raises cardiovascular thermal drift rather than cooling core body temperature.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A clinical lab measures a certified 100.0 mg/dL glucose standard four times on Analyzer X (`91.2, 91.4, 91.3, 91.3 mg/dL`) and four times on Analyzer Y (`99.8, 100.2, 100.1, 99.9 mg/dL`). How do Analyzer X\'s readings compare in accuracy and precision?',
    answer: 'Analyzer X has high precision (tightly clustered) but low accuracy (systematic bias)',
    distractors: [
      'Analyzer X has high accuracy and low precision relative to Analyzer Y',
      'Analyzer X has neither accuracy nor precision because readings vary by 20 mg/dL',
      'Analyzer X is strictly more accurate than Analyzer Y because its numbers are smaller',
    ],
    rationale: 'Analyzer X\'s readings cluster tightly within `0.2 mg/dL` (high precision) yet average `91.3 mg/dL`—`8.7 mg/dL` below the true `100.0 mg/dL` standard (low accuracy), indicating a calibration offset.',
    wrongReasons: [
      'being nearly 9 mg/dL away from the certified 100.0 mg/dL standard represents low accuracy, not high accuracy.',
      'Analyzer X\'s spread is only `0.2 mg/dL` (`91.4 - 91.2`), demonstrating high repeatability/precision.',
      'smaller numeric values do not mean higher accuracy when the true reference value is `100.0 mg/dL`.',
    ],
    mathCheck: () => {
      const x = [91.2, 91.4, 91.3, 91.3];
      const y = [99.8, 100.2, 100.1, 99.9];
      const mean = (arr) => arr.reduce((s, v) => s + v, 0) / arr.length;
      const range = (arr) => Math.max(...arr) - Math.min(...arr);
      assert(range(x) <= 0.21 && Math.abs(mean(x) - 100) > 8 && Math.abs(mean(y) - 100) < 0.1, 'precision vs accuracy');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A student records plant seedling growth (cm) under four light intensities: 100 lux (2.0 cm), 200 lux (4.1 cm), 300 lux (6.0 cm), and 400 lux (8.1 cm). Assuming the linear trend holds, what is the best interpolated prediction at 250 lux?',
    answer: 'Approximately 5.1 cm',
    distractors: ['Approximately 1.0 cm', 'Approximately 10.2 cm', 'Approximately 2.5 cm'],
    rationale: 'Growth increases by roughly `2.0 cm` per `100 lux` (`~0.02 cm/lux`), so halfway between `200 lux` (`4.1 cm`) and `300 lux` (`6.0 cm`) interpolates to `(4.1 + 6.0) / 2 = 5.05 cm`.',
    wrongReasons: [
      '1.0 cm falls below even the 100-lux measurement (`2.0 cm`), contradicting the positive linear trend.',
      '10.2 cm extrapolates past 500 lux rather than interpolating at 250 lux.',
      '2.5 cm sits near 125 lux, far below the 200-lux value of 4.1 cm.',
    ],
    mathCheck: () => assert(approx((4.1 + 6.0) / 2, 5.05, 1e-6), 'interpolation 5.05'),
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'In a double-blind clinical study comparing a new topical analgesic gel against an identical-looking unscented placebo gel, neither the patients nor the evaluating nurses know which tube each patient received. What specific threat to validity does double-blinding minimize?',
    answer: 'Participant placebo expectation bias and observer assessment bias',
    distractors: [
      'Random mathematical rounding errors inside electronic spreadsheet formulas',
      'Chemical expiration of active ingredients inside sealed warehouse shipments',
      'Missing ethical consent signatures on hospital admission paperwork',
    ],
    rationale: 'Blinding patients reduces expectancy/placebo reporting bias, and blinding clinicians prevents observer bias when scoring subjective pain ratings.',
    wrongReasons: [
      'spreadsheet rounding precision is an analytical computing issue unaffected by clinical trial blinding.',
      'blinding conceals treatment assignment without altering chemical shelf life.',
      'informed consent is an ethical requirement completed prior to randomization and blinding.',
    ],
  },

  // =========================================================================
  // SECTION 4: ENGLISH & LANGUAGE USAGE (+20: 4.1=4, 4.2=4, 4.3=4, 4.4=4, 4.5=4)
  // =========================================================================
  // --- 4.1 Spelling, Capitalization & Punctuation Conventions (+4) ---
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which sentence uses standard English punctuation correctly to join two closely related independent clauses without a coordinating conjunction?',
    answer: 'The morning lab courier arrived early; however, the biopsy slides were not ready yet.',
    distractors: [
      'The morning lab courier arrived early, however, the biopsy slides were not ready yet.',
      'The morning lab courier arrived early; and the biopsy slides were not ready yet.',
      'The morning lab courier arrived early: however; the biopsy slides were not ready yet.',
    ],
    rationale: 'When joining two independent clauses with a conjunctive adverb like "however," standard convention places a semicolon before the conjunctive adverb and a comma immediately after it.',
    wrongReasons: [
      'placing only a comma before "however" between two independent clauses creates a comma splice error.',
      'pairing a semicolon directly with the coordinating conjunction "and" violates standard clause-joining rules.',
      'using a colon before "however" and a semicolon after it reverses punctuation conventions.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which sentence spells every commonly confused clinical and academic word correctly?',
    answer: 'The pharmacy committee recommended keeping separate storage cabinets for sterile dressings.',
    distractors: [
      'The pharmacy comittee recomended keeping seperate storage cabinets for sterile dressings.',
      'The pharmacy committee recommended keeping seperate storage cabinets for sterile dressings.',
      'The pharmacy commitee recommended keeping separate storage cabnets for sterile dressings.',
    ],
    rationale: '"Committee" (double m, t, e), "recommended" (one c, double m), and "separate" (s-e-p-a-r-a-t-e) are all spelled accurately in the first option.',
    wrongReasons: [
      '"comittee," "recomended," and "seperate" each contain classic consonant or vowel spelling errors.',
      '"seperate" misspells the second vowel of "separate" (a, not e).',
      '"commitee" omits the second "t" and "cabnets" drops the vowel "i" in "cabinets."',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which sentence applies apostrophe rules for plural possession and contractions accurately?',
    answer: 'All three nurses\' stethoscopes were sanitized before it\'s time for afternoon rounds.',
    distractors: [
      'All three nurse\'s stethoscopes were sanitized before its time for afternoon rounds.',
      'All three nurses stethoscopes were sanitized before it\'s time for afternoon rounds.',
      'All three nurses\'s stethoscopes were sanitized before its\' time for afternoon rounds.',
    ],
    rationale: 'Regular plural nouns ending in "-s" take a trailing apostrophe ("nurses\'") to show possession by multiple nurses, and "it\'s" correctly contracts "it is."',
    wrongReasons: [
      '"nurse\'s" denotes singular ownership (one nurse) and "its" without an apostrophe is possessive rather than "it is."',
      'omitting the possessive apostrophe after "nurses" leaves the plural noun grammatically unattached.',
      'adding "\'s" to regular plural "nurses" and writing nonstandard "its\'" both violate standard apostrophe conventions.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which sentence follows standard capitalization rules for titles, regions, and academic courses?',
    answer: 'Professor Alvarez teaches Anatomy 201 and advises pre-nursing students in the Midwest.',
    distractors: [
      'professor Alvarez teaches anatomy 201 and advises Pre-Nursing Students in the midwest.',
      'Professor Alvarez teaches Anatomy 201 and advises pre-nursing students in the midwest.',
      'Professor Alvarez teaches general Biology and advises pre-nursing students in the Midwest.',
    ],
    rationale: 'Capitalize a formal title directly preceding a proper name ("Professor Alvarez"), a specific numbered course title ("Anatomy 201"), and a recognized geographic region ("Midwest"), while keeping general fields ("pre-nursing") lowercase.',
    wrongReasons: [
      'leaving "professor," "Anatomy," and "Midwest" lowercase while capitalizing generic "Pre-Nursing Students" reverses conventions.',
      'named geographic regions like "the Midwest" require capitalization in standard edited English.',
      'generic unnumbered academic subjects like "general biology" remain lowercase unless they are language names.',
    ],
  },

  // --- 4.2 Sentence Structure, Clauses, Modifiers & Subject-Verb Agreement (+4) ---
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Choose the sentence with correct subject-verb agreement across an intervening prepositional phrase.',
    answer: 'The stack of signed consent forms rests neatly beside the charge nurse\'s workstation.',
    distractors: [
      'The stack of signed consent forms rest neatly beside the charge nurse\'s workstation.',
      'The stack of signed consent forms are resting neatly beside the charge nurse\'s workstation.',
      'The stack of signed consent forms were resting neatly beside the charge nurse\'s workstation.',
    ],
    rationale: 'The true grammatical subject is the singular noun "stack"—not the plural object of the preposition "forms"—requiring the singular verb "rests."',
    wrongReasons: [
      '"rest" is plural and mistakenly agrees with "forms" instead of the singular subject "stack."',
      '"are resting" is plural and disagrees with the singular subject "stack."',
      '"were resting" is plural past tense and disagrees with the singular subject "stack."',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Identify the sentence that corrects the dangling modifier in: "Reviewing the allergy chart, the penicillin order was canceled immediately."',
    answer: 'Reviewing the allergy chart, the pharmacist canceled the penicillin order immediately.',
    distractors: [
      'Reviewing the allergy chart, the penicillin order immediately canceled itself.',
      'The penicillin order was canceled, reviewing the allergy chart immediately.',
      'Reviewing the allergy chart immediately, cancellation of the penicillin order occurred.',
    ],
    rationale: 'An introductory participial phrase ("Reviewing the allergy chart") must be followed immediately by the human actor performing that action ("the pharmacist"), resolving the dangling modifier.',
    wrongReasons: [
      'a written medication order cannot read an allergy chart or cancel itself.',
      'moving the participial phrase to the end still leaves no named clinician performing the review.',
      'following the phrase with the abstract noun "cancellation" retains the exact same dangling-modifier error.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which sentence demonstrates correct parallel structure across a three-part series?',
    answer: 'Medical assistants verify vital signs, update medication lists, and prepare exam rooms.',
    distractors: [
      'Medical assistants verify vital signs, updating medication lists, and to prepare exam rooms.',
      'Medical assistants are verifying vital signs, update medication lists, and room preparation.',
      'Medical assistants verify vital signs, the updating of medication lists, and preparing rooms.',
    ],
    rationale: 'All three coordinate predicates share the exact same base present-tense verb form ("verify," "update," "prepare"), maintaining crisp grammatical parallelism.',
    wrongReasons: [
      'mixing base verb ("verify"), participle ("updating"), and infinitive ("to prepare") breaks parallel structure.',
      'shifting from progressive verb to base verb to a noun phrase ("room preparation") creates unbalanced syntax.',
      'combining a base verb, a nominalized gerund phrase, and a participle violates parallel form.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Which sentence correctly applies the proximity rule for compound subjects joined by "neither...nor"?',
    answer: 'Neither the attending physician nor the two residents have signed the discharge summary yet.',
    distractors: [
      'Neither the attending physician nor the two residents has signed the discharge summary yet.',
      'Neither the two residents nor the attending physician have signed the discharge summary yet.',
      'Neither the attending physician or the two residents has signed the discharge summary yet.',
    ],
    rationale: 'With "neither...nor," the verb agrees with the subject nearer to it: plural "two residents" sits closest to the verb, requiring plural "have signed."',
    wrongReasons: [
      'singular "has signed" disagrees with the nearer plural subject "the two residents."',
      'when singular "the attending physician" sits nearer to the verb, singular "has signed" is required rather than "have."',
      '"neither" must pair with correlative "nor" (not "or"), and singular "has" mismatches plural "residents."',
    ],
  },

  // --- 4.3 Writing Process, Paragraph Cohesion, Transitions & Formal Tone (+4) ---
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Read two sentences from a nursing research summary: "Hand-sanitizing dispensers were installed outside every patient doorway. ___, compliance climbed from 71% to 93% within six weeks." Which transition best signals the cause-and-effect relationship?',
    answer: 'Consequently',
    distractors: ['Nevertheless', 'Meanwhile', 'Conversely'],
    rationale: '"Consequently" explicitly connects the physical intervention (accessible dispensers) to the resulting 22-point jump in hand-hygiene compliance.',
    wrongReasons: [
      '"Nevertheless" signals unexpected contrast despite an obstacle rather than a direct positive result.',
      '"Meanwhile" indicates two simultaneous unrelated events rather than causal outcome.',
      '"Conversely" introduces an opposite or reverse statement rather than an effect.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During which stage of the writing process does a nursing student reorganize paragraph order for stronger logical flow, tighten weak topic sentences, and cut an off-topic anecdote before checking spelling or commas?',
    answer: 'Revising',
    distractors: ['Proofreading', 'Brainstorming', 'Formatting citations'],
    rationale: 'Revision focuses on global higher-order concerns—argument structure, paragraph unity, and relevance—whereas editing and proofreading address sentence-level mechanics, spelling, and punctuation afterward.',
    wrongReasons: [
      'proofreading is the final surface-level check for typos, punctuation, and spelling errors.',
      'brainstorming occurs during prewriting to generate raw ideas before drafting paragraphs.',
      'citation formatting standardizes bibliographic style rather than restructuring paragraph logic.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A student writes a formal clinical-placement cover letter. Which revision best replaces the informal sentence "I\'m super pumped to help out at your clinic and learn tons of cool stuff"?',
    answer: 'I am eager to contribute to your clinical team and expand my patient-care skills.',
    distractors: [
      'Yo, I really wanna hang around your clinic and pick up some neat tricks.',
      'I guess working at your clinic might be okay if I am not too busy.',
      'This letter is written by me to say I am super pumped about clinic stuff.',
    ],
    rationale: 'Formal professional tone eliminates slang ("super pumped," "cool stuff") and contractions in favor of clear, respectful, action-oriented wording ("eager to contribute," "expand my patient-care skills").',
    wrongReasons: [
      'words like "Yo," "wanna," and "neat tricks" are even more casual and inappropriate for professional letters.',
      'hesitant phrasing ("I guess," "might be okay") signals lack of commitment and unprofessional tone.',
      'passive wordiness combined with "super pumped" and "stuff" fails to elevate the register.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A paragraph explains how regular stretching preserves joint range of motion in older adults: (1) Daily gentle stretching reduces morning joint stiffness. (2) Physical therapists recommend holding each stretch steadily for 20 to 30 seconds without bouncing. (3) My uncle bought a vintage red pickup truck last summer. (4) Consistent flexibility routines also improve balance during walking. Which sentence breaks paragraph unity and should be removed?',
    answer: 'Sentence 3 (unrelated personal detail about a pickup truck)',
    distractors: [
      'Sentence 1 (states the paragraph\'s core topic sentence clearly)',
      'Sentence 2 (provides specific clinical guidance supporting safe stretching)',
      'Sentence 4 (adds a closely related mobility benefit of flexibility)',
    ],
    rationale: 'Paragraph unity requires every supporting sentence to reinforce the central topic; Sentence 3 introduces an irrelevant personal tangent about a pickup truck and must be cut during revision.',
    wrongReasons: [
      'Sentence 1 establishes the main idea that holds the entire paragraph together.',
      'Sentence 2 supplies concrete physical-therapy guidance directly supporting safe daily stretching.',
      'Sentence 4 connects flexibility routines directly to improved walking balance in older adults.',
    ],
  },

  // --- 4.4 Vocabulary Acquisition, Context Clues & Nuanced Word Precision (+4) ---
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In the sentence "Because the patient\'s dizziness was transient, lasting less than thirty seconds after standing, clinicians monitored orthostatic blood pressure closely," what does "transient" mean from context clues?',
    answer: 'Brief and temporary rather than permanent',
    distractors: [
      'Severe and permanently disabling for life',
      'Caused exclusively by bacterial food poisoning',
      'Completely undetectable by any clinical question',
    ],
    rationale: 'The appositive context clue "lasting less than thirty seconds" directly defines "transient" as short-lived or temporary.',
    wrongReasons: [
      'permanent disability is the exact antonym of brief, temporary symptoms.',
      'context describes symptom duration upon standing rather than bacterial infection.',
      'transient symptoms are clearly noticed and reported by the patient even though they pass quickly.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Choose the sentence that uses "affect" and "effect" accurately in standard clinical English.',
    answer: 'Skipping evening doses can adversely affect blood pressure and reduce the medication\'s effect.',
    distractors: [
      'Skipping evening doses can adversely effect blood pressure and reduce the medication\'s affect.',
      'Skipping evening doses can adversely affect blood pressure and reduce the medication\'s affect.',
      'Skipping evening doses can adversely effect blood pressure and reduce the medication\'s effect.',
    ],
    rationale: 'Here "affect" functions as the verb meaning "to influence," while "effect" functions as the noun meaning "the therapeutic result or outcome."',
    wrongReasons: [
      'swapping both terms uses noun "effect" where verb "affect" is needed and vice versa.',
      'using "affect" as a noun refers to observable emotional expression rather than a drug\'s therapeutic outcome.',
      'using verb "effect" means "to bring about or accomplish," which contradicts "adversely" influencing blood pressure.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In the sentence "To mitigate hallway noise during night shift, nurses switched overhead paging to silent vibration alerts," which word is the closest synonym for "mitigate"?',
    answer: 'Reduce or lessen in severity',
    distractors: [
      'Amplify to maximum volume',
      'Document inside an accounting ledger',
      'Postpone until the following calendar year',
    ],
    rationale: 'Switching from audible overhead paging to silent alerts clearly aims to lessen hallway noise, confirming "mitigate" means to reduce or ease.',
    wrongReasons: [
      'amplifying noise is the direct opposite of switching to silent vibration alerts.',
      'accounting ledgers record finances rather than reducing unwanted noise.',
      'postponing delays an action rather than lowering the intensity of noise.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A clinical supervisor writes: "The candidate\'s chart notes were remarkably concise, capturing every vital assessment in half the usual length." Which nuance distinguishes "concise" from "terse"?',
    answer: '"Concise" praises clear brevity, whereas "terse" can imply abrupt or curt tone',
    distractors: [
      '"Concise" means excessively long-winded, whereas "terse" means warmly detailed',
      'Both words always insult a writer for omitting mandatory patient safety facts',
      '"Concise" applies exclusively to spoken dialogue and never to written chart notes',
    ],
    rationale: 'Evaluating connotation shows "concise" carries positive precision (brief yet complete), whereas "terse" often suggests brusque, unfriendly abruptness.',
    wrongReasons: [
      'both "concise" and "terse" relate to brevity rather than being long-winded.',
      '"remarkably concise, capturing every vital assessment" is explicit praise rather than an insult.',
      '"concise" is routinely used to praise clear written summaries and clinical documentation.',
    ],
  },

  // --- 4.5 Medical Greek & Latin Prefixes, Root Words & Suffixes (+4) ---
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Break down the medical term "bradycardia" using its Greek word parts (`brady-`, `cardi-`, `-ia`). What exact clinical condition does it denote?',
    answer: 'Abnormally slow heart rate',
    distractors: [
      'Abnormally rapid breathing rate',
      'Surgical removal of a heart valve',
      'Inflammation of the liver capsule',
    ],
    rationale: 'Greek `brady-` means slow, `cardi-` means heart, and `-ia` denotes a condition, combining directly to mean an abnormally slow heart rate (typically `< 60 bpm` in adults).',
    wrongReasons: [
      'abnormally rapid breathing is "tachypnea" (`tachy-` fast + `-pnea` breathing), not bradycardia.',
      'surgical removal of an organ or valve uses the Greek suffix `-ectomy` rather than `-ia`.',
      'inflammation of the liver capsule is "hepatitis" (`hepat-` liver plus `-itis` inflammation).',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A discharge note lists "arthroscopy" scheduled for next month. Using `arthr/o` and `-scopy`, what procedure will the patient undergo?',
    answer: 'Visual endoscopic examination inside a joint',
    distractors: [
      'Permanent surgical fusion of two spinal vertebrae',
      'Radiographic density scan of arterial plaque',
      'Microscopic blood smear counting white cells',
    ],
    rationale: 'Root `arthr/o` means joint and suffix `-scopy` means visual examination using a scope, specifying minimally invasive visual inspection of a joint interior.',
    wrongReasons: [
      'surgical joint fusion uses the suffix `-desis` ("arthrodesis") rather than endoscopic `-scopy`.',
      'arteries use root `arteri/o` (not `arthr/o`), and radiographic recording uses `-graphy`.',
      'microscopic blood cell studies use the root `hemat/o` rather than the joint root `arthr/o`.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Distinguish the suffixes `-ectomy`, `-otomy`, and `-ostomy` in surgical documentation. Which match accurately pairs each suffix with its meaning?',
    answer: '-ectomy = removal; -otomy = cutting into; -ostomy = creating an opening',
    distractors: [
      '-ectomy = creating an opening; -otomy = removal; -ostomy = visual scope',
      '-ectomy = cutting into; -otomy = surgical repair; -ostomy = suturing shut',
      '-ectomy = inflammation; -otomy = enlargement; -ostomy = painful spasm',
    ],
    rationale: 'Standard surgical suffixes distinguish excision (`-ectomy`, e.g., appendectomy), incision (`-otomy`, e.g., tracheotomy), and formation of a permanent or temporary opening (`-ostomy`, e.g., colostomy).',
    wrongReasons: [
      'visual scoping uses `-scopy`, and swapping `-ectomy` with `-ostomy` reverses excision and stoma creation.',
      'surgical repair uses `-plasty` and suturing uses `-rrhaphy`, not `-otomy` or `-ostomy`.',
      'inflammation (`-itis`), enlargement (`-megaly`), and spasm (`-spasm`) are pathological rather than surgical suffixes.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A patient\'s lab chart notes "hyperglycemia" and "polyuria." Based on the Greek prefixes `hyper-` and `poly-` plus roots `glyc-` and `ur-`, what pair of findings is documented?',
    answer: 'Excessively high blood glucose and frequent excessive urination',
    distractors: [
      'Abnormally low blood potassium and absent urine output',
      'Excessive red blood cell destruction and painful joint swelling',
      'Low blood oxygen saturation and slowed nighttime breathing',
    ],
    rationale: '`hyper-` (excessive) + `glyc-` (sugar) + `-emia` (blood condition) means high blood glucose, while `poly-` (many/much) + `ur-` (urine) + `-ia` means excessive urination—classic diabetes signs.',
    wrongReasons: [
      'low blood potassium is "hypokalemia" and absent urine is "anuria," opposite to `hyper-` and `poly-`.',
      'red-cell breakdown is "hemolysis" (`hem/o` + `-lysis`), unrelated to `glyc-` or `ur-`.',
      'low blood oxygen is "hypoxemia" and slow breathing is "bradypnea."',
    ],
  },
];

module.exports = { TEAS_ITEMS_WAVE2 };

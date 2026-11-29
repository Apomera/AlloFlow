#!/usr/bin/env node
'use strict';

// 80 Original Text-Accessible AP Research Items:
// Unit 3 (EMP: 3.1-3.4 x 10 = 40 items) & Unit 4 (SYN: 4.1-4.4 x 10 = 40 items).
// Zero overlap against AP Seminar & AP English Language; concise balanced choices; >=125c rationales; >=11w wrongReasons.

const RESEARCH_ITEMS_U3_U4 = [
  // ===================== UNIT 3: EVALUATE MULTIPLE PERSPECTIVES (EMP — 40 items) =====================
  // Topic 3.1 (10 items): Aligning Quantitative, Qualitative, Mixed-Methods, and Creative/Engineering Designs to the Question
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student asks: "How do first-generation high-school seniors describe the emotional experience of navigating college financial-aid forms?" Which research design aligns most closely with this inquiry?',
    answer: 'Phenomenological qualitative interviews analyzing lived experiences',
    distractors: [
      'A double-blind laboratory chemistry assay measuring cortisol in blood plasma',
      'A purely numerical census counting total financial-aid websites nationwide',
      'An engineering stress test measuring paper durability under mechanical load',
    ],
    rationale: 'Phenomenology is specifically engineered to explore how individuals interpret and make meaning of a shared lived experience—matching the prompt\'s open qualitative focus directly.',
    wrongReasons: [
      'Invasive blood-plasma chemistry assays neither fit high-school IRB boundaries nor capture personal narrative meaning.',
      'Counting websites nationwide produces surface inventory statistics rather than illuminating students\' emotional navigation experiences.',
      'Mechanical paper stress testing addresses physical materials engineering rather than human educational lived experience.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An AP Research student wants to test whether adding biochar to potting soil increases radish seedling dry mass across four concentration levels (0%, 2%, 5%, 10%) under identical light and watering. Which design best fits?',
    answer: 'Controlled true experimental design with random pot assignment and replicate trials',
    distractors: [
      'Qualitative oral history interviews conducted with local garden-center cashiers',
      'Cross-sectional opinion survey asking neighbors which salad vegetables they prefer',
      'Historical archival content analysis of nineteenth-century agricultural almanacs',
    ],
    rationale: 'Manipulating one independent variable (biochar percentage) while holding light, water, and seed genetics constant across randomized replicate pots enables rigorous causal evaluation of dry mass.',
    wrongReasons: [
      'Cashier interviews collect subjective retail impressions rather than measuring biological seedling growth under controlled conditions.',
      'Neighborhood salad-preference polls measure consumer taste rather than plant-physiology dry-mass responses to biochar.',
      'Archival almanac analysis examines historical farming prose rather than running contemporary experimental growth trials.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an explanatory sequential mixed-methods study, in what exact order and for what purpose do the two research phases operate?',
    answer: 'Quantitative collection first, followed by qualitative inquiry to explain surprising or key patterns',
    distractors: [
      'Qualitative poetry writing first, followed by deleting all quantitative data tables',
      'Simultaneous collection where quantitative and qualitative findings are never compared',
      'Skipping pilot testing completely so both phases finish inside a single afternoon',
    ],
    rationale: 'In explanatory sequential designs (QUAN -> qual), quantitative breadth maps overarching statistical patterns first, and purposeful follow-up interviews unpack WHY those specific numerical patterns occurred.',
    wrongReasons: [
      'Mixed-methods research integrates both numerical and qualitative strands analytically rather than discarding quantitative tables.',
      'Unconnected parallel phases fail the core mixed-methods standard of analytical integration across data types.',
      'Sequential mixed methods require thoughtful pacing and instrument piloting across both phases rather than a single afternoon.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP Research Method section explicitly explain why at least one plausible alternative research design was NOT chosen?',
    answer: 'It demonstrates thoughtful methodological judgment and proves the chosen design aligns best',
    distractors: [
      'It proves all rejected disciplinary methodologies are scientifically obsolete everywhere',
      'It artificially lengthens the paper when the student lacks actual collected data',
      'It lets the student skip describing step-by-step procedures for the chosen method',
    ],
    rationale: 'Justifying why a quasi-experiment outperformed a pure survey—or why case study interviews beat an unfeasible randomized trial—shows nuanced understanding of trade-offs across disciplinary methods.',
    wrongReasons: [
      'Rejecting an alternative for one specific question reflects practical or alignment fit, not that the method is obsolete.',
      'Alternative-design justification complements full empirical data rather than substituting for real collected evidence.',
      'Explicitly detailing step-by-step execution of the chosen design remains mandatory for replicability.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When random assignment to groups is ethically or practically impossible (for example, comparing two existing school districts with different start times), which quantitative design is most appropriate?',
    answer: 'Quasi-experimental comparative design controlling for baseline covariates',
    distractors: [
      'True randomized double-blind clinical trial reassigning families to new homes',
      'Purely fictional narrative screenplay dramatizing sleepy high-school students',
      'Single-person autobiography reflecting on the student\'s own morning alarm clock',
    ],
    rationale: 'Quasi-experimental designs compare naturally intact groups while carefully measuring and accounting for baseline differences—acknowledging weaker causal certainty than randomized experiments.',
    wrongReasons: [
      'Randomly relocating families across school districts is completely unethical and impossible for any researcher.',
      'Fictional screenplays cannot generate empirical evidence comparing attendance or sleep outcomes across school districts.',
      'One individual\'s personal alarm routine provides an anecdote rather than a valid district-level comparative design.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student analyzes 120 front-page editorial cartoons from two regional newspapers between 1965 and 1975 to track shifts in visual depictions of environmental pollution. Which disciplinary method best characterizes this study?',
    answer: 'Systematic qualitative or quantitative content analysis using an explicit codebook',
    distractors: [
      'Laboratory animal behavioral trial measuring rodent maze completion speed',
      'Clinical randomized pharmaceutical trial evaluating respiratory inhalers',
      'Engineering finite-element stress simulation on steel bridge girders',
    ],
    rationale: 'Content analysis applies explicit, replicable coding rules to a bounded corpus of texts or visual artifacts—quantifying motif frequencies and interpreting historical shifts rigorously.',
    wrongReasons: [
      'Animal maze trials belong to experimental neuroscience rather than historical visual-media scholarship.',
      'Clinical inhaler trials test medical treatments on living patients rather than analyzing archival editorial art.',
      'Bridge-girder simulations model structural physics rather than cultural symbolism in twentieth-century newspapers.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A music-composition AP Research student writes a three-movement chamber piece blending West African polyrhythms with classical string-quartet form, documenting compositional drafts and performer feedback. What makes this creative project meet AP Research methodological rigor?',
    answer: 'A disciplined creative-process framework linking aesthetic choices to scholarship and documented evaluation',
    distractors: [
      'Treating the finished sheet music alone as sufficient with zero written research paper',
      'Avoiding all musicological literature so the composer stays completely uninfluenced',
      'Claiming statistical causation from two performers\' casual applause after rehearsal',
    ],
    rationale: 'Creative/arts-based AP Research pairs original artistic creation with a documented disciplinary process—grounding design choices in scholarship, logging iterative drafts, and evaluating outcomes systematically.',
    wrongReasons: [
      'Every AP Research student—including creative-process investigators—must submit a full 4,000-5,000-word Academic Paper.',
      'Creative AP Research explicitly situates artistic innovation within an established scholarly and aesthetic body of knowledge.',
      'Qualitative performer feedback illuminates artistic reception rather than proving statistical causation.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student wants to determine whether correlation exists between daily step counts and self-reported focus among 110 high-school athletes over two weeks without manipulating their training. Which design is aligned?',
    answer: 'Non-experimental correlational observational study',
    distractors: [
      'Manipulated randomized trial forbidding half the athletes from walking to class',
      'Archival paleography examining medieval handwritten athletic manuscripts',
      'Engineering wind-tunnel prototype test of running-shoe sole traction',
    ],
    rationale: 'Observing naturally occurring daily step counts alongside focus ratings across 110 athletes without imposing experimental manipulation is a textbook correlational design—capable of quantifying association, not proving causation.',
    wrongReasons: [
      'Forbidding student-athletes from walking to class is neither feasible nor aligned with non-manipulated observation.',
      'Medieval manuscript analysis examines ancient texts rather than tracking contemporary athlete step counts.',
      'Wind-tunnel shoe testing measures aerodynamic hardware performance rather than behavioral focus correlations.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the defining feature of a "case study" research design in social sciences or education?',
    answer: 'In-depth, multi-source investigation of a tightly bounded system, program, or community',
    distractors: [
      'Collecting ten thousand brief one-question votes from anonymous global internet users',
      'Running an automated chemical titration inside a sealed laboratory fume hood',
      'Summarizing textbook definitions without collecting any primary site evidence',
    ],
    rationale: 'Case studies examine a clearly bounded unit—such as one bilingual robotics program or one municipal library—using triangulated evidence (interviews, observations, artifacts) for rich contextual depth.',
    wrongReasons: [
      'Massive brief online polls prioritize broad surface volume rather than deep, bounded contextual understanding.',
      'Automated chemical titrations represent analytical laboratory experimentation rather than bounded case-study inquiry.',
      'Case studies rely heavily on original primary field evidence rather than summarizing secondary textbooks.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an iterative engineering prototype study testing three biodegradable packaging films for moisture resistance, why must the student vary ONLY one formulation parameter per test cycle?',
    answer: 'To isolate which specific material adjustment caused changes in moisture barrier performance',
    distractors: [
      'To hide unsuccessful prototype trials from the Method and Results tables',
      'To prevent the packaging films from ever undergoing repeated measurement trials',
      'To turn an engineering prototyping study into a qualitative historical essay',
    ],
    rationale: 'Changing thickness, plasticizer ratio, and drying temperature simultaneously confounds cause and effect; isolating one variable per test cycle enables defensible engineering optimization.',
    wrongReasons: [
      'Transparent engineering reports document unsuccessful prototype iterations because failure data guide design refinement.',
      'Replicate measurements across each single-variable formulation are essential to quantify experimental consistency.',
      'Controlled parameter isolation strengthens quantitative engineering rigor rather than shifting disciplines to history.',
    ],
  },

  // Topic 3.2 (10 items): Sampling Strategies, Instruments, Operational Definitions, and Replicability Protocols
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the "Stranger Replication Test" for an AP Research Method section?',
    answer: 'Whether an independent researcher could repeat every step identically using only the paper and appendices',
    distractors: [
      'Whether a stranger walking past a hallway agrees casually with the student\'s thesis',
      'Whether the student kept all survey items confidential even from the AP Research teacher',
      'Whether two unrelated studies produce identical p-values on completely different topics',
    ],
    rationale: 'Replicability requires transparent sampling frames, operational definitions, exact procedural timing, calibration parameters, and full appendices containing instruments or coding rubrics.',
    wrongReasons: [
      'Casual hallway agreement measures surface opinion rather than scientific procedural transparency and reproducibility.',
      'Full research instruments (surveys, interview guides, codebooks) must be included transparently in Appendices for review.',
      'Replicability evaluates procedural clarity so another scholar can run the same protocol—not identical results on unrelated topics.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student needs equal representation of 9th, 10th, 11th, and 12th graders in a 160-student survey at a school where seniors make up only 18% of enrollment. Which probability sampling method fits best?',
    answer: 'Stratified random sampling selecting 40 students randomly within each grade stratum',
    distractors: [
      'Convenience sampling surveying only the student\'s own senior AP Research homeroom',
      'Snowball sampling asking three best friends to forward the link to their cousins',
      'Haphazard street sampling stopping whoever exits the parking lot first after school',
    ],
    rationale: 'Dividing the school roster into grade-level strata and drawing random subsets within each grade guarantees balanced subgroup coverage for clean cross-grade statistical comparison.',
    wrongReasons: [
      'Surveying one senior homeroom omits grades 9-11 completely and introduces severe convenience bias.',
      'Snowball friend referrals cluster respondents inside narrow social cliques rather than representing all four grades.',
      'Parking-lot interception overrepresents older driving upperclassmen and misses non-driving freshmen and sophomores.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is adapting a previously validated peer-reviewed survey scale (with proper citation and permission if needed) generally preferable to inventing an unvalidated questionnaire from scratch?',
    answer: 'Validated scales carry documented psychometric reliability and permit direct comparison to prior literature',
    distractors: [
      'Validated scales waive all requirements for IRB approval and participant consent',
      'Peer-reviewed scales guarantee that every respondent answers truthfully without error',
      'Inventing original instruments is strictly forbidden across all AP Research disciplines',
    ],
    rationale: 'Using an established instrument with published reliability and construct-validity evidence strengthens measurement rigor and anchors results directly onto the same metric used by prior scholars.',
    wrongReasons: [
      'Human-subjects ethics and IRB oversight apply equally whether a questionnaire is published or newly authored.',
      'No questionnaire eliminates self-report error completely, though validated scales minimize ambiguous wording flaws.',
      'Original instruments are permitted when no validated tool fits the gap, provided they are rigorously pilot-tested.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student pilots a 15-question survey with six non-study peers before official launch. Two peers report confusion over Question 7 ("How often do you read print books or listen to podcasts for pleasure?"). What specific defect did pilot testing catch?',
    answer: 'A double-barreled item merging two separate habits into one single frequency scale',
    distractors: [
      'A fatal violation of federal HIPAA clinical hospital confidentiality law',
      'Excessive statistical power caused by piloting with six volunteers',
      'A missing bibliography citation inside the demographic gender item',
    ],
    rationale: 'A respondent who reads print books daily but never listens to podcasts cannot answer Question 7 accurately; splitting it into two separate items restores clean measurement validity.',
    wrongReasons: [
      'Reading and podcast habits involve no clinical hospital records or HIPAA medical-privacy breaches.',
      'Six pilot reviewers test item comprehension and timing rather than inflating formal study statistical power.',
      'Question 7\'s flaw is conflating two distinct behaviors rather than missing a bibliography reference.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In qualitative case-study research, why is "purposive sampling" (intentionally selecting information-rich participants who meet explicit criteria) methodologically sound?',
    answer: 'Qualitative depth prioritizes rich insight from directly experienced participants over population polling',
    distractors: [
      'Qualitative researchers are prohibited from ever defining participant inclusion criteria',
      'Purposive sampling guarantees statistical generalizability to every citizen in the nation',
      'It eliminates the need to transcribe interviews or document coding rules',
    ],
    rationale: 'When investigating specialized lived experiences—such as veteran bilingual paraprofessionals—purposively recruiting participants with direct expertise yields deeper theoretical insight than random general-public draws.',
    wrongReasons: [
      'Purposive sampling explicitly relies on transparent, justified inclusion criteria documented in the Method section.',
      'Qualitative purposive samples aim for analytical transferability and depth, never nationwide statistical generalization.',
      'Systematic transcription, coding rubrics, and audit trails remain indispensable in purposive qualitative studies.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which operational definition best turns the abstract construct "local municipal website accessibility" into an observable, replicable variable?',
    answer: 'Count of automated WCAG 2.1 Level AA contrast, alt-text, and keyboard-navigation errors per homepage',
    distractors: [
      'Whether the researcher personally feels the city website looks modern and inviting',
      'How many residents follow the mayor\'s personal social-media photo account',
      'Whether the town hall building has recently painted exterior brick walls',
    ],
    rationale: 'Mapping accessibility directly onto verifiable WCAG 2.1 Level AA audit indicators produces objective, repeatable counts that another scholar can verify identically across municipal sites.',
    wrongReasons: [
      'Subjective personal impressions of "modern" look lack objective criteria and cannot be replicated consistently.',
      'Social-media follower counts measure public visibility rather than technical web-accessibility compliance.',
      'Physical building paint has zero connection to digital website accessibility standards.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student distributes an optional survey link via school email to 1,000 students and receives 72 completed forms (7.2% response rate). What sampling transparency detail MUST the Method section report?',
    answer: 'Both the 7.2% response rate and the resulting non-response self-selection bias risk',
    distractors: [
      'Only the final count of 72 while hiding that 928 invited students did not respond',
      'A claim that 72 self-selected replies mirror a 100% random census of the school',
      'Fabricated responses for another 128 students to raise the sample size to 200',
    ],
    rationale: 'Reporting the exact invitation denominator and response rate (7.2%) transparently enables readers to assess non-response bias—where strongly opinionated volunteers may differ sharply from silent non-responders.',
    wrongReasons: [
      'Omitting the denominator conceals severe non-response bias and violates transparent empirical reporting norms.',
      'A 7.2% voluntary response rate cannot be equated with an unbiased random school census.',
      'Inventing 128 fake survey responses constitutes outright scientific fabrication and disqualifies the project.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why should an experimental biology student include both a negative control (distilled water) and at least three replicate trials per treatment concentration?',
    answer: 'Controls establish a baseline reference while replicates quantify natural measurement variability',
    distractors: [
      'Replicates guarantee all three readings will come out identical to four decimal places',
      'Negative controls eliminate the need to calibrate pH meters or digital scales',
      'Running replicates allows the student to pick only the highest trial and delete the rest',
    ],
    rationale: 'A negative control verifies that observed effects stem from the manipulated treatment rather than ambient conditions, while replicates distinguish genuine signal from random biological or lab noise.',
    wrongReasons: [
      'Biological systems naturally exhibit variance; replicates measure that spread honestly rather than forcing identical digits.',
      'Instrument calibration remains mandatory before measuring controls and treatment replicates alike.',
      'Cherry-picking the highest trial and discarding lower replicates introduces severe confirmation bias and data falsification.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Where should the full wording of a 20-item original questionnaire, semi-structured interview script, or qualitative coding manual appear in an AP Research Academic Paper?',
    answer: 'In clearly labeled Appendices referenced directly from the Method section',
    distractors: [
      'Pasted word for word inside the 150-word opening Abstract',
      'Omitted completely from the submission to protect copyright secrecy',
      'Inserted randomly between bibliography entries at the bottom of the paper',
    ],
    rationale: 'Placing full instruments and codebooks in labeled Appendices (referenced cleanly in Method prose) guarantees complete replicability without bloating the 4,000-5,000 body-word budget.',
    wrongReasons: [
      'Abstracts concisely summarize purpose, method, key findings, and significance in roughly 150-250 words.',
      'Omitting instruments makes independent verification and replication of the methodology impossible.',
      'Bibliographies strictly list cited scholarly references rather than housing student-created data instruments.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student designs a Likert scale with options: "1 = Strongly Agree, 2 = Agree, 3 = Slightly Agree, 4 = Disagree." What measurement flaw weakens this response scale?',
    answer: 'Unbalanced scale asymmetry skewing responses toward agreement',
    distractors: [
      'Including too many neutral options that confuse every respondent',
      'Using numbers from 1 to 4 instead of Roman numerals',
      'Failing to translate the survey into five foreign languages',
    ],
    rationale: 'Offering three levels of agreement against only one disagreement option biases responses positively; balanced scales (e.g., Strongly Disagree to Strongly Agree) preserve measurement neutrality.',
    wrongReasons: [
      'The scale actually omits a neutral midpoint altogether while stacking three positive choices against one negative choice.',
      'Arabic numerals are standard in Likert scales; the defect is unequal positive versus negative response options.',
      'Multilingual translation is needed only when targeting multilingual populations, not to fix an unbalanced rating scale.',
    ],
  },

  // Topic 3.3 (10 items): Human-Subjects Ethics, Belmont Principles, Informed Consent, and IRB Approval
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which set accurately names the three foundational ethical principles of the Belmont Report governing human-subjects research?',
    answer: 'Respect for Persons, Beneficence, and Justice',
    distractors: [
      'Speed, Statistical Significance, and Publication Profit',
      'Anonymity, Randomization, and Double-Blind Masking',
      'Originality, Word Count, and Visual Slide Contrast',
    ],
    rationale: 'Issued by HHS/OHRP, the Belmont Report anchors human-subjects protection on Respect for Persons (autonomy/consent), Beneficence (maximize benefit/minimize harm), and Justice (fair distribution of research burdens and benefits).',
    wrongReasons: [
      'Speed and profit are commercial pressures that ethical research frameworks actively guard against rather than endorse.',
      'Randomization and blinding are methodological design techniques rather than the three foundational Belmont ethical principles.',
      'Word count and slide contrast are Academic Paper and presentation formatting criteria rather than human-subjects ethics.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An AP Research student plans to interview twelve 15-year-old peers about academic stress. Under Belmont\'s Respect for Persons principle, which consent documentation is required before interviewing minors?',
    answer: 'Written parental/guardian informed consent PLUS voluntary written minor assent',
    distractors: [
      'Verbal consent from the student\'s best friend alone with no parent notice',
      'Parental permission alone even if the teenager explicitly declines to participate',
      'No consent forms at all because high-school peers know the researcher personally',
    ],
    rationale: 'Minors represent a protected population requiring BOTH legal guardian informed consent AND the teenager\'s own affirmative, voluntary assent—alongside an unrestricted right to skip questions or withdraw.',
    wrongReasons: [
      'Peers have no legal authority to waive parental permission or minor-protection ethics standards.',
      'Forcing an unwilling minor to participate violates autonomous assent even when a parent has signed permission.',
      'Personal acquaintance with classmates never waives formal consent, assent, or IRB protections.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A teacher offers 15 bonus exam points strictly to students who complete an AP Research classmate\'s survey, with NO alternative way for non-participants to earn those points. Which Belmont principle does this violate?',
    answer: 'Respect for Persons, because disproportionate penalty-free refusal is compromised by coercion',
    distractors: [
      'None, because extra credit always guarantees higher statistical reliability',
      'Statistical power, because fewer than five hundred students enrolled in the class',
      'Citation parity, because extra-credit announcements omit APA reference formatting',
    ],
    rationale: 'Voluntary participation requires freedom from undue inducement or penalty; whenever course credit is offered for research participation, an equitable non-research alternative must be available.',
    wrongReasons: [
      'Coercive incentives compromise ethical voluntariness and frequently generate rushed, low-quality survey clicking.',
      'The core breach here is ethical coercion of student autonomy rather than classroom enrollment size.',
      'APA citation parity governs scholarly references rather than ethical classroom recruitment incentives.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student collects an online questionnaire with "Collect Email Addresses" switched ON in form settings, yet writes "Your responses are 100% anonymous" on the consent page. Why is this statement ethically inaccurate?',
    answer: 'Logging emails identifies respondents to the researcher—making data confidential, not anonymous',
    distractors: [
      'Online forms are always legally anonymous whenever passwords protect the laptop',
      'Confidentiality and anonymity are exact legal synonyms under every IRB rule',
      'Email logging is required for every survey to qualify as anonymous data',
    ],
    rationale: 'True anonymity means zero identifying metadata (names, emails, IP links) can connect responses to a person even for the investigator; storing emails breaks anonymity and must be disclosed accurately as confidentiality.',
    wrongReasons: [
      'Password protection secures confidentiality, yet because the investigator can see who answered what, it is not anonymous.',
      'IRB standards draw a sharp, enforceable boundary between anonymous collection and confidential coded storage.',
      'Collecting email addresses explicitly prevents anonymity rather than establishing it.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How does the Belmont principle of Beneficence shape an AP Research study exploring adolescent test anxiety?',
    answer: 'Use low-burden validated scales, avoid distress, and list counselor contacts on debriefing sheets',
    distractors: [
      'Deliberately provoke panic attacks during testing to maximize dramatic score contrasts',
      'Publish struggling students\' full names so teachers can monitor them publicly',
      'Skip debriefing entirely so participants never learn the purpose of the study',
    ],
    rationale: 'Beneficence obligates researchers to minimize foreseeable psychological or social risk, protect privacy rigorously, and provide accessible support contacts whenever sensitive emotional topics are touched.',
    wrongReasons: [
      'Intentionally triggering acute psychological distress violates the core do-no-harm duty of Beneficence.',
      'Exposing identifiable students publicly breaches confidentiality and creates severe reputational and emotional harm.',
      'Transparent debriefing informs participants respectfully and provides helpful support contacts when needed.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which AP Research scenario exemplifies a breach of the Belmont Report principle of Justice?',
    answer: 'Recruiting only low-income ESL students for a burdensome trial while affluent schools get the tool',
    distractors: [
      'Translating informed consent forms accurately into families\' home languages before recruitment',
      'Allowing any participant to stop an interview midway without explaining their reason',
      'Storing de-identified audio transcripts inside an encrypted password-protected archive',
    ],
    rationale: 'Belmont Justice requires equitable distribution of both research burdens and benefits—forbidding convenience exploitation of vulnerable groups excluded from the resulting advantages.',
    wrongReasons: [
      'Translating consent forms into home languages upholds comprehension and Respect for Persons ethically.',
      'Permitting penalty-free withdrawal honors participant autonomy rather than breaching Justice.',
      'Encrypting de-identified transcripts protects privacy under Beneficence rather than causing unfair burden distribution.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'When a behavioral experiment requires mild, IRB-approved temporary concealment of the exact hypothesis (for example, not revealing that memory recall will be tested after a reading task to avoid demand characteristics), what post-task ethical safeguard is mandatory?',
    answer: 'Prompt, honest debriefing explaining the true purpose and offering post-debrief withdrawal of data',
    distractors: [
      'Never telling participants the true purpose even after the academic year ends',
      'Blocking participants from withdrawing their answers once they learn the real hypothesis',
      'Skipping IRB review entirely because concealment works better as a surprise',
    ],
    rationale: 'Whenever incomplete disclosure or benign deception is justified and approved by an IRB, immediate debriefing restores autonomy and lets participants withdraw their data once fully informed.',
    wrongReasons: [
      'Withholding debriefing indefinitely violates Respect for Persons when deception was used during data collection.',
      'Participants must always retain the right to withdraw their data after learning the full purpose during debriefing.',
      'Any study involving incomplete disclosure or deception strictly requires prior IRB scrutiny—never bypassing review.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which AP Research investigation does NOT typically require human-subjects IRB review (though it still requires teacher IPF approval and copyright/attribution compliance)?',
    answer: 'Content analysis of publicly archived 1930s newspaper editorials from the Library of Congress',
    distractors: [
      'Anonymous survey of 120 tenth graders measuring weekly social-media stress levels',
      'Audio-recorded interviews with six local elementary-school reading specialists',
      'Classroom observation logging individual students\' hand-raising patterns by name',
    ],
    rationale: 'Analyzing publicly available historical archives involves no living human subjects, interaction, or identifiable private information, whereas surveys, interviews, and identifiable observations require IRB review.',
    wrongReasons: [
      'Even anonymous questionnaires administered to living human minors require IRB screening prior to launch.',
      'Interviewing adult educators constitutes direct human-subjects interaction subject to informed consent and IRB review.',
      'Recording identifiable behavioral observations of named students collects private human-subjects data requiring IRB approval.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student downloads a publicly released, fully de-identified federal CDC Youth Risk Behavior Survey dataset to run secondary statistical modeling. What ethical obligation still applies?',
    answer: 'Comply with the dataset\'s public-use terms, cite it transparently, and never attempt re-identification',
    distractors: [
      'Contact thousands of anonymous teenagers nationwide to obtain new parental signatures',
      'Claim in the Method section that the student personally administered the federal survey',
      'Delete unfavorable state rows silently to strengthen the regression slope',
    ],
    rationale: 'Secondary analysis of de-identified public datasets respects ethics by adhering strictly to data-use agreements, citing data provenance transparently, protecting privacy against re-identification, and analyzing data honestly.',
    wrongReasons: [
      'De-identified federal public-use files strip all contact information precisely so individual respondents cannot be tracked.',
      'Falsely claiming personal primary administration of a federal dataset constitutes severe methodological misrepresentation.',
      'Selectively deleting inconvenient observations constitutes data falsification regardless of whether data are primary or secondary.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why must an AP Research student keep signed paper consent forms physically separated from coded interview transcripts and specify a data-destruction timeline?',
    answer: 'Separating identifiers from data minimizes re-identification risk if either file is accidentally exposed',
    distractors: [
      'Separating forms allows the student to attach signed names directly into Appendix B',
      'Destroying raw data eventually proves the project never actually interviewed anyone',
      'Consent forms are graded separately by College Board readers for handwriting neatness',
    ],
    rationale: 'Storing identifying consent documents apart from pseudonymized research records—and destroying linking keys/audio on a defined schedule—is a standard IRB confidentiality safeguard.',
    wrongReasons: [
      'Signed participant consent forms must NEVER appear inside Academic Paper appendices; include only a blank sample template.',
      'Planned post-study deletion of raw identifying audio is a best-practice privacy safeguard documented in the IRB protocol.',
      'College Board readers never inspect signed participant identities; privacy protection requires keeping identities strictly off submissions.',
    ],
  },

  // Topic 3.4 (10 items): Managing Threats to Internal/External Validity, Reliability, Positionality, and Bias
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the essential difference between internal validity and external validity in quantitative research?',
    answer: 'Internal validity asks whether the study design supports causal inference; external validity asks how widely findings generalize',
    distractors: [
      'Internal validity checks spelling inside the paper; external validity checks bibliography formatting',
      'Internal validity applies only to indoor biology labs; external validity applies only to outdoor ecology',
      'Internal validity measures survey length; external validity measures presentation slide count',
    ],
    rationale: 'Internal validity gauges how tightly confounders were controlled so outcomes can be attributed to the manipulated factor, while external validity gauges whether results transfer to other populations or settings.',
    wrongReasons: [
      'Validity refers to methodological inference quality rather than spelling proofreading or reference punctuation.',
      'Both internal and external validity apply equally across indoor lab studies, classroom interventions, and field ecology.',
      'Page, survey, and slide counts are logistical lengths rather than indicators of causal or generalizability validity.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student runs a pre-test/post-test study measuring algebra confidence over a 10-week mindfulness intervention with NO control group. Meanwhile, the math teacher introduces a brand-new tutoring lab in week 5. Which internal validity threat contaminates the post-test gain?',
    answer: 'History threat—an outside concurrent event explaining gains apart from mindfulness',
    distractors: [
      'Instrument saturation caused by printing exams on recycled paper',
      'External geographic drift across different international time zones',
      'Double-blind inter-rater consensus among qualitative historians',
    ],
    rationale: 'A "history threat" occurs when an outside concurrent event (the new tutoring lab) happens between pre-test and post-test, making it impossible to separate the intervention\'s effect from the outside event.',
    wrongReasons: [
      'Paper stock does not explain systematic algebra confidence jumps coinciding with a new math tutoring lab.',
      'The intervention took place inside one local school rather than across international geographic zones.',
      'Qualitative historian inter-rater agreement has no connection to a single-group quantitative math pre/post trial.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Two independent coders classify 40 open-ended survey responses using the same qualitative codebook and agree on 36 of 40 items (Cohen\'s kappa = 0.86). What does this procedure strengthen?',
    answer: 'Inter-rater reliability confirming the coding rules can be applied consistently across coders',
    distractors: [
      'Random population sampling across every high school in the country',
      'Causal proof that survey responses caused changes in participant GPA',
      'Elimination of all ethical informed-consent obligations for open-ended responses',
    ],
    rationale: 'Measuring high inter-rater agreement (especially chance-corrected Cohen\'s kappa >= 0.80) demonstrates that qualitative coding criteria are crisp and reproducible rather than arbitrary personal guesswork.',
    wrongReasons: [
      'Inter-rater reliability assesses coding consistency on collected responses rather than establishing national random sampling.',
      'Consistent coding improves measurement trustworthiness without turning observational surveys into causal proofs.',
      'Coding reliability never substitutes for IRB review or informed participant consent.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When conducting interviews with fellow robotics teammates about club leadership, an AP Research student writes a candid positionality statement and asks participants to review draft thematic summaries ("member checking"). What threat do these steps mitigate?',
    answer: 'Insider researcher confirmation bias distorting participant meanings',
    distractors: [
      'Mechanical sensor battery drain during outdoor environmental fieldwork',
      'Type I false-positive inflation from running fifty simultaneous ANOVA tests',
      'Plagiarism caused by forgetting quotation marks around journal articles',
    ],
    rationale: 'Insider researchers hold preexisting friendships and assumptions; reflexive positionality memos paired with participant member checking verify that reported themes faithfully capture interviewees\' own perspectives.',
    wrongReasons: [
      'Battery management applies to electronic field equipment rather than qualitative teammate interviews.',
      'ANOVA Type I error inflation pertains to multiple quantitative statistical tests rather than qualitative interviews.',
      'Citation mechanics prevent textual plagiarism, whereas reflexivity and member checking guard interpretive trustworthiness.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a blind taste test comparing oat milk and dairy milk in iced lattes, participants see which pitcher holds each milk before rating sweetness. Which bias threatens internal validity here?',
    answer: 'Expectancy (observer/participant) bias driven by prior brand or dietary assumptions',
    distractors: [
      'Longitudinal maturation bias occurring over a ten-year aging span',
      'Archival missing-page bias from damaged nineteenth-century newspapers',
      'Ecological sample-size inflation caused by testing ten thousand drinks',
    ],
    rationale: 'Seeing the label triggers preconceived expectations about dairy versus plant milk; single-blind cup coding (neutral letter codes in identical cups) isolates genuine sensory perception cleanly.',
    wrongReasons: [
      'A single-sitting tasting involves no multi-year developmental maturation across participants.',
      'Archival paper damage has no relevance to a live sensory beverage comparison.',
      'The flaw stems from unblinded visual cues rather than excessive sample size.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is "social desirability bias" in adolescent behavioral surveys?',
    answer: 'Respondents overreporting admirable habits or underreporting stigmatized behaviors to look favorable',
    distractors: [
      'Participants randomly circling Option C because they prefer the letter visually',
      'Survey websites crashing whenever more than twenty users log in simultaneously',
      'Researchers selecting peer-reviewed articles solely from prestigious universities',
    ],
    rationale: 'When asked about homework honesty, screen time, or healthy eating, participants often shade answers toward socially approved norms; anonymous collection and neutral non-judgmental phrasing help reduce this distortion.',
    wrongReasons: [
      'Habitual straight-lining or picking one letter reflects satisficing fatigue rather than image management.',
      'Server capacity outages are technical infrastructure errors rather than respondent psychological bias.',
      'Source-selection preferences involve researcher literature bias rather than survey respondents managing impressions.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A lab researcher weighs thirty dried leaf samples on an uncalibrated digital balance that consistently reads 0.40 grams too high on every sample. How does this error affect reliability versus validity?',
    answer: 'Measurements remain consistent (reliable) yet systematically inaccurate (compromised validity)',
    distractors: [
      'Measurements become perfectly valid while losing all internal consistency',
      'Systematic scale offsets cancel out completely whenever sample sizes exceed ten',
      'Both reliability and validity improve because every leaf appears heavier',
    ],
    rationale: 'A constant +0.40 g calibration offset produces repeatable readings (high reliability) that miss true physical mass systematically (poor validity)—demonstrating why pre-trial zeroing and standard-weight calibration are mandatory.',
    wrongReasons: [
      'Consistent off-target measurements reflect high precision/reliability paired with low accuracy/validity, not the reverse.',
      'Increasing sample size reduces random sampling noise but NEVER removes a systematic instrument calibration offset.',
      'Artificially heavier readings distort true biological mass rather than improving measurement quality.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why is the "Hawthorne effect" an important reactivity threat to document in classroom observation studies?',
    answer: 'Participants may alter normal behavior simply because they know an observer watches',
    distractors: [
      'Classroom fluorescent lights alter the chemical composition of printed ink',
      'Observers inevitably forget how to spell student names during long lessons',
      'Students automatically score lower on math quizzes during autumn months',
    ],
    rationale: 'Awareness of being observed frequently induces temporary heightened compliance or self-consciousness; acclimatization visits or unobtrusive protocols help mitigate reactivity, and residual impact should be noted in Limitations.',
    wrongReasons: [
      'The Hawthorne effect is a behavioral reactivity phenomenon rather than a photochemical effect of room lighting.',
      'Reactivity concerns participants changing conduct under scrutiny, not observer spelling habits.',
      'Seasonal exam shifts reflect timing or maturation factors rather than behavioral reactivity to observation.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student administering a 15-minute memory experiment tests all control-group participants at 8:00 AM and all treatment-group participants right after lunch at 1:30 PM. What confounding variable undermines the comparison?',
    answer: 'Time-of-day circadian and post-lunch fatigue systematically confounded with treatment group',
    distractors: [
      'Random counterbalancing that equalizes alertness across both experimental conditions',
      'Double-blind experimenter masking eliminating time-of-day influences completely',
      'High inter-rater kappa agreement across morning and afternoon scorers',
    ],
    rationale: 'Confining one condition to early morning and the other to post-lunch afternoon makes time-of-day alertness inseparable from the treatment; alternating or randomizing session slots across both groups controls this confound.',
    wrongReasons: [
      'Counterbalancing deliberately distributes both conditions across both time slots—the exact safeguard missing here.',
      'Blinding cannot erase physiological circadian and digestion differences when groups are tested five hours apart.',
      'Scoring reliability checks grading consistency rather than removing systematic scheduling confounds.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In qualitative AP Research designs, how does "triangulation" strengthen trustworthiness?',
    answer: 'Cross-checking emergent findings across multiple sources, groups, or methods',
    distractors: [
      'Restricting qualitative interviews strictly to exactly three participants total',
      'Drawing equilateral geometric triangles on every slide of the presentation deck',
      'Replacing participant quotes entirely with a single composite statistical average',
    ],
    rationale: 'Triangulation compares independent evidence streams—for instance, pairing student interviews with classroom artifacts and teacher memos—to confirm whether themes hold consistently beyond a single vantage point.',
    wrongReasons: [
      'Triangulation refers to converging multiple evidence streams rather than capping participant recruitment at three people.',
      'It is an analytical verification strategy rather than a geometric graphic-design motif for slides.',
      'Qualitative triangulation honors rich multi-source nuance rather than collapsing narratives into one numeric mean.',
    ],
  },

  // ===================== UNIT 4: SYNTHESIZE IDEAS (SYN — 40 items) =====================
  // Topic 4.1 (10 items): Analyzing Quantitative Data (Descriptive Statistics, Hypothesis Testing, Effect Size)
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student records household commute times (minutes) for 45 commuters, including three extreme outliers above 95 minutes that skew the distribution heavily right. Which descriptive pair best summarizes center and spread?',
    answer: 'Median and interquartile range (IQR)',
    distractors: [
      'Arithmetic mean and full range (maximum minus minimum)',
      'Mode alone with no measure of variability reported',
      'Sum of all 45 commute times divided by the outlier count',
    ],
    rationale: 'Skewed distributions and extreme outliers pull the mean and full range sharply upward; reporting median and IQR (alongside noting outliers transparently) faithfully represents typical commute experience.',
    wrongReasons: [
      'Both the arithmetic mean and full max-minus-min range are highly sensitive to extreme right-skewed outliers.',
      'Reporting only a single mode conceals both overall central tendency and how widely commute times vary.',
      'Dividing total commute minutes by only the outlier count yields a mathematically meaningless ratio.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An AP Research student compares mean lab test scores across THREE distinct study methods (flashcards, concept maps, re-reading) using independent student groups. Which inferential test avoids inflating Type I false-positive error across multiple comparisons?',
    answer: 'One-way ANOVA followed by a corrected post-hoc test (such as Tukey HSD)',
    distractors: [
      'Running three separate uncorrected two-sample t-tests until one drops below 0.05',
      'Computing a single Pearson correlation coefficient between three categorical labels',
      'Calculating a one-sample z-score using only the highest-scoring study group',
    ],
    rationale: 'One-way ANOVA tests overall mean differences across three or more independent groups while controlling familywise Type I error, with post-hoc tests (Tukey HSD) identifying which specific pairs differ.',
    wrongReasons: [
      'Stacking uncorrected pairwise t-tests inflates the cumulative probability of a false-positive significance result.',
      'Pearson r measures linear association between two continuous numerical variables, not three unordered categorical groups.',
      'Testing only the single top group ignores the other two study methods and cannot evaluate between-group differences.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A researcher tests whether two categorical variables—grade level (9th vs. 12th) and primary news source (short-form video, online articles, broadcast TV)—are independent across 200 surveyed teens. Which statistical test aligns with these frequency counts?',
    answer: 'Chi-square test of independence (with expected cell counts >= 5 verified)',
    distractors: [
      'Paired-samples t-test comparing pre-test and post-test numeric exam scores',
      'Simple linear regression predicting continuous temperature from elevation',
      'Repeated-measures ANOVA tracking one group\'s blood pressure across four hours',
    ],
    rationale: 'A chi-square test of independence evaluates whether observed frequency counts across a contingency table of two categorical variables deviate significantly from independence expectations.',
    wrongReasons: [
      'Paired t-tests require continuous matched numerical scores on the same participants, not categorical contingency counts.',
      'Simple linear regression models two continuous quantitative variables rather than categorical frequency tables.',
      'Repeated-measures ANOVA tracks continuous measurements on identical subjects over time rather than two categorical variables.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student runs a two-sample t-test comparing two classroom lighting temperatures (n = 36 per group) and obtains p = 0.27. What is the scientifically accurate interpretation?',
    answer: 'Insufficient evidence to reject the null hypothesis of no difference between lighting groups',
    distractors: [
      'Absolute mathematical proof that both lighting temperatures are 100% identical forever',
      'Complete failure of the AP Research project requiring the student to fabricate lower numbers',
      'A 27% probability that the student\'s research hypothesis is scientifically true',
    ],
    rationale: 'When p = 0.27 (> 0.05), observed group differences could plausibly arise from random sampling variation; researchers fail to reject the null—without claiming absolute proof of zero difference or project failure.',
    wrongReasons: [
      'Failing to reject the null does not prove exact equality; low statistical power or subtle effects may still exist.',
      'Honest null findings are completely valid AP Research contributions and never justify fabricating data.',
      'A p-value measures data probability assuming the null is true, NOT the probability that a hypothesis is true.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In an observational study of 850 students, screen time correlates negatively with sleep duration (r = -0.14, p = 0.0001). Why is reporting r-squared = 0.02 alongside p = 0.0001 essential?',
    answer: 'It shows that while statistically detectable, screen time accounts for only 2% of sleep variance',
    distractors: [
      'It proves screen time directly causes 98% of all adolescent insomnia cases',
      'It demonstrates the correlation is statistically non-significant and should be ignored',
      'It converts an observational correlation automatically into a randomized experiment',
    ],
    rationale: 'With n = 850, even tiny associations yield tiny p-values; reporting r-squared = (-0.14)^2 ≈ 0.02 (2% shared variance) gives readers an honest gauge of modest practical explanatory magnitude.',
    wrongReasons: [
      'An r-squared of 0.02 explains 2%—not 98%—of variance, and correlation alone never proves direct causation.',
      'At p = 0.0001, the linear association is statistically significant; the point is distinguishing statistical vs. practical size.',
      'Squaring a correlation coefficient quantifies explained variance without changing an observational study into an experiment.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student measures the exact same 28 participants\' heart rate BEFORE and AFTER a five-minute paced-breathing exercise. Which test properly respects the matched-pair structure of the data?',
    answer: 'Paired-samples t-test (or Wilcoxon signed-rank test if differences are non-normal)',
    distractors: [
      'Independent two-sample t-test treating pre and post scores as 56 unrelated strangers',
      'Chi-square goodness-of-fit test on categorical favorite colors',
      'Cross-sectional archival frequency count of textbook chapters',
    ],
    rationale: 'Measuring the same individuals twice creates dependent paired observations; a paired t-test (or non-parametric Wilcoxon signed-rank test) analyzes within-person differences directly and removes between-person baseline noise.',
    wrongReasons: [
      'An independent two-sample test violates the independence assumption and wastes statistical power by ignoring individual baselines.',
      'Chi-square goodness-of-fit tests categorical frequency distributions rather than paired continuous biometric readings.',
      'Archival text frequency counts do not apply to paired quantitative physiological pre/post measurements.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'After gathering 18 survey variables, a student runs 45 unplanned correlations until one yields p = 0.041, then reports ONLY that single finding as if it were the sole pre-planned hypothesis. Which integrity violation occurred?',
    answer: 'p-Hacking combined with HARKing (hypothesizing after results are known)',
    distractors: [
      'Standard Bonferroni multiple-comparison correction strengthening Type I control',
      'Transparent exploratory reporting disclosing every null test openly',
      'Double-blind inter-rater reliability calibration across independent coders',
    ],
    rationale: 'At alpha = 0.05, running 45 unplanned tests will generate ~2 false positives by pure chance; hiding the 44 null tests and presenting a lucky hit as pre-planned constitutes p-hacking and HARKing.',
    wrongReasons: [
      'Bonferroni correction tightens alpha (e.g., 0.05/45) transparently rather than hiding forty-four non-significant tests.',
      'Transparent exploratory reporting explicitly labels post-hoc analyses and discloses all comparisons run.',
      'Inter-rater calibration checks qualitative coding agreement rather than unplanned multiple quantitative tests.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should a quantitative Results section report 95% confidence intervals (when feasible) alongside point estimates like sample means or proportions?',
    answer: 'Confidence intervals communicate the precision and plausible range of sampling uncertainty',
    distractors: [
      'Confidence intervals prove that 95% of all individuals fall inside that narrow mean band',
      'Confidence intervals replace the need to state the study\'s sample size (n)',
      'Confidence intervals automatically turn biased convenience samples into random censuses',
    ],
    rationale: 'A point estimate alone hides estimation uncertainty; a 95% confidence interval shows how tightly or loosely the sample pins down the underlying parameter—narrowing cleanly as sample size grows.',
    wrongReasons: [
      'A 95% CI for a mean estimates uncertainty around the population mean—not the spread of 95% of individual raw scores.',
      'Sample size (n) must still always be reported explicitly alongside means, standard deviations, and confidence intervals.',
      'Confidence intervals quantify random sampling precision but cannot cure systematic recruitment or convenience bias.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student compares test anxiety scores on a 5-point ordinal scale between two small skewed groups (n = 11 and n = 12). Why is choosing a non-parametric Mann-Whitney U test methodologically prudent?',
    answer: 'It compares rank distributions without requiring normality assumptions on small skewed ordinal data',
    distractors: [
      'Non-parametric tests always yield smaller p-values than parametric t-tests on every dataset',
      'Mann-Whitney U tests eliminate any need to describe participant recruitment or ethics',
      'Parametric t-tests are prohibited whenever scores are measured using numerical digits',
    ],
    rationale: 'When small sample sizes combine with heavy skew or ordinal scales, parametric normality assumptions break down; non-parametric rank tests like Mann-Whitney U protect valid statistical inference.',
    wrongReasons: [
      'Non-parametric tests are often slightly more conservative than t-tests; they are chosen for assumption validity, not lower p-values.',
      'Choice of statistical test never waives transparent Method reporting of sampling frames or ethical clearance.',
      'Parametric t-tests are specifically designed for continuous numerical data once normality and variance assumptions hold.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When checking outliers in a quantitative experiment, a student finds one impossible reading: a human running time recorded as 0.02 seconds for 100 meters due to a stopwatch accidental double-click. What is the transparent analytical protocol?',
    answer: 'Exclude the verified measurement artifact, document the exact rule, and report the adjusted sample count openly',
    distractors: [
      'Silently delete any valid slow or fast runner whose score weakens the expected mean difference',
      'Keep the impossible 0.02-second hardware glitch in the mean without noting the stopwatch error',
      'Replace the missing runner\'s score with the student\'s favorite fabricated target number',
    ],
    rationale: 'Removing a documented equipment malfunction (impossible 0.02 s sprint) is sound data cleaning ONLY when the exclusion criterion is stated transparently alongside exact before/after sample sizes.',
    wrongReasons: [
      'Deleting genuine extreme human scores purely because they weaken a hypothesis constitutes unethical data cherry-picking.',
      'Averaging a confirmed mechanical glitch into real sprint times corrupts both mean and standard deviation severely.',
      'Inventing a replacement time fabricates empirical observations instead of documenting a clean exclusion.',
    ],
  },

  // Topic 4.2 (10 items): Analyzing Qualitative, Archival, and Creative Evidence (Coding, Themes, Triangulation)
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In qualitative thematic analysis, how does "inductive (open) coding" differ from "deductive (a priori) coding"?',
    answer: 'Inductive codes emerge bottom-up from raw data, whereas deductive codes come top-down from prior theory',
    distractors: [
      'Inductive coding uses computer spreadsheets, whereas deductive coding forbids any software',
      'Inductive coding applies exclusively to physics labs, whereas deductive coding applies only to music',
      'Inductive coding discards participant quotes, whereas deductive coding deletes all scholarly theory',
    ],
    rationale: 'Deductive coding tests predefined categories drawn from Section 2 scholarship, while inductive coding lets unexpected patterns surface organically from participant transcripts or archival texts; many strong studies combine both.',
    wrongReasons: [
      'Both inductive and deductive qualitative coding can be executed manually or inside qualitative analysis software.',
      'Qualitative coding approaches span social sciences, humanities, education, and arts rather than splitting physics and music.',
      'Both inductive and deductive coding anchor every emergent theme directly in verbatim participant or archival evidence.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How should a qualitative AP Research Results section demonstrate that reported themes emerged systematically across all 14 interview transcripts rather than from cherry-picked quotes?',
    answer: 'Present a structured coding table mapping themes, code definitions, participant prevalence counts, and verbatim excerpts',
    distractors: [
      'Include two favorite sentences from one enthusiastic interviewee without mentioning the other thirteen',
      'Summarize general impressions from memory without ever transcribing the audio recordings',
      'Replace every participant quote with vague claims like "nearly everyone seemed pretty positive"',
    ],
    rationale: 'A transparent coding matrix linking operational code rules, how many interviewees voiced each pattern (e.g., 11/14), and representative quotes proves systematic analytical rigor across the entire corpus.',
    wrongReasons: [
      'Quoting only one sympathetic participant conceals corpus breadth and invites severe confirmation-bias critique.',
      'Working from memory without verbatim transcripts destroys accuracy, auditability, and methodological trustworthiness.',
      'Vague impressions lack empirical grounding and fail to show readers how themes emerged from actual textual evidence.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'While coding 16 community interviews on neighborhood bike lanes, 13 residents praise safer commutes while 3 small-business owners warn of lost delivery parking. Why must the Results section analyze those 3 disconfirming cases carefully?',
    answer: 'Negative-case analysis prevents oversimplification and reveals genuine contextual boundary conditions',
    distractors: [
      'Deleting the 3 dissenting interviews makes the theme table look cleaner and more persuasive',
      'Dissenting interviews invalidate the entire study unless 100% of respondents agree',
      'Small-business voices should be ignored whenever cyclists form the numerical majority',
    ],
    rationale: 'Examining disconfirming or negative cases is a gold-standard qualitative rigor check—deepening new understanding by showing WHO experiences trade-offs and WHY consensus breaks down.',
    wrongReasons: [
      'Suppressing dissenting stakeholder voices introduces blatant confirmation bias and weakens scholarly credibility.',
      'Authentic qualitative communities rarely achieve 100% unanimity; mapping tension enriches rather than invalidates analysis.',
      'Capturing minority stakeholder trade-offs is vital to balanced, credible social-science synthesis.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An archival historian codes 50 wartime posters across two dimensions: emotional appeal (fear, pride, duty) and target audience (industrial workers, homemakers, youth). What analytical step bridges raw poster counts to genuine historical synthesis?',
    answer: 'Cross-tabulating appeals against audiences and historical dates to trace strategic messaging shifts',
    distractors: [
      'Listing the filenames of all fifty digitized image JPEGs with zero thematic grouping',
      'Describing only the single brightest-colored poster in a 1,500-word personal reaction',
      'Assigning arbitrary letter grades from A to F based on whether the student likes the art',
    ],
    rationale: 'Cross-tabulating coded visual motifs across target groups and wartime milestones transforms raw inventory tallies into historical insight about how propaganda strategies evolved over time.',
    wrongReasons: [
      'Raw file inventories provide zero thematic interpretation or historical synthesis across the archival corpus.',
      'Focusing on one personally appealing poster wastes a fifty-artifact corpus and fails systematic content analysis.',
      'Grading historical propaganda by personal aesthetic taste substitutes subjective opinion for disciplined historical analysis.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an iterative qualitative coding process, what happens during the transition from "open coding" to "axial/thematic clustering"?',
    answer: 'Granular line-by-line labels are clustered into broader conceptual categories and links',
    distractors: [
      'All participant transcripts are shredded before the researcher writes the Discussion',
      'Granular qualitative notes are converted into random p-values without statistical data',
      'Every participant\'s distinct experience is merged into a single one-word slogan',
    ],
    rationale: 'Open coding breaks transcripts into fine-grained descriptive tags, while axial/thematic synthesis connects related codes into higher-order analytical themes that directly answer the research question.',
    wrongReasons: [
      'Transcripts remain securely referenced throughout writing and member checking until planned post-study destruction.',
      'Axial coding synthesizes qualitative conceptual relationships rather than fabricating p-values.',
      'Higher-order themes retain nuanced sub-patterns and verbatim grounding rather than flattening reality into a slogan.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student conducting an arts-based visual-design study evaluates six original eco-packaging prototypes using both an expert-designer rubric and user think-aloud transcripts. How does integrating both evidence streams elevate the Findings?',
    answer: 'Triangulating expert craft criteria with real user usability reveals trade-offs neither lens catches alone',
    distractors: [
      'Expert rubrics automatically cancel out user confusion whenever aesthetics score highly',
      'Think-aloud transcripts must be excluded because creative projects cannot include human feedback',
      'Combining two sources doubles the risk of academic plagiarism automatically',
    ],
    rationale: 'Comparing expert structural ratings against live user think-aloud observations exposes practical tensions (e.g., an elegant fold users struggled to open), yielding rich, defensible design understanding.',
    wrongReasons: [
      'Usability friction uncovered by real users qualifies high aesthetic marks rather than being erased by them.',
      'IRB-approved user think-aloud evaluation is a respected mixed-method cornerstone in design and engineering research.',
      'Triangulating original student-collected rubric scores and transcripts has zero connection to plagiarism.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should verbatim participant quotations included in a qualitative Results section be carefully contextualized rather than dropped into paragraphs standalone?',
    answer: 'Brief analytical framing links each quote explicitly to the coded theme it illustrates',
    distractors: [
      'Standalone quotes are strictly prohibited from exceeding three words in APA style',
      'Framing allows the researcher to alter the participant\'s meaning to fit a preferred claim',
      'Context sentences replace the need to assign pseudonym IDs to quoted interviewees',
    ],
    rationale: 'Introducing quotes with pseudonym context and analyzing how specific phrases substantiate a broader coded theme prevents "quote dumping" and makes the qualitative line of reasoning crystal clear.',
    wrongReasons: [
      'APA style permits concise or fuller verbatim participant excerpts; the standard is integrating them analytically.',
      'Analytical framing must honor participant intent faithfully—never twisting spoken words to fit preconceived views.',
      'Consistent anonymized speaker IDs (e.g., "Participant 4, veteran nurse") work alongside framing to track breadth across voices.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In a mixed-methods study where survey scores show high overall satisfaction (mean 4.3/5.0) yet follow-up interviews uncover persistent scheduling frustration among night-shift parents, how should the Findings integrate this divergence?',
    answer: 'Highlight the tension showing how subgroup narratives reveal pain points masked by averages',
    distractors: [
      'Report only the 4.3/5.0 survey average and quietly delete the night-shift interviews',
      'Discard the entire survey dataset because interviews mentioned scheduling frustrations',
      'Average the qualitative transcripts mathematically with the 4.3 numerical rating',
    ],
    rationale: 'Divergence between quantitative averages and subgroup qualitative voices is a classic triumph of mixed-methods research—exposing hidden equity pockets masked by aggregate means.',
    wrongReasons: [
      'Hiding inconvenient qualitative interviews defeats the core explanatory power of a mixed-methods design.',
      'Survey scores and interviews illuminate distinct scales (aggregate vs. subgroup); neither invalidates the other.',
      'Verbatim narrative themes cannot be mathematically averaged into Likert numbers; they are integrated analytically.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When coding a corpus of 80 historical letters, why must the researcher establish clear boundary rules inside the codebook before scoring begins?',
    answer: 'Explicit inclusion/exclusion rules keep code boundaries stable from Letter 1 through Letter 80',
    distractors: [
      'Boundary rules forbid adding any inductive sub-code even if a major recurring pattern appears',
      'Codebooks automatically translate foreign-language letters without human reading',
      'Rigid rules guarantee every historical letter contains identical emotional tone',
    ],
    rationale: 'Without explicit definitions and anchor examples in a codebook, "coder drift" subtly shifts criteria between early and late letters—threatening intra-rater and inter-rater consistency.',
    wrongReasons: [
      'Iterative qualitative codebooks allow documented refinement when new patterns emerge, followed by re-checking earlier texts.',
      'Codebooks organize analytical categories defined by the scholar rather than acting as automatic language translators.',
      'Codebooks classify real historical diversity systematically rather than forcing identical tone across letters.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is "data saturation" in a qualitative interview study?',
    answer: 'The point where new interviews repeat existing themes with no fresh insights',
    distractors: [
      'The moment when audio files completely fill a laptop\'s hard-drive storage',
      'Interviewing exactly one hundred participants regardless of thematic repetition',
      'Stopping after two interviews because the student feels tired of transcribing',
    ],
    rationale: 'Qualitative sample adequacy is guided by thematic saturation—continuing purposeful interviews until fresh conversations replicate existing categories and new conceptual dimensions stop appearing.',
    wrongReasons: [
      'Saturation is an analytical content milestone rather than a computer disk-space limitation.',
      'Qualitative rigor prioritizes depth and thematic saturation rather than arbitrary large quantitative quotas.',
      'Stopping prematurely out of transcription fatigue before themes stabilize leaves major perspectives uncovered.',
    ],
  },

  // Topic 4.3 (10 items): Interpreting Results, Connecting Back to the Literature, and Generating New Understanding
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How should the Results/Findings section differ functionally from the Discussion/Analysis section in an empirical AP Research paper?',
    answer: 'Results report analyzed data objectively; Discussion interprets meaning against prior scholarship',
    distractors: [
      'Results summarize prior scholars\' books; Discussion lists raw unanalyzed survey spreadsheets',
      'Results contain personal opinion stories; Discussion contains only blank bibliography lines',
      'Results and Discussion must repeat the exact same paragraphs twice word for word',
    ],
    rationale: 'Keeping Results strictly descriptive and evidence-focused allows readers to inspect observed patterns cleanly before the Discussion interprets implications, reconciles literature tensions, and articulates New Understanding.',
    wrongReasons: [
      'Prior scholarship belongs in the Literature Review and Discussion callback, while raw spreadsheets belong in secure data logs.',
      'Personal opinion anecdotes and blank reference lines violate empirical structure across both sections.',
      'Duplicating paragraphs verbatim wastes word count and fails to advance from reporting evidence to interpreting significance.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student\'s Discussion section reads: "My graph shows 68% of seniors preferred morning tutoring. This is very interesting and answers my question completely." What critical AP Research rubric element is missing?',
    answer: 'Connecting observed results back to Section 2 literature to explain what New Understanding emerges',
    distractors: [
      'Inserting five pages of brand-new unrelated statistical equations never mentioned in Methods',
      'Rewriting the 68% figure upward to 95% so the takeaway looks more dramatic',
      'Deleting the graph from the Results section so readers focus purely on prose',
    ],
    rationale: 'Simply restating a percentage never generates scholarly New Understanding; Discussion must explicitly compare the 68% finding against cited literature—showing whether it extends, qualifies, or challenges prior theories and WHY.',
    wrongReasons: [
      'Unplanned new equations do not replace scholarly dialogue with the Literature Review\'s theoretical framework.',
      'Altering empirical figures to look dramatic constitutes outright scientific falsification.',
      'Keeping clear visuals in Results while interpreting their scholarly significance in Discussion is the ideal pairing.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An observational study of 78 choir students finds a moderate positive correlation (r = 0.44, p < 0.001) between weekly sight-reading practice and sight-singing accuracy. Which Discussion verb is best calibrated to this design?',
    answer: 'Indicates a moderate positive association between regular practice and sight-singing accuracy',
    distractors: [
      'Conclusively proves sight-reading practice causes identical mastery in every musician worldwide',
      'Establishes an unbreakable biological law requiring zero further musical research',
      'Demonstrates that choir directors who skip sight-reading commit educational malpractice',
    ],
    rationale: 'Because the design is observational and local (n = 78), calibrated associative phrasing ("indicates a moderate positive association") honors the evidence without leaping to unproven universal causation.',
    wrongReasons: [
      'Observational correlations cannot prove strict causation or generalize universally across every musician globally.',
      'One local student study adds nuanced evidence to a discipline rather than establishing an unbreakable biological law.',
      'Extrapolating moderate correlational scores into accusations of professional malpractice exceeds empirical evidence.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student tests whether native wildflower strips boost bee diversity near three suburban schools, expecting a large jump—yet finds virtually no difference (p = 0.62), noting late mowing disturbed two plots. Can this study still produce high-scoring New Understanding?',
    answer: 'Yes—analyzing why field conditions muted gains yields actionable ecological insight',
    distractors: [
      'No—AP Research awards high scores exclusively when experiments achieve p < 0.01',
      'Only if the student deletes the mowed plots secretly until p drops below 0.05',
      'No—null outcomes mean the student must switch to a completely new topic in April',
    ],
    rationale: 'AP Research evaluates analytical rigor and honest interpretation—not statistically significant headlines; diagnosing how real-world municipal mowing maintenance moderated ecological theory delivers genuine, grounded New Understanding.',
    wrongReasons: [
      'AP Research rubrics explicitly reward defensible, evidence-calibrated reasoning whether findings are positive, mixed, or null.',
      'Secretly omitting inconvenient plots to manufacture p < 0.05 constitutes p-hacking and data falsification.',
      'Switching topics in April abandons authentic empirical work; analyzing real field moderators is valuable science.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'While interpreting qualitative findings, a student notices their local high-school study challenges a widely cited 2017 college-level framework on peer tutoring. How should the Discussion frame this divergence?',
    answer: 'Propose developmental or school mechanisms explaining why high-school results diverged from college',
    distractors: [
      'Declare that the 2017 university researchers fabricated their entire published study',
      'Force the high-school data artificially to look as if they matched the 2017 model',
      'Remove the 2017 paper from the Literature Review so no disagreement appears',
    ],
    rationale: 'Contextualizing divergence—such as shorter high-school class periods or parental oversight differing from college autonomy—transforms tension with prior literature into a sophisticated theoretical qualification.',
    wrongReasons: [
      'Contextual differences between high schools and universities explain divergence without accusing published scholars of fraud.',
      'Forcing empirical findings to match earlier expectations violates scientific honesty and erases the study\'s true contribution.',
      'Erasing diverging prior literature weakens the scholarly conversation and conceals the very nuance your study uncovered.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an engineering AP Research Discussion, a student\'s $30 3D-printed prosthetic grip achieves 88% of a commercial $400 grip\'s pinch force but wears down after 500 cycles. What constitutes the strongest New Understanding?',
    answer: 'Pinpointing a concrete cost-versus-durability trade-off and identifying the specific joint material bottleneck',
    distractors: [
      'Claiming the $30 prototype outperforms commercial medical prosthetics in every clinical metric',
      'Reporting only the 88% pinch force while deleting the 500-cycle wear failure from Results',
      'Concluding that 3D printing has zero practical utility anywhere in modern engineering',
    ],
    rationale: 'Honest engineering synthesis quantifies exact performance trade-offs (strong pinch force at 92% lower cost, bounded by joint fatigue) and directs future materials iteration right to the failure point.',
    wrongReasons: [
      'Overclaiming total superiority ignores the documented 500-cycle durability bottleneck uncovered during testing.',
      'Hiding material fatigue failure compromises engineering safety transparency and scientific integrity.',
      'Achieving 88% pinch force at low cost shows substantial promise rather than proving 3D printing is useless.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should an AP Research Discussion avoid introducing an entirely new body of unrelated background literature never previewed in Section 2?',
    answer: 'Discussion should interpret results against Section 2 rather than restarting background summary',
    distractors: [
      'Discussion sections are forbidden from mentioning any author names or publication years',
      'Students are legally restricted to citing a maximum of five total sources in AP Research',
      'Bringing up any study that explains an unexpected result is strictly prohibited',
    ],
    rationale: 'While citing one or two focused sources to unpack a genuinely surprising finding is fine, flooding the Discussion with brand-new background material fractures manuscript structure and signals an incomplete Literature Review.',
    wrongReasons: [
      'Discussion sections actively cite Section 2 authors and dates to situate new findings inside the scholarly conversation.',
      'AP Research imposes no five-source ceiling; rigorous papers routinely synthesize twenty to forty+ scholarly references.',
      'Targeted citation of a study explaining a surprise finding is welcome—the pitfall is dumping broad unread background late.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which closing Conclusion paragraph best synthesizes an AP Research paper\'s contribution without overreaching?',
    answer: 'Restate the calibrated answer, explain how it refines the gap, and note concrete significance',
    distractors: [
      'Introduce three brand-new statistical tables never discussed earlier in the manuscript',
      'Copy the opening Abstract verbatim as the final paragraph of the Academic Paper',
      'End abruptly after the final number in Table 4 with no synthesis of meaning',
    ],
    rationale: 'A strong Conclusion brings the Golden Thread full circle—directly answering the Research Question in calibrated language, crystallizing the New Understanding, and underscoring why the contribution matters.',
    wrongReasons: [
      'Presenting brand-new unanalyzed tables in the Conclusion disrupts logical structure; all results belong in Results.',
      'Pasting the Abstract verbatim into the Conclusion feels mechanical and misses reflective synthesis.',
      'Stopping abruptly after a data table leaves readers with raw facts rather than articulated scholarly meaning.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A humanities student examining 1960s regional folk-song lyrics finds that Appalachian protest ballads blended traditional hymn melodies with union slogans far more frequently than urban coffeehouse ballads. How does this generate New Understanding?',
    answer: 'It demonstrates how regional cultural familiarity acted as a rhetorical bridge for labor solidarity',
    distractors: [
      'It proves urban folk singers disliked traditional American music completely',
      'It lists song titles alphabetically without interpreting musical or lyric patterns',
      'It replaces historical musicology with a random poll of modern pop listeners',
    ],
    rationale: 'Connecting textual/musical evidence (hymn melodies paired with union lyrics) to cultural reception explains HOW regional aesthetics functioned rhetorically—advancing humanities scholarship beyond mere description.',
    wrongReasons: [
      'Differing regional stylistic strategies do not prove urban musicians disliked traditional folk heritage.',
      'Alphabetical title catalogs merely inventory artifacts without generating analytical humanities understanding.',
      'Polling modern pop listeners cannot explain 1960s Appalachian versus urban protest-song rhetoric.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'What does "evidence-to-claim calibration" require when a researcher synthesizes mixed findings (for example, significant improvement in conceptual quiz scores, but no change in student confidence)?',
    answer: 'Craft a nuanced claim capturing BOTH the verified cognitive gain and the unchanged affective measure',
    distractors: [
      'Declare unconditional holistic success by focusing exclusively on the quiz gain',
      'Declare total project failure by focusing exclusively on the unchanged confidence score',
      'Combine both metrics arbitrarily into a single unlabeled composite percentage',
    ],
    rationale: 'Nuanced, mixed outcomes often yield the richest scholarly insight—for instance, showing that cognitive skill mastery can precede subjective self-confidence rather than rising instantaneously together.',
    wrongReasons: [
      'Highlighting only the positive quiz gain while burying the null confidence measure distorts empirical honesty.',
      'Dismissing a genuine cognitive learning gain because confidence lagged overlooks a meaningful partial effect.',
      'Mashing distinct cognitive and affective scales into an unvalidated composite obscures what actually changed.',
    ],
  },

  // Topic 4.4 (10 items): Articulating Methodological Limitations, Implications, and Future Research Directions
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does an intentional "delimitation" differ from a "limitation" in an AP Research Academic Paper?',
    answer: 'Delimitations are purposeful scope boundaries set by the researcher; limitations are constraints affecting interpretation',
    distractors: [
      'Delimitations are fatal errors disqualifying the paper; limitations are deliberate formatting choices',
      'Delimitations appear only in biology labs; limitations appear only in literature essays',
      'Delimitations describe bibliography length; limitations describe font-size requirements',
    ],
    rationale: 'Choosing to study solely Title I eighth graders in one county is a deliberate delimitation for feasibility and focus, whereas low response rate or self-report bias encountered during execution is a limitation.',
    wrongReasons: [
      'The relationship is reversed: delimitations are intentional scope choices, whereas limitations are inherent execution or design constraints.',
      'Both delimitations and limitations apply cleanly across STEM, social sciences, humanities, and arts research.',
      'Both terms address conceptual scope and methodological validity rather than bibliography length or typography.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Compare two limitation statements: (1) "My sample size was small." (2) "Recruiting 38 voluntary opt-in participants from AP electives likely overrepresented high-achieving students, potentially attenuating observed variance and inflating baseline motivation." Why does (2) score far higher?',
    answer: 'It diagnoses the exact mechanism of bias and specifies its probable direction of impact on results',
    distractors: [
      'It apologizes dramatically until the reader questions the entire study\'s validity',
      'It blames classmates unfairly for refusing to take a mandatory school exam',
      'It hides the actual sample size of 38 behind vague qualitative adjectives',
    ],
    rationale: 'Top-band AP Research limitation analysis moves past generic clichés by explaining HOW a specific sampling or measurement constraint likely skewed findings upward, downward, or narrowly in scope.',
    wrongReasons: [
      'Statement (2) shows composed, analytical scientific maturity rather than self-defeating apology.',
      'It objectively notes voluntary elective recruitment bias without blaming students for exercising consent rights.',
      'Statement (2) explicitly reports the exact sample count (38) while diagnosing its interpretive consequence.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student discovers that bilingual text reminders increased parent attendance at one middle school\'s literacy night from 22% to 49%. Which "implication" is best grounded in this finding?',
    answer: 'Similar multilingual middle schools may pilot low-cost bilingual SMS reminders beside print flyers',
    distractors: [
      'Congress should immediately abolish every printed school newsletter across all fifty states',
      'Text reminders guarantee 100% college graduation rates for every elementary student nationwide',
      'Parents who missed literacy night have no interest in supporting their children\'s education',
    ],
    rationale: 'Grounded implications scale responsibly to the study\'s actual setting and measured outcome—recommending realistic local pilot adoption rather than sweeping national mandates or unproven leaps.',
    wrongReasons: [
      'One middle-school attendance gain cannot justify federal legislation abolishing print communication nationwide.',
      'Literacy-night attendance does not measure or guarantee universal long-term college graduation outcomes.',
      'Work schedules, transit, or childcare often bar attendance; blaming absent parents goes far beyond observed evidence.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s cross-sectional autumn survey finds an association between daily journaling and lower stress, noting that single-timepoint data cannot establish whether journaling lowered stress or calmer students simply journal more. What concrete "Future Research" study directly addresses this limitation?',
    answer: 'A multi-week randomized longitudinal trial comparing journaling against an active control',
    distractors: [
      'Repeating the exact same single-day anonymous survey with identical limitations next October',
      'Asking ten friends verbally whether they think journaling sounds relaxing',
      'Banning all future qualitative or quantitative research on adolescent stress',
    ],
    rationale: 'High-value future-research recommendations flow directly out of the current study\'s primary limitation—specifying a concrete next design (randomized longitudinal trial) capable of resolving reverse causality.',
    wrongReasons: [
      'Repeating the identical cross-sectional design leaves the reverse-causality bottleneck completely unresolved.',
      'Informal verbal polls of ten friends represent a weaker, less rigorous design than the original survey.',
      'Identifying a methodological boundary invites stronger follow-up science rather than halting inquiry.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why does candidly evaluating limitations in the Discussion section STRENGTHEN rather than weaken an AP Research score?',
    answer: 'It demonstrates scholarly honesty, methodological mastery, and calibrated judgment over findings',
    distractors: [
      'AP Research readers award points only to studies that encountered major disasters',
      'Listing limitations erases all responsibility for designing a rigorous Method section',
      'Long limitation lists automatically substitute for analyzing collected primary data',
    ],
    rationale: 'Every real-world investigation carries bounded trade-offs; recognizing and diagnosing those constraints transparently proves the student understands scientific validity rather than overselling flawed conclusions.',
    wrongReasons: [
      'Clean, well-executed studies still carry inherent scope and instrument bounds worthy of candid reflection—not disasters.',
      'Good limitations reflect thoughtfully on unavoidable trade-offs after executing the strongest feasible Method.',
      'Limitations contextualize analyzed empirical findings and never replace conducting thorough data analysis.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An ecology student sampling microplastics in a local creek notes that unseasonably dry weather dropped stream flow to 30% of normal during all three sampling weeks. How should this environmental constraint be addressed in Limitations?',
    answer: 'Note that drought flow altered sediment suspension and limits generalization to storm seasons',
    distractors: [
      'Omit the drought completely so readers assume sampling occurred during average rainfall',
      'Multiply raw microplastic counts by 3.3 arbitrarily to guess storm-season numbers',
      'Claim microplastic concentrations never vary with rainfall or water velocity',
    ],
    rationale: 'Documenting drought hydrology honestly explains how low flow could depress or concentrate suspended particles compared to high-runoff storms, scoping conclusions accurately and guiding multi-season follow-up.',
    wrongReasons: [
      'Withholding abnormal weather conditions misleads readers about environmental baselines and harms replicability.',
      'Arbitrarily scaling measurements by 3.3 fabricates unobserved storm data without empirical calibration.',
      'Hydrological runoff and turbulence strongly influence microplastic transport in freshwater creeks.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'What distinguishes a "theoretical implication" from a "practical/applied implication" in an AP Research Discussion?',
    answer: 'Theoretical implications refine academic models; practical implications guide real-world practice',
    distractors: [
      'Theoretical implications require zero evidence; practical implications require federal laws',
      'Theoretical implications belong strictly to physics; practical implications belong strictly to marketing',
      'Theoretical implications are wild guesses; practical implications repeat the title page',
    ],
    rationale: 'Distinguishing how findings nuance academic frameworks (theoretical implication) from how educators, clinicians, or engineers might responsibly apply them (practical implication) showcases mature multidimensional synthesis.',
    wrongReasons: [
      'Both theoretical and practical implications must remain tightly anchored in the study\'s verified empirical evidence.',
      'Every academic discipline—from education to ecology—can generate both theoretical model refinements and applied guidance.',
      'Grounded theoretical implications refine scholarly frameworks logically rather than offering unsupported speculation.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student using automated sentiment-analysis software to classify 500 social-media comments notices the algorithm misread sarcastic jokes as "positive." How should this instrument limitation inform Discussion and Future Research?',
    answer: 'Qualify sentiment totals cautiously and recommend human coding on a stratified subsample',
    distractors: [
      'Claim automated software reads sarcasm with 100% accuracy across every teen dialect',
      'Delete every humorous post silently without mentioning the sarcasm-detection flaw',
      'Abandon computational text analysis forever across every linguistic subfield',
    ],
    rationale: 'Acknowledging algorithmic sarcasm blind spots calibrates interpretation of positive-sentiment totals honestly and points directly to a concrete hybrid human-validation upgrade in future work.',
    wrongReasons: [
      'Lexicon and basic sentiment classifiers are well known to struggle with irony and adolescent slang.',
      'Deleting posts silently hides systematic measurement bias and compromises corpus transparency.',
      'Computational text tools remain highly valuable when paired thoughtfully with human validation checks.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why is the generic sentence "If I had more time and money, I would have done a much bigger study" discouraged in AP Research Limitations sections?',
    answer: 'It states a universal truism without diagnosing how constraints shaped observed findings',
    distractors: [
      'High-school students actually possess unlimited funding and multi-year lab budgets',
      'AP Research forbids using first-person pronouns anywhere inside Limitations',
      'Sample size and time windows never influence any empirical research study',
    ],
    rationale: 'Every researcher—even tenured university faculty—faces time and budget constraints; high-scoring Limitations pinpoint exact methodological consequences (e.g., short retention window, narrow site) rather than stating truisms.',
    wrongReasons: [
      'Resource constraints are real for every student; the weakness is failing to analyze their concrete impact on data validity.',
      'First-person voice is acceptable in appropriate disciplinary styles (e.g., APA 7th edition); the issue is vague cliché content.',
      'Timeframes and sample limits genuinely matter—which is precisely why their exact analytical effects must be specified.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When an archival study of 1940s municipal housing records discovers that records from two neighborhoods were lost in a 1978 courthouse fire, how should the student treat this missing archival evidence?',
    answer: 'Document the archival loss, note which voices are absent, and qualify citywide claims',
    distractors: [
      'Reconstruct the burned 1940s records from imagination so every neighborhood has equal rows',
      'Conceal the 1978 fire so readers believe the surviving records cover the entire city',
      'Claim the fire proves those two neighborhoods had zero residents during the 1940s',
    ],
    rationale: 'Archival silences and lost records are inherent historical limitations; disclosing missing neighborhoods transparently prevents misleading citywide generalizations and highlights surviving secondary trails for future historians.',
    wrongReasons: [
      'Inventing lost historical documents constitutes outright fabrication that destroys historical credibility.',
      'Hiding known archival omissions misrepresents sample completeness across the municipality.',
      'Missing courthouse documents indicate lost records—never the historical absence of residents.',
    ],
  },
];

module.exports = { RESEARCH_ITEMS_U3_U4 };

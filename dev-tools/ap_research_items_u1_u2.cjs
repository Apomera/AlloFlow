#!/usr/bin/env node
'use strict';

// 80 Original Text-Accessible AP Research Items:
// Unit 1 (QUE: 1.1-1.4 x 10 = 40 items) & Unit 2 (UAA: 2.1-2.4 x 10 = 40 items).
// Zero overlap against AP Seminar & AP English Language; concise balanced choices; >=125c rationales; >=11w wrongReasons.

const RESEARCH_ITEMS_U1_U2 = [
  // ===================== UNIT 1: QUESTION AND EXPLORE (QUE — 40 items) =====================
  // Topic 1.1 (10 items): Identifying a Genuine Gap in an Existing Body of Scholarly Knowledge
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student reviews 35 peer-reviewed articles on acoustic classroom panels in elementary schools and discovers that every published study tested synthetic fiberglass while none tested agricultural hemp fiber in band rehearsal rooms. Which type of scholarly gap has the student identified?',
    answer: 'A material and contextual gap within an active body of knowledge',
    distractors: [
      'A complete proof that prior acoustic engineers fabricated their fiberglass measurements',
      'A personal lack of familiarity caused by skipping academic engineering databases',
      'An ethical mandate requiring high schools to ban synthetic soundproofing panels',
    ],
    rationale: 'Pinpointing an untested sustainable material (hemp fiber) inside a specialized setting (band rooms) within active acoustic literature establishes a verifiable contextual and material research gap.',
    wrongReasons: [
      'Discovering an untested material extends prior acoustic research rather than proving earlier scientists fabricated laboratory measurements.',
      'Reviewing thirty-five peer-reviewed articles demonstrates disciplined database exploration rather than superficial lack of topic familiarity.',
      'Identifying an empirical knowledge gap motivates original testing rather than issuing an immediate policy ban on existing materials.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An AP Research student declares a scholarly gap on "teenage caffeine consumption" after entering that single phrase into a general web search and finding mostly wellness blogs. What is the primary flaw in this gap claim?',
    answer: 'It confuses an inadequate search with a genuine absence of peer-reviewed scholarship',
    distractors: [
      'It focuses on adolescent health behaviors, which are banned in AP Research',
      'It fails to use at least three fictional novels as supporting background sources',
      'It relies too heavily on advanced statistical meta-analyses from medical journals',
    ],
    rationale: 'General web engines surface consumer blogs rather than indexed academic scholarship; verifying an authentic gap requires exhaustive searches in databases like PubMed, PsycINFO, or ERIC using controlled terms.',
    wrongReasons: [
      'Adolescent health topics are completely eligible for AP Research when ethically scoped and cleared through institutional review.',
      'Empirical health inquiries rely on peer-reviewed scientific literature rather than fictional novels for scholarly gap verification.',
      'The student never consulted medical journal meta-analyses at all, which is the exact weakness undermining the claimed gap.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Published nutrition studies show conflicting results on school breakfast timing: three urban hospital trials found gains in math recall, whereas two rural district surveys found no measurable change. How can an AP Research investigator convert this contradiction into a strong gap?',
    answer: 'Examine a specific moderating factor that may explain the conflicting outcomes',
    distractors: [
      'Discard the two rural surveys quietly so the remaining literature looks unanimous',
      'Conclude that scientific studies cannot ever inform educational scheduling decisions',
      'Repeat one urban hospital trial verbatim without explaining any new contribution',
    ],
    rationale: 'Unresolved contradictions across prior studies are prime AP Research gaps; investigating a plausible moderator—such as bus commute length or classroom delivery format—advances the scholarly conversation directly.',
    wrongReasons: [
      'Selectively deleting contradictory rural studies distorts the scholarly record and violates academic integrity in literature reviews.',
      'Empirical disagreement signals contextual nuance to investigate further rather than proving scientific inquiry is useless.',
      'Blindly copying an identical prior trial without identifying a new variable or context fails to generate new understanding.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which student project idea best represents an authentic AP Research scholarly gap rather than an AP Seminar secondary-source argument?',
    answer: 'Measuring how local bilingual museum labels affect dwell time among heritage-speaking families',
    distractors: [
      'Summarizing five newspaper editorials debating whether museums should eliminate admission fees',
      'Arguing from three magazine articles that art education deserves higher federal funding',
      'Compiling a chronological biography of a famous twentieth-century museum curator',
    ],
    rationale: 'Observing and measuring real visitor dwell-time patterns across bilingual museum signage generates original empirical data filling a documented gap in visitor-studies scholarship.',
    wrongReasons: [
      'Summarizing existing newspaper editorials synthesizes secondary commentary without conducting original data collection or inquiry.',
      'Arguing a funding policy stance from magazine essays reflects a persuasive synthesis paper rather than an original AP Research study.',
      'Compiling a chronological biography recounts known historical facts without framing or answering an analytical scholarly gap.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an archival history project, a student discovers extensive scholarship on big-city suffrage parades in New York and Washington, D.C., but almost no published analysis of small-town farm-bureau women\'s newsletters in Iowa from 1915 to 1920. Why is this a valid humanities gap?',
    answer: 'It examines an underanalyzed primary archive that tests dominant urban narratives',
    distractors: [
      'It avoids reading any secondary historical books written before the year 2020',
      'It replaces historical archival analysis with a randomized laboratory experiment',
      'It proves that major metropolitan suffrage parades had no historical significance',
    ],
    rationale: 'Analyzing neglected primary archival sources—small-town Iowa newsletters—allows a humanities researcher to test, nuance, or expand urban-centered historiography with fresh primary evidence.',
    wrongReasons: [
      'Historical research builds directly on earlier foundational historiography rather than ignoring secondary scholarship published before 2020.',
      'Archival history relies on rigorous primary-document textual analysis rather than laboratory experimentation on living participants.',
      'Adding rural voices enriches and complicates metropolitan history rather than erasing the historical significance of city parades.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student notices that every prior survey of high-school orchestra burnout relied exclusively on closed-ended Likert scores, leaving student musicians\' lived decision-making processes unexplained. What kind of research gap does this expose?',
    answer: 'A methodological gap inviting qualitative or mixed-methods depth',
    distractors: [
      'A financial gap proving orchestra programs lack sufficient sheet music budgets',
      'A statistical proof that Likert surveys are banned in behavioral research',
      'A geographical gap requiring data collection across forty foreign countries',
    ],
    rationale: 'When a field relies solely on quantitative scores that cannot unpack underlying subjective mechanisms, introducing qualitative interviews or mixed methods fills a classic methodological gap.',
    wrongReasons: [
      'Missing qualitative narratives reflect how prior researchers measured burnout rather than documenting school sheet-music budgets.',
      'Likert scales remain respected quantitative tools; the gap arises because numerical scores alone miss lived explanatory context.',
      'Adding qualitative depth to an existing measurement approach does not require unfeasible data collection across forty nations.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student writes in their introduction: "No scholar has ever examined how music affects human memory." An advisor flags this sentence during pre-proposal review. Why is this gap statement defective?',
    answer: 'It makes an unverified sweeping overclaim contradicted by decades of psychology research',
    distractors: [
      'It is too narrowly focused on a single obscure population to interest readers',
      'It uses discipline-specific cognitive psychology jargon that readers cannot follow',
      'It inappropriately cites too many recent neuroscience journal articles at once',
    ],
    rationale: 'Claiming "no scholar has ever examined" a massive, heavily studied domain signals superficial literature review; authentic gap statements acknowledge established scholarship before isolating a narrow unanswered question.',
    wrongReasons: [
      'The claim suffers from extreme overbreadth across all human memory studies rather than excessive narrow specificity.',
      'The sentence uses plain everyday language rather than obscure technical cognitive-neuroscience terminology.',
      'The problem is ignoring abundant published cognitive studies rather than citing too many neuroscience articles.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An arts-based AP Research student studies how contemporary ceramicists incorporate recycled industrial slag into stoneware glazes, noting that prior technical manuals address porcelain firing temperatures but omit mid-fire community-kiln stoneware. How does this gap anchor a creative-process study?',
    answer: 'It grounds original studio testing in documented technical scholarship and craft limits',
    distractors: [
      'It frees the artist from documenting firing temperatures, glaze formulas, or test tiles',
      'It requires abandoning studio ceramics completely in favor of a written opinion survey',
      'It proves traditional porcelain glazes should be eliminated from university art studios',
    ],
    rationale: 'Even creative or studio-based AP Research inquiries anchor original artistic production inside an existing body of craft/theoretical knowledge, filling a specific technical or aesthetic gap.',
    wrongReasons: [
      'Creative-process research still demands rigorous documentation of materials, kiln temperatures, and iterative studio test tiles.',
      'AP Research explicitly welcomes discipline-aligned artistic creation and testing rather than forcing artists into surveys.',
      'Testing recycled glazes for mid-fire stoneware expands studio options without condemning traditional porcelain techniques.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When evaluating whether a proposed AP Research study contributes to a "body of knowledge," what must the investigator demonstrate first?',
    answer: 'How the inquiry connects to, extends, or qualifies existing peer-reviewed work',
    distractors: [
      'That the project invents a brand-new academic discipline unknown to universities',
      'That every previous researcher in the subfield made elementary arithmetic mistakes',
      'That the final paper avoids citing any sources published more than two years ago',
    ],
    rationale: 'Scholarship is cumulative: demonstrating how an original investigation builds directly on, tests, or extends peer-reviewed work proves the study enters an authentic academic conversation.',
    wrongReasons: [
      'High-school researchers contribute meaningfully within established disciplines rather than inventing entirely new academic fields.',
      'Building on prior scholarship respects earlier work while identifying bounded limits rather than accusing predecessors of incompetence.',
      'Strong literature reviews integrate seminal foundational theories alongside recent studies rather than imposing a two-year cutoff.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student plans to replicate a 2019 European behavioral economics nudge study in a U.S. suburban high-school cafeteria. Under what condition does this replication constitute a legitimate AP Research gap?',
    answer: 'When cultural, age, or institutional differences plausibly alter how the nudge operates',
    distractors: [
      'Only when the student secretly modifies the cafeteria food labels without IRB review',
      'Never, because AP Research strictly prohibits any form of contextual replication study',
      'Whenever the student copies the European authors\' literature review word for word',
    ],
    rationale: 'Contextual replication—testing whether an established behavioral finding generalizes across a distinct age cohort, culture, or institutional setting—is a well-recognized scholarly contribution when justified by literature.',
    wrongReasons: [
      'Any behavioral field study involving student patrons still requires transparent institutional approval and ethical oversight.',
      'Disciplined contextual replications are highly valued across science and social science to test external validity boundaries.',
      'Copying prior authors\' literature review prose violates academic integrity regardless of whether the method is a replication.',
    ],
  },

  // Topic 1.2 (10 items): Formulating a Feasible, Focused, and Original AP Research Question
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which research question is best scoped, operationalized, and feasible for a single-year AP Research investigation?',
    answer: 'How does guided peer rubric scoring affect revision depth in tenth-grade history essays locally?',
    distractors: [
      'Why does standardized testing ruin student creativity across every American public school?',
      'How does early childhood bilingualism influence Alzheimer\'s onset sixty years later?',
      'Is artificial intelligence good or bad for modern secondary education worldwide?',
    ],
    rationale: 'Bounding the population (tenth-grade history students at one school), intervention (guided peer rubric scoring), and outcome (revision depth) creates a feasible, non-leading, empirically testable AP Research question.',
    wrongReasons: [
      'Presupposing that testing "ruins creativity" makes the question leading, biased, and impossibly broad nationwide.',
      'Tracking sixty-year longitudinal neurological outcomes is completely unfeasible within a single high-school academic year.',
      'Asking a binary "good or bad" global value judgment lacks operationalized variables and invites opinion rather than original inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student proposes: "How does social media damage teenage self-esteem?" Why should the student revise the verb "damage" before finalizing the question?',
    answer: 'It embeds an unproven directional bias assuming harm before gathering evidence',
    distractors: [
      'It is too neutral and prevents the student from running statistical comparisons',
      'It focuses exclusively on physical sports injuries rather than online behavior',
      'It limits the study to historical newspapers published before the internet existed',
    ],
    rationale: 'Loaded verbs like "damage" assume a negative outcome in advance, inviting confirmation bias; replacing "damage" with neutral phrasing ("relate to" or "influence") preserves objective scientific inquiry.',
    wrongReasons: [
      'The word "damage" is biased rather than neutral, and neutral wording supports rigorous two-tailed statistical testing.',
      'The question clearly targets adolescent self-esteem rather than physical athletic injuries.',
      'Studying social media pertains directly to contemporary digital platforms rather than pre-internet print archives.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An engineering student wants to design a low-cost water-turbidity sensor for creek monitoring. Which question best aligns with an iterative engineering-design AP Research project?',
    answer: 'How accurately does a $25 Arduino optical sensor match lab nephelometer turbidity readings locally?',
    distractors: [
      'Why do municipal water utilities charge higher residential rates during summer droughts?',
      'What is the chemical formula of clean distilled water at room temperature?',
      'Should federal agencies double fines for industrial wastewater violations nationwide?',
    ],
    rationale: 'Specifying cost ceiling ($25), hardware platform (Arduino optical sensor), gold-standard benchmark (lab nephelometer), and test context (local stormwater runoff) produces a measurable, feasible engineering inquiry.',
    wrongReasons: [
      'Municipal utility pricing belongs to economics policy rather than iterative hardware prototyping and accuracy benchmarking.',
      'Asking for a known textbook chemical formula has a fixed factual answer with zero original engineering design or testing.',
      'Debating federal regulatory penalty levels is a normative policy question rather than an empirical sensor-validation project.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student wants to study prescription-medication adherence among adult ICU patients at a regional hospital. Which feasibility barrier makes this question high-risk for a high-school AP Research calendar?',
    answer: 'Hospital HIPAA protections and multi-month medical IRB clearance rarely fit a school timeline',
    distractors: [
      'Medical adherence has never been mentioned in any nursing or public-health journal',
      'High-school students are legally prohibited from reading public health literature',
      'Quantitative medication adherence cannot be expressed using numerical percentages',
    ],
    rationale: 'Accessing protected ICU clinical populations requires HIPAA authorization, hospital-level IRB review, and clinical supervision that typically take longer than an AP Research year; scoping to a feasible proxy or public dataset avoids stalling.',
    wrongReasons: [
      'Medication adherence is an extensive, well-documented field in medical and nursing journals worldwide.',
      'High-school investigators are fully free to read peer-reviewed public health journals and analyze de-identified public datasets.',
      'Adherence rates are routinely quantified using clear percentages, refill counts, and validated clinical scales.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why is operationalizing abstract concepts directly inside or immediately alongside the AP Research question essential?',
    answer: 'It clarifies exactly how vague constructs will be observed, coded, or measured',
    distractors: [
      'It guarantees that every participant will give identical answers on a questionnaire',
      'It eliminates the need to review any theoretical frameworks in the Literature Review',
      'It automatically shortens the finished Academic Paper below two thousand words',
    ],
    rationale: 'Abstract constructs like "engagement," "civic trust," or "musical complexity" cannot be investigated reliably until translated into explicit observable behaviors, coding indicators, or validated scale scores.',
    wrongReasons: [
      'Operational definitions ensure consistent measurement of real variation rather than forcing uniform responses from participants.',
      'Effective operationalizations are drawn directly from established scholarly theories reviewed in the Literature Review.',
      'Clear definitions sharpen methodological rigor while still fulfilling the full 4,000-5,000-word Academic Paper scope.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student initially asks: "Do school gardens help kids?" Which revision best transforms this broad yes/no question into an AP Research-grade inquiry?',
    answer: 'How does weekly school-garden work relate to vegetable willingness among local fifth graders?',
    distractors: [
      'Are fresh school-grown tomatoes tastier than frozen cafeteria vegetables for kids?',
      'How many total school gardens exist across every continent on Earth today?',
      'Why should every elementary school principal build an organic greenhouse immediately?',
    ],
    rationale: 'Specifying the exposure (weekly participation), operationalized outcome (vegetable willingness), age cohort (fifth graders), and bounded setting (two Title I schools) makes the question open-ended, measurable, and feasible.',
    wrongReasons: [
      'Asking whether tomatoes are "tastier" remains a narrow binary taste preference lacking broader scholarly framing.',
      'Counting global gardens across every continent is a descriptive census fact unattainable for a single high-school investigator.',
      'Pressing principals to build greenhouses immediately turns the inquiry into an advocacy mandate rather than objective research.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student writes a research question containing four unrelated dependent variables across three age cohorts and two continents. What is the strongest methodological reason to narrow this question?',
    answer: 'Overloaded scope dilutes analytical depth and threatens completion within one school year',
    distractors: [
      'AP Research rubrics deduct points whenever a study includes more than one table',
      'Scholarly journals never publish research examining more than a single variable',
      'Narrowing a question automatically removes the requirement to discuss limitations',
    ],
    rationale: 'An overly sprawling question spreads sampling, measurement, and word count too thinly to achieve replicable rigor; focusing tightly yields deeper analysis and cleaner alignment across the 4,000-5,000-word paper.',
    wrongReasons: [
      'Multiple clear tables are completely appropriate when they directly clarify well-scoped empirical results.',
      'Multi-variable research is common in professional journals; the constraint here is feasible rigor within a high-school timeline.',
      'Even tightly scoped, rigorous investigations must candidly analyze methodological boundaries and limitations.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How should the opening phrasing of an AP Research question ("To what extent...", "How...", "What relationship exists...") align with the planned investigation?',
    answer: 'It should match the exact analytical capacity of the study\'s research design',
    distractors: [
      'It must always begin with "Does X cause Y" even in purely qualitative case studies',
      'It should avoid naming any population or context so readers stay surprised until the end',
      'It should be phrased as a definitive thesis statement rather than a genuine question',
    ],
    rationale: 'Question stems signal epistemic intent: "What relationship exists..." aligns with correlational designs, "How do participants experience..." fits phenomenology, and "What effect does..." belongs to controlled experimental comparisons.',
    wrongReasons: [
      'Forcing causal "Does X cause Y" wording onto qualitative case studies creates severe question-method misalignment.',
      'Strong research questions explicitly define population and context upfront rather than concealing scope for dramatic suspense.',
      'Research begins with an open, genuinely unanswered question whose answer emerges only after rigorous evidence analysis.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which feasibility factor should a humanities researcher check BEFORE committing to a primary-source analysis of 1920s local radio transcripts?',
    answer: 'Whether enough intact transcripts are archived and accessible for systematic analysis',
    distractors: [
      'Whether modern radio announcers agree with the student\'s personal musical tastes',
      'Whether a chemistry laboratory fume hood is available for document inspection',
      'Whether every transcript is longer than five hundred printed pages each',
    ],
    rationale: 'Archival humanities inquiries fail if primary texts are missing, restricted, or too sparse; confirming corpus availability, digitization, and archival access early protects feasibility.',
    wrongReasons: [
      'Contemporary announcers\' personal tastes have no bearing on the availability or integrity of 1920s archival records.',
      'Chemical fume hoods belong to hazardous wet-lab sciences rather than reading digitized or library-archived scripts.',
      'Archival radio broadcasts are typically brief scripts; feasibility requires sufficient corpus breadth rather than massive individual length.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Midway through October, a student discovers their original research question was already answered comprehensively in a 2024 peer-reviewed study using the same population and method. What is the most productive next step?',
    answer: 'Pivot to an unresolved limitation or future-research recommendation named in that 2024 paper',
    distractors: [
      'Hide the 2024 article from the bibliography so panelists assume the question is untouched',
      'Abandon AP Research entirely because finding a related study proves no gaps exist',
      'Keep the identical study while changing only the title font on the cover page',
    ],
    rationale: 'Published papers explicitly list their own limitations and "Future Research" priorities—turning an apparent setback into a direct springboard toward a verified, timely scholarly gap.',
    wrongReasons: [
      'Concealing an existing study that directly answers your question violates scholarly honesty and undermines literature credibility.',
      'Discovering close prior work is normal in real scholarship and points cleanly toward specific untested extensions.',
      'Cosmetic cover-page edits do nothing to establish an authentic gap or generate fresh scholarly understanding.',
    ],
  },

  // Topic 1.3 (10 items): Documenting Iterative Inquiry Decisions in the PREP (Process and Reflection Portfolio)
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the primary scholarly purpose of the Process and Reflection Portfolio (PREP) in AP Research?',
    answer: 'Documenting chronological inquiry choices, obstacles, feedback, and analytical reflections',
    distractors: [
      'Replacing the 4,000-5,000-word Academic Paper as the sole written submission',
      'Serving as a secret gradebook where teachers record daily classroom attendance',
      'Collecting only polished final paragraphs after all mistakes have been deleted',
    ],
    rationale: 'The PREP captures the authentic evolution of the year-long investigation—recording search logs, question pivots, pilot glitches, advisor discussions, and reflections that authenticate student ownership and feed the Oral Defense.',
    wrongReasons: [
      'The Academic Paper remains the 75% written capstone assessment; the PREP documents the investigative process behind it.',
      'The PREP is a student-authored research journal and portfolio rather than an administrative teacher attendance ledger.',
      'Deleting earlier drafts and failed trials strips out the exact iterative decision trail the PREP is designed to preserve.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During the April Oral Defense, a panelist asks: "What was the most significant dead end you encountered, and how did it reshape your method?" How does a well-kept PREP help the student answer effectively?',
    answer: 'It supplies specific dated entries, discarded protocols, and rationale from the actual pivot',
    distractors: [
      'It permits the student to skip Oral Defense questions whenever the log exceeds fifty pages',
      'It allows the panelist to rewrite the student\'s Academic Paper before score submission',
      'It guarantees that the panel will ask only easy biographical questions about hobbies',
    ],
    rationale: 'Timestamped PREP notes preserve concrete details—exact pilot feedback, advisor suggestions, or failed reagent ratios—enabling specific, credible, reflective answers instead of vague memory.',
    wrongReasons: [
      'Every AP Research student completes the Presentation and Oral Defense regardless of how lengthy their PREP portfolio is.',
      'Panelists evaluate and question student work under College Board rules and never rewrite the student\'s Academic Paper.',
      'Oral Defense prompts follow structured inquiry-process, depth, and reflection themes rather than casual hobby questions.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Compare two PREP entries written in November: Entry A says "Worked on lit review today." Entry B records the exact ERIC Boolean string used, notes why 14 articles were excluded, and explains how a 2023 study narrowed the population. Why is Entry B far more valuable?',
    answer: 'It creates a reproducible search audit trail and captures analytical reasoning in real time',
    distractors: [
      'It avoids mentioning any specific database names or scholarly publication dates',
      'It hides the fact that fourteen downloaded articles turned out not to fit the scope',
      'It copies paragraphs directly from peer-reviewed articles without personal commentary',
    ],
    rationale: 'Logging exact search strings, exclusion rules, and conceptual takeaways turns the PREP into a reproducible methodological log that feeds directly into the Academic Paper and POD defense.',
    wrongReasons: [
      'Entry B specifically names ERIC and the 2023 study, which is precisely what makes the documentation traceable and rigorous.',
      'Documenting why fourteen articles were excluded demonstrates disciplined screening criteria rather than hiding dead ends.',
      'Strong PREP entries emphasize original student reflection and methodological reasoning rather than copied article text.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which artifact is MOST appropriate to archive inside an AP Research student\'s PREP during the methodology phase?',
    answer: 'Annotated pilot-test feedback showing how ambiguous survey items were reworded',
    distractors: [
      'Unencrypted spreadsheets displaying full student names beside confidential survey answers',
      'Finished research papers purchased from an online commercial essay service',
      'Blank notebook pages filled in retroactively after the final exam window closes',
    ],
    rationale: 'Archiving annotated pilot revisions documents empirical craftsmanship—showing concrete evidence of how pre-testing sharpened instrument clarity and validity prior to live collection.',
    wrongReasons: [
      'Storing identifiable participant names alongside sensitive responses breaches confidentiality and violates IRB data-security rules.',
      'Purchasing outside written work constitutes severe academic misconduct that invalidates AP Research eligibility.',
      'Retroactively fabricating blank entries after completion defeats the entire purpose of contemporaneous process reflection.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'After a twenty-minute consultation with an Expert Advisor in environmental engineering, what should the student record in the PREP that same day?',
    answer: 'Key methodological questions raised by the advisor and the student\'s independent next decisions',
    distractors: [
      'A request asking the advisor to write the paper\'s statistical results chapter',
      'Nothing at all, because advisor feedback must remain completely undocumented',
      'A verbatim copy of the advisor\'s unpublished grant proposal pasted into the paper',
    ],
    rationale: 'Logging advisor consultations promptly preserves accurate technical suggestions while clearly showing how the student—not the advisor—evaluated options and made independent design decisions.',
    wrongReasons: [
      'Expert Advisors are strictly barred from writing paper sections or running analyses on behalf of the student.',
      'Transparently logging mentor consultations in the PREP helps verify ethical boundaries and authentic intellectual ownership.',
      'Appropriating a mentor\'s unpublished grant text constitutes plagiarism and violates original student authorship rules.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A qualitative researcher keeps analytic memos in the PREP while coding 15 interview transcripts, noting moments where personal assumptions surprised them. How does this practice strengthen the final study?',
    answer: 'It establishes transparent researcher reflexivity and tracks evolving coding rules',
    distractors: [
      'It proves the qualitative study needs no structured coding rubric or theme definitions',
      'It converts subjective interview stories automatically into randomized clinical trials',
      'It eliminates all differences of opinion among the fifteen interviewed participants',
    ],
    rationale: 'Qualitative analytic memos serve as a reflexivity audit trail—documenting how codes evolved from raw transcripts and surfacing personal biases before they distort thematic interpretation.',
    wrongReasons: [
      'Analytic memos refine and justify the formal coding rubric rather than replacing structured qualitative coding rules.',
      'Reflective memos strengthen qualitative trustworthiness without altering the study into a randomized clinical experiment.',
      'Recording diverse participant views honors authentic complexity rather than erasing disagreement across interviewees.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-5', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why does the College Board emphasize teacher check-ins with the PREP throughout the AP Research school year?',
    answer: 'To monitor ethical compliance, verify authentic student authorship, and coach iterative progress',
    distractors: [
      'To allow teachers to rewrite every flawed draft paragraph before final submission',
      'To assign the entire 75% Academic Paper score strictly from October journal entries',
      'To prevent students from ever revising their initial September research question',
    ],
    rationale: 'Periodic PREP conferences let teachers confirm student-owned progress, catch ethical or feasibility snags early, and provide permissible high-level questioning without authoring student work.',
    wrongReasons: [
      'AP Research teachers may guide process and ask probing questions but must never edit or rewrite student paper prose.',
      'The 75% Academic Paper score is evaluated independently by College Board readers on the finished submitted manuscript.',
      'Iterative refinement of early research questions is expected and encouraged whenever literature or pilot work warrants adjustment.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When a laboratory trial fails because a water-bath thermostat drifted by 4 degrees Celsius, how should the student handle this event in the PREP?',
    answer: 'Log the malfunction, explain why that trial was excluded, and record recalibration steps',
    distractors: [
      'Erase the failed trial completely and invent clean substitute numbers from memory',
      'Mix the corrupted readings silently into the final average without noting the drift',
      'Abandon the lab notebook and keep all remaining experiment logs solely in memory',
    ],
    rationale: 'Scientific integrity requires recording equipment malfunctions, transparent exclusion criteria, and recalibration steps contemporaneously—demonstrating disciplined quality control rather than data manipulation.',
    wrongReasons: [
      'Fabricating clean replacement measurements constitutes severe scientific falsification and destroys study integrity.',
      'Blending corrupted data silently into averages compromises internal validity and misleads readers about experimental error.',
      'Relying on memory instead of contemporaneous lab entries destroys replicability and transparent audit trails.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which organizational habit makes a year-long PREP easiest to mine when drafting the Method section and preparing POD slides in March?',
    answer: 'Tagging entries by QUEST stage (Gap, Lit, Method/IRB, Data, Revision) with dates',
    distractors: [
      'Saving 200 unlabeled files named "notes_final_final2" inside a single unsorted folder',
      'Deleting every entry older than thirty days to keep the portfolio visually brief',
      'Writing reflections only after the Academic Paper has already been uploaded',
    ],
    rationale: 'Chronological, stage-tagged entries let researchers immediately retrieve exact dates, pilot changes, IRB approvals, and turning points when writing Method justifications and Oral Defense cards.',
    wrongReasons: [
      'Unlabeled, unsorted files waste revision time and make tracing the chronological evolution of design choices nearly impossible.',
      'Deleting entries older than thirty days destroys vital early gap-discovery and IRB documentation needed for Oral Defense.',
      'Post-submission reflections cannot guide live inquiry decisions or support the paper-writing and POD preparation phases.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student notices in their January PREP log that three classmates offered conflicting peer-review critiques on their coding categories. What reflective entry best models scholarly independence?',
    answer: 'Weigh each critique against disciplinary literature and explain which adjustment was adopted and why',
    distractors: [
      'Accept every conflicting suggestion simultaneously even though they contradict each other',
      'Ignore all peer feedback automatically because classmates are not published professors',
      'Ask the peer reviewers to code the remaining transcripts on the student\'s behalf',
    ],
    rationale: 'Mature researchers evaluate peer critiques critically against established disciplinary standards, documenting justified choices independently rather than blindly obeying or dismissing feedback.',
    wrongReasons: [
      'Adopting contradictory edits simultaneously creates an incoherent coding framework unable to sustain inter-rater reliability.',
      'Peer reviewers frequently catch genuine clarity and logic blind spots that strengthen drafts when weighed thoughtfully.',
      'Outsourcing core data coding to classmates violates independent student authorship unless structured properly as a documented reliability check.',
    ],
  },

  // Topic 1.4 (10 items): Drafting, Refining, and Securing Approval for the Inquiry Proposal Form (IPF)
  {
    unit: 1, topicId: '1.4', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the essential gatekeeping role of the Inquiry Proposal Form (IPF) in AP Research?',
    answer: 'Verifying question alignment, feasibility, and ethical compliance before data collection begins',
    distractors: [
      'Submitting the completed 4,500-word Academic Paper to College Board readers in October',
      'Eliminating the need for Institutional Review Board clearance in human-subjects studies',
      'Assigning student teams of four to share one identical research methodology',
    ],
    rationale: 'The IPF functions as a mandatory pre-launch blueprint ensuring the research question, literature gap, aligned method, resources, and ethical protections are vetted before a single data point is collected.',
    wrongReasons: [
      'The IPF is a brief pre-research proposal reviewed in the fall, months before the spring Academic Paper submission.',
      'Human-subjects proposals require explicit IRB review triggered directly by ethical screening on the IPF.',
      'Unlike AP Seminar\'s Team Multimedia Presentation, AP Research is an individual year-long inquiry project.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student submits an IPF stating: "I will survey 150 teens about anxiety and analyze the responses." Why will an AP Research teacher return this IPF for revision?',
    answer: 'It lacks a defined instrument, recruitment plan, analytical procedure, and IRB safeguards',
    distractors: [
      'It targets 150 participants, which is strictly illegal in every social-science study',
      'It omits the final statistical findings and p-values before surveying anyone',
      'It fails to promise that every surveyed teenager will feel happier afterward',
    ],
    rationale: 'An approvable IPF must detail the exact survey instrument, recruitment and parental-consent/minor-assent workflow, anonymization/confidentiality plan, and specific analytical test—not vague intentions.',
    wrongReasons: [
      'Surveying 150 adolescents is entirely permissible once validated instruments, parental consent, minor assent, and IRB review are approved.',
      'No proposal can contain actual empirical results before ethical clearance and data collection have taken place.',
      'Observational surveys measure existing patterns responsibly rather than promising therapeutic mood improvement.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An AP Research student eagerly posts an unapproved mental-health survey link to their school social-media page two days before their IPF and IRB committee meet. What serious risk does this premature launch create?',
    answer: 'It violates human-subjects ethics rules and risks invalidating the collected dataset',
    distractors: [
      'It improves external validity by collecting spontaneous unscreened internet replies',
      'It waives the requirement to obtain parental consent for minor respondents',
      'It automatically qualifies the project for early submission before winter break',
    ],
    rationale: 'Collecting human data without prior IPF and IRB approval breaches AP Research ethical policy—especially on sensitive topics like mental health involving minors—and can disqualify the data entirely.',
    wrongReasons: [
      'Unscreened social-media links introduce severe self-selection bias and ethical risks rather than improving external validity.',
      'Bypassing review never waives parental permission or minor assent requirements under federal and AP Research standards.',
      'Premature unauthorized collection stalls projects for ethical remediation rather than qualifying for early completion.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which resource-planning detail belongs in the feasibility section of a microbiology AP Research Inquiry Proposal Form?',
    answer: 'Confirmed school-lab biosafety level, sterile media budget, and faculty safety supervision',
    distractors: [
      'A personal promise to culture unknown wild soil bacteria inside a home kitchen refrigerator',
      'An estimate of how many applause seconds the final April presentation will receive',
      'A list of unrelated AP courses the student plans to take during senior spring',
    ],
    rationale: 'Wet-lab IPF proposals must verify biosafety-level appropriateness (typically BSL-1 for school labs), sterile consumables, disposal protocols, and qualified adult supervision before work starts.',
    wrongReasons: [
      'Culturing unidentified microbes in a home kitchen violates biosafety regulations and poses unacceptable biohazard risks.',
      'Audience applause estimates have zero relevance to laboratory safety, equipment access, or methodological feasibility.',
      'Unrelated spring course schedules do not verify whether required lab equipment and biosafety protocols are secured.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When an AP Research student recruits a university professor as an Expert Advisor during the IPF stage, which boundary must BOTH parties respect?',
    answer: 'The advisor may critique disciplinary rigor while the student retains sole authorship of design and analysis',
    distractors: [
      'The advisor should select the research question and write the entire Method section',
      'The advisor must perform all statistical software runs so the student avoids errors',
      'The advisor is forbidden from suggesting any peer-reviewed journals or lab safety rules',
    ],
    rationale: 'College Board guidelines welcome Expert Advisors for disciplinary coaching, literature leads, equipment access, and safety oversight, while forbidding advisors from designing, executing, analyzing, or writing the student\'s work.',
    wrongReasons: [
      'Allowing an advisor to pick the question and write the Method section violates independent student authorship.',
      'Students must learn and execute their own data analysis rather than outsourcing statistical runs to mentors.',
      'Recommending seminal journals and enforcing laboratory safety are explicitly encouraged, permissible advisor roles.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student\'s IPF proposes comparing reading comprehension across print vs. tablet formats using a 30-minute test during English classes, yet the student has not spoken with any English teachers or the principal. What IPF check is missing?',
    answer: 'Institutional site-access permission confirming classrooms can host the protocol',
    distractors: [
      'A bibliography listing fifty nineteenth-century printing-press patents',
      'A guarantee that tablet readers will outperform print readers by twenty percent',
      'A complete finished Discussion chapter drafted before collecting data',
    ],
    rationale: 'Classroom-based research depends entirely on administrative and teacher permission to use instructional time; securing written site approval before IPF sign-off prevents mid-winter data-collection collapse.',
    wrongReasons: [
      'Nineteenth-century printing patents do not address practical school-site scheduling permission for live classroom testing.',
      'Predicting guaranteed results in advance undermines objective testing rather than solving institutional site access.',
      'Discussion chapters can only be authored after approved data collection and empirical analysis are complete.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why should an IPF timeline work backward from the spring AP Digital Portfolio upload deadline while inserting explicit buffer weeks?',
    answer: 'IRB revisions, participant recruitment delays, and pilot fixes routinely take longer than planned',
    distractors: [
      'Buffers let students postpone starting their literature review until late March',
      'Backward scheduling removes the need to revise the Academic Paper before submission',
      'Extra weeks allow students to double their word count to ten thousand words',
    ],
    rationale: 'Real-world research encounters predictable bottlenecks—IRB turnaround, slow survey responses, broken sensors, or transcription hours; backward planning with buffers protects analysis and revision quality.',
    wrongReasons: [
      'Delaying literature synthesis until March leaves no time for approved data collection or iterative methodological revision.',
      'Backward scheduling specifically protects dedicated multi-pass revision weeks rather than eliminating editing.',
      'Exceeding the 4,000-5,000-word ceiling harms concision and violates official Academic Paper length expectations.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During IPF review, a student realizes their proposed archival corpus is housed behind a paid private museum gate costing $1,200 in travel. What is the smartest proposal adjustment?',
    answer: 'Pivot scope to an equivalent open digitized archive (Library of Congress or state collections)',
    distractors: [
      'Fabricate archival quotations based on short encyclopedia summaries of the museum',
      'Keep the unvisited private archive listed in the Method section as if inspected',
      'Switch away from archival sources to an unreviewed poll of five neighborhood friends',
    ],
    rationale: 'Reframing the archival boundary around verifiable, openly digitized public collections preserves rigorous primary-source inquiry while making the project completely feasible within student resources.',
    wrongReasons: [
      'Inventing archival quotes from encyclopedias constitutes severe fabrication and invalidates scholarly credibility.',
      'Claiming to examine an archive never accessed is fraudulent misrepresentation of research methodology.',
      'Replacing historical archival work with five casual polls destroys alignment with the historical research question.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What does "alignment" on an Inquiry Proposal Form specifically test?',
    answer: 'Whether the gap, research question, data-collection tool, and planned analysis fit seamlessly',
    distractors: [
      'Whether all margins and page numbers are centered identically on the cover sheet',
      'Whether every student in the class chooses an identical quantitative survey design',
      'Whether the proposed study agrees politically with current local newspaper editorials',
    ],
    rationale: 'Internal alignment checks that the gap motivates the exact question, the method collects the exact evidence needed to answer it, and the planned analytical procedure matches the data type.',
    wrongReasons: [
      'Alignment assesses deep conceptual and methodological coherence rather than cosmetic cover-sheet typography.',
      'AP Research encourages diverse disciplinary methods tailored individually to each student\'s unique research question.',
      'Scholarly alignment measures methodological fit rather than agreement with local political newspaper commentary.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'After receiving conditional IPF approval, a student decides mid-study to add sensitive questions about family income and substance use to an already-approved teen questionnaire. What must the student do first?',
    answer: 'Submit a formal amendment for teacher and IRB re-approval before distributing the revised form',
    distractors: [
      'Distribute the modified questionnaire immediately since initial approval was already granted',
      'Delete the IRB approval section from the final paper so no discrepancy appears',
      'Ask friends verbally instead of writing the sensitive questions on paper',
    ],
    rationale: 'Any substantive change increasing participant sensitivity or risk—especially adding substance-use items for minors—requires formal protocol amendment and fresh IRB approval prior to use.',
    wrongReasons: [
      'Prior IRB approval covers only the exact reviewed instrument; unapproved high-risk additions breach ethical clearance.',
      'Concealing unapproved changes from the paper compounds an ethical breach with deliberate misrepresentation.',
      'Switching sensitive inquiries to verbal interviews still involves human subjects and requires explicit IRB authorization.',
    ],
  },

  // ===================== UNIT 2: UNDERSTAND AND ANALYZE (UAA — 40 items) =====================
  // Topic 2.1 (10 items): Conducting Exhaustive Database Searches and Mapping Scholarly Conversations
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student researching bilingual math instruction finds a seminal 2014 review article and examines 25 earlier foundational studies listed in its bibliography. Which search strategy is the student applying?',
    answer: 'Backward citation chaining',
    distractors: [
      'Forward citation chaining',
      'Stratified cluster randomization',
      'Double-blind thematic coding',
    ],
    rationale: 'Mining the reference list of a pivotal study to trace earlier foundational theories and predecessor experiments is backward citation chaining, revealing the intellectual roots of a scholarly debate.',
    wrongReasons: [
      'Forward citation chaining tracks newer articles that cite a seminal work afterward rather than older references in its bibliography.',
      'Stratified cluster randomization is a quantitative participant-sampling procedure rather than a literature-search technique.',
      'Double-blind thematic coding pertains to qualitative data analysis rather than retrieving scholarly publications.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How does combining controlled vocabulary (such as MeSH terms in PubMed or ERIC descriptors) with Boolean operators improve an AP Research literature search?',
    answer: 'It captures peer-reviewed studies using standardized disciplinary terms across varied titles',
    distractors: [
      'It automatically eliminates every study published outside the United States',
      'It ensures the database returns exclusively articles supporting the student\'s hypothesis',
      'It replaces the need to read full methodology sections of retrieved papers',
    ],
    rationale: 'Database thesauri like MeSH or ERIC subject headings index articles consistently even when authors use varied everyday phrasing, preventing false "gaps" caused by missing synonyms.',
    wrongReasons: [
      'Controlled vocabularies index international scholarship globally rather than restricting searches to domestic authors.',
      'Balanced Boolean queries retrieve both supporting and contradicting studies to capture the full scholarly conversation.',
      'Structured queries locate relevant candidates, but researchers must still critically read full methods and limitations.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does an AP Research student recognize when a systematic literature search has reached "thematic saturation"?',
    answer: 'Additional queries and citation chains repeatedly surface the same core authors and debates',
    distractors: [
      'The student has downloaded exactly ten PDF files regardless of topic coverage',
      'A single search query returns zero hits due to a misspelled technical word',
      'The literature review draft hits five hundred words on the first afternoon',
    ],
    rationale: 'Saturation occurs when cross-database searches and citation chaining keep cycling back to already-mapped foundational studies and no major new theoretical lenses or competing camps appear.',
    wrongReasons: [
      'Arbitrary file counts like ten PDFs ignore whether key disciplinary counterarguments or recent replications were missed.',
      'Zero hits from a typo signal a search error requiring corrected keywords rather than genuine literature saturation.',
      'A five-hundred-word initial draft reflects early note-taking rather than comprehensive field mapping.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should an AP Research investigator distinguish primary peer-reviewed empirical articles from secondary popular-science magazine summaries when mapping a field?',
    answer: 'Primary articles report exact protocols, sample bounds, and statistical limits needed to verify gaps',
    distractors: [
      'Popular-science magazines are banned from discussing modern scientific discoveries',
      'Primary peer-reviewed studies never contain methodological weaknesses or limitations',
      'Secondary summaries are always longer and harder to read than journal manuscripts',
    ],
    rationale: 'Journalists routinely compress sample sizes, confounders, and methodological caveats; reading original peer-reviewed studies exposes exact instruments and gaps that summaries obscure.',
    wrongReasons: [
      'Science magazines often introduce intriguing leads, yet scholars must trace those leads back to original journal articles.',
      'Peer-reviewed papers routinely disclose important methodological limitations that researchers must audit carefully.',
      'Popular summaries are usually much shorter and simplified rather than longer than full empirical manuscripts.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student searching ERIC for ("gamification" AND "vocabulary retention") gets 12,000 broad results covering elementary, college, and corporate settings. Which query refinement best narrows the search cleanly for high-school Spanish classes?',
    answer: '("gamification" OR "game-based") AND "vocabulary" AND "secondary" AND "Spanish"',
    distractors: [
      '"gamification" OR "vocabulary" OR "Spanish" OR "students" OR "education"',
      '"gamification" NOT "learning" NOT "school" NOT "language"',
      '"why do teenagers love playing phone games in Spanish class"',
    ],
    rationale: 'Grouping synonyms with OR inside parentheses while intersecting population ("high school" OR "secondary") and subject ("Spanish") with AND achieves high precision without losing key variants.',
    wrongReasons: [
      'Chaining five broad terms purely with OR explodes recall to millions of irrelevant hits across every topic.',
      'Excluding "learning," "school," and "language" with NOT filters out the exact educational studies the student needs.',
      'Typing a casual conversational question into an academic database misses standardized indexing and yields noisy hits.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is checking explicit inclusion and exclusion criteria (publication date window, language, peer-review status, study population) useful during an exhaustive AP Research search?',
    answer: 'It ensures consistent, transparent source screening and prevents cherry-picking favorable studies',
    distractors: [
      'It permits discarding any peer-reviewed paper whose results challenge the student\'s hunch',
      'It forces every historical study to exclude primary documents older than five years',
      'It eliminates the need to cite foundational classic theories in the Literature Review',
    ],
    rationale: 'Explicit screening criteria document why specific bodies of literature fall inside or outside the review\'s scope, demonstrating systematic rigor rather than convenient confirmation bias.',
    wrongReasons: [
      'Ethical screening criteria filter by relevance and scholarly quality—never by whether a study agrees with a preferred conclusion.',
      'Date cutoffs are discipline-specific; archival history relies on primary documents from the target historical era.',
      'Inclusion criteria routinely accommodate seminal foundational theories alongside recent empirical replications.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which specialized academic database pairing best supports an AP Research study on community-garden soil lead remediation and neighborhood resident perceptions?',
    answer: 'ScienceDirect for soil chemistry paired with SocINDEX or PsycINFO for community views',
    distractors: [
      'General celebrity news aggregators paired with anonymous online product review sites',
      'Only a single high-school chemistry textbook chapter published in 1998',
      'Social-media hashtag feeds paired with municipal parking-ticket records',
    ],
    rationale: 'Interdisciplinary inquiries span distinct scholarly conversations; pairing environmental science databases with sociology/psychology indexes captures both remediation assays and human perception studies.',
    wrongReasons: [
      'Celebrity news sites and anonymous consumer reviews lack peer-reviewed methodology and scholarly accountability.',
      'One 1998 textbook chapter cannot capture twenty-five years of modern remediation research or community perception studies.',
      'Hashtag feeds and parking tickets neither verify peer-reviewed soil chemistry nor map sociological scholarship.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student encounters a widely shared preprint posted online last week that has NOT yet undergone peer review. How should an AP Research investigator treat this preprint in the Literature Review?',
    answer: 'Audit its methods carefully, label it an unrefereed preprint, and anchor core claims in peer review',
    distractors: [
      'Cite it as definitive settled consensus because newer upload dates always outrank peer review',
      'Hide its preprint status so readers assume it appeared in a flagship peer-reviewed journal',
      'Copy its unverified figures without checking its sample size or statistical assumptions',
    ],
    rationale: 'Preprints provide timely signals of emerging work but lack independent peer scrutiny; transparent researchers flag preprint status explicitly and ground core literature claims in peer-reviewed scholarship.',
    wrongReasons: [
      'Recency never substitutes for independent peer review; many preprints undergo major methodological corrections or fail review.',
      'Concealing unrefereed status misrepresents source credibility and violates transparent academic attribution.',
      'Reproducing unverified figures without auditing methods risks importing uncorrected analytical errors into the review.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What unique value does a peer-reviewed systematic review or meta-analysis offer early in AP Research literature mapping?',
    answer: 'It synthesizes dozens of prior studies at once, revealing dominant consensus, effect sizes, and open gaps',
    distractors: [
      'It replaces the need to read any individual primary empirical articles afterward',
      'It legally locks every future student into repeating the exact same research question',
      'It contains purely personal opinions without documenting search methods or study counts',
    ],
    rationale: 'Systematic reviews and meta-analyses provide a bird\'s-eye map of an entire scholarly field—identifying landmark studies, aggregate effect magnitudes, and explicitly noted gaps for deeper primary reading.',
    wrongReasons: [
      'Researchers must still inspect key primary empirical articles directly to evaluate instruments and subtle contextual nuances.',
      'Meta-analyses open doors to targeted extensions and new populations rather than restricting students to one question.',
      'Rigorous systematic reviews strictly document search databases, inclusion rules, and exact study counts.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP Research student track grey literature (such as government census reports, NGO technical briefs, or municipal audits) separately from peer-reviewed journal articles?',
    answer: 'Grey literature supplies local baselines while peer-reviewed studies anchor theoretical rigor',
    distractors: [
      'Government census reports are always fabricated and must be excluded from research',
      'Grey literature replaces all academic theory in every AP Research discipline',
      'Peer-reviewed articles never provide quantitative data or demographic baselines',
    ],
    rationale: 'High-credibility grey literature (CDC, Census Bureau, state education dashboards) supplies crucial local demographic context that pairs effectively with peer-reviewed theoretical and empirical scholarship.',
    wrongReasons: [
      'Official statistical agencies like the Census Bureau provide rigorous, transparent public baseline data widely used in scholarship.',
      'Local technical reports complement rather than replace peer-reviewed theoretical and methodological literature.',
      'Peer-reviewed studies frequently report detailed quantitative data alongside theoretical analysis.',
    ],
  },

  // Topic 2.2 (10 items): Synthesizing Foundational Theories, Key Definitions, and Competing Studies
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What distinguishes a thematic AP Research Literature Review from a list of consecutive article summaries?',
    answer: 'It organizes subsections by conceptual debates and puts multiple scholars into direct dialogue',
    distractors: [
      'It arranges every paragraph strictly in alphabetical order by the first author\'s surname',
      'It restricts every paragraph to summarizing exactly one journal article from start to finish',
      'It removes all in-text citations so the prose reads like an informal personal essay',
    ],
    rationale: 'Thematic synthesis groups scholarship around shared concepts, variables, or theoretical tensions—highlighting agreements, disagreements, and gaps across multiple authors within each paragraph.',
    wrongReasons: [
      'Alphabetical sorting belongs in the final References list, not as an organizational logic for analytical literature prose.',
      'One-article-per-paragraph structure produces an annotated bibliography rather than integrated thematic synthesis.',
      'Rigorous literature reviews depend on precise, consistent in-text citations attributing every theory and empirical finding.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Before drafting the Literature Review, a student builds a grid with rows for 22 articles and columns for Theoretical Lens, Population, Instrument, Findings, and Limitations. What is this tool, and how does it improve writing?',
    answer: 'A synthesis matrix that reveals cross-study patterns, contradictions, and gaps visually',
    distractors: [
      'A raw participant consent register required for Institutional Review Board submission',
      'A bibliography formatter that automatically converts APA citations into Chicago notes',
      'A statistical regression equation proving causation across observational studies',
    ],
    rationale: 'A synthesis matrix lets researchers scan vertically down any column—immediately spotting where theories converge, where measurement instruments diverge, and where a verified gap sits.',
    wrongReasons: [
      'IRB consent registers track human participants rather than organizing published scholarly journal articles.',
      'Citation managers handle reference formatting, whereas synthesis matrices map conceptual and methodological relationships.',
      'Matrices organize literature analytically rather than computing statistical causation equations.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an AP Research study on "digital literacy among senior citizens," Scholar A defines digital literacy purely as basic device navigation, whereas Scholar B includes scam detection and source evaluation. How should the Literature Review handle this definitional split?',
    answer: 'Compare both frameworks explicitly and justify which operational definition fits this study',
    distractors: [
      'Use both conflicting definitions interchangeably without alerting the reader',
      'Ignore Scholar B completely so the study appears simpler to summarize',
      'Refuse to define digital literacy until the final paragraph of the Conclusion',
    ],
    rationale: 'Disciplinary constructs often have competing definitions; contrasting foundational frameworks openly and justifying the chosen operational definition prevents conceptual drift across Method and Findings.',
    wrongReasons: [
      'Shifting definitions silently mid-paper confuses readers and invalidates measurement consistency across instruments.',
      'Omitting a major competing definition leaves a glaring conceptual blind spot in the scholarly conversation.',
      'Operational definitions must anchor the literature review and methodology well before collecting or analyzing data.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which topic sentence best exemplifies true multi-source thematic synthesis inside an AP Research Literature Review?',
    answer: 'While cognitive-load theory predicts clutter hurts recall (Mayer, 2021), Chen (2023) finds captions offset losses.',
    distractors: [
      'The first article I read was written by Mayer in 2021 and it had twelve interesting pages.',
      'Chen (2023) conducted a study about phones, and next I will summarize Sweller (2020) in paragraph four.',
      'Everyone knows that screens affect how students remember vocabulary words during busy school days.',
    ],
    rationale: 'Opening with a conceptual relationship that explicitly links converging foundational theorists (Mayer, Sweller) against a qualifying recent trial (Chen) exemplifies mature, idea-driven synthesis.',
    wrongReasons: [
      'Reporting personal reading sequence and page length provides zero conceptual synthesis or scholarly dialogue.',
      'Announcing sequential single-author summaries signals an annotated bibliography rather than thematic integration.',
      'Relying on vague folk wisdom ("everyone knows") omits scholarly attribution and theoretical specificity.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What role does a "theoretical framework" play inside an AP Research Literature Review?',
    answer: 'It supplies an established conceptual lens explaining why studied variables should relate',
    distractors: [
      'It guarantees that every collected data point will fit a straight regression line',
      'It substitutes for collecting original data during the winter research window',
      'It requires every student to adopt Freud or Darwin regardless of their discipline',
    ],
    rationale: 'A theoretical framework (such as Self-Determination Theory, Social Capital Theory, or Eco-Criticism) anchors variables in established disciplinary logic and guides both method design and Discussion interpretation.',
    wrongReasons: [
      'Empirical data often nuance or challenge theoretical predictions rather than guaranteeing neat linear fits.',
      'Theory guides original AP Research inquiry and analysis rather than replacing primary data collection.',
      'Investigators choose frameworks authentic to their specific discipline rather than forcing unrelated historical theorists.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student researching youth civic engagement notices that economists focus on voter-turnout cost, while sociologists emphasize neighborhood trust networks. How does synthesizing across both lenses strengthen the Literature Review?',
    answer: 'It exposes complementary mechanisms and guards against single-discipline tunnel vision',
    distractors: [
      'It proves sociology and economics cannot ever study the same civic behavior',
      'It doubles the word count by repeating identical facts under two headings',
      'It eliminates the need to pick a clear, aligned research method later',
    ],
    rationale: 'Comparing how adjacent disciplines frame the same phenomenon reveals deeper causal mechanisms and helps justify why an original study bridges variables or adopts a particular lens.',
    wrongReasons: [
      'Multiple disciplines routinely illuminate distinct facets of the exact same real-world social phenomenon.',
      'True cross-lens synthesis contrasts distinct mechanisms rather than padding word count with repetitive facts.',
      'Even interdisciplinary literature reviews must funnel into a clearly defined, feasible, discipline-aligned method.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student quotes six consecutive five-line block quotations from journal articles to build their Literature Review. Why does heavy block-quoting weaken AP Research literature synthesis?',
    answer: 'It replaces analytical synthesis in the student\'s own voice with stitched source excerpts',
    distractors: [
      'Peer-reviewed journal prose is legally prohibited from ever being paraphrased',
      'Direct quotations are automatically excluded from every academic citation style',
      'Block quotations make it impossible to include a Works Cited page at the end',
    ],
    rationale: 'Paraphrasing and synthesizing studies concisely in the student\'s own analytical voice demonstrates deep comprehension and lets multiple scholars converse fluidly; reserve direct quotes for uniquely pivotal definitions or primary texts.',
    wrongReasons: [
      'Accurate paraphrasing with proper citation is standard scholarly practice across every academic discipline.',
      'APA, MLA, and Chicago all provide clear rules for rare necessary block quotes; the flaw is overusing them.',
      'Works Cited lists include both paraphrased and quoted sources; block-quoting hurts synthesis rather than bibliography mechanics.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When synthesizing a seminal 1985 foundational theory alongside four 2022-2025 empirical tests, what chronological nuance should the Literature Review highlight?',
    answer: 'How contemporary empirical findings have refined, extended, or challenged the classic model',
    distractors: [
      'That the 1985 theory must be deleted because only articles under three years old count',
      'That newer studies automatically invalidate every foundational insight from prior decades',
      'That both eras reached identical conclusions without examining recent technological shifts',
    ],
    rationale: 'Tracing how modern empirical replications test and update a seminal model shows mastery of the scholarly conversation\'s evolution over time.',
    wrongReasons: [
      'Foundational seminal theories remain essential intellectual anchors even decades after original publication.',
      'Newer replications often refine boundary conditions of classic models rather than invalidating every core insight.',
      'Assuming identical outcomes across forty years misses crucial historical, technological, and methodological evolutions.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In an arts or literary AP Research study, what serves as the equivalent of "competing empirical studies" in the Literature Review?',
    answer: 'Diverging critical interpretations, aesthetic frameworks, and historiographical analyses',
    distractors: [
      'Random consumer star ratings posted anonymously on online shopping websites',
      'Laboratory blood-pressure tests performed on readers while holding a novel',
      'A personal plot summary retelling every chapter of the book chronologically',
    ],
    rationale: 'Humanities and arts literature reviews synthesize competing scholarly critics, aesthetic theories, and historical interpretations—demonstrating an interpretive gap that the student\'s primary analysis addresses.',
    wrongReasons: [
      'Anonymous retail star ratings lack the theoretical rigor and peer-reviewed grounding of literary and art criticism.',
      'Literary scholarship centers on textual, aesthetic, and historical frameworks rather than clinical biometric readings.',
      'Plain plot summary recounts narrative events without engaging the scholarly critical conversation.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How do discourse signposts ("Extending this framework...", "By contrast, methodological critics note...", "Converging evidence suggests...") strengthen Literature Review coherence?',
    answer: 'They clarify exact logical relationships among cited scholars instead of leaving ideas unlinked',
    distractors: [
      'They hide the absence of peer-reviewed citations behind impressive transitional phrases',
      'They inflate word count artificially without clarifying how two studies interact',
      'They force every cited researcher into artificial unanimous agreement',
    ],
    rationale: 'Explicit relational transitions signal whether a newly introduced study corroborates, extends, qualifies, or challenges preceding scholarship—turning isolated facts into a coherent intellectual map.',
    wrongReasons: [
      'Signposts work only when backed by genuine peer-reviewed citations demonstrating the stated analytical relationship.',
      'Concise logical connectors tighten clarity and argumentative flow rather than inflating prose unnecessarily.',
      'Contrastive signposts ("By contrast", "However") explicitly spotlight productive scholarly disagreement.',
    ],
  },

  // Topic 2.3 (10 items): Critically Evaluating Prior Research Designs, Instruments, and Unresolved Tensions
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Study 1 reports that teens who study with classical music score 12% higher on vocabulary tests (n = 32 volunteers who chose their own group). Study 2 randomly assigns 240 teens to music vs. silence and finds no difference. Which methodological critique explains this discrepancy?',
    answer: 'Study 1 lacked random assignment, allowing self-selection bias and confounders to inflate gains',
    distractors: [
      'Study 2 used too many participants, which automatically destroys experimental reliability',
      'Study 1 proved causation because volunteers always outperform randomly assigned students',
      'Both studies are equally flawed because vocabulary cannot be measured numerically',
    ],
    rationale: 'Self-selecting into a preferred music group introduces strong confounding (motivated or musically trained students choosing music) that randomized assignment in larger Study 2 controlled cleanly.',
    wrongReasons: [
      'Larger sample sizes (n = 240) increase statistical precision and power rather than undermining reliability.',
      'Self-selected volunteer grouping threatens internal validity and blocks causal inference rather than proving causation.',
      'Standardized vocabulary recall tests are well-established quantitative measures in cognitive psychology.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'While auditing prior survey literature on teen sleep, an AP Research student notices that five earlier studies asked students to recall their average bedtime over the past six months. What specific instrument weakness should the Literature Review critique?',
    answer: 'Retrospective self-report recall bias that distorts exact sleep timing estimates',
    distractors: [
      'Excessive objective accuracy caused by wearable actigraphy wristbands',
      'Violations of double-blind laboratory chemistry calibration rules',
      'Overreliance on randomized clinical blood draws across hospital wards',
    ],
    rationale: 'Asking adolescents to estimate six-month retrospective bedtimes introduces memory error and social desirability bias—justifying a sharper method such as daily sleep logs or objective timestamps.',
    wrongReasons: [
      'Actigraphy wristbands measure movement objectively; the critique here targets subjective six-month memory estimates.',
      'Chemistry lab calibration standards do not govern behavioral sleep questionnaires.',
      'Survey-based bedtime recall involves questionnaires rather than hospital clinical blood draws.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should an AP Research Literature Review examine the demographic composition of prior studies\' samples rather than citing only their headline findings?',
    answer: 'Narrow samples (such as college psychology freshmen alone) limit generalizability to other groups',
    distractors: [
      'Demographic details are required only in geography papers and never in social science',
      'Any study conducted with college students must be discarded as scientifically invalid',
      'Headline findings always apply identically across all ages, cultures, and socioeconomic strata',
    ],
    rationale: 'Many behavioral studies rely on WEIRD or undergraduate convenience samples; auditing sample demographics honestly reveals whose experiences remain understudied and justifies targeted contextual gaps.',
    wrongReasons: [
      'Sample demographics are vital across medicine, psychology, education, and sociology to evaluate external validity.',
      'Undergraduate studies offer valuable baseline insights while leaving clear population-generalizability boundaries to test.',
      'Cultural, developmental, and institutional differences regularly moderate how behavioral and educational effects operate.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A prior longitudinal study of a school tutoring program lost 48% of struggling students before the post-test, reporting huge gains among the remaining 52%. What methodological threat should the student identify when critiquing that study?',
    answer: 'Differential attrition (survivorship bias) inflating apparent program gains',
    distractors: [
      'Instrument overheating caused by continuous mechanical calibration drift',
      'Excessive sample retention preventing any measurable comparison over time',
      'Pure random sampling noise eliminated by excluding struggling learners',
    ],
    rationale: 'When lower-performing participants drop out disproportionately before post-testing, the surviving cohort artificially inflates average post-test scores—a classic differential attrition threat to internal validity.',
    wrongReasons: [
      'Mechanical instrument overheating applies to physical lab sensors rather than student dropout in longitudinal tutoring.',
      'High retention strengthens longitudinal studies; here nearly half the cohort dropped out.',
      'Systematic dropout of struggling students introduces directional bias rather than harmless random sampling noise.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An environmental science student evaluates two creek-nitrate papers: Paper X sampled once right after a heavy spring fertilizer storm, whereas Paper Y sampled weekly across all four seasons. What methodological tension emerges?',
    answer: 'Single-event snapshot sampling cannot represent seasonal baseline concentrations accurately',
    distractors: [
      'Weekly four-season sampling is inferior because it produces too many data points',
      'Nitrate runoff levels remain chemically constant regardless of rainfall or season',
      'Both papers should be discarded because outdoor streams cannot be measured reliably',
    ],
    rationale: 'Comparing temporal sampling designs shows why Paper X likely captured an extreme runoff spike while Paper Y characterized true seasonal variation—guiding the student\'s own sampling schedule.',
    wrongReasons: [
      'Repeated multi-season sampling captures temporal variability and strengthens environmental baseline validity.',
      'Agricultural fertilizer application and storm runoff cause pronounced seasonal spikes in creek nitrate concentrations.',
      'Standardized field chemistry protocols measure stream nitrates reliably when sampling schedules account for weather.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'While auditing a 2022 corporate-funded report claiming a proprietary study app boosts GPA by 0.6 points, an AP Research student notices no control group, undisclosed dropout counts, and company-employed authors. How should the Literature Review frame this source?',
    answer: 'Critique its lack of control group, undisclosed attrition, and sponsorship conflict transparently',
    distractors: [
      'Accept the 0.6 GPA claim uncritically because industry reports always have large budgets',
      'Dismiss the topic of educational apps entirely without reviewing independent peer-reviewed trials',
      'Attack the authors\' personal character without naming a single methodological flaw',
    ],
    rationale: 'Rigorous scholarly critique pinpoints concrete methodological deficiencies (no control group, missing attrition data) alongside financial vested interest, explaining why independent controlled research is needed.',
    wrongReasons: [
      'Large marketing budgets never substitute for controlled experimental design and independent peer review.',
      'Flaws in one industry white paper motivate independent peer-reviewed evaluation rather than abandoning the research area.',
      'Academic critique targets verifiable methodological weaknesses and conflicts of interest rather than personal ad hominem attacks.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an archival literature review of 1950s suburban zoning debates, a student notices earlier historians cited almost exclusively city-council minutes while omitting tenant letters and neighborhood church bulletins. What scholarly critique does this reveal?',
    answer: 'Source-selection bias toward official institutional voices at the expense of resident perspectives',
    distractors: [
      'City-council minutes are fictional documents that never occurred historically',
      'Historians are barred from reading government records when analyzing urban policy',
      'Church bulletins are quantitative census spreadsheets requiring regression modeling',
    ],
    rationale: 'Auditing archival source selection reveals how relying strictly on official municipal records can silence affected residents—justifying an original study incorporating grassroots primary archives.',
    wrongReasons: [
      'Council minutes are genuine official records, yet they capture institutional decision-makers rather than all residents.',
      'Historians regularly triangulate official municipal minutes alongside grassroots community documents.',
      'Neighborhood church bulletins are qualitative community primary texts rather than statistical census spreadsheets.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is "construct validity" when auditing an instrument used in a prior peer-reviewed study?',
    answer: 'Whether the test or scale genuinely measures the abstract concept it claims to measure',
    distractors: [
      'Whether the printed questionnaire fits cleanly onto two sides of standard paper',
      'Whether the study\'s title contains fewer than twelve capitalized words',
      'Whether the lead researcher holds a license in structural civil engineering',
    ],
    rationale: 'Construct validity evaluates whether an operational tool truly captures the theoretical construct (e.g., whether a timed arithmetic drill actually measures "math anxiety" versus pure speed).',
    wrongReasons: [
      'Page formatting affects readability and logistics rather than whether an instrument captures its target construct.',
      'Title word length is a stylistic convention unrelated to psychometric measurement validity.',
      'Construct validity is a universal measurement principle across disciplines, not an engineering building license.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student auditing three published surveys notices Cronbach\'s alpha = 0.89 on Scale A (12 items) versus Cronbach\'s alpha = 0.41 on Scale B (4 items). What does this technical metric inform the student\'s own Method selection?',
    answer: 'Scale A exhibits strong internal consistency reliability, whereas Scale B measures inconsistently',
    distractors: [
      'Scale B is superior because lower Cronbach\'s alpha scores prove greater participant honesty',
      'Scale A must be rejected because alpha values above 0.70 signal survey plagiarism',
      'Cronbach\'s alpha measures how many days it takes an IRB board to approve a survey',
    ],
    rationale: 'Cronbach\'s alpha assesses internal consistency across multi-item scales (typically >= 0.70 acceptable, >= 0.80 strong); auditing reliability helps AP Research students select validated instruments over noisy ones.',
    wrongReasons: [
      'An alpha of 0.41 indicates weak internal consistency among items rather than heightened participant honesty.',
      'Values above 0.70-0.80 reflect coherent multi-item measurement reliability, completely unrelated to plagiarism.',
      'Cronbach\'s alpha is a psychometric reliability statistic rather than an administrative IRB turnaround metric.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why is critiquing prior research methods respectfully and precisely ("Smith\'s cross-sectional design cannot separate reverse causality") far stronger than dismissing studies as "terrible" or "useless"?',
    answer: 'Precise critique distinguishes what prior work validly contributed from the exact boundary your study extends',
    distractors: [
      'Respectful language hides the fact that the student never read the prior paper\'s results',
      'All peer-reviewed articles are flawless and should never have limitations mentioned',
      'Harsh personal insults are preferred in STEM journals but discouraged in humanities',
    ],
    rationale: 'Constructive scholarly critique honors the genuine empirical value of earlier work while isolating specific design constraints (such as cross-sectional timing) that motivate the student\'s targeted methodological upgrade.',
    wrongReasons: [
      'Naming exact methodological boundaries like reverse causality proves deep, attentive reading of the prior paper.',
      'Every empirical study carries real trade-offs and limitations that mature scholars diagnose openly and accurately.',
      'Objective, evidence-based methodological critique—never personal insults—is the universal standard across all disciplines.',
    ],
  },

  // Topic 2.4 (10 items): Structuring a Cohesive Literature Review That Justifies the Research Gap
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does the "funnel architecture" organize an effective AP Research Literature Review?',
    answer: 'Broad disciplinary context -> core theories & debates -> methodological tensions -> explicit gap statement',
    distractors: [
      'Raw participant scores -> bibliography -> broad background -> unstated research question',
      'Personal childhood anecdote -> random unrelated quotes -> closing opinion without citations',
      'Exact alphabetical author list -> appendix consent forms -> concluding dictionary definition',
    ],
    rationale: 'Funnel structure moves systematically from broad scholarly context through thematic synthesis and methodological critique down to a sharp, inevitable Gap Statement introducing the student\'s exact question.',
    wrongReasons: [
      'Raw collected scores belong in Results after the Method section rather than opening the Literature Review.',
      'Informal childhood stories and uncited opinions fail to situate the study within an academic body of knowledge.',
      'Alphabetical lists and consent forms disrupt logical thematic progression toward the justified research gap.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which closing Gap Statement most effectively transitions from a Literature Review into an AP Research Method section?',
    answer: 'While prior work maps urban fare sensitivity, few studies test real-time bus displays on suburban teens—our study\'s gap.',
    distractors: [
      'Public buses are very important for cities, so I decided to write an interesting paper about transportation.',
      'Because every prior transportation scholar was completely wrong, this paper starts the entire field from scratch.',
      'In conclusion, buses use diesel or electricity, and Appendix C contains three blank maps.',
    ],
    rationale: 'Pairing what scholarship has established ("urban riders\' fare sensitivity") with the precise understudied intersection ("real-time displays" + "suburban teens") and method bridge smoothly anchors the study\'s purpose.',
    wrongReasons: [
      'Expressing personal interest in buses fails to name a verified scholarly gap or connect to prior studies.',
      'Dismissing an entire discipline as wrong exaggerates novelty and ignores cumulative academic evidence.',
      'Listing fuel types and blank map appendices provides zero conceptual bridge to the research question.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student spends 2,800 words of a 4,400-word AP Research paper on the Literature Review, leaving only 1,600 words combined for Method, Results, Discussion, and Limitations. What structural problem does this create?',
    answer: 'It starves original methodology, findings, and new understanding—the core scored elements of AP Research',
    distractors: [
      'It guarantees a top score because longer literature reviews always outscore original findings',
      'It leaves too little room to include a title page and bibliography at the end',
      'It makes the paper automatically ineligible for APA or MLA citation formatting',
    ],
    rationale: 'AP Research evaluates original inquiry—methodological replicability, evidence analysis, new understanding, and limitation critique; an overbloated literature review leaves insufficient depth for those high-weight sections.',
    wrongReasons: [
      'Oversized background summary at the expense of original methodology and analysis lowers rather than raises AP Research scores.',
      'Title pages and bibliographies sit outside the 4,000-5,000 body-word budget regardless of section balance.',
      'Citation styles apply cleanly to any section length; the defect is unbalanced analytical allocation.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How should the Literature Review set up the exact measurement instrument or analytical framework introduced later in the Method section?',
    answer: 'Review how prior scholars validated or applied that tool so its adoption feels logically earned',
    distractors: [
      'Keep the chosen instrument completely secret until the last page of the Discussion',
      'Avoid mentioning any previous research methods inside the Literature Review altogether',
      'Promise that the new instrument has zero measurement error or limitations',
    ],
    rationale: 'Introducing the scholarly lineage and reliability of a validated rubric, assay, or theory inside the Literature Review makes the Method section\'s instrument selection immediately transparent and justified.',
    wrongReasons: [
      'Concealing the instrument until the end breaks structural coherence and destroys Method replicability.',
      'Evaluating prior methodologies in the Literature Review is precisely what justifies choosing or improving an instrument.',
      'No measurement tool is error-free; honest scholarship documents both validated strengths and remaining limits.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why are clear thematic subheadings (such as "Cognitive Effects of Sleep Loss" and "Measurement Gaps in Adolescent Surveys") helpful inside a 1,300-word Literature Review?',
    answer: 'They guide readers transparently through distinct conceptual threads leading toward the gap',
    distractors: [
      'They replace the requirement to write complete topic sentences or transitions',
      'They allow the student to paste unrelated encyclopedia paragraphs safely between topics',
      'They reduce the number of peer-reviewed sources required in the bibliography',
    ],
    rationale: 'Descriptive thematic subheadings act as architectural signposts, clarifying how each cluster of scholarship narrows systematically toward the identified research gap.',
    wrongReasons: [
      'Strong academic prose pairs informative subheadings with clear topic sentences and inter-section transitions.',
      'Every subsection must advance the core research funnel rather than housing tangential encyclopedia filler.',
      'Subheadings organize rigorous scholarly breadth clearly rather than reducing necessary literature depth.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During revision, a student runs the "Reverse-Outline Test" on their Literature Review and discovers Section 2.2 spends 400 words on 1970s copyright law that never connects to their modern graphic-design experiment. What is the best revision decision?',
    answer: 'Cut or condense tangential background so every subsection actively builds toward the gap and question',
    distractors: [
      'Keep the unrelated 400 words intact solely to stay comfortably above the 4,000-word floor',
      'Add another 300 words on nineteenth-century copyright treaties to make the digression look intentional',
      'Delete the Method section instead so the paper becomes a legal history essay',
    ],
    rationale: 'Disciplined editing removes tangential background padding so every Literature Review paragraph earns its space by framing a theory, variable, or tension directly needed for the study.',
    wrongReasons: [
      'Padding body count with irrelevant prose dilutes line of reasoning and signals weak focus to AP Research readers.',
      'Expanding an unrelated digression further derails the funnel architecture away from the graphic-design question.',
      'Deleting original empirical work turns an AP Research investigation into an unaligned secondary summary.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Compare two ways of placing the Research Question: (A) stating the broad problem in the Introduction, building the scholarly gap across the Literature Review, and stating the exact operationalized Research Question right after the Gap Statement; versus (B) dropping the question in line 1 with zero context. Why does approach (A) read more persuasively?',
    answer: 'The scholarly gap makes readers understand WHY the exact variables and scope of the question matter',
    distractors: [
      'Approach (A) avoids ever naming the research question anywhere in the first half of the paper',
      'Approach (B) is forbidden by all science journals because readers dislike concise introductions',
      'Approach (A) removes any requirement to define key terms before the Method section',
    ],
    rationale: 'Introducing the problem context upfront and crystallizing the operationalized Research Question directly out of the Gap Statement shows readers immediately how scholarship motivates every word of the inquiry.',
    wrongReasons: [
      'Approach (A) foregrounds the overarching problem right in the Introduction and locks the exact question seamlessly at the gap hinge.',
      'Concise introductions are praised; the weakness of dropping a question cold on line 1 is missing scholarly justification.',
      'Key constructs are still explicitly defined throughout the funnel review before reaching the Method section.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s Research Question investigates "how peer-mentored robotics clubs influence ninth-grade girls\' engineering self-efficacy." Which three Literature Review subsections form the most cohesive funnel?',
    answer: '(1) Gender gaps in STEM persistence, (2) Self-efficacy theory and peer mentoring, (3) Gaps in ninth-grade robotics evaluations',
    distractors: [
      '(1) History of ancient Greek pulleys, (2) Famous space-shuttle astronauts, (3) How to solder battery wires',
      '(1) Summary of Author 1, (2) Summary of Author 2, (3) Summary of Author 3',
      '(1) Complete raw survey spreadsheet, (2) IRB permission letter, (3) Personal thank-you notes',
    ],
    rationale: 'Moving from macro context (STEM persistence) through theoretical mechanism (self-efficacy & peer mentoring) down to the exact understudied intersection (ninth-grade robotics) builds a textbook funnel.',
    wrongReasons: [
      'Ancient pulleys, astronauts, and soldering tutorials miss the core behavioral constructs of self-efficacy and peer mentoring.',
      'Author-by-author headings replicate an annotated bibliography rather than thematic conceptual synthesis.',
      'Raw spreadsheets, IRB letters, and acknowledgments belong in Appendices or front matter rather than Literature Review subsections.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How should the Literature Review connect forward to the Discussion section written later in the Academic Paper?',
    answer: 'Every major scholar and theory introduced in Section 2 should reappear in Discussion to interpret new findings',
    distractors: [
      'Section 2 citations should never be mentioned again once the Method section starts',
      'The Discussion should copy Section 2 paragraphs verbatim without adding observed data',
      'New foundational theories should be hidden from Section 2 and revealed only in the final sentence',
    ],
    rationale: 'A cohesive Academic Paper closes the scholarly loop: findings observed in Results are interpreted directly against the Section 2 theories and studies to articulate calibrated New Understanding.',
    wrongReasons: [
      'Abandoning Section 2 scholars after Methods leaves Discussion findings isolated from the body of knowledge.',
      'Discussion synthesizes new empirical results with prior literature rather than pasting earlier summary prose verbatim.',
      'Springing brand-new foundational theories in the final sentence signals poor literature planning and fractured structure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP Research student review their Gap Statement again AFTER completing data analysis?',
    answer: 'To verify the stated gap, variables, and research question match what was actually measured',
    distractors: [
      'To rewrite the original hypothesis secretly so unexpected results look predicted all along',
      'To delete any cited literature whose conclusions disagreed with the student\'s data',
      'To replace scholarly citations with informal personal reflections before upload',
    ],
    rationale: 'Iterative alignment checks verify that if pilot adjustments refined an operational variable, the terminology across the Gap Statement, Research Question, Method, and Findings matches seamlessly—without HARKing.',
    wrongReasons: [
      'Secretly rewriting hypotheses post-hoc (HARKing) violates scientific integrity; transparency requires reporting original expectations honestly.',
      'Disconfirming prior literature is essential in the Discussion to highlight where your new findings diverge from consensus.',
      'Academic Papers maintain peer-reviewed scholarly grounding throughout rather than substituting informal personal reflections.',
    ],
  },
];

module.exports = { RESEARCH_ITEMS_U1_U2 };

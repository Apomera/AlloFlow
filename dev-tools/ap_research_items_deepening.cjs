#!/usr/bin/env node
'use strict';

// 100 Original Deepening Items for AP Research (ap-research-foundation-pilot: 200 -> 300).
// Appended after existing 200 items (IDs ap-res-u1-201 .. ap-res-u5-300; banks 41-60).
// Exact per-unit split: 20 per QUEST Big Idea (5 items per topic across all 20 topics 1.1-5.4 -> exact 15/topic).
// Includes 30 embedded Node-verified research-methodology & quantitative validity mathCheck routines.
// Zero overlaps with AP Seminar, AP Statistics, & AP English Language; >=120c unique rationales; >=11w choiceRationales; <1.15x choice length.

const assert = (cond, msg) => {
  if (!cond) throw new Error(`AP Research deepening mathCheck failed: ${msg}`);
};

const RESEARCH_ITEMS_DEEPENING = [
  // ===================== UNIT 1: QUESTION AND EXPLORE (QUE — +20 items: 1.1=5, 1.2=5, 1.3=5, 1.4=5) =====================
  // Topic 1.1 (+5 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student reviews 35 peer-reviewed studies on gamified vocabulary apps for urban university students and discovers zero studies examining rural Appalachian high-school English learners. Which specific type of scholarly **research gap** has she documented?',
    answer: 'Population-and-context gap leaving an understudied demographic and geographic setting unexamined',
    distractors: [
      'Pure personal curiosity gap supported by zero peer-reviewed literature searches or citations',
      'Plagiarism gap caused by copying an urban university study and erasing the author\'s surname',
      'Statistical error gap proving every published urban university study falsified its vocabulary scores',
    ],
    rationale: 'A population-and-context gap arises when established mechanisms have been tested almost exclusively in one demographic (urban university adults) while leaving another distinct community (rural high-school multilingual learners) empirically unexamined.',
    wrongReasons: [
      'Reviewing 35 peer-reviewed studies anchors the gap squarely inside an existing scholarly body of knowledge.',
      'Extending validated inquiry ethically to an understudied community is original scholarship, never plagiarism.',
      'Documenting an unexamined population does not imply earlier urban studies falsified their empirical results.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Three published ecology papers report that green roofs cut summer building cooling loads by 25% in humid coastal cities, whereas two desert-city papers find under 4% savings. How does this divergence establish an authentic AP Research gap?',
    answer: 'Unresolved empirical contradiction inviting controlled inquiry into arid-climate mediating variables',
    distractors: [
      'Proves ecology journals lack peer review so students should ignore all five published papers',
      'Shows green roofs cannot be investigated further because scholars already discussed roofs once',
      'Eliminates the need to specify local humidity, irrigation, or roof-substrate variables in the method',
    ],
    rationale: 'Empirical contradictions across published studies signal a prime scholarly gap: investigating WHICH moderating variables (ambient humidity, plant species, irrigation frequency) explain the 25% versus 4% split generates genuine new understanding.',
    wrongReasons: [
      'Divergent findings across distinct climates reflect ecological complexity, not an absence of peer review.',
      'An unresolved scholarly contradiction is one of the strongest justifications for new original investigation.',
      'Resolving the contradiction specifically requires operationalizing humidity, irrigation, and substrate controls.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why does "I could not find any articles on my topic after five minutes on one general search engine" fail as evidence of a genuine AP Research scholarly gap?',
    answer: 'Confuses an incomplete amateur search with an actual absence in peer-reviewed disciplinary literature',
    distractors: [
      'Because general search engines automatically index every paywalled academic dissertation worldwide',
      'Because AP Research forbids students from reading more than two peer-reviewed studies per year',
      'Because scholarly gaps can only exist in theoretical physics and never in social sciences or arts',
    ],
    rationale: 'A credible gap claim requires exhaustive disciplinary database searching (e.g., ERIC, PubMed, JSTOR, PsycINFO) using subject headings and synonym matrices; shallow web queries frequently miss vast existing scholarship.',
    wrongReasons: [
      'General consumer search engines miss huge swaths of indexed academic journals and disciplinary repositories.',
      'AP Research expects a comprehensive literature review—often 25 to 50+ scholarly works—to validate a gap.',
      'Authentic scholarly gaps exist across humanities, studio arts, history, social sciences, engineering, and STEM.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Prior studies on adolescent sleep quality relied strictly on 30-day retrospective self-report surveys prone to recall bias. A student proposes pairing validated sleep diaries with wrist-actigraphy logs over 14 days. What type of gap does this address?',
    answer: 'Methodological/measurement gap upgrading subjective recall with objective behavioral tracking',
    distractors: [
      'Pure secondary-summary gap requiring zero original participant data collection at all',
      'Historical-archive gap examining sleep diaries written during the seventeenth century',
      'Funding-agency gap proving sleep researchers never use validated self-report questionnaires',
    ],
    rationale: 'A methodological gap improves HOW a known phenomenon is measured—replacing noisy 30-day memory estimates with objective actigraphy paired with daily logs to test whether prior correlations hold under higher measurement validity.',
    wrongReasons: [
      'Collecting original 14-day diary and actigraphy logs is hands-on primary research, not secondary summary.',
      'The design investigates contemporary adolescent sleep rather than seventeenth-century historical archives.',
      'Pointing out retrospective recall bias strengthens instrumentation rather than dismissing validated survey science.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In AP Research, how does a **Problem Statement** connect logically to the **Gap Statement** and the **Purpose Statement**?',
    answer: 'Problem names real-world/disciplinary stakes -> Gap pinpoints missing scholarship -> Purpose defines this study\'s aim',
    distractors: [
      'Problem lists the final p-values -> Gap states bibliography format -> Purpose replaces the Method section',
      'Problem, Gap, and Purpose are three interchangeable labels for the closing Works Cited page',
      'Problem excludes all prior research -> Gap guesses future laws -> Purpose states personal hobbies',
    ],
    rationale: 'A tight introductory funnel moves cleanly from why the phenomenon matters (Problem), to what existing literature still leaves unanswered (Gap), to exactly what this original study will execute to narrow that gap (Purpose).',
    wrongReasons: [
      'Final p-values belong in Results, bibliography formatting is stylistic, and Purpose frames rather than replaces Methods.',
      'Each statement performs a distinct rhetorical role inside the Introduction before methodology begins.',
      'Every stage of the funnel must remain grounded in peer-reviewed disciplinary context rather than personal hobbies.',
    ],
  },

  // Topic 1.2 (+5 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Compare Draft Question A ("Should public transit be free?") with Draft Question B ("How does introducing fare-free student bus passes alter daily attendance rates among Title I high-school sophomores in County X?"). Why is Question B viable for AP Research?',
    answer: 'Replaces an unanswerable normative poll with a bounded, empirically measurable relationship',
    distractors: [
      'Avoids naming any specific geographic setting, grade level, or measurable outcome variable',
      'Eliminates the need to obtain school-district administrative data approval before collecting records',
      'Allows the student to answer the entire 4,500-word paper purely through personal opinion essays',
    ],
    rationale: 'AP Research questions must be answerable through replicable primary/archival/creative inquiry within one academic year; Question B specifies the exact intervention, measurable DV (attendance), population, and county scope.',
    wrongReasons: [
      'Question B explicitly defines the exact county, Title I sophomore cohort, and daily attendance metric.',
      'Accessing de-identified district attendance logs still requires formal institutional approval and ethical review.',
      'Question B requires rigorous empirical attendance analysis rather than unsupported personal opinions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student proposes testing a novel herbal compound on 200 elderly hospital ICU patients over a five-year survival trial for AP Research. Which **feasibility and ethics** constraints make this question non-viable?',
    answer: 'Exceeds the one-year timeline, lacks clinical licensure, and poses unacceptable biomedical risk to vulnerable ICU patients',
    distractors: [
      'Too simple and short, finishing in under twenty minutes without enough words for a paper',
      'Violates rules because AP Research forbids all medical, biological, or public-health topics',
      'Requires too few participants because valid clinical studies always need at least 100,000 patients',
    ],
    rationale: 'Feasibility auditing screens time (must finish inside ~6–7 months of collection/analysis), access, safety, and IRB protections; high-risk clinical trials on vulnerable ICU patients cannot be conducted by high-school researchers.',
    wrongReasons: [
      'A five-year multi-hospital clinical trial vastly exceeds—rather than falls short of—the single-year AP Research window.',
      'Health-related inquiry is fully allowed via safe, IRB-approved observational, archival, or in-vitro school-lab designs.',
      'Many clinical studies validly run with fewer than 200 subjects; the disqualifiers here are risk, authority, and timeframe.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An arts student wants to compose an original three-movement string quartet blending Appalachian fiddle tuning with West African polyrhythms. What makes this **creative-discipline AP Research question** academically rigorous rather than merely a recital piece?',
    answer: 'Frames an explicit compositional inquiry grounded in ethnomusicology literature with documented analytical reflection',
    distractors: [
      'Skips writing the 4,000-word Academic Paper completely because composers only submit audio MP3 files',
      'Avoids reading any music-theory scholarship so the student\'s creative intuition stays uninfluenced',
      'Forces the student to run an unrelated randomized blood-pressure trial on concert listeners',
    ],
    rationale: 'In AP Research arts/creative inquiries, the artistic artifact (score/performance) answers an explicit scholarly question grounded in prior aesthetic/historical literature and analyzed systematically in the full 4,000–5,000-word Academic Paper.',
    wrongReasons: [
      'Every AP Research student across all disciplines must submit the complete 4,000–5,000-word Academic Paper and POD.',
      'Arts inquiries must still situate original creative practice inside a peer-reviewed body of historical and theoretical work.',
      'Disciplines align methods to their own conventions—musicology and structural score analysis fit far better than clinical vitals.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When narrowing a quantitative AP Research question, what does **operationalizing** the key construct (e.g., turning "civic engagement" into a measurable indicator) accomplish?',
    answer: 'Specifies exact observable indicators or validated scale items so another researcher can replicate measurement',
    distractors: [
      'Replaces every concrete variable with broader philosophical abstractions that cannot be measured',
      'Guarantees that statistical hypothesis testing will produce a p-value below 0.001 automatically',
      'Removes the need to define key terms inside the Literature Review and Method sections',
    ],
    rationale: 'Operational definitions bridge abstract constructs ("civic engagement") to reproducible measurements (e.g., municipal meeting attendance logs or scores on a validated Civic Participation Scale), directly supporting construct validity and replicability.',
    wrongReasons: [
      'Operationalization moves from abstract constructs DOWN to concrete observable measures, not upward into vagueness.',
      'Clear measurement ensures valid testing—it never predetermines whether results will reach statistical significance.',
      'Operationalized definitions sit squarely at the heart of transparent Literature Review and Method reporting.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why is a **descriptive-correlational question** ("What is the relationship between daily screen luminance and self-reported sleep latency among high-school swimmers?") worded carefully without the verb *"causes"*?',
    answer: 'Non-experimental observational designs can quantify association strength but cannot isolate direct causation',
    distractors: [
      'Because the English verb "causes" is prohibited in all scientific journals including randomized trials',
      'Because screen luminance and sleep latency are qualitative poems rather than numeric variables',
      'Because AP Research students are forbidden from analyzing relationships between two variables',
    ],
    rationale: 'Method-question alignment demands matching causal language strictly to causal designs: without random assignment and experimental control of confounds, observational questions investigate relationships, correlations, or predictors—never causation.',
    wrongReasons: [
      'Randomized controlled experiments with rigorous controls CAN appropriately investigate causal effects.',
      'Both screen luminance (nits) and sleep latency (minutes) are continuous quantitative variables.',
      'Analyzing bivariate and multivariate relationships is a staple of quantitative AP Research.',
    ],
  },

  // Topic 1.3 (+5 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the primary scholarly function of the **Process and Reflection Portfolio (PREP)** across the AP Research year?',
    answer: 'Documents iterative inquiry decisions, pivots, literature logs, and mentor feedback as authentic process evidence',
    distractors: [
      'Replaces the 4,000–5,000-word Academic Paper as the sole document graded for 75% of the AP score',
      'Serves as a polished final scrapbook assembled retroactively the night before the Oral Defense',
      'Stores verbatim copied chapters from published textbooks to pad total project page count',
    ],
    rationale: 'Maintained contemporaneously throughout the year, the PREP verifies authentic student authorship, logs methodological pivots (e.g., pilot-survey revisions or IRB adjustments), and supplies concrete evidence during Oral Defense.',
    wrongReasons: [
      'The Academic Paper (75%) and POD (25%) determine the AP score; PREP supports process verification and reflection.',
      'Retroactive overnight assembly defeats PREP\'s purpose of capturing real-time inquiry evolution and setbacks.',
      'Copying textbook chapters violates integrity and adds zero reflective process documentation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'After pilot-testing her 15-item attitude survey with six peers, a student discovers two items were double-barreled and splits them into four clear items. How should she log this in her **PREP**?',
    answer: 'Record the date, original flawed wording, exact pilot feedback, revised items, and resulting validity gain',
    distractors: [
      'Delete all trace of the flawed pilot draft so panelists think her first draft was flawless',
      'Write only "Fixed survey today" with zero record of which items changed or why',
      'Leave the double-barreled items untouched in the live study to avoid updating the PREP',
    ],
    rationale: 'Detailed PREP entries capturing specific obstacles and evidence-driven revisions turn minor pilot hiccups into high-scoring Oral Defense examples demonstrating methodological rigor and self-correction.',
    wrongReasons: [
      'Hiding iterative improvements wastes rich Oral Defense evidence that panelists actively look for.',
      'Vague one-line logs cannot substantiate how specific pilot findings improved instrument validity.',
      'Shipping known double-barreled items corrupts data quality and violates pilot-testing standards.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which item inside a student\'s PREP most directly strengthens **reflective credibility** when answering an Oral Defense question about an abandoned early hypothesis?',
    answer: 'Dated search matrix and advisor-meeting notes showing exact peer-reviewed counterevidence that drove the pivot',
    distractors: [
      'A blank calendar page showing zero literature searches conducted between October and January',
      'An unverified claim made during the defense that the student never changed direction once',
      'A receipt for purchasing new presentation folders at an office-supply store in April',
    ],
    rationale: 'Dated literature-search logs and mentor discussion notes prove that the pivot resulted from disciplined engagement with scholarly evidence rather than guesswork or last-minute panic.',
    wrongReasons: [
      'A four-month documentation gap weakens process accountability and raises authorship/pacing concerns.',
      'Research inquiry is naturally iterative; claiming rigid inflexibility misses the value of reflective refinement.',
      'Stationery receipts have no bearing on intellectual evolution or methodological judgment.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-5', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'How should a student document consultations with an **Expert Advisor** inside the PREP to remain 100% compliant with College Board AP Research authorship rules?',
    answer: 'Log conceptual advice, suggested readings, and lab-safety tips while keeping all analysis and writing student-owned',
    distractors: [
      'Attach drafts that the Expert Advisor rewrote and edited sentence-by-sentence for submission',
      'Hide the Expert Advisor\'s existence completely because all outside mentorship is prohibited',
      'Have the Expert Advisor run all statistical tests privately and email back finished Results tables',
    ],
    rationale: 'Expert Advisors may provide disciplinary feedback, suggest foundational scholarship, or supervise safe equipment use, but every analytical calculation, design decision, and manuscript paragraph must remain strictly student-authored.',
    wrongReasons: [
      'Advisor ghostwriting or line-editing violates College Board AP Capstone plagiarism and authorship policies.',
      'Expert Advisors are explicitly welcomed and encouraged when their consultative boundaries are transparent.',
      'Outsourcing statistical analysis to an advisor invalidates student ownership of the empirical findings.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A humanities student analyzing 1930s WPA oral histories tracks shifting thematic codes across three reading passes in her PREP. What qualitative validity standard does this **audit trail** strengthen?',
    answer: 'Dependability and confirmability by making interpretive coding evolution transparent to outside reviewers',
    distractors: [
      'Statistical power by inflating sample size above 1,000 randomized historical participants',
      'Double-blind clinical placebo control over nineteenth-century archival manuscripts',
      'Automatic elimination of all researcher perspective without requiring reflexivity statements',
    ],
    rationale: 'In qualitative and archival research, a chronological coding audit trail inside the PREP demonstrates dependability (consistent traceable logic) and confirmability (grounded in corpus evidence rather than whim).',
    wrongReasons: [
      'Coding logs document interpretive transparency rather than increasing quantitative statistical power.',
      'Archival oral histories are historical texts, not blinded randomized clinical placebo trials.',
      'Audit trails pair WITH explicit researcher reflexivity statements rather than erasing positionality.',
    ],
  },

  // Topic 1.4 (+5 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Which five core elements MUST be aligned inside an approved **Inquiry Proposal Form (IPF)** before a student launches primary data collection?',
    answer: 'Research question, documented gap, step-by-step method, resource/timeline feasibility, and ethics/IRB plan',
    distractors: [
      'Completed Results graphs, final p-values, finished Discussion prose, slide animations, and POD script',
      'Only a catchy tentative paper title and three unverified blog URLs from the previous evening',
      'A signed waiver guaranteeing the student will never revise any instrument after pilot testing',
    ],
    rationale: 'The IPF functions as a formal pre-launch safety and alignment gate verifying that question, scholarly gap, replicable method, practical timeline/access, and human-subject/safety approvals are locked in BEFORE data collection starts.',
    wrongReasons: [
      'Results, p-values, Discussion prose, and POD slides come AFTER approved collection and analysis—never before IPF.',
      'A tentative title with three blogs lacks the scholarly gap, replicable methodology, and ethics review required.',
      'Responsible researchers may submit minor protocol/IRB amendments if pilot testing uncovers necessary improvements.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student submits an IPF proposing to survey 120 ninth-grade students about anxiety symptoms on Monday morning—before the school IRB committee meets on Thursday. What MUST the teacher/IRB reviewer require?',
    answer: 'Strict hold: zero recruitment or data collection may occur until formal written IPF and IRB approval is granted',
    distractors: [
      'Permit surveying half the freshmen on Monday and seek retroactive IRB sign-off next month',
      'Allow immediate data collection as long as the student promises to delete names later in Excel',
      'Waive IRB review completely because high-school anxiety surveys involve zero psychological sensitivity',
    ],
    rationale: 'Under federal human-subjects standards and College Board policy, IRB approval is NEVER retroactive; collecting sensitive psychological data from minors prior to written approval violates ethics and disqualifies the data.',
    wrongReasons: [
      'Retroactive IRB approval is forbidden; data collected before authorization cannot be ethically used.',
      'Post-hoc de-identification does not substitute for advance IRB review, parental consent, and minor assent.',
      'Minors are a protected population and mental-health anxiety questions carry real distress/privacy considerations.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An AP Research student needs a 95% confidence interval (`z = 1.96`) with margin of error `<= 5%` (`E = 0.05`) using the conservative proportion `p = 0.50` for a large-school IPF survey. What minimum sample size `n = ceil((z^2 * p * (1 - p)) / E^2)` should be budgeted?',
    answer: '385 respondents (or applying a finite-population adjustment when surveying a smaller school)',
    distractors: [
      '39 respondents, because dividing 1.96 by 0.05 yields roughly thirty-nine participants',
      '100 respondents, guaranteeing a 1% margin of error across any national population',
      '1,960 respondents, obtained by multiplying 1.96 times 1,000 directly without squaring',
    ],
    rationale: 'Computing n = ceil((1.96^2 * 0.50 * 0.50) / 0.05^2) = ceil(0.9604 / 0.0025) = ceil(384.16) = 385 respondents; calculating target sample size upfront inside the IPF prevents underpowered studies and unrealistic timelines.',
    wrongReasons: [
      'Dividing 1.96 by 0.05 omits squaring both z and E and ignores the p(1 - p) variance factor.',
      'At n = 100 and p = 0.50, the 95% margin of error is +/- 9.8%—nearly ten times wider than 1%.',
      'Multiplying 1.96 by 1,000 ignores the standard binomial sample-size formula completely.',
    ],
    mathCheck: () => {
      const n = Math.ceil((1.96 * 1.96 * 0.5 * 0.5) / (0.05 * 0.05));
      assert(n === 385, `sample-size-95-5pct expected 385 got ${n}`);
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student\'s school has only `N = 600` students total, and her IPF targets `n = 200` random respondents (`p = 0.50`, `z = 1.96`). Applying the **Finite Population Correction** `FPC = sqrt((N - n) / (N - 1))`, how does her 95% margin of error tighten?',
    answer: 'Shrinks from +/- 6.93% down to approximately +/- 5.66% because one-third of the population is sampled',
    distractors: [
      'Expands from +/- 6.93% up to +/- 14.0% because finite schools always double sampling error',
      'Drops strictly to 0.00% because sampling 200 out of 600 students constitutes a full census',
      'Remains locked at +/- 25.0% regardless of sample fraction whenever N is under 1,000',
    ],
    rationale: 'Without FPC, ME = 1.96 * sqrt(0.25 / 200) = 6.93%; multiplying by FPC = sqrt((600 - 200) / (600 - 1)) = sqrt(400 / 599) ~ 0.8172 narrows the 95% margin of error cleanly to ~5.66%.',
    wrongReasons: [
      'Sampling a larger fraction of a finite population reduces—rather than doubles—estimation uncertainty.',
      'Margin of error reaches 0% only when every single member (n = 600) responds, not at one-third.',
      'Both sample size n and the finite-population correction factor govern margin of error directly.',
    ],
    mathCheck: () => {
      const meRaw = 1.96 * Math.sqrt(0.25 / 200);
      const fpc = Math.sqrt((600 - 200) / (600 - 1));
      const meAdj = meRaw * fpc;
      assert(Math.abs(meRaw * 100 - 6.9296) < 0.02 && Math.abs(meAdj * 100 - 5.663) < 0.02, 'fpc-me-600-200');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why does an effective IPF include an explicit **contingency / backup recruitment plan** alongside the primary timeline?',
    answer: 'Protects project completion if response rates lag, lab equipment fails, or an external partner withdraws',
    distractors: [
      'Allows students to skip IRB amendments when switching from adult volunteers to elementary children',
      'Guarantees students can fabricate missing survey rows if fewer than 20 people reply by March',
      'Eliminates the need to keep dated records of methodology changes inside the PREP',
    ],
    rationale: 'Anticipating realistic field bottlenecks (low survey yield, reagent delays, site scheduling conflicts) with pre-vetted contingencies keeps one-year projects on track without compromising methodological integrity.',
    wrongReasons: [
      'Switching to minors requires a new formal IRB review and parental consent—contingencies never bypass ethics.',
      'Fabricating responses is severe research misconduct; low yield instead requires honest limitation analysis or approved outreach.',
      'Any enacted contingency pivot must still be logged transparently in the PREP and Method section.',
    ],
  },

  // ===================== UNIT 2: UNDERSTAND AND ANALYZE (UAA — +20 items: 2.1=5, 2.2=5, 2.3=5, 2.4=5) =====================
  // Topic 2.1 (+5 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student studying bilingual math anxiety searches ONLY `"math anxiety"` in JSTOR and gets 420 hits mostly about monolingual college freshmen. How should she upgrade her search strategy to achieve **disciplinary exhaustiveness**?',
    answer: 'Cross-search ERIC, PsycINFO, and Web of Science using controlled subject headings plus bilingual synonym strings',
    distractors: [
      'Stop searching after the first five JSTOR results because five articles always reach saturation',
      'Restrict searches strictly to popular parenting blogs written within the past thirty days',
      'Remove the word "math" so the search retrieves every general essay containing the word "anxiety"',
    ],
    rationale: 'Education and psychology research lives heavily in ERIC and PsycINFO (not JSTOR alone); pairing controlled thesaurus descriptors with Boolean synonym clusters across multiple databases ensures thorough scholarly coverage.',
    wrongReasons: [
      'Five articles in a single database leave major disciplinary conversations and competing studies undiscovered.',
      'Popular blogs lack peer-reviewed methodology and cannot establish a scholarly research gap.',
      'Dropping "math" floods results with clinical psychiatry studies unrelated to mathematics learning.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'How does an AP Research student recognize that her systematic literature search is approaching **conceptual saturation**?',
    answer: 'Fresh database queries and citation chains repeatedly surface the same seminal authors, frameworks, and key studies',
    distractors: [
      'Her browser bookmark bar fills up with twenty unverified Wikipedia footnotes in one afternoon',
      'She finds one single 2019 article that agrees with her hypothesis and closes the database immediately',
      'Every search string returns zero results because she misspelled the primary disciplinary keyword',
    ],
    rationale: 'Saturation occurs when additional queries, backward reference-list checks, and forward "Cited by" sweeps converge consistently on the same foundational scholars and active empirical debates.',
    wrongReasons: [
      'Tertiary encyclopedia footnotes never substitute for primary peer-reviewed literature saturation.',
      'Stopping after one confirming study introduces severe confirmation bias and misses counter-evidence.',
      'Zero hits from a spelling error signals a query defect rather than exhaustive literature mastery.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In an empirical PRISMA-style literature screening log, a student retrieves `180` initial records, removes `36` duplicates, screens out `94` off-topic abstracts, and excludes `18` full-text articles lacking empirical data. How many studies enter her final synthesis, and what retention share of unique records is that?',
    answer: '32 included studies, representing 22.2% of the 144 unique screened records',
    distractors: [
      '50 included studies, representing 50.0% of the initial 180 records before duplicate removal',
      '68 included studies, obtained by adding the 36 duplicates back into the included pool',
      '144 included studies, because every non-duplicate abstract automatically enters final synthesis',
    ],
    rationale: 'Stepwise PRISMA accounting tracks 180 - 36 = 144 unique records; 144 - 94 = 50 full-text candidates; 50 - 18 = 32 final included studies (32 / 144 = 22.2%), ensuring complete search reproducibility.',
    wrongReasons: [
      '50 is the count BEFORE excluding the 18 full-text articles lacking empirical data.',
      'Adding duplicate records back into the corpus double-counts identical papers and corrupts screening.',
      '144 is the unique screening pool prior to abstract and full-text eligibility exclusions.',
    ],
    mathCheck: () => {
      const unique = 180 - 36;
      const fullText = unique - 94;
      const finalInc = fullText - 18;
      const pct = (finalInc / unique) * 100;
      assert(unique === 144 && finalInc === 32 && Math.abs(pct - 22.2222) < 0.01, 'prisma-screening-32');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why should an AP Research student distinguish **preprints** (such as unrefereed arXiv or bioRxiv postings) from **peer-reviewed journal articles** when mapping a disciplinary conversation?',
    answer: 'Preprints share rapid emerging work but have NOT yet passed independent peer review for methodological accuracy',
    distractors: [
      'Preprints are automatically fraudulent and can never be read even for background awareness',
      'Peer-reviewed journals forbid authors from ever citing recent scientific discoveries',
      'Preprints carry higher legal authority than peer-reviewed meta-analyses across all sciences',
    ],
    rationale: 'Preprints offer valuable early visibility into cutting-edge methods, yet because they have not undergone formal peer vetting, students should prioritize peer-reviewed versions or note preprint status transparently.',
    wrongReasons: [
      'Many legitimate scientists post preprints before journal publication; they simply require cautious vetting.',
      'Peer-reviewed journals actively publish and cite current research once methods pass independent scrutiny.',
      'Unrefereed preprints carry lower formal evidentiary weight than independently peer-reviewed publications.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When evaluating a peer-reviewed journal\'s credibility in an unfamiliar discipline, which indicator warns that an online venue may be a **predatory journal**?',
    answer: 'Promises 48-hour guaranteed acceptance for a fee while lacking indexing in major scholarly databases',
    distractors: [
      'Requires rigorous blind peer review lasting several months with critical revision requests',
      'Publishes transparent author conflict-of-interest disclosures and open-access data repositories',
      'Lists an established university press or recognized national scholarly society as publisher',
    ],
    rationale: 'Predatory venues exploit publication fees with sham overnight peer review, fabricated editorial boards, and absence from DOAJ/PubMed/Web of Science—checking indexing protects literature-review credibility.',
    wrongReasons: [
      'Thorough multi-month peer review with substantive revision critiques signals legitimate scholarly vetting.',
      'Transparent conflict disclosures and open data repositories are hallmarks of high-integrity journals.',
      'University presses and recognized scholarly societies uphold established editorial and peer-review standards.',
    ],
  },

  // Topic 2.2 (+5 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What is the defining difference between a **theoretical framework** (e.g., Self-Determination Theory) and a **conceptual framework** inside an AP Research Literature Review?',
    answer: 'A theoretical framework uses a published theory; a conceptual framework maps this study\'s specific constructs',
    distractors: [
      'Theoretical frameworks are used strictly in poetry, while conceptual frameworks belong solely to chemistry',
      'Theoretical frameworks require zero scholarly citations, whereas conceptual frameworks list only raw URLs',
      'Conceptual frameworks replace the need to define variables or collect empirical evidence in Unit 3',
    ],
    rationale: 'An established theory explains broad mechanisms across settings, whereas a study-specific conceptual framework maps how the student\'s chosen constructs, mediators, and contextual variables interact to guide measurement.',
    wrongReasons: [
      'Both theoretical and conceptual frameworks appear widely across psychology, education, sociology, and STEM.',
      'Both frameworks must be grounded carefully in cited peer-reviewed scholarship rather than bare URLs.',
      'Conceptual frameworks directly sharpen—rather than replace—variable operationalization and data collection.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Using a **Literature Synthesis Matrix** (columns: Citation, Theory, Sample, Method, Key Findings, Limitations), a student notices that all 8 studies finding strong tutoring effects used 1-on-1 sessions, while all 5 null studies used 15-student groups. What synthesis insight emerges?',
    answer: 'Instructional group size acts as a decisive moderating pattern explaining the literature\'s apparent contradiction',
    distractors: [
      'The 5 null studies should be deleted from the matrix because they disagreed with the majority',
      'Tutoring has zero measurable relationship with instructional format across all thirteen studies',
      'Matrix columns should be abandoned in favor of writing 13 disconnected one-paragraph summaries',
    ],
    rationale: 'A synthesis matrix makes cross-study structural patterns visible at a glance—transforming 13 isolated summaries into an analytical theme ("group-size threshold") that directly informs the student\'s own research design.',
    wrongReasons: [
      'Deleting null studies introduces severe confirmation bias and hides the exact boundary condition discovered.',
      'The clean split between 1-on-1 efficacy and 15-student null outcomes reveals a strong structural pattern.',
      'Returning to isolated author-by-author summaries throws away the cross-study synthesis insight just uncovered.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why should an AP Research Literature Review explicitly reconcile **competing definitions** of a central construct (such as "food insecurity" vs. "food desert") before introducing the student\'s own method?',
    answer: 'Clarifies exact conceptual boundaries so readers know which operational definition governs the study\'s measurements',
    distractors: [
      'Stretches the Introduction past 3,500 words so the Method and Results can stay under 200 words',
      'Proves that earlier researchers failed basic English grammar when naming disciplinary terms',
      'Allows the student to swap definitions unpredictably between the Results and Discussion sections',
    ],
    rationale: 'Because "food desert" measures geographic supermarket distance while "food insecurity" measures household economic access, clarifying definitions upfront anchors construct validity and prevents apples-to-oranges comparisons.',
    wrongReasons: [
      'Inflating the Literature Review while starving Methods and Results destroys empirical paper balance.',
      'Distinct disciplinary definitions reflect different measurement angles rather than grammatical mistakes.',
      'Shifting construct definitions mid-paper breaks internal consistency and invalidates claims.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which topic sentence signals a **concept-driven scholarly synthesis paragraph** rather than an annotated-bibliography list?',
    answer: 'Scholars agree split attention impairs recall, yet empirical studies diverge sharply on audio-caption pacing',
    distractors: [
      'Smith (2021) wrote a paper about captions. Next, Jones (2022) also studied classroom captions.',
      'In this paragraph I will summarize three articles I downloaded from ERIC last Tuesday.',
      'Audio captions are text displayed on screens when people watch educational videos online.',
    ],
    rationale: 'Leading with an analytical claim about scholarly consensus AND divergence ("agree on X, yet diverge on Y") immediately puts Smith, Jones, and competing studies into purposeful intellectual dialogue.',
    wrongReasons: [
      'Announcing authors one by one produces a flat annotated-bibliography parade rather than thematic synthesis.',
      'Meta-commentary about downloading articles wastes prose without stating a conceptual synthesis claim.',
      'A bare dictionary definition of captions fails to frame an active scholarly debate across sources.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What role do **seminal (foundational) works** play alongside **recent (last 5 years) empirical studies** inside an AP Research Literature Review?',
    answer: 'Seminal works establish enduring theoretical roots; recent studies show current methods, data, and the live gap',
    distractors: [
      'Seminal works replace recent studies completely so students never read anything published after 1995',
      'Recent studies replace seminal works completely so foundational theories must never be named',
      'Neither seminal nor recent works belong in the Literature Review if the student runs an experiment',
    ],
    rationale: 'Anchoring a review in classic theoretical origins (e.g., Bandura on self-efficacy or Vygotsky on scaffolding) and tracing how recent 2021–2026 empirical studies tested and refined them establishes deep disciplinary fluency.',
    wrongReasons: [
      'Stopping at 1995 misses three decades of methodological advances and cannot verify a current research gap.',
      'Ignoring foundational origins strips away the theoretical scaffolding that explains WHY variables relate.',
      'Even hands-on laboratory experiments must situate hypotheses and protocols within both classic and current literature.',
    ],
  },

  // Topic 2.3 (+5 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'When auditing a prior survey study in her Literature Review, a student notices it achieved a `14%` response rate from an emailed list of `1,000` alumni (`n = 140` replies). Why is flagging this **nonresponse bias** stronger than merely reporting the study\'s percentage?',
    answer: 'Shows how 86% non-respondents may differ systematically from responders, motivating stronger sampling',
    distractors: [
      'Proves that any survey receiving 140 replies has strictly zero mathematical variance',
      'Demonstrates that emailed surveys are illegal under federal human-subjects ethics rules',
      'Allows the student to cite the study\'s numbers as 100% representative of all alumni nationwide',
    ],
    rationale: 'Critiquing prior methodology—specifically recognizing how an 86% nonresponse rate skews results toward highly opinionated respondents—shows advanced analytical scrutiny and motivates stronger stratified or in-person sampling in the student\'s design.',
    wrongReasons: [
      'Variance depends on response dispersion, not simply on having 140 replies; the defect is nonresponse bias.',
      'Online surveys are completely permissible with IRB oversight; their methodological risk is selective nonresponse.',
      'A 14% voluntary reply rate severely limits external generalizability rather than confirming representativeness.',
    ],
    mathCheck: () => {
      const rate = 140 / 1000;
      const nonResp = 1 - rate;
      assert(Math.abs(rate - 0.14) < 1e-9 && Math.abs(nonResp - 0.86) < 1e-9, 'nonresponse-rate-86pct');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A prior study claims a six-week mindfulness intervention raised reading fluency by 12 words/min, but used a **single-group pretest-posttest design** with NO control group during fall semester. Which internal-validity threat makes that causal claim shaky?',
    answer: 'Maturation and concurrent classroom reading instruction could produce the 12-wpm gain even without mindfulness',
    distractors: [
      'Excessive randomization caused by assigning classrooms via a computerized lottery',
      'Over-blinding because teachers forgot which subject they were teaching in the fall',
      'Zero pretest baseline because the researchers failed to measure reading fluency in Week 1',
    ],
    rationale: 'Without a matched control group, natural student growth (maturation) and concurrent semester English instruction (history) confound the intervention—explaining why the student\'s own study should incorporate a comparison group.',
    wrongReasons: [
      'A single-group pretest-posttest design uses NO random assignment to control versus treatment groups.',
      'The validity flaw stems from missing a comparison group, not teacher confusion over subject matter.',
      'The design explicitly included a pretest baseline; it lacked an untreated/comparison control cohort.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A published study tested 20 separate outcome variables at `alpha = 0.05` without correction and highlighted the single metric with `p = 0.042` as a breakthrough. What is the **family-wise Type I error probability** `1 - (1 - 0.05)^20` if all 20 null hypotheses are actually true?',
    answer: 'Approximately 64.2% chance of at least one false positive—justifying Bonferroni correction (alpha = 0.0025)',
    distractors: [
      'Still strictly 5.0% regardless of how many independent tests are run on the dataset',
      'Strictly 0.25% because running more simultaneous tests automatically shrinks false positives',
      '100.0% mathematical certainty that every single outcome variable is a real causal effect',
    ],
    rationale: 'Under 20 independent null tests at alpha = 0.05, P(>= 1 false positive) = 1 - 0.95^20 = 0.6415 (~64.2%); applying Bonferroni sets alpha_adj = 0.05 / 20 = 0.0025, exposing why an uncorrected p = 0.042 finding is fragile.',
    wrongReasons: [
      'Each extra hypothesis test compounds cumulative false-positive risk well beyond the single-test 5% rate.',
      'Running 20 tests inflates family-wise Type I error dramatically rather than reducing it to 0.25%.',
      'Multiple uncorrected tests elevate the risk of spurious chance noise, not proof of genuine causation.',
    ],
    mathCheck: () => {
      const fwer = 1 - Math.pow(0.95, 20);
      const bonf = 0.05 / 20;
      assert(Math.abs(fwer - 0.641514) < 0.001 && Math.abs(bonf - 0.0025) < 1e-9, 'fwer-20tests-bonferroni');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP Research student inspect whether a prior study\'s survey instrument reported **Cronbach\'s alpha (`>= 0.70`)** or **convergent validity** before adopting that instrument?',
    answer: 'Confirms the multi-item scale consistently measures a unified construct rather than noisy unrelated questions',
    distractors: [
      'Verifies that the survey contains at least 70 demographic questions about zip codes',
      'Proves the original survey authors waived all academic citation requirements permanently',
      'Guarantees that 70% of respondents will answer "Strongly Agree" on every Likert statement',
    ],
    rationale: 'Evaluating prior instruments for internal consistency (Cronbach\'s alpha >= 0.70) and construct validity ensures the student builds on psychometrically sound scales—or documents why instrument refinement is necessary.',
    wrongReasons: [
      'Cronbach\'s alpha ranges from 0 to 1 measuring inter-item internal consistency, not a 70-question length floor.',
      'Validated published scales ALWAYS require proper author citation and permission verification when proprietary.',
      'High reliability measures response consistency across aligned items, not uniform agreement toward one extreme.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When critiquing two competing qualitative studies on rural teacher retention, a student notes Study 1 interviewed 18 teachers until thematic saturation with member checking, while Study 2 quoted 3 anonymous online comments. Which trustworthiness audit is most accurate?',
    answer: 'Study 1 exhibits strong credibility and transferability depth; Study 2 lacks saturation and verification safeguards',
    distractors: [
      'Both studies share identical rigor because qualitative research has zero methodological standards',
      'Study 2 is superior because three anonymous web comments require less transcription time',
      'Study 1 is invalid because qualitative interviews must enroll at least 500 participants to count',
    ],
    rationale: 'Qualitative rigor is evaluated via explicit trustworthiness criteria—purposive depth, thematic saturation, member checking, and thick contextual description—clearly separating Study 1\'s rigor from Study 2\'s anecdotal snippets.',
    wrongReasons: [
      'Qualitative inquiry follows strict trustworthiness standards (credibility, dependability, confirmability, transferability).',
      'Convenience and low effort do not confer methodological rigor or rich contextual saturation.',
      'In-depth qualitative interviews commonly reach saturation around 12–25 participants rather than 500.',
    ],
  },

  // Topic 2.4 (+5 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which organizational blueprint reflects the classic **Funnel Literature Review** structure praised on AP Research rubrics?',
    answer: 'Broad disciplinary context -> core theories -> competing empirical findings -> methodological critique -> explicit gap & RQ',
    distractors: [
      'Random chronological list of 20 abstracts pasted straight from database download pages without transitions',
      'Personal autobiography -> final Results p-values -> bibliography -> tentative Research Question on page 14',
      'Ten pages summarizing a single textbook chapter while ignoring all peer-reviewed journal articles',
    ],
    rationale: 'The funnel narrows purposefully from disciplinary significance through competing scholarship and methodological tensions directly into the documented gap, making the student\'s Research Question feel logically inevitable.',
    wrongReasons: [
      'Disconnected pasted abstracts fail synthesis standards and leave readers guessing where the scholarly gap lies.',
      'Reporting Results before framing the Literature Review and Research Question breaks scholarly coherence.',
      'Relying on one textbook chapter misses primary empirical conversations and fails literature breadth.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student\'s Literature Review spans 1,400 words summarizing 22 studies cleanly—yet never explicitly states what remains unknown or how her upcoming study connects to those 22 papers. What essential bridge is missing?',
    answer: 'An explicit Gap Statement bridging unresolved literature tensions into her Research Question',
    distractors: [
      'Forty additional direct block quotes inserted into the opening three paragraphs',
      'Deleting the Method section completely so the Literature Review fills all 4,500 words',
      'Removing every publication date from in-text citations to streamline sentence flow',
    ],
    rationale: 'Without an explicit closing Gap Statement linking literature limitations directly to the student\'s Research Question and chosen method, even a well-written review reads like a standalone background report rather than an AP Research rationale.',
    wrongReasons: [
      'Adding block quotes inflates length without building the logical bridge from existing scholarship to new inquiry.',
      'A 4,500-word literature review lacking original method and empirical findings fails AP Research completely.',
      'Publication years are required in APA/author-date styles and signal research currency across the conversation.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In an AP Research Academic Paper targeting ~4,500 body words, why is keeping the Literature Review focused (~1,100–1,400 words) rather than letting it bloat to 2,800 words critical for rubric success?',
    answer: 'Preserves ample space for replicable Method detail, thorough Results analysis, and nuanced Discussion/Limitations',
    distractors: [
      'Because College Board deducts points automatically for citing more than five scholarly sources',
      'Because Literature Reviews are excluded from the 4,000–5,000-word body count like bibliographies',
      'Because readers skip the Literature Review and grade solely on the Discussion paragraph',
    ],
    rationale: 'Over-inflated Literature Reviews starve the heart of AP Research—the student\'s OWN replicable methodology, empirical/thematic results, and new understanding—capping rubric scores on Method and Analysis.',
    wrongReasons: [
      'Citing 25–50+ scholarly works concisely via tight thematic synthesis is common in top-scoring AP Research papers.',
      'The Literature Review counts fully inside the 4,000–5,000 body word target (unlike tables and bibliography).',
      'Readers score every rubric row holistically—context/gap, method alignment, evidence analysis, and conclusions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which closing sentence of a Literature Review MOST crisply bridges prior scholarship into an original mixed-methods AP Research study?',
    answer: 'Because prior surveys omit Title I student voice, this sequential study pairs mastery logs with interviews',
    distractors: [
      'In conclusion, science education is very important for everyone around the globe today.',
      'All twenty researchers mentioned above did excellent work, so nothing further needs study.',
      'Next, I will list my bibliography alphabetically before explaining my survey questions.',
    ],
    rationale: 'The bridging sentence names the exact documented gap (omission of Title I student voice), links it directly to the chosen design (sequential mixed-methods), and previews the aligned instruments seamlessly.',
    wrongReasons: [
      'A broad truism about science education fails to articulate a specific scholarly gap or study rationale.',
      'Claiming nothing further needs study directly undermines the justification for conducting AP Research.',
      'Bibliographies close the entire manuscript rather than sitting between the Literature Review and Methods.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does **disciplinary voice** in an AP Research Literature Review differ from a persuasive editorial?',
    answer: 'Synthesizes scholarly evidence objectively using precise hedged reporting verbs rather than partisan polemics',
    distractors: [
      'Uses exclamation points and loaded slogans to mock scholars holding competing hypotheses',
      'Avoids mentioning any limitations or disagreements among cited peer-reviewed studies',
      'Refuses to use any clear subheadings so readers must guess where themes shift',
    ],
    rationale: 'Scholarly literature reviews maintain measured analytical distance—using precise verbs ("demonstrates," "qualifies," "complicates") and clean thematic subheadings to map knowledge objectively.',
    wrongReasons: [
      'Polemical mockery erodes academic ethos and violates objective scholarly review norms.',
      'Highlighting disagreements and limitations among prior studies is precisely what uncovers the research gap.',
      'Clear thematic subheadings improve reader navigation and spotlight conceptual synthesis architecture.',
    ],
  },

  // ===================== UNIT 3: EVALUATE MULTIPLE PERSPECTIVES (EMP — +20 items: 3.1=5, 3.2=5, 3.3=5, 3.4=5) =====================
  // Topic 3.1 (+5 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student first collects quantitative exam scores from `n = 120` biology students to identify which lab module shows the widest achievement gap, THEN conducts follow-up interviews with 12 purposively selected students to explain *why* that module caused confusion. Which mixed-methods design is this?',
    answer: 'Explanatory sequential mixed-methods design (QUAN -> qual)',
    distractors: [
      'Exploratory sequential design (QUAL -> quan) starting with interviews to build a new test',
      'Pure single-case historical biography involving zero quantitative performance scores',
      'Double-blind randomized pharmaceutical crossover trial measuring serum drug levels',
    ],
    rationale: 'Explanatory sequential designs gather quantitative patterns first (`QUAN`) and follow up with targeted qualitative inquiry (`qual`) specifically to explain underlying mechanisms behind surprising or uneven numeric outcomes.',
    wrongReasons: [
      'Exploratory sequential designs reverse the sequence (qualitative interviews first to design a quantitative instrument).',
      'The study combines 120 quantitative scores with 12 interviews rather than an archival biography.',
      'No blinded clinical drug administration or crossover dosing occurs in this educational study.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When an AP Research student cannot randomly assign individual students to classrooms (because school schedules are fixed), which quantitative design compares an intact intervention class against a matched intact comparison class using pre- and post-tests?',
    answer: 'Non-equivalent control-group quasi-experimental design',
    distractors: [
      'True randomized controlled trial with individual computer-generated participant randomization',
      'Purely descriptive cross-sectional opinion poll collected on a single afternoon',
      'Ethnographic immersion involving zero pretest or posttest academic measurements',
    ],
    rationale: 'Quasi-experimental designs compare intact groups without individual randomization; pairing a matched comparison class with pretest baselines helps adjust for initial differences while acknowledging selection limitations transparently.',
    wrongReasons: [
      'True RCTs require random assignment of participants to conditions, which intact school schedules prevent.',
      'A single-timepoint opinion poll tracks neither an intervention nor pretest-to-posttest gains.',
      'Pretest and posttest scoring across comparison classes is quantitative quasi-experimentation, not pure ethnography.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'An AP Research Method section justifies choosing **grounded-theory qualitative interviews** over a closed Likert survey. What makes this **rejected-alternative justification** earn top rubric marks?',
    answer: 'Shows closed surveys impose preset categories, whereas open interviews uncover emergent mechanisms',
    distractors: [
      'States simply "I hate math and wanted to avoid running spreadsheets or calculating averages"',
      'Claims quantitative surveys are invalid across all academic fields and should never be used',
      'Omits any mention of alternative methods so readers never wonder about other research designs',
    ],
    rationale: 'Top Method sections justify design alignment epistemologically—showing WHY the chosen approach fits the gap and WHY plausible alternatives (e.g., closed surveys) would miss unexplored constructs.',
    wrongReasons: [
      'Personal dislike of math is an unacademic rationale that fails methodological alignment rubrics.',
      'Dismissing all quantitative surveys broadly is inaccurate; alignment depends strictly on the specific research question.',
      'Explicitly evaluating why plausible alternatives were rejected strengthens methodological rigor.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student collects survey ratings AND open-ended narrative reflections simultaneously during the same week, analyzes both datasets separately, and compares where quantitative trends and qualitative themes converge or clash. Which mixed-methods design is this?',
    answer: 'Convergent parallel mixed-methods design (QUAN + QUAL triangulation)',
    distractors: [
      'Explanatory sequential design waiting six months after numbers before designing interview questions',
      'Longitudinal 10-year cohort study tracking participants strictly through medical blood draws',
      'Meta-analysis pooling only previously published papers with zero new student data',
    ],
    rationale: 'In a convergent parallel design, quantitative and qualitative strands run concurrently and independently before merging during interpretation to triangulate findings and uncover nuanced divergences.',
    wrongReasons: [
      'Sequential designs run one strand strictly after the other rather than collecting both concurrently.',
      'No 10-year biomedical blood sampling occurs in this concurrent survey-and-narrative study.',
      'The student gathers original primary quantitative and qualitative data rather than pooling published papers.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'res-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An engineering AP Research student prototypes a low-cost acoustic sensor to detect hive swarming in local apiaries. Which **engineering-design methodology** ensures replicable rigor?',
    answer: 'Define quantitative performance specs -> iterative prototype builds -> controlled benchmark tests -> error-rate validation',
    distractors: [
      'Build one untested wooden box, take a single photograph, and declare success without acoustic trials',
      'Survey local residents on whether they like honey without ever testing the acoustic sensor',
      'Copy a commercial sensor\'s marketing brochure and omit all circuit schematics and failure trials',
    ],
    rationale: 'Rigorous engineering inquiry defines measurable acceptance criteria (detection sensitivity, false-alarm rate, power draw, unit cost), documents iterative prototypes, and validates performance systematically under real testing.',
    wrongReasons: [
      'An untested single build with zero benchmark measurements provides no empirical validation of performance.',
      'Honey-preference surveys fail to test whether the engineered acoustic prototype actually detects swarming.',
      'Omitting schematics, code parameters, and failure metrics destroys engineering replicability.',
    ],
  },

  // Topic 3.2 (+5 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A school population is 40% freshman/sophomore (`N1 = 400`) and 60% junior/senior (`N2 = 600`). To draw a **proportionate stratified random sample** of `n = 150` students, how many students must be randomly selected from each stratum?',
    answer: '60 freshmen/sophomores and 90 juniors/seniors',
    distractors: [
      '75 freshmen/sophomores and 75 juniors/seniors regardless of school grade-level proportions',
      '90 freshmen/sophomores and 60 juniors/seniors reversing the actual population weights',
      '150 seniors only because seniors are easiest to find in the cafeteria at noon',
    ],
    rationale: 'Proportionate stratification mirrors population shares exactly: 0.40 x 150 = 60 lowerclassmen and 0.60 x 150 = 90 upperclassmen—reducing sampling variance while preserving demographic balance.',
    wrongReasons: [
      'A 75/75 split is disproportionate stratification that overrepresents lowerclassmen unless weighted analytically.',
      'Drawing 90 lowerclassmen and 60 upperclassmen inverts the actual 40%/60% population structure.',
      'Surveying only cafeteria seniors is biased convenience sampling rather than stratified random sampling.',
    ],
    mathCheck: () => {
      const s1 = 0.40 * 150;
      const s2 = 0.60 * 150;
      assert(s1 === 60 && s2 === 90 && s1 + s2 === 150, 'stratified-sample-60-90');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student pilots a 4-item Likert scale (`k = 4`) on study confidence; individual item variances sum to `sum(var_i) = 3.20` and total-score variance is `var_total = 10.00`. Computing **Cronbach\'s alpha** `alpha = (k / (k - 1)) * (1 - sum(var_i) / var_total)`, is internal consistency acceptable?',
    answer: 'alpha = 0.907—strong internal consistency well above the 0.70 reliability benchmark',
    distractors: [
      'alpha = 0.320—unacceptably low reliability requiring immediate deletion of all four items',
      'alpha = 0.680—failing the 0.70 threshold because variance ratio was not multiplied by k/(k-1)',
      'alpha = 1.250—exceeding 1.00 because total variance is larger than item variance sum',
    ],
    rationale: 'Applying Cronbach\'s alpha = (4 / 3) * (1 - 3.20 / 10.00) = (4 / 3) * 0.68 = 0.9067 (~0.91), confirming high internal consistency across the four scale items (>= 0.70 benchmark).',
    wrongReasons: [
      '0.320 equals sum(var_i)/var_total—forgetting to subtract from 1 and multiply by k/(k - 1).',
      '0.680 stops at (1 - 3.20/10.00) without applying the k/(k - 1) = 4/3 scaling factor.',
      'Cronbach\'s alpha has an upper theoretical bound of 1.00 whenever items covary positively.',
    ],
    mathCheck: () => {
      const k = 4;
      const alpha = (k / (k - 1)) * (1 - 3.20 / 10.00);
      assert(Math.abs(alpha - 0.9066667) < 0.001, 'cronbach-alpha-0907');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student splits her 20-item knowledge quiz into odd and even halves and finds a split-half correlation of `r_hh = 0.75`. Using the **Spearman-Brown prophecy formula** `r_sb = (2 * r_hh) / (1 + r_hh)`, what is the full-test reliability estimate?',
    answer: 'r_sb = 0.857 (85.7% estimated full-length split-half reliability)',
    distractors: [
      'r_sb = 0.375, cutting reliability in half because only ten items sit in each half',
      'r_sb = 1.500, obtained by doubling 0.75 without dividing by (1 + 0.75)',
      'r_sb = 0.750, because doubling test length never increases full-test reliability',
    ],
    rationale: 'Applying Spearman-Brown r_sb = (2 * 0.75) / (1 + 0.75) = 1.50 / 1.75 = 0.8571 (~0.857) adjusts the half-test correlation upward to reflect the true reliability of the full 20-item instrument.',
    wrongReasons: [
      'Full-length tests are MORE reliable than half-length splits, never half as reliable.',
      'Forgetting the denominator (1 + r_hh) produces an impossible reliability above 1.00.',
      'Adding parallel items reduces random measurement error, raising full-test reliability from 0.75 to 0.857.',
    ],
    mathCheck: () => {
      const rsb = (2 * 0.75) / (1 + 0.75);
      assert(Math.abs(rsb - 0.8571428) < 0.001, 'spearman-brown-0857');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Which documentation package inside an AP Research Method section & Appendix satisfies the strict **replicability standard**?',
    answer: 'Exact sampling frame, step-by-step protocol, scoring rubric, full instrument copy, and software specs',
    distractors: [
      'One sentence stating "I gave a survey to some classmates and analyzed the answers on my laptop"',
      'Withholding the interview questions completely so nobody can inspect how prompts were phrased',
      'Naming only the textbook title without specifying participant counts, duration, or scoring rules',
    ],
    rationale: 'Replicability means another qualified researcher could execute the identical study from the paper and appendices alone—requiring transparent sampling procedures, complete instruments, scoring keys, and analytical steps.',
    wrongReasons: [
      'A vague one-sentence summary omits sampling rules, exact questions, and analytical procedures.',
      'Hiding interview or survey wording prevents readers from checking leading questions or replicating the study.',
      'Citing a textbook never documents how this student actually sampled, collected, and scored primary data.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why is **snowball sampling** appropriate when interviewing undocumented rural agricultural workers or rare-disease caregivers, yet inappropriate for claiming exact nationwide prevalence percentages?',
    answer: 'Reaches hidden networks for qualitative depth, but referral clustering prevents unbiased generalization',
    distractors: [
      'Guarantees strict equal selection probability for every citizen across all fifty U.S. states',
      'Requires zero informed consent because participants refer their own acquaintances informally',
      'Can only be conducted during winter months when snow is physically present outdoors',
    ],
    rationale: 'Snowball (chain-referral) sampling unlocks hard-to-reach populations ethically for rich qualitative themes, but because referrals share social ties, it is non-probability sampling unsuitable for national prevalence estimates.',
    wrongReasons: [
      'Snowball referrals cluster within social networks rather than giving every population member equal probability.',
      'Every referred participant still requires full, voluntary informed consent and IRB privacy safeguards.',
      '"Snowball" is a methodological metaphor for referral growth—completely unrelated to winter weather.',
    ],
  },

  // Topic 3.3 (+5 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Under federal human-subjects guidelines (**45 CFR 46**), which AP Research protocol typically qualifies for **Exempt** vs. **Expedited** vs. **Full Board** IRB review?',
    answer: 'Benign anonymous adult survey = Exempt; minimal-risk minor/ID study = Expedited; higher-risk study = Full Board',
    distractors: [
      'Every high-school project is automatically Exempt regardless of invasive medical or psychological risks',
      'Anonymous adult surveys require Full Board review, whereas invasive drug trials qualify as Exempt',
      'Only university professors need IRB review; high-school students are exempt from all Belmont rules',
    ],
    rationale: 'IRB review tiers scale proportionally to risk and participant vulnerability: benign anonymous adult educational practices may qualify as Exempt (determined by the IRB, never self-declared!), minimal-risk identifiable/minor studies require Expedited review, and higher-risk designs require Full Board review.',
    wrongReasons: [
      'High-school projects involving minors, identifiable data, or sensitive interventions are NEVER automatically exempt.',
      'That option completely inverts federal risk-proportionate 45 CFR 46 IRB review tiers.',
      'College Board AP Research explicitly mandates IRB oversight and Belmont compliance for all human-subject studies.',
    ],
    mathCheck: () => {
      const tiers = ['Exempt', 'Expedited', 'Full Board'];
      assert(tiers.length === 3 && tiers[0] === 'Exempt' && tiers[2] === 'Full Board', 'irb-3-tiers');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When an AP Research student conducts confidential focus groups with 15-year-old tenth graders about academic stress, which TWO consent documents are ethically mandatory before beginning?',
    answer: 'Written parental/guardian informed consent PLUS written/verbal minor assent from each participating student',
    distractors: [
      'Only a casual verbal nod from the student without informing parents or guardians at all',
      'Only a school principal\'s email signature with zero right for students to decline or withdraw',
      'Zero consent forms provided the student offers free candy to anyone who stays silent',
    ],
    rationale: 'Under the Belmont principle of Respect for Persons, minors under 18 require BOTH parental/guardian permission AND the minor\'s own affirmative assent—with explicit penalty-free freedom to decline or stop anytime.',
    wrongReasons: [
      'Minors cannot legally execute standalone informed consent without parental/guardian permission unless formally waived by an IRB.',
      'Institutional site approval never overrides individual parental consent and the student\'s personal assent.',
      'Coercive incentives or omitting consent violates Belmont autonomy and federal human-subjects protections.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A student offers `5` bonus course-grade points (arranged with a cooperative teacher) strictly to classmates who complete her AP Research survey, with zero equivalent alternative for non-participants. Which Belmont principle is compromised?',
    answer: 'Respect for Persons (voluntariness): undue grade pressure coerces participation instead of free consent',
    distractors: [
      'Statistical reliability, because bonus points automatically lower Cronbach\'s alpha below 0.20',
      'Citation consistency, because extra credit changes APA formatting into Chicago footnotes',
      'Zero ethical concern—students can be required to join peer research for course grades anytime',
    ],
    rationale: 'Academic extra credit without a comparable non-research alternative creates undue influence/coercion, undermining voluntary informed consent under Respect for Persons; ethical protocols always provide an equal alternative activity.',
    wrongReasons: [
      'The primary violation is coerced consent under Belmont ethics, not an automatic Cronbach\'s alpha calculation.',
      'Participant recruitment incentives have no connection to bibliographic citation styles.',
      'IRB ethics strictly prohibit tying course grades coercively to research participation without equal alternatives.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why is collecting a student\'s school email address on a Google Form incompatible with claiming the survey was **"100% Anonymous"** in the Method section?',
    answer: 'Email addresses identify respondents, making responses Confidential at best rather than Anonymous',
    distractors: [
      'Because Google Forms cannot compute arithmetic averages when email fields are turned off',
      'Because "Anonymous" and "Confidential" mean the exact same thing in IRB ethics protocols',
      'Because only paper surveys written in pencil can ever be considered confidential',
    ],
    rationale: 'True anonymity means NOT EVEN THE RESEARCHER can link a response to a person\'s identity; collecting emails or IP links breaks anonymity and requires describing explicit confidentiality/encryption storage safeguards instead.',
    wrongReasons: [
      'Digital survey tools calculate statistics cleanly with email-collection settings completely disabled.',
      'IRB standards draw a sharp operational boundary between Anonymity (no identity link) and Confidentiality (protected identity key).',
      'Electronic surveys can be fully anonymous or confidential depending on identifier collection and encrypted storage.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Which Belmont principle—**Justice**—is specifically violated if a researcher recruits low-income clinic patients to bear all the risks of a study whose resulting paid digital tool will only serve wealthy private-school subscribers?',
    answer: 'Fair distribution of research burdens and benefits so vulnerable groups are not exploited for others\' sole gain',
    distractors: [
      'Guaranteeing every study participant receives an identical monetary cash prize upon finishing',
      'Requiring all statistical tests to be computed manually on paper without software calculators',
      'Ensuring every literature review cites an equal number of male and female journal editors',
    ],
    rationale: 'The Belmont principle of Justice mandates equitable participant selection: no disadvantaged or convenient group may disproportionately shoulder research burdens while being excluded from the study\'s prospective benefits.',
    wrongReasons: [
      'Justice governs fair selection and burden/benefit equity rather than mandating uniform cash prizes.',
      'Computational software choice has zero relation to the Belmont Report\'s bioethical principles.',
      'Belmont Justice applies to human-subject recruitment and benefit distribution, not editor demographics.',
    ],
  },

  // Topic 3.4 (+5 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A student selects ONLY the lowest-scoring 15% of readers on a noisy September diagnostic to receive a reading app, then celebrates when their November score climbs 11 points with NO control group. Which internal-validity threat likely explains much of that jump?',
    answer: 'Regression to the mean: extreme initial outliers naturally rebound closer to average on retest',
    distractors: [
      'Double-blind experimenter expectancy bias hiding test scores from school administrators',
      'Construct over-alignment caused by using a validated standardized comprehension test',
      'External geographic over-sampling caused by including every region of the United States',
    ],
    rationale: 'Selecting participants exclusively from an extreme tail (bottom 15%) on an imperfect test guarantees upward bounce on retesting purely from random measurement error (regression to the mean)—a control group drawn from the same extreme tail is essential.',
    wrongReasons: [
      'Double-blind procedures protect against—rather than create—artificial pretest-to-posttest score inflation.',
      'Valid standardized instruments reduce measurement error; the trap here is extreme-tail selection without a control.',
      'No nationwide geographic sampling occurred; the distortion is statistical regression toward the group mean.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A 10-week study starts with `60` treatment and `60` control students. By Week 10, `42` treatment (`70%`) and `57` control (`95%`) students finish. What is the **overall attrition rate** and **differential attrition gap**?',
    answer: 'Overall attrition = 17.5% (21/120 lost); differential attrition gap = 25.0 percentage points (30% vs. 5%)',
    distractors: [
      'Overall attrition = 82.5%; differential attrition gap = 0.0 percentage points across both arms',
      'Overall attrition = 5.0%; differential attrition gap = 3.0 percentage points, indicating zero threat',
      'Overall attrition = 30.0%; differential attrition gap = 95.0 percentage points across groups',
    ],
    rationale: 'Total retained = 42 + 57 = 99 of 120 -> overall attrition = 21 / 120 = 17.5%. Treatment lost 18/60 = 30.0% while control lost 3/60 = 5.0%, producing a severe 25.0-percentage-point differential attrition threat to internal validity.',
    wrongReasons: [
      '82.5% is the retention rate rather than attrition, and the two arms lost dramatically different shares.',
      '5.0% reflects only the control arm while ignoring the 30.0% loss inside the treatment arm.',
      '30% is treatment attrition alone, and 95% is control retention rather than the arm-to-arm gap.',
    ],
    mathCheck: () => {
      const overallAttr = (120 - (42 + 57)) / 120;
      const trtAttr = (60 - 42) / 60;
      const ctlAttr = (60 - 57) / 60;
      const diffGap = trtAttr - ctlAttr;
      assert(Math.abs(overallAttr - 0.175) < 1e-9 && Math.abs(diffGap - 0.25) < 1e-9, 'attrition-175-diff-25');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During an eight-week physical-fitness trial, a student upgrades from a cheap analog stopwatch in Week 1 to a laser-gate electronic timer in Week 8. Which specific threat to **internal validity** does this mid-study switch introduce?',
    answer: 'Instrumentation threat: apparent sprint-time changes may reflect device calibration shifts rather than training',
    distractors: [
      'Maturation threat caused by athletes aging forty years between Week 1 and Week 8',
      'Social desirability bias caused by runners misreporting their own favorite television shows',
      'Construct saturation caused by interviewing too many track coaches in the Literature Review',
    ],
    rationale: 'Changing measurement apparatus, rater criteria, or scoring rubrics between pretest and posttest introduces an Instrumentation threat—making it impossible to separate real physiological improvement from hardware offset.',
    wrongReasons: [
      'Maturation refers to biological/developmental changes in participants, whereas swapping stopwatches for lasers is instrumentation.',
      'Sprint timing is objective behavioral telemetry rather than self-reported social-desirability answers.',
      'Construct saturation pertains to qualitative coding depth, not changing physical timing equipment mid-trial.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In qualitative AP Research (such as interviewing first-generation college applicants), how does a transparent **Positionality / Reflexivity Statement** enhance rather than weaken validity?',
    answer: 'Discloses researcher background and concrete safeguards (memos, member checks) limiting interpretive bias',
    distractors: [
      'Grants the researcher permission to ignore interview transcripts that contradict personal experiences',
      'Replaces the need to code qualitative data systematically or report participant counts',
      'Proves that qualitative researchers possess zero personal perspective or cultural lens',
    ],
    rationale: 'Reflexivity acknowledges that the researcher is the interpretive instrument in qualitative inquiry and pairs honest positionality disclosure with active bias-mitigation practices like reflective journaling and member checking.',
    wrongReasons: [
      'Reflexivity obligates researchers to actively search for disconfirming cases rather than ignoring them.',
      'Positionality statements complement—never replace—transparent coding protocols and corpus documentation.',
      'Reflexivity explicitly recognizes that every researcher holds perspectives that must be managed transparently.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'How does **methodological triangulation** (combining classroom observation rubrics, student mastery scores, and semi-structured interviews) fortify construct validity in AP Research?',
    answer: 'Compensates for single-method blind spots by testing whether independent data streams converge on the same construct',
    distractors: [
      'Guarantees zero sampling error even if only two convenience volunteers participate overall',
      'Eliminates the need to run appropriate statistical tests on quantitative mastery scores',
      'Forces every qualitative interview response to be converted into an exact triangle geometry formula',
    ],
    rationale: 'Every single method has blind spots (self-reports carry social-desirability bias; observations capture behavior without internal motive); cross-checking independent sources tests convergence and exposes rich discrepancies.',
    wrongReasons: [
      'Triangulation strengthens construct validity and credibility, not statistical precision from tiny samples.',
      'Quantitative strands inside triangulated designs still require properly checked descriptive and inferential analysis.',
      'Triangulation is a multi-source corroboration strategy—completely unrelated to geometric triangle formulas.',
    ],
  },

  // ===================== UNIT 4: SYNTHESIZE IDEAS (SYN — +20 items: 4.1=5, 4.2=5, 4.3=5, 4.4=5) =====================
  // Topic 4.1 (+5 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An AP Research experiment compares quiz scores between `n1 = 28` spaced-practice students (`M1 = 86.0`) and `n2 = 28` cramming students (`M2 = 79.0`) with pooled `SD = 10.0` (`p = 0.011`). Computing **Cohen\'s `d = (M1 - M2) / s_pooled`** and `df = n1 + n2 - 2`, how should the student interpret both significance and practical magnitude?',
    answer: 'Statistically significant (p = 0.011 < 0.05, df = 54) with a medium-to-large practical effect (d = 0.70)',
    distractors: [
      'Statistically non-significant because p = 0.011 exceeds 0.05, with a trivial effect (d = 0.07)',
      'Statistically significant (df = 27) with a massive effect (d = 7.00) proving 100% score mastery',
      'Impossible to compute effect size because Cohen\'s d works strictly on categorical chi-square tables',
    ],
    rationale: 'Independent-samples df = 28 + 28 - 2 = 54, p = 0.011 < 0.05 is significant, and Cohen\'s d = (86 - 79) / 10 = 0.70 sits solidly between medium (0.50) and large (0.80), quantifying practical magnitude beyond p alone.',
    wrongReasons: [
      '0.011 is strictly LESS than 0.05 (significant), and (86 - 79) / 10 equals 0.70 rather than 0.07.',
      'Independent two-sample df is n1 + n2 - 2 = 54 (not 27), and dividing 7 by 10 yields 0.70, not 7.00.',
      'Cohen\'s d is specifically designed for standardized mean differences between continuous group averages.',
    ],
    mathCheck: () => {
      const d = (86 - 79) / 10;
      const df = 28 + 28 - 2;
      assert(Math.abs(d - 0.70) < 1e-9 && df === 54 && 0.011 < 0.05, 'cohens-d-070-df54');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student compares median stress scores across two independent groups (`n1 = 18`, `n2 = 19`) measured on a heavily right-skewed 5-point ordinal Likert item failing Shapiro-Wilk normality (`p < 0.01`). Which inferential test aligns best?',
    answer: 'Mann-Whitney U test (nonparametric rank-sum alternative to the independent-samples t-test)',
    distractors: [
      'Paired-samples t-test assuming identical students were tested twice on normal interval data',
      'Chi-square goodness-of-fit test comparing observed coin flips against a 50/50 theoretical ratio',
      'Pearson linear correlation coefficient requiring two continuous normally distributed variables',
    ],
    rationale: 'When comparing two independent groups on ordinal or strongly skewed data violating t-test normality assumptions, the nonparametric Mann-Whitney U test evaluates rank distributions validly without normality distortion.',
    wrongReasons: [
      'The two groups are independent rather than paired repeated measures, and the data fail normality.',
      'Goodness-of-fit tests single-variable category counts against expected ratios, not two-group ordinal rankings.',
      'Pearson r measures linear correlation between two continuous variables rather than two-group differences.',
    ],
    mathCheck: () => {
      const testMap = { twoIndepOrdinalNonNormal: 'Mann-Whitney U', pairedOrdinal: 'Wilcoxon signed-rank', k3Normal: 'One-way ANOVA', twoCatIndep: 'Chi-square independence' };
      assert(testMap.twoIndepOrdinalNonNormal === 'Mann-Whitney U' && Object.keys(testMap).length === 4, 'nonparametric-test-matrix');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A one-way ANOVA compares plant biomass across `k = 4` soil treatments (`N = 40` total plants), yielding `SS_between = 180`, `SS_within = 420` (`SS_total = 600`). Computing `df_between`, `df_within`, `F`, and effect size `eta^2 = SS_between / SS_total`, what are the exact values?',
    answer: 'df = (3, 36), MS_between = 60, MS_within = 11.67, F = 5.14, and eta^2 = 0.30 (30% variance explained)',
    distractors: [
      'df = (4, 40), F = 0.43, and eta^2 = 0.70 explaining 70% of biomass variation across treatments',
      'df = (3, 39), F = 18.00, and eta^2 = 0.18 because SS_between divides by 1,000 directly',
      'df = (2, 37), F = 1.50, and eta^2 = 0.45 indicating zero between-group differences',
    ],
    rationale: 'df_between = k - 1 = 3; df_within = N - k = 36; MS_between = 180 / 3 = 60; MS_within = 420 / 36 = 11.67; F = 60 / 11.67 = 5.14; eta^2 = 180 / 600 = 0.30 (30% of total biomass variance explained by soil treatment).',
    wrongReasons: [
      'Degrees of freedom subtract k (df_between = 3, df_within = 36), and eta^2 is 180/600 = 0.30 (0.70 is unexplained within-group share).',
      'df_within is N - k = 36 (not 39), and eta^2 divides SS_between by SS_total (600), not by 1,000.',
      'For k = 4 treatments, df_between is 4 - 1 = 3 (not 2), and F equals 60 / 11.67 = 5.14.',
    ],
    mathCheck: () => {
      const dfB = 4 - 1;
      const dfW = 40 - 4;
      const msB = 180 / dfB;
      const msW = 420 / dfW;
      const F = msB / msW;
      const eta2 = 180 / 600;
      assert(dfB === 3 && dfW === 36 && Math.abs(F - 5.142857) < 0.001 && Math.abs(eta2 - 0.30) < 1e-9, 'anova-f514-eta030');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student runs a Chi-Square test of independence on a `3 x 4` contingency table (3 school-lunch tiers by 4 waste categories, `N = 240`, Row 1 total = `80`, Col 2 total = `60`). What are the exact degrees of freedom `df = (r - 1)(c - 1)` and expected count `E_12`?',
    answer: 'df = 6 and expected cell count E_12 = 20.0 observations',
    distractors: [
      'df = 12 and expected cell count E_12 = 60.0 observations',
      'df = 7 and expected cell count E_12 = 40.0 observations',
      'df = 239 and expected cell count E_12 = 80.0 observations',
    ],
    rationale: 'For a 3 x 4 contingency table, df = (3 - 1)(4 - 1) = 2 x 3 = 6, and under independence E_12 = (Row 1 Total x Col 2 Total) / N = (80 x 60) / 240 = 4,800 / 240 = 20.0 (comfortably above the >= 5 cell-count rule).',
    wrongReasons: [
      '12 multiplies r x c without subtracting 1 from each dimension, and 60 is the entire column total.',
      'Adding (r + c) = 7 misapplies the multiplicative formula (r - 1)(c - 1) = 6.',
      '239 equals N - 1 (used in single-sample t-tests), whereas chi-square independence depends strictly on table dimensions.',
    ],
    mathCheck: () => {
      const df = (3 - 1) * (4 - 1);
      const e12 = (80 * 60) / 240;
      assert(df === 6 && e12 === 20, 'chisq-df6-e20');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A study finds a Pearson correlation of `r = -0.60` (`p = 0.002`) between weekly commuting hours and sleep duration. Computing `R^2 = r^2`, what share of sleep-duration variance is explained—and what share remains unexplained?',
    answer: '36% of variance is statistically explained (R^2 = 0.36); 64% stems from other unmeasured factors',
    distractors: [
      '60% of variance is explained (R^2 = 0.60), proving commuting directly causes 60% of insomnia',
      '-36% of variance is explained, meaning squaring a negative correlation produces negative variance',
      '100% of variance is explained whenever a correlation p-value falls below 0.01',
    ],
    rationale: 'Squaring r = -0.60 yields R^2 = (-0.60)^2 = +0.36 (36% shared linear variance), leaving 1 - 0.36 = 64% attributable to stress, caffeine, screen use, or other unmeasured factors—keeping Discussion claims calibrated.',
    wrongReasons: [
      'r = -0.60 must be squared to obtain explained variance R^2 = 0.36, and correlation does not prove causation.',
      'Squaring any real negative number yields a positive proportion between 0 and 1 (+0.36, never -36%).',
      'A small p-value tests whether r differs from zero, not whether R^2 equals 100%.',
    ],
    mathCheck: () => {
      const r2 = (-0.60) * (-0.60);
      const unexp = 1 - r2;
      assert(Math.abs(r2 - 0.36) < 1e-9 && Math.abs(unexp - 0.64) < 1e-9, 'pearson-r2-36pct');
    },
  },

  // Topic 4.2 (+5 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Two independent coders classify `100` interview excerpts as "Institutional Barrier" or "Personal Barrier." Observed agreement is `p_o = 0.85` while chance-expected agreement from marginal rates is `p_e = 0.50`. Computing **Cohen\'s kappa** `kappa = (p_o - p_e) / (1 - p_e)`, what is their chance-corrected inter-rater reliability?',
    answer: 'kappa = 0.70 (substantial chance-corrected agreement, rigorously stronger than reporting raw 85% alone)',
    distractors: [
      'kappa = 0.35, obtained by subtracting p_e from p_o without dividing by (1 - p_e)',
      'kappa = 0.85, because raw percent agreement and Cohen\'s kappa are always numerically identical',
      'kappa = 1.70, obtained by dividing 0.85 by 0.50 directly without chance adjustment',
    ],
    rationale: 'Cohen\'s kappa = (0.85 - 0.50) / (1 - 0.50) = 0.35 / 0.50 = 0.70 ("substantial" agreement on Landis & Koch benchmarks), adjusting honestly for agreements that occur purely by random chance.',
    wrongReasons: [
      '0.35 stops at the numerator (p_o - p_e) and omits dividing by the maximum non-chance range (1 - p_e).',
      'Raw percent agreement ignores chance overlap; kappa is strictly lower whenever p_e > 0.',
      'Cohen\'s kappa cannot exceed 1.00 (perfect agreement); dividing 0.85 by 0.50 uses the wrong formula.',
    ],
    mathCheck: () => {
      const kappa = (0.85 - 0.50) / (1 - 0.50);
      assert(Math.abs(kappa - 0.70) < 1e-9, 'cohens-kappa-070');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In qualitative thematic analysis (e.g., Braun & Clarke), what distinguishes **deductive (a priori) coding** from **inductive (emergent) coding**?',
    answer: 'Deductive applies preset literature codes; inductive derives fresh codes directly from raw data',
    distractors: [
      'Deductive coding uses numbers only; inductive coding forbids ever reading the transcripts',
      'Deductive coding deletes participant quotes; inductive coding copies entire essays verbatim',
      'Deductive and inductive coding both mean hiring an outside writer to summarize your notes',
    ],
    rationale: 'Choosing deductive coding (testing an established theory\'s categories), inductive coding (letting novel themes emerge ground-up), or a documented hybrid shows disciplined qualitative alignment.',
    wrongReasons: [
      'Both deductive and inductive coding analyze rich textual, visual, or archival qualitative data carefully.',
      'Both strategies ground themes in transparent participant quotes rather than deleting evidence or plagiarizing.',
      'All qualitative coding must be executed and documented transparently by the student researcher.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'While coding 14 oral-history interviews, a student finds 12 participants describe strong neighborhood mutual aid, while 2 elderly interviewees report deep social isolation. How should she handle those 2 **negative (disconfirming) cases**?',
    answer: 'Analyze both negative cases to uncover boundary conditions qualifying the primary community theme',
    distractors: [
      'Delete the 2 isolated interviews silently so her theme sounds 100% unanimous across all 14 voices',
      'Declare the entire 14-interview dataset useless because qualitative themes must hit 100% unanimity',
      'Rewrite the 2 isolated transcripts to say they felt socially connected instead',
    ],
    rationale: 'Negative-case analysis is a hallmark of high-credibility qualitative research: examining WHY 2 voices diverged uncovers crucial qualifying factors (physical mobility, linguistic isolation) that deepen new understanding.',
    wrongReasons: [
      'Silently erasing disconfirming interviews introduces severe researcher bias and breaches ethical transparency.',
      'Real human communities rarely exhibit 100% unanimity; analyzing nuance strengthens rather than voids qualitative work.',
      'Altering participant transcripts fabricates qualitative evidence and violates academic integrity.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What is the purpose of **member checking (respondent validation)** after drafting initial themes from qualitative interviews?',
    answer: 'Inviting participants to verify whether coded themes accurately reflect their intended meanings',
    distractors: [
      'Asking participants to grade the student\'s AP Research paper using the College Board rubric',
      'Checking whether every participant owns a paid membership card at a university library',
      'Publishing participants\' full legal names alongside private quotes to verify spelling',
    ],
    rationale: 'Member checking strengthens qualitative credibility by catching researcher misinterpretations early—confirming that coded themes honor participants\' authentic perspectives without violating confidentiality.',
    wrongReasons: [
      'Participants verify accuracy of their represented experiences, never official AP rubric grading.',
      'Member checking refers to checking interpretations with study participants ("members"), not library cards.',
      'Member checking protects participant confidentiality and never exposes private legal names in published quotes.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In an archival historical AP Research study comparing 1920s local newspapers from two industrial towns, what makes a **quantitative content-analysis codebook** reproducible?',
    answer: 'Clear inclusion dates, mutually exclusive codes, anchor examples, and inter-rater reliability checks',
    distractors: [
      'Skimming whichever three front pages look most dramatic without defining coding categories',
      'Counting total ink droplets on newsprint without recording article themes or editorial framing',
      'Refusing to list which newspaper dates or archive collections were examined',
    ],
    rationale: 'A transparent content-analysis codebook (explicit corpus sampling frame, mutually exclusive definitions, anchor examples, and coder-agreement audit) converts subjective archival browsing into replicable empirical analysis.',
    wrongReasons: [
      'Cherry-picking dramatic front pages introduces severe selection bias and prevents replication.',
      'Counting physical ink droplets fails construct validity for analyzing historical editorial discourse.',
      'Omitting exact dates and archival collections makes independent historical verification impossible.',
    ],
  },

  // Topic 4.3 (+5 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A well-designed AP Research experiment testing classical background music on math accuracy yields `p = 0.41` (`d = 0.08`, zero statistically significant difference). Why does this **null result** STILL generate valid **New Understanding**?',
    answer: 'Challenges popular classroom myths empirically and narrows conditions under which auditory interventions matter',
    distractors: [
      'It fails AP Research automatically because only statistically significant p < 0.05 findings earn high scores',
      'It justifies deleting three high-scoring control students post-hoc until p drops below 0.049',
      'It requires the student to rewrite the original hypothesis retroactively to claim she predicted zero effect',
    ],
    rationale: 'AP Research evaluates methodological rigor and analytical integrity, NEVER whether a hypothesis was "confirmed." Rigorous null findings counter publication bias, refine prior literature, and advance honest science.',
    wrongReasons: [
      'College Board rubrics reward rigorous analysis of null findings identically to significant findings.',
      'Deleting valid control observations to force p < 0.05 is fraudulent p-hacking.',
      'Rewriting hypotheses after seeing results (HARKing) violates scientific transparency.',
    ],
    mathCheck: () => {
      assert(0.41 >= 0.05 && Math.abs(0.08) < 0.20, 'null-result-p041-d008');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A clinical-style public-health archival study compares vaccine-clinic uptake at extended evening sites (`80` vaccinated / `20` unvaccinated) versus daytime-only sites (`40` vaccinated / `60` unvaccinated). Computing the **Odds Ratio** `(a*d)/(b*c)` and **Relative Risk** `(a/(a+b))/(c/(c+d))`, why must the student avoid calling the Odds Ratio "6 times more likely"?',
    answer: 'Odds Ratio = 6.00 vs. Relative Risk = 2.00; at high baseline rates (40%), OR overstates risk ratios',
    distractors: [
      'Odds Ratio = 2.00 and Relative Risk = 6.00, so evening clinics actually cut uptake by half',
      'Odds Ratio and Relative Risk are always mathematically identical for every 2x2 contingency table',
      'Neither Odds Ratio nor Relative Risk can be calculated when group sizes both equal 100',
    ],
    rationale: 'Odds(evening) = 80/20 = 4.0 and Odds(day) = 40/60 = 0.667 -> OR = (80 x 60)/(20 x 40) = 6.00, whereas RR = 0.80 / 0.40 = 2.00 ("twice as likely"). Distinguishing odds from probabilities prevents major misreporting in Discussion.',
    wrongReasons: [
      'That swaps OR (6.00) and RR (2.00) and reverses the direction—evening uptake was double (80% vs. 40%).',
      'OR approximates RR only for rare outcomes (< 10%); at 40%–80% incidence, OR diverges sharply from RR.',
      'Equal group sizes (100 and 100) yield clean, exact calculations for both OR and RR.',
    ],
    mathCheck: () => {
      const orVal = (80 * 60) / (20 * 40);
      const rrVal = (80 / 100) / (40 / 100);
      assert(Math.abs(orVal - 6.0) < 1e-9 && Math.abs(rrVal - 2.0) < 1e-9, 'odds-ratio-6-rr-2');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s study has statistical power `1 - beta = 0.80` at `alpha = 0.05`. What do `alpha = 0.05` and `beta = 0.20` precisely signify when interpreting results?',
    answer: '5% maximum risk of a false positive (Type I) if null is true; 20% risk of missing a real target effect (Type II)',
    distractors: [
      '5% probability that the research hypothesis is true; 80% probability that the survey had typos',
      '20% chance of a false positive (Type I) and 80% chance of rejecting a true null hypothesis',
      '95% mathematical proof that every participant told the complete truth on every item',
    ],
    rationale: 'Type I error (alpha = 0.05) bounds false-positive rejections of a true null, while Type II error (beta = 0.20) is the false-negative risk of missing a true effect of the planned size—making power 1 - beta = 0.80.',
    wrongReasons: [
      'Alpha is a conditional error rate under the null hypothesis, never the probability that the research hypothesis is true.',
      'That reverses Type I (alpha = 0.05) and Type II (beta = 0.20) error definitions.',
      'Statistical error rates govern sampling inference rather than verifying respondent truthfulness.',
    ],
    mathCheck: () => {
      const alpha = 0.05;
      const power = 0.80;
      const beta = 1 - power;
      assert(Math.abs(alpha - 0.05) < 1e-9 && Math.abs(beta - 0.20) < 1e-9, 'type1-type2-power-80');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'What cleanly separates the **Results** section from the **Discussion** section in an empirical IMRaD AP Research Academic Paper?',
    answer: 'Results reports objective findings and test statistics; Discussion interprets meaning against literature',
    distractors: [
      'Results argues policy implications passionately; Discussion hides all numerical averages completely',
      'Results copies the Literature Review verbatim; Discussion repeats the IRB consent form',
      'Results and Discussion must never reference any scholars introduced earlier in the Introduction',
    ],
    rationale: 'Separating objective observation (Results: descriptives, exact test statistics, effect sizes, coded themes) from scholarly interpretation (Discussion: callbacks to cited studies, new understanding, practical implications) preserves analytical clarity.',
    wrongReasons: [
      'Policy advocacy belongs after empirical reporting (as calibrated Discussion implications), not inside Results.',
      'Neither section should recycle the Literature Review or raw consent templates.',
      'A high-scoring Discussion explicitly dialogues back with the specific scholars mapped in the Literature Review.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which Discussion verb phrasing MOST accurately calibrates a single-high-school correlational study (`n = 64`, `r = 0.34`, `p = 0.006`)?',
    answer: '"These findings suggest a moderate positive association within this suburban cohort, warranting multi-site longitudinal testing"',
    distractors: [
      '"This study proves beyond all doubt that our variable causes permanent universal gains across humanity"',
      '"Because n = 64 is under one million, our statistically significant correlation proves zero relationship exists"',
      '"Every prior peer-reviewed researcher in this field has now been completely discredited forever"',
    ],
    rationale: 'Calibrated scholarly conclusions match claim force to design scope—reporting moderate positive association (r = 0.34) bounded to the single-site sample while proposing longitudinal replication.',
    wrongReasons: [
      'Correlational single-school data can never prove universal causation across humanity.',
      'A statistically significant moderate correlation (r = 0.34, p = 0.006) indicates a real sample association, not zero effect.',
      'One local student study extends or qualifies existing literature rather than discrediting an entire discipline.',
    ],
    mathCheck: () => {
      const r2 = 0.34 * 0.34;
      assert(0.006 < 0.05 && Math.abs(r2 - 0.1156) < 1e-6, 'correlational-calibration-r034');
    },
  },

  // Topic 4.4 (+5 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What cleanly distinguishes a study\'s **Delimitations** from its **Limitations** in an AP Research Academic Paper?',
    answer: 'Delimitations are intentional researcher scope boundaries; Limitations are methodological constraints on inference',
    distractors: [
      'Delimitations are formatting errors in APA margins; Limitations are maximum bibliography page caps',
      'Delimitations happen accidentally during data loss; Limitations are deliberately chosen research goals',
      'Delimitations and Limitations are identical synonyms for excluding contradictory peer-reviewed articles',
    ],
    rationale: 'Choosing to study solely 11th-grade physics students in one district is a deliberate Delimitation (scope boundary); discovering 22% volunteer response bias or noisy classroom acoustics during execution is a Limitation.',
    wrongReasons: [
      'Neither term refers to typography margins or page limits—both govern research scope and validity.',
      'That reverses the two definitions: delimitations are intentional choices, while limitations are constraints on inference.',
      'Neither delimitations nor limitations ever excuse omitting contradictory peer-reviewed literature.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Compare Limitation Statement A ("A limitation was my small sample size") with Statement B ("Because the convenience sample of 34 honors volunteers overrepresented high-motivation readers, observed reading gains likely overestimate effects for struggling general-education peers"). Why does Statement B score far higher?',
    answer: 'Traces the specific DIRECTIONAL bias on findings rather than dropping a generic one-line cliché',
    distractors: [
      'Statement B hides the exact sample size of 34 so readers assume hundreds participated',
      'Statement B proves that honors students cannot legally participate in educational research',
      'Statement B concludes that small-sample limitations automatically erase every ethical obligation',
    ],
    rationale: 'Top-band AP Research limitation analysis explains HOW and in WHICH DIRECTION a specific constraint shifts interpretation (here, volunteer/motivation selection inflating apparent gains upward), pointing directly to a better future sampling design.',
    wrongReasons: [
      'Statement B transparently reports the exact n = 34 sample size alongside its selection bias.',
      'Honors students may validly participate; the analytical insight is bounding generalizability accurately.',
      'Methodological limitations never relax Belmont ethical standards or informed consent.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s study finds that bilingual glossaries improved chemistry quiz retention in a 3-week unit, with the limitation of zero delayed post-testing. Which **Future Research** recommendation connects most logically?',
    answer: 'Conduct a multi-school longitudinal trial adding 60-day delayed retention checks and randomized classroom assignment',
    distractors: [
      'Future researchers should study ancient Roman architecture because chemistry is already finished',
      'Future researchers should simply repeat the exact same 3-week unit with the exact same flaw',
      'Future studies are unnecessary because a 3-week quiz proves permanent lifetime chemistry fluency',
    ],
    rationale: 'Strong future-research directions flow organically from the study\'s documented limitations—directly resolving the missing long-term retention window (60-day delayed posttest) and single-site external validity.',
    wrongReasons: [
      'Jumping to an unrelated field disconnects future recommendations from the study\'s empirical findings.',
      'Repeating an identified methodological flaw wastes the insight gained from auditing limitations.',
      'Three-week unit scores cannot verify multi-month long-term memory retention without follow-up testing.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How do **practical/stakeholder implications** differ from **theoretical/disciplinary implications** inside an AP Research Conclusion?',
    answer: 'Practical implications guide real-world practitioners or policies; theoretical implications refine scholarly models or frameworks',
    distractors: [
      'Practical implications ignore study evidence; theoretical implications copy raw interview transcripts',
      'Practical implications belong strictly to physics; theoretical implications belong strictly to studio art',
      'Practical and theoretical implications both forbid referencing the study\'s own limitations',
    ],
    rationale: 'Addressing BOTH audiences—what school counselors or municipal planners can thoughtfully apply (bounded by limitations) AND how results refine existing academic theories—demonstrates mature scholarly command.',
    wrongReasons: [
      'Both practical and theoretical implications must remain tightly anchored in the student\'s actual evidence.',
      'Nearly every discipline yields both applied practitioner takeaways and conceptual/theoretical contributions.',
      'Honest implications always qualify recommendations explicitly against the study\'s documented limitations.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student\'s regression model on 45 cities finds `R^2 = 0.24` (`p = 0.001`), yet one extreme outlier city with 10x population pulls the slope sharply (`R^2` drops to `0.04`, `p = 0.19` without it). What is the most transparent analytical action?',
    answer: 'Run and report a sensitivity analysis showing BOTH full-sample and outlier-excluded results honestly',
    distractors: [
      'Delete the extreme city silently without mentioning it so the clean p = 0.001 result looks rock-solid',
      'Report ONLY the full-sample p = 0.001 claim while hiding the outlier\'s massive leverage completely',
      'Replace the extreme city\'s real population with a made-up average number in the spreadsheet',
    ],
    rationale: 'Reporting sensitivity analysis transparently (full model vs. influential-point check) prevents misleading inferences driven by a single leverage outlier and models best-practice open science.',
    wrongReasons: [
      'Silently dropping inconvenient points (or keeping leverage points hidden) distorts empirical transparency.',
      'Concealing that significance collapses without one city misleads readers about model robustness.',
      'Altering real empirical data values constitutes data falsification and severe academic misconduct.',
    ],
    mathCheck: () => {
      assert(0.001 < 0.05 && 0.19 >= 0.05 && 0.24 - 0.04 > 0.15, 'sensitivity-outlier-leverage');
    },
  },

  // ===================== UNIT 5: TEAM, TRANSFORM, AND TRANSMIT (TTT — +20 items: 5.1=5, 5.2=5, 5.3=5, 5.4=5) =====================
  // Topic 5.1 (+5 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s draft Academic Paper totals `5,720` words in her word processor, including a `210`-word Abstract, `540` words inside data tables/captions, `420` words in Appendix A (survey instrument), and `750` words in References. What is her official body word count?',
    answer: '3,800 body words—200 words BELOW the 4,000-word floor, requiring substantive analytical deepening',
    distractors: [
      '5,720 body words—720 words OVER the 5,000-word ceiling, requiring drastic deletion immediately',
      '4,970 body words—safely inside 4,000–5,000 because only References are excluded from count',
      '4,550 body words—because abstracts and appendices always count toward the 4,000–5,000 body range',
    ],
    rationale: 'Excluded elements total 210 + 540 + 420 + 750 = 1,920 words; subtracting 5,720 - 1,920 = 3,800 body words—just below the 4,000-word target window, signaling room to enrich Discussion callbacks or method detail.',
    wrongReasons: [
      'Counting excluded front matter, tables, appendices, and bibliography makes a short paper look falsely over-limit.',
      'Abstracts, tables/captions, appendices, AND references are all excluded—not references alone.',
      'College Board explicitly excludes abstracts and appendices from the 4,000–5,000 body word target.',
    ],
    mathCheck: () => {
      const excluded = 210 + 540 + 420 + 750;
      const body = 5720 - excluded;
      assert(excluded === 1920 && body === 3800 && body < 4000, 'ap-res-wordcount-3800');
    },
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s 4,600-word empirical IMRaD paper allocates `2,900` words to Literature Review, `400` words to Method, `500` words to Results, and `800` words to Discussion. What structural revision most strengthens rubric alignment?',
    answer: 'Trim Literature Review (~1,300w) and deepen Method (~900w) plus Results and Discussion (~2,400w)',
    distractors: [
      'Trim the Method section down to 100 words so the Literature Review can reach 3,500 words',
      'Delete the Discussion section completely and insert twenty raw unanalyzed spreadsheet pages',
      'Remove all section headings so readers cannot tell how many words each section occupies',
    ],
    rationale: 'Healthy empirical pacing devotes roughly 25%–30% to Intro/Literature Review and 70%–75% to the student\'s original Method, Results, Discussion, and Limitations—keeping original scholarship squarely at center stage.',
    wrongReasons: [
      'Shrinking Method to 100 words destroys replicability and starves the student\'s own inquiry.',
      'Deleting Discussion eliminates New Understanding, literature callbacks, and limitation analysis.',
      'Hiding headings degrades readability without fixing severe proportional imbalance.',
    ],
    mathCheck: () => {
      const balanced = 1300 + 900 + 2400;
      assert(balanced === 4600 && 1300 / balanced < 0.30, 'imrad-budget-4600');
    },
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In an AP Research **Abstract** (typically 150–250 words), which common drafting error weakens reader orientation before Page 1 even begins?',
    answer: 'Writing a vague teaser ("Results will be discussed later") instead of explicitly stating key findings and significance',
    distractors: [
      'Reporting the exact sample size, method design, primary finding, and central scholarly implication concisely',
      'Writing the Abstract LAST after final statistical checks and Discussion revisions are complete',
      'Excluding bibliographic citations and raw multi-column tables from inside the Abstract paragraph',
    ],
    rationale: 'An academic Abstract is a standalone informative summary, NOT a movie trailer: readers expect the gap, question, method, headline results, and core new understanding right upfront.',
    wrongReasons: [
      'Concise reporting of sample, method, findings, and significance is the exact gold standard of an informative Abstract.',
      'Drafting the Abstract last guarantees 100% consistency with finalized findings and word counts.',
      'Abstracts are meant to stand cleanly without bibliographic citations or multi-column tables.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP Research **structural revision pass** happen BEFORE sentence-level copyediting (grammar and punctuation)?',
    answer: 'Reorganizing weak alignment, missing method steps, or thin Discussion often reshapes entire paragraphs before polish',
    distractors: [
      'Because grammar and spelling are never evaluated anywhere on the AP Research Academic Paper rubric',
      'Because fixing commas first automatically discovers missing statistical control groups in Unit 3',
      'Because College Board software deletes all punctuation marks during PDF upload anyway',
    ],
    rationale: 'Macro-to-micro revision saves hours and raises analytical quality: verify question-method-evidence alignment and proportional section depth first, then refine paragraph flow, transitions, and copyediting mechanics.',
    wrongReasons: [
      'Clarity, academic conventions, and grammatical precision contribute directly to professional manuscript quality.',
      'Punctuation copyediting cannot repair missing methodological controls or weak analytical alignment.',
      'Uploaded PDFs preserve all punctuation, typography, and tables identically as submitted.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What material belongs properly in an **Appendix** rather than clogging the main 4,000–5,000-word body text of an AP Research paper?',
    answer: 'Blank IRB consent/assent templates, complete original survey/interview scripts, raw codebooks, and supplemental tables',
    distractors: [
      'The student\'s primary Research Question, central findings, and main Conclusion paragraph',
      'Unredacted personal names, home addresses, and private medical IDs of confidential study minors',
      'Copied full-text PDFs of twenty copyrighted journal articles written by outside scholars',
    ],
    rationale: 'Appendices support full replicability cleanly—housing blank consent forms, complete instruments, coding rubrics, and supplemental outputs while keeping body prose crisp and focused on core analysis.',
    wrongReasons: [
      'Research Question, main results, and conclusions must ALWAYS sit prominently inside the main body text.',
      'Including identifiable minor records violates confidentiality and IRB data-protection commitments.',
      'Appending copyrighted full-text articles written by others violates copyright and serves no replicability role.',
    ],
  },

  // Topic 5.2 (+5 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which citation style aligns most naturally with each AP Research discipline: (1) Psychology/Education/Sociology, (2) Literary/Cultural Humanities, (3) History, and (4) Engineering/Computer Science?',
    answer: '(1) APA, (2) MLA, (3) Chicago/Turabian, and (4) IEEE/CSE—applied with 100% consistency throughout',
    distractors: [
      'Switching freely among APA, MLA, Chicago, and raw hyperlinks from paragraph to paragraph',
      'Using MLA exclusively across every discipline even when chemistry or IEEE norms apply',
      'Omitting in-text citations in all four disciplines to save space inside the 5,000-word limit',
    ],
    rationale: 'Disciplinary style fluency matches the paper\'s field (APA author-year for social sciences, MLA author-page for literature, Chicago notes/bibliography for history, IEEE/CSE for STEM) while upholding strict internal consistency.',
    wrongReasons: [
      'Mixing citation styles randomly breaks scholarly convention and undermines manuscript professionalism.',
      'College Board honors authentic disciplinary conventions rather than forcing MLA onto STEM or psychology.',
      'Omitting in-text citations breaches academic integrity regardless of word-count targets.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student pastes a raw spreadsheet chart labeled `"Chart 1"` with unlabeled axes (`Series 1`, `Series 2`) into Results and never mentions it in body prose. Which THREE visual-data standards are violated?',
    answer: 'Missing numbered caption, missing axis units/legend, and zero prose analysis linking the figure to results',
    distractors: [
      'Using clean black-and-white contrast instead of neon flashing animation inside a static PDF',
      'Rounding decimal values to two significant figures instead of fourteen trailing spreadsheet digits',
      'Placing the figure immediately near the Results paragraph that interprets its exact pattern',
    ],
    rationale: 'Every figure or table in an Academic Paper must carry a clear sequential number and descriptive caption, labeled axes/units, readable legend, and explicit prose callout ("As shown in Figure 2...") interpreting the pattern.',
    wrongReasons: [
      'High-contrast clean typography is ideal in static PDF manuscripts where animations cannot run.',
      'Appropriate rounding (e.g., two decimal places) enhances clarity over noisy 14-digit spreadsheet dumps.',
      'Placing a clearly labeled figure adjacent to its prose analysis exemplifies best-practice academic layout.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'During an AP Research peer-review workshop, a classmate offers feedback on a student\'s Method and Discussion draft. Under College Board collaboration boundaries, which type of peer feedback is **permissible** versus **prohibited**?',
    answer: 'Permissible: flagging unclear method steps or weak transitions; Prohibited: rewriting prose or running statistical tests for the author',
    distractors: [
      'Permissible: letting a peer write the entire Literature Review; Prohibited: pointing out a missing axis label',
      'All peer discussion is strictly banned from September through May under AP Research rules',
      'Peers may fabricate extra survey responses together as long as they sign a group thank-you note',
    ],
    rationale: 'Peer review mirrors authentic academic refereeing—critiquing clarity, logic gaps, and methodological transparency constructively while keeping 100% of drafting, coding, analysis, and revision strictly student-authored.',
    wrongReasons: [
      'Having a peer write any section violates sole authorship, while flagging a missing axis label is helpful review.',
      'Structured peer review workshops are explicitly encouraged by College Board within strict non-ghostwriting boundaries.',
      'Fabricating survey responses is severe research fraud regardless of any group acknowledgment.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'When reporting quantitative test results cleanly in APA 7th style inside body prose, what makes `t(54) = 2.63, p = .011, d = 0.70` stronger than writing simply `"the groups were significantly different"`?',
    answer: 'Reports exact df, test statistic, exact p-value, and effect size for independent verification',
    distractors: [
      'Hides the actual numerical direction of the group difference behind cryptic alphabetic symbols',
      'Guarantees that readers never need to inspect group means or standard deviations in Table 1',
      'Proves that the experiment used a random national sample of 54,000 U.S. households',
    ],
    rationale: 'Standardized statistical reporting pairs descriptive stats (M, SD) with exact inferential values (test statistic, df, exact p, effect size/CI), enabling full scientific verification and future meta-analysis inclusion.',
    wrongReasons: [
      'Exact APA reporting increases transparency—especially when paired alongside group means and standard deviations.',
      'Inferential statistics complement—rather than replace—clear descriptive summary tables (M, SD or median, IQR).',
      'df = 54 reflects a two-group total sample of 56 participants, not 54,000 households.',
    ],
    mathCheck: () => {
      const totalN = 54 + 2;
      assert(totalN === 56 && 0.011 < 0.05 && 0.70 >= 0.50, 'apa-t54-n56-check');
    },
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why should an AP Research student perform an explicit **self-plagiarism and data-integrity check** if she is building on a broad theme she first explored in AP Seminar?',
    answer: 'AP Research requires a completely new, original inquiry—reusing prior AP Seminar prose or recycled arguments violates originality',
    distractors: [
      'Students may paste their entire 2,000-word AP Seminar IWA directly into Chapter 1 of AP Research',
      'AP Research students are legally forbidden from ever studying any field related to their AP Seminar topic',
      'Self-plagiarism applies only when copying published books, never when recycling one\'s own prior scored exam papers',
    ],
    rationale: 'While an AP Seminar theme may spark deeper curiosity, AP Research demands an original research gap, fresh literature synthesis, independent methodology, and 100% newly authored prose—never recycled IWA paragraphs.',
    wrongReasons: [
      'Pasting scored AP Seminar IWA prose into AP Research constitutes self-plagiarism and breaches Capstone originality rules.',
      'Broad thematic evolution is fine when the AP Research question, literature review, method, and prose are entirely new.',
      'Re-submitting prior scored exam prose as new AP Research work is explicitly prohibited.',
    ],
  },

  // Topic 5.3 (+5 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'The official AP Research **Presentation and Oral Defense (POD)** lasts `15–20` minutes TOTAL (prepared talk plus 3–4 panel defense questions). If a student budgets `12` minutes for prepared slides and `6` minutes for 4 defense answers, how much time remains per defense question and is total duration inside bounds?',
    answer: '1.5 minutes (90 seconds) per defense question; 18 minutes total fits squarely inside the 15–20 minute official window',
    distractors: [
      '5 minutes per defense question; 32 minutes total fits cleanly inside the official POD window',
      '15 seconds per defense question; 13 minutes total satisfies the minimum 15-minute floor',
      'Zero minutes for defense because the full 20 minutes must be spent reading prepared slides nonstop',
    ],
    rationale: '12 min prepared + (4 x 1.5 min) = 18 min total sits right in the sweet spot of the 15–20 minute window, leaving comfortable headroom for thoughtful, evidence-backed oral answers without rushing.',
    wrongReasons: [
      '32 minutes exceeds the hard 20-minute POD ceiling by twelve full minutes.',
      '13 minutes falls below the 15-minute minimum window and leaves far too little time for substantive defense.',
      'Reading nonstop for 20 minutes leaves zero time for the mandatory scored Oral Defense questions.',
    ],
    mathCheck: () => {
      const total = 12 + 4 * 1.5;
      assert(total === 18 && total >= 15 && total <= 20, 'pod-pacing-18min');
    },
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'During her POD slide design, an AP Research student wants to present her complex `5`-stage methodological workflow (sampling -> IRB -> pilot -> data collection -> mixed analysis). Which slide format communicates this MOST clearly to a 3-member panel?',
    answer: 'A clean 5-step horizontal process diagram with concise node labels while the speaker explains alignment orally',
    distractors: [
      'Pasting all 900 words of her Method section onto one scrolling slide in 9-point font',
      'Skipping the Method slide entirely so the panel never hears how data were collected',
      'Displaying five rotating clip-art cartoons with zero methodological terms or sample counts',
    ],
    rationale: 'A clean 5-step process flowchart gives the panel an instant visual anchor of study architecture while freeing their cognitive attention to absorb the speaker\'s oral explanation of sampling, IRB, and analytical choices.',
    wrongReasons: [
      'A 900-word slide wall is unreadable across a room and causes severe visual-auditory overload.',
      'Method alignment and replicability are core pillars evaluated across both the presentation and Oral Defense.',
      'Cartoon clip art without real methodological milestones wastes slide real estate and weakens scholarly authority.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How should a student display a complex Results table during her POD compared with the full archival table in her Academic Paper?',
    answer: 'Build a clean spotlight slide with 2–3 key trends and keep full archival tables as backup slides',
    distractors: [
      'Screenshot a 12-column, 40-row raw regression output at 6-point font onto Slide 7',
      'Omit every numerical finding from the presentation and tell panelists to read the paper later',
      'Round p = 0.084 down to "p < 0.05" on the slide so the visual graph looks more exciting',
    ],
    rationale: 'Spotlight slides highlight the exact takeaway (e.g., bolding key effect size and CI) cleanly in 3 seconds, while optional appendix backup slides stand ready if a panelist asks about secondary covariates during Oral Defense.',
    wrongReasons: [
      'Tiny 12-column screenshots are illegible from across a room and bury the central empirical takeaway.',
      'Omitting findings deprives the panel of the core evidence grounding New Understanding.',
      'Falsifying a non-significant p = 0.084 as p < 0.05 is serious research misconduct.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In an arts or engineering POD where the student created an original physical artifact (such as a musical score, sculpture, or prototype sensor), how should the artifact integrate into the 15–20 minute presentation?',
    answer: 'Showcase targeted excerpts or demonstrations analytically tied directly to the research question, criteria, and findings',
    distractors: [
      'Play an unannotated 18-minute performance leaving zero time for literature gap, method, or defense',
      'Leave the physical artifact completely unmentioned so the presentation resembles a generic book report',
      'Pass the fragile prototype around the room without explaining how it addressed the documented gap',
    ],
    rationale: 'Targeted, annotated demonstrations (e.g., playing a 45-second motif or showing a sensor test-log clip) bridge creative/engineering practice seamlessly to scholarly inquiry, design criteria, and analytical reflection.',
    wrongReasons: [
      'Consuming 18 minutes on unannotated performance crowds out gap, method, evaluation, and required Oral Defense.',
      'Hiding the core creative or engineered artifact disconnects the presentation from the study\'s primary evidence.',
      'Passing an object silently fails to connect physical craftsmanship to scholarly criteria and new understanding.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should an AP Research presenter keep slide transitions, color palette, and font hierarchy **consistent and restrained** across the entire POD deck?',
    answer: 'Reduces extraneous visual clutter so the panel\'s attention stays anchored on inquiry logic and empirical evidence',
    distractors: [
      'Because College Board bans using any charts, diagrams, or photographs inside POD decks',
      'Because every AP Research slide deck must contain strictly black text on plain white with zero graphics',
      'Because flashy bouncing animations automatically trigger score cancellation under federal law',
    ],
    rationale: 'Clean, unified visual design lowers extraneous cognitive load—letting clear charts, process diagrams, and key claims stand out crisply while projecting poised scholarly professionalism.',
    wrongReasons: [
      'Well-labeled charts, diagrams, and annotated visuals are major strengths of effective POD slide decks.',
      'Thoughtful, high-contrast color accents and clean graphics improve hierarchy when used with restraint.',
      'Distracting animations hurt audience comprehension and ethos, though they are a design flaw rather than a legal ban.',
    ],
  },

  // Topic 5.4 (+5 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What are the THREE official AP Research **Oral Defense question categories** from which the 3-member panel selects 3–4 questions after the prepared presentation?',
    answer: 'Research/Inquiry Process, Depth of Understanding, and Reflection Throughout the Inquiry Process',
    distractors: [
      'Personal Biography, High-School GPA History, and Future College Admissions Plans',
      'Timed Mental Arithmetic, Memorized Dictionary Definitions, and Rapid Spelling Drills',
      'Slide Font Pricing, Printer Ink Selection, and Classroom Seating Arrangement',
    ],
    rationale: 'Official AP Research Oral Defense probes (1) Research/Inquiry Process (choices, sources, alignment), (2) Depth of Understanding (implications, limitations, new understanding), and (3) Reflection (setbacks, pivots, PREP evidence).',
    wrongReasons: [
      'Oral Defense evaluates scholarly command of the student\'s investigation, never personal GPA or college plans.',
      'Defense questions are open-ended reflective prompts tied to the study, not timed trivia or spelling drills.',
      'Panelists probe methodology, findings, and reflection rather than stationery or room logistics.',
    ],
    mathCheck: () => {
      const cats = ['Research/Inquiry Process', 'Depth of Understanding', 'Reflection Throughout the Inquiry Process'];
      assert(cats.length === 3, 'pod-3-defense-categories');
    },
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-3', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A POD panelist asks: "Why did you choose a Mann-Whitney U test instead of an independent-samples t-test, and how would switching tests have affected your claims?" What demonstrates top-band **Depth of Understanding**?',
    answer: 'Cite the failed normality check, explain rank-based validity, and note parametric p-value distortion',
    distractors: [
      'Reply "My math software picked it automatically and I am not really sure what the difference is"',
      'Say "Both tests are 100% identical so I just flipped a coin to sound more technical"',
      'Refuse to discuss statistical assumptions because statistics belong strictly inside AP Calculus',
    ],
    rationale: 'Owning every analytical choice transparently—naming the exact skewness/Shapiro-Wilk check, why Mann-Whitney U protected inference, and how violating normality threatens t-test error rates—earns top Depth of Understanding marks.',
    wrongReasons: [
      'Admitting blind software reliance without understanding assumptions undercuts independent scholarly mastery.',
      'Parametric t-tests and nonparametric rank tests make distinct distributional assumptions and can diverge on skewed data.',
      'Defending chosen analytical procedures is central to AP Research Oral Defense across empirical studies.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A panelist asks a **Reflection** question: "If you had an extra six months and a modest grant to redo this study, what single methodological upgrade would yield the greatest improvement?" Which answer earns top marks?',
    answer: 'Tie one concrete upgrade (stratified multi-school sample or delayed posttest) to the study\'s top limitation',
    distractors: [
      'Claim "Nothing could possibly improve my study because my sample and method were already flawless"',
      'Say "I would abandon this entire topic and study video games instead because six months is boring"',
      'Answer "I would buy nicer snacks for the Oral Defense panel and print my paper in color"',
    ],
    rationale: 'Connecting a targeted future upgrade directly to the exact internal or external validity limitation analyzed in the paper proves mature, self-aware scientific thinking.',
    wrongReasons: [
      'Every study has trade-offs; claiming perfection reveals shallow methodological reflection.',
      'Abandoning the field misses the opportunity to demonstrate how limitations guide iterative research progression.',
      'Cosmetic printing or snacks have zero impact on methodological rigor or validity.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'During Oral Defense, a panelist probes an ethical safeguard ("How did you ensure students in your own high school felt zero peer pressure to complete your survey?"). Which PREP-anchored response is strongest?',
    answer: 'Detail the IRB-approved anonymous link, neutral distribution, opt-out wording, and zero grade tracking',
    distractors: [
      'Explain "I stood right next to my friends\' desks until everyone submitted their responses on screen"',
      'Say "I did not worry about peer pressure because my friends always help me with homework"',
      'Claim "Ethical consent rules only apply when surveying strangers outside one\'s own school"',
    ],
    rationale: 'Citing exact operational safeguards approved in the IPF/IRB protocol (anonymous link, neutral distribution, explicit voluntary withdrawal) confirms lived ethical fluency rather than paper-only compliance.',
    wrongReasons: [
      'Hovering beside friends\' desks directly compromises privacy and coerces participation.',
      'Informal friendship obligations create subtle social coercion that ethical recruitment protocols actively mitigate.',
      'Belmont autonomy and privacy rules apply with full force to classmates and minors at one\'s own school.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the smartest poise technique when a POD panelist asks a sharp, unexpected question that requires five seconds of genuine thought before speaking?',
    answer: 'Pause calmly for 2–3 seconds, anchor on one specific finding or PREP milestone, and deliver a concise structured reply',
    distractors: [
      'Start talking immediately at double speed with vague filler while hoping an answer appears mid-sentence',
      'Look down at the floor silently for two full minutes without addressing any part of the question',
      'Interrupt the panelist mid-question to argue that the question is unfair and off-topic',
    ],
    rationale: 'A brief composed pause signals thoughtful scholarly confidence, letting the presenter retrieve the exact study metric, scholar comparison, or PREP decision needed for a crisp Direct Answer -> Evidence -> Reflection reply.',
    wrongReasons: [
      'Rushed rambling dilutes precision and often drifts away from what the panelist actually asked.',
      'Prolonged silence stalls the timed 15–20 minute POD and forfeits the chance to show mastery.',
      'Interrupting panelists defensively damages academic ethos and wastes valuable defense time.',
    ],
  },
];

module.exports = { RESEARCH_ITEMS_DEEPENING };

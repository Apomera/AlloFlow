#!/usr/bin/env node
'use strict';

// 40 Original Text-Accessible AP Research Items:
// Unit 5 (TTT: 5.1-5.4 x 10 = 40 items).
// Zero overlap against AP Seminar & AP English Language; concise balanced choices; >=125c rationales; >=11w wrongReasons.

const RESEARCH_ITEMS_U5 = [
  // ===================== UNIT 5: TEAM, TRANSFORM, AND TRANSMIT (TTT — 40 items) =====================
  // Topic 5.1 (10 items): Structuring and Revising the 4,000-5,000-Word Academic Paper (IMRaD vs. Humanities/Arts Models)
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What are the official College Board exam-score weights and target body word range for the AP Research Academic Paper?',
    answer: '75% of the AP score and 4,000-5,000 body words (excluding abstract, tables, appendices, and bibliography)',
    distractors: [
      '50% of the AP score and 1,200-1,500 words including the complete bibliography and appendices',
      '25% of the AP score and 8,000-10,000 words counting title pages and raw spreadsheets',
      '100% of the AP score with no Presentation and Oral Defense component required',
    ],
    rationale: 'AP Research weights the 4,000-5,000-word Academic Paper at 75% and the 15-20-minute Presentation and Oral Defense (POD) at 25%, excluding front matter, visuals, appendices, and references from body count.',
    wrongReasons: [
      'A 1,200-word paper describes AP Seminar\'s Individual Research Report rather than AP Research\'s 4,000-5,000-word Academic Paper.',
      'The Academic Paper accounts for 75% (not 25%) and targets 4,000-5,000 body words rather than 8,000-10,000 words.',
      'The Presentation and Oral Defense accounts for the remaining 25% of the official AP Research exam score.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s Word document reports 4,650 total words, including a 220-word Abstract, 480 words inside raw tables/captions, and a 650-word References list. What is the true AP Research body word count, and what action is required?',
    answer: '3,300 body words—below 4,000, needing deeper methodological or analytical work',
    distractors: [
      '4,650 body words—ready for immediate upload with zero additional writing needed',
      '5,300 body words—exceeding the maximum ceiling and requiring urgent deletion',
      '3,950 body words—because only the References list is excluded from word counts',
    ],
    rationale: 'Subtracting excluded elements (220 abstract + 480 tables/captions + 650 references = 1,350 words) leaves 3,300 body words—signaling a need to deepen substantive synthesis, method detail, or discussion.',
    wrongReasons: [
      'Counting the abstract, tables, and references inside the 4,000-5,000 body target violates College Board counting rules.',
      'Subtracting excluded sections lowers rather than raises the body count to 3,300 words.',
      'Abstracts, tables, figures, appendices, and bibliographies are ALL excluded from the body word count—not references alone.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When is a thematic narrative or creative-process structure MORE appropriate than a rigid STEM IMRaD template for an AP Research Academic Paper?',
    answer: 'In humanities, history, or arts studies where thematic or studio arcs fit disciplinary norms',
    distractors: [
      'Whenever a biology experiment lacks a control group and wants to hide its method',
      'Never—College Board readers automatically deduct points from every non-IMRaD paper',
      'Whenever a student skips conducting a literature review before writing conclusions',
    ],
    rationale: 'AP Research honors authentic disciplinary form: empirical STEM/social-science manuscripts fit IMRaD naturally, while literary, historical, or studio arts studies thrive under discipline-aligned thematic structures that still present gap, method, evidence, and implications clearly.',
    wrongReasons: [
      'Switching away from IMRaD never excuses missing experimental controls or transparent methodological reporting.',
      'Official AP Research rubrics explicitly reward discipline-appropriate organization across arts, humanities, history, and STEM.',
      'Every AP Research discipline requires situating original inquiry inside a scholarly body of knowledge.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the purpose of an "Abstract" placed immediately before the Introduction of an empirical AP Research manuscript?',
    answer: 'Provide a concise 150-250-word standalone summary of gap, question, method, key findings, and significance',
    distractors: [
      'Offer a suspenseful teaser withholding the study\'s actual findings until the final page',
      'List every peer-reviewed reference cited throughout the entire Academic Paper',
      'Replace the entire Conclusion chapter so readers finish faster',
    ],
    rationale: 'An academic abstract gives readers a complete miniature roadmap of the paper—including actual observed results and core takeaway—so scholars can grasp the contribution immediately.',
    wrongReasons: [
      'Academic abstracts always state concrete empirical findings upfront rather than creating cliffhanger suspense.',
      'Full scholarly references belong in the final References/Works Cited section rather than inside the Abstract.',
      'The Abstract summarizes the completed manuscript concisely but never replaces the full analytical Conclusion.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During macro-revision, a student runs a "Golden Thread Audit" and discovers their Introduction asks about "academic resilience," their Method measures "homework completion rate," and their Conclusion claims gains in "career readiness." What structural defect did this audit expose?',
    answer: 'Construct drift breaking alignment across Research Question, Method, and Conclusion',
    distractors: [
      'Excessive thematic consistency that makes the paper overly repetitive',
      'A minor punctuation error involving comma placement inside APA citations',
      'An IRB ethics breach involving unencrypted participant email addresses',
    ],
    rationale: 'Shifting from "academic resilience" to "homework completion" to "career readiness" disconnects the paper\'s core claims from what was actually measured; unifying exact operational constructs restores rigorous alignment.',
    wrongReasons: [
      'Using three mismatched constructs across sections reflects broken alignment rather than excessive repetition.',
      'Construct drift is a major conceptual and methodological flaw rather than minor citation punctuation.',
      'Mismatching operational terms across paper sections concerns analytical coherence rather than participant email encryption.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should an AP Research student schedule at least two distinct revision passes—macro structural revision BEFORE micro line-editing?',
    answer: 'Fixing logic, alignment, and pacing first avoids polishing paragraphs cut later',
    distractors: [
      'Grammar and spelling accuracy are completely ignored by AP Research rubric readers',
      'Macro revision forbids deleting any sentences drafted during the winter months',
      'Checking comma rules first automatically repairs misaligned statistical methods',
    ],
    rationale: 'Macro revision addresses architecture (gap clarity, method replicability, Results-to-Discussion linkage, balanced word budget); micro editing afterward sharpens clarity, disciplinary register, and proofreading without wasted effort.',
    wrongReasons: [
      'Clear scholarly prose and accurate conventions contribute meaningfully to effective communication during micro-editing.',
      'Courageous cutting and reorganizing of weak or tangential paragraphs sit at the very heart of macro revision.',
      'Copyediting punctuation never fixes underlying methodological gaps or unaligned Discussion claims.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A draft Academic Paper totals 5,650 body words—650 words over the 5,000-word ceiling. Which trimming strategy preserves the highest rubric value?',
    answer: 'Tighten wordy background summary, move full raw instruments to Appendices, and eliminate repetitive prose',
    distractors: [
      'Delete the entire Limitations and Future Research subsection to drop 650 words instantly',
      'Remove step-by-step sampling and calibration specifications from the Method section',
      'Shrink the font size to 8-point type while leaving all 5,650 body words untouched',
    ],
    rationale: 'Condensing verbose Literature Review phrasing and relocating raw checklists or rubrics into Appendices preserves full replicability, data rigor, and critical reflection while bringing body count cleanly inside 4,000-5,000 words.',
    wrongReasons: [
      'Deleting Limitations and Future Research removes a heavily weighted evaluative component of the AP Research rubric.',
      'Stripping procedural details from Methods breaks replicability and lowers methodological credibility sharply.',
      'Changing font size alters page layout without reducing the actual body word count by a single word.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an empirical IMRaD Academic Paper, where does a table detailing participant demographic breakdowns (age, grade, recruitment response rate) belong?',
    answer: 'In Method (Sample) or early Results, numbered cleanly and referenced in prose',
    distractors: [
      'Hidden inside the final Works Cited page between alphabetical author entries',
      'Placed on the cover title page directly beneath the student\'s paper title',
      'Omitted completely so readers guess the demographic makeup of the sample',
    ],
    rationale: 'Presenting a concise, numbered sample-demographics table inside Method (Participants) or opening Results gives readers immediate transparency into external validity and subgroup balance.',
    wrongReasons: [
      'Bibliographies strictly house cited scholarly works rather than primary study participant tables.',
      'Cover pages remain clean and formal rather than hosting empirical participant breakdown tables.',
      'Omitting sample composition conceals crucial context needed to judge generalizability accurately.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student notices their Method section states "64 students completed the survey," whereas Table 2 in Results sums to "n = 59." What revision is mandatory before submission?',
    answer: 'Reconcile the gap explicitly (e.g., noting five incomplete forms excluded by stated rule)',
    distractors: [
      'Leave the mismatch untouched because readers rarely check arithmetic totals in tables',
      'Change Table 2\'s caption silently to read "n = 64" even though rows still add to 59',
      'Delete all participant counts from the entire manuscript to avoid future mismatches',
    ],
    rationale: 'Transparent accounting of initial responses versus final analyzed cases (e.g., 64 returned minus 5 blank/ineligible = 59 analyzed) demonstrates precision and prevents readers from suspecting sloppy data handling.',
    wrongReasons: [
      'AP Research readers actively cross-check sample totals across Methods and Results to verify data accuracy.',
      'Labeling a 59-row table as "n = 64" introduces a direct numerical contradiction that damages credibility.',
      'Stripping sample sizes entirely violates basic empirical transparency and prevents evaluating statistical validity.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which tone and voice guideline best fits a publication-grade AP Research Academic Paper?',
    answer: 'Objective, precise, discipline-appropriate academic prose avoiding colloquial slang and emotional hype',
    distractors: [
      'Chatty conversational filler ("totally awesome," "literally blew my mind") to sound relatable',
      'Deliberately obscure thesaurus jargon that hides simple methodological steps',
      'Aggressive partisan slogans attacking anyone who questions the student\'s thesis',
    ],
    rationale: 'Strong scholarly writing prizes clarity, disciplinary precision, and measured objectivity—communicating complex methodology and nuanced findings transparently without slang or pompous obfuscation.',
    wrongReasons: [
      'Informal slang undermines scholarly authority and blurs precise analytical meaning in an Academic Paper.',
      'Inflated jargon obscures replicability and weakens readability; clarity always beats unnecessary complexity.',
      'Academic scholarship persuades through rigorous evidence and fair engagement rather than partisan attacks.',
    ],
  },

  // Topic 5.2 (10 items): Discipline-Appropriate Style, Visual Data Tables/Figures, Citation Integrity, and Peer Review
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which citation style pairing matches standard disciplinary conventions across AP Research?',
    answer: 'APA for social sciences, MLA for literature, Chicago for history, IEEE/CSE for STEM',
    distractors: [
      'MLA exclusively for every chemistry, psychology, engineering, and history manuscript',
      'Mixing APA in Section 1, Chicago footnotes in Section 2, and bare URLs in Section 4',
      'Omitting publication years in all styles because dates are irrelevant in scholarship',
    ],
    rationale: 'Selecting ONE recognized citation system authentic to the paper\'s discipline—and applying it consistently throughout in-text citations and the bibliography—signals genuine academic literacy.',
    wrongReasons: [
      'While MLA fits literary and cultural humanities well, STEM, social sciences, and history follow their own disciplinary standards.',
      'Switching citation systems mid-paper breaks style consistency and signals careless proofreading.',
      'Publication dates are vital across every discipline (especially APA/CSE) to track currency and scholarly evolution.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What does a "1-to-1 Citation Parity Audit" check 48 hours before submitting an AP Research Academic Paper?',
    answer: 'Every in-text citation matches References, and every Reference is cited in body prose',
    distractors: [
      'Every paragraph contains exactly one direct quotation from a textbook',
      'The number of bibliography entries equals the exact number of survey participants',
      'Every cited author has published at least one hundred peer-reviewed articles',
    ],
    rationale: 'Citation parity eliminates both "orphan citations" (mentioned in text yet missing from References) and "uncited padding" (listed in References despite never being cited in the paper).',
    wrongReasons: [
      'Paraphrased multi-source synthesis regularly outscores rigid single-quote-per-paragraph writing in peer-reviewed scholarship.',
      'Bibliography breadth reflects scholarly literature coverage rather than mirroring participant sample size.',
      'Early-career scholars publish rigorous peer-reviewed findings worthy of citation without needing a hundred prior papers.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student creates a bar chart comparing two group means (78.2% vs. 79.8%) by starting the vertical y-axis at 77.5% and ending at 80.5%, making the tiny 1.6-point gap look like a towering threefold surge. What visual integrity defect is this?',
    answer: 'Truncated y-axis distortion exaggerating a modest empirical difference visually',
    distractors: [
      'Proper APA figure optimization enhancing visual contrast for busy readers',
      'Necessary statistical normalization required for every bar chart in social science',
      'A harmless color-palette preference with zero effect on reader interpretation',
    ],
    rationale: 'Bar charts encode magnitude via bar height from zero; truncating a bar-chart y-axis visually exaggerates small differences and misleads readers—violating graphical integrity standards.',
    wrongReasons: [
      'APA and scientific visual standards explicitly warn against misleading truncated axes on magnitude bar charts.',
      'Truthful axis scaling starting at zero—not visual exaggeration—is the standard for bar comparisons.',
      'Axis truncation alters quantitative visual proportions directly rather than acting as a neutral color choice.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which checklist ensures a quantitative Figure inside an AP Research Results section is publication-ready?',
    answer: 'Figure number, clear title, labeled axes with units, sample size (n), and prose interpretation',
    distractors: [
      'Unedited default spreadsheet title ("Chart 1"), missing units, 3D tilt effects, and zero mention in prose',
      'Tiny 6-point rainbow text crammed over a busy photographic background',
      'Pasting the chart twice—once in Results and once inside the References list',
    ],
    rationale: 'Self-explanatory numbering, crisp titles, explicit units and sample sizes, truthful 2D proportions, and active prose callouts ("As shown in Figure 2...") make figures genuine analytical assets.',
    wrongReasons: [
      'Default titles like "Chart 1," missing units, and decorative 3D distortion degrade clarity and scientific precision.',
      'Low-contrast tiny rainbow fonts over photos impair readability and accessibility severely.',
      'Duplicating a results figure inside the bibliography violates manuscript organization rules.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'During AP Research peer review, which kind of peer assistance stays strictly WITHIN College Board academic-integrity boundaries?',
    answer: 'Flagging unclear methods, logic gaps, or missing citations for the author to fix alone',
    distractors: [
      'Rewriting the classmate\'s entire Discussion chapter directly inside their shared document',
      'Running the classmate\'s statistical software models and typing up the Results tables',
      'Sharing an identical literature review written jointly by two AP Research students',
    ],
    rationale: 'Constructive peer review provides high-level diagnostic feedback—flagging confusing phrasing, alignment snags, or missing transitions—while leaving every editorial and analytical change exclusively in the author\'s hands.',
    wrongReasons: [
      'Directly rewriting a classmate\'s manuscript prose violates independent student authorship rules.',
      'Executing data analysis and building results tables for another student breaches individual research integrity.',
      'Each AP Research paper must represent independent, individually authored scholarship rather than shared co-written sections.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is "patchwriting"—keeping a published author\'s sentence blueprint while swapping several words with synonyms—still treated as plagiarism even when an in-text citation appears at the end?',
    answer: 'Copying source syntax without quotes misrepresents borrowed phrasing as original paraphrase',
    distractors: [
      'Any sentence containing an in-text citation is automatically flagged as plagiarism',
      'Using academic synonyms is prohibited in APA and Chicago scholarly papers',
      'Plagiarism applies only when an entire ten-page article is copied without changes',
    ],
    rationale: 'True paraphrasing requires digesting the scholarly idea and reconstructing BOTH sentence structure and wording freshly in the student\'s own analytical voice—accompanied by accurate citation.',
    wrongReasons: [
      'Properly cited original paraphrases and quoted excerpts are the bedrock of ethical scholarship, never plagiarism.',
      'Accurate disciplinary vocabulary is encouraged; the flaw is copying the source author\'s syntactic skeleton.',
      'Even single-sentence patchwriting or unattributed passages constitute serious academic-integrity violations.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'When a student reproduces or adapts a conceptual framework diagram originally published in a 2021 journal article inside their Literature Review, what ethical attribution step is required?',
    answer: 'Credit the source in the caption ("Adapted from...") and list the full reference',
    distractors: [
      'Redraw the exact diagram in different colors and claim it as an original student invention',
      'Paste a blurry screenshot with the original author\'s name cropped out cleanly',
      'Avoid ever referencing visual frameworks published by earlier scholars',
    ],
    rationale: 'Visual diagrams and conceptual models are intellectual property just like prose; transparent "Adapted from Author (Year)" captions paired with full bibliography references uphold rigorous academic honesty.',
    wrongReasons: [
      'Recoloring another scholar\'s conceptual diagram and claiming sole invention constitutes visual plagiarism.',
      'Cropping out attribution intentionally conceals source provenance and breaches citation ethics.',
      'Building transparently on published conceptual models with proper attribution is standard scholarly practice.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an empirical Results section, how should narrative prose interact with a summary statistics table (Table 1)?',
    answer: 'Highlight pivotal patterns in prose while directing readers to Table 1 for full values',
    distractors: [
      'Read aloud every single cell of a 40-cell table sentence by sentence in body text',
      'Insert Table 1 silently with zero mention of "Table 1" anywhere in the surrounding paragraphs',
      'Put conflicting rounded percentages in prose that disagree with Table 1\'s exact numbers',
    ],
    rationale: 'Effective data writing avoids tedious cell-by-cell recitation AND silent table drops—instead guiding the reader\'s eye toward pivotal comparisons while letting the clean table carry full numeric detail.',
    wrongReasons: [
      'Reciting all forty table cells in prose duplicates the table needlessly and inflates body word count.',
      'Every table and figure must be explicitly called out and synthesized in body prose so readers grasp its analytical role.',
      'Contradictory numbers between text and tables signal careless editing and undermine reader trust.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student cites an 1892 classic study they never actually read by copying a summary of it from a 2023 textbook, citing only "(1892)" as if they inspected the original. What citation practice should they apply instead?',
    answer: 'Read the original 1892 work directly or cite transparently as a secondary source ("as cited in...")',
    distractors: [
      'Keep citing "(1892)" directly because reading secondary textbooks equals reading primary archives',
      'Omit both 1892 and 2023 so no citation complication arises',
      'List the 1892 book in References while attributing its ideas to the student\'s own intuition',
    ],
    rationale: 'Scholars never cite unread sources as primary reads—secondary summaries frequently introduce subtle distortions; locating the original text is ideal, and otherwise secondary attribution ("as cited in...") preserves transparency.',
    wrongReasons: [
      'Pretending to have read an unread primary text misrepresents provenance and risks inheriting secondary misinterpretations.',
      'Removing citations altogether leaves borrowed historical scholarship unattributed, causing plagiarism.',
      'Claiming nineteenth-century scholarly concepts as personal intuition violates fundamental academic integrity.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why is including a clean, concise Appendix index (Appendix A: Survey Instrument; Appendix B: Sample Blank Consent Form; Appendix C: Coding Rubric) valuable for AP Research readers?',
    answer: 'It lets readers verify tools, blank consent forms, and codebooks without cluttering prose',
    distractors: [
      'Appendices automatically add 1,000 bonus words toward the 4,000-word body minimum',
      'Appendices are the required location to publish participants\' private home addresses',
      'Including appendices eliminates the need to explain the research method in Section 3',
    ],
    rationale: 'Organized appendices prove methodological transparency and ethical diligence—letting evaluators inspect exact items and rubrics on demand while keeping main body flow crisp and focused.',
    wrongReasons: [
      'Appendices are explicitly excluded from the 4,000-5,000 body word count under AP Research guidelines.',
      'Participant personal addresses or signed names must NEVER appear inside appendices; only blank templates belong there.',
      'The Method section must still explain design, sampling, and procedure clearly in prose while pointing to appendices for full tools.',
    ],
  },

  // Topic 5.3 (10 items): Designing Clear, Audience-Centered Visual Slides for the 15-20-Minute Presentation
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the official total time limit and panel composition for the AP Research Presentation and Oral Defense (POD)?',
    answer: '15-20 minutes total (presentation plus 3-4 Oral Defense questions) before a three-member panel',
    distractors: [
      '5 minutes maximum delivered as a silent video with zero panelist questioning',
      '45-60 minutes delivered jointly by a four-student team sharing one slide deck',
      '10 minutes of reading the entire 4,500-word Academic Paper verbatim aloud',
    ],
    rationale: 'Worth 25% of the AP Research score, the individual POD runs 15-20 minutes total before a three-member panel (the AP Research teacher plus two additional adult panelists), combining prepared presentation with live defense.',
    wrongReasons: [
      'Live unscripted panelist questioning is a mandatory core requirement of the Presentation and Oral Defense.',
      'Team presentations belong to AP Seminar (TMP); AP Research POD is strictly an individual 15-20-minute defense.',
      'Ten minutes cannot accommodate a 4,500-word manuscript aloud, and reading verbatim violates effective presentation craft.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'To fit comfortably inside the strict 15-20-minute POD cap without rushing the 3-4 unscripted Oral Defense questions, how long should the prepared visual presentation segment typically run?',
    answer: 'Approximately 11-13 minutes, preserving 5-7 full minutes for thoughtful Oral Defense answers',
    distractors: [
      '19 minutes of prepared slides, leaving 45 seconds total for all panelist questions',
      '2 minutes of rapid bullet points, ending the entire session at minute 5',
      '25 minutes of prepared talk before asking panelists to stay after the bell',
    ],
    rationale: 'Pacing spoken delivery cleanly at 11-13 minutes gives ample narrative space for Gap, Method, Results, and New Understanding while guaranteeing 5-7 unhurried minutes inside the 20-minute ceiling for deep Oral Defense.',
    wrongReasons: [
      'Talking for 19 minutes starves the scored Oral Defense questions and risks an abrupt panel time cutoff.',
      'A 2-minute summary skims past essential methodology, data analysis, and limitations too superficially.',
      'Exceeding the 20-minute ceiling violates official POD timing rules and triggers immediate stop signals.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why does pasting 180-word paragraphs from the Academic Paper directly onto POD slides undermine audience comprehension?',
    answer: 'Reading dense slide text simultaneously while listening creates cognitive overload and invites robotic reading',
    distractors: [
      'Panelists prefer reading tiny 10-point paragraphs silently rather than hearing the presenter speak',
      'Short visual slides are strictly banned by College Board accessibility guidelines',
      'Dense paragraphs automatically display quantitative error bars more clearly than graphs',
    ],
    rationale: 'Cognitive load research shows audiences cannot effectively read dense paragraphs and listen to spoken explanations at once; crisp headlines, simplified charts, and purposeful diagrams amplify spoken mastery.',
    wrongReasons: [
      'Panelists evaluate live oral communication and visual synergy rather than silently reading miniature text walls.',
      'Clean, high-contrast, uncluttered slides actually IMPROVE visual accessibility and audience retention.',
      'Clean labeled graphs communicate quantitative patterns and uncertainty far more effectively than dense prose walls.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s Academic Paper includes a complex 9-column regression table in Results. How should that finding be transformed for a POD visual slide?',
    answer: 'Distill the key link into a clean chart showing the takeaway and exact p/effect value',
    distractors: [
      'Screenshot all 9 columns in tiny 7-point gray font so every decimal digit appears on screen',
      'Skip showing any visual evidence of results and talk abstractly without numbers',
      'Animate every single table cell flying in separately with loud sound effects',
    ],
    rationale: 'Slides serve live visual comprehension—not archival tables; distilling the pivotal pattern into a clean, readable graphic with bold takeaway labeling lets panelists grasp the finding in three seconds.',
    wrongReasons: [
      'Tiny 7-point nine-column screenshots are unreadable across a room and overwhelm panelists visually.',
      'Visualizing key empirical evidence anchors credibility and demonstrates true command of findings.',
      'Distracting flying animations and sound effects detract from scholarly tone and waste precious seconds.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When an AP Research POD slide displays a photograph, map, or adapted theoretical diagram from an external source, what attribution element MUST appear directly on that slide?',
    answer: 'A concise inline citation crediting the creator/source right beneath or beside the visual',
    distractors: [
      'No attribution at all because visual slides are exempt from academic integrity rules',
      'A tiny invisible watermark hidden behind the slide background color',
      'A verbal promise to email the bibliography next month if panelists ask',
    ],
    rationale: 'Academic integrity extends seamlessly from written manuscripts to multimedia decks; placing clean inline source citations directly beneath every borrowed visual (plus a final Works Cited slide) ensures transparent credit.',
    wrongReasons: [
      'Visual media, statistics, and adapted models require clear attribution on slides just as strictly as in manuscripts.',
      'Hidden watermarks conceal rather than communicate proper scholarly source credit to the panel.',
      'Attribution must be visible transparently during the actual evaluated presentation rather than promised later.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How should an AP Research presenter adapt their technical vocabulary for a three-member POD panel that includes two non-specialist adult panelists alongside their AP Research teacher?',
    answer: 'Define technical terms briefly in plain language while preserving methodological rigor',
    distractors: [
      'Pack every sentence with unexplained graduate-level acronyms to impress non-specialists',
      'Eliminate all mention of research methods, ethics, and data analysis as too technical',
      'Read dictionary definitions of basic everyday words for the first five minutes',
    ],
    rationale: 'Audience-calibrated academic communication bridges disciplinary expertise and intelligent generalist panelists—translating technical constructs cleanly while preserving full methodological and analytical precision.',
    wrongReasons: [
      'Unexplained acronym walls alienate non-specialist panelists and obscure the clarity of your line of reasoning.',
      'Omitting methodology, ethics, and data analysis drops the core research evidence the POD rubric evaluates.',
      'Defining obvious everyday words wastes limited presentation time and patronizes adult panelists.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'An arts-based AP Research presenter created an original wearable sculpture alongside their Academic Paper. How can they integrate the physical artifact most effectively during the POD?',
    answer: 'Display the artifact purposefully at key moments linking craft choices to the research question',
    distractors: [
      'Leave the sculpture hidden in a closed box throughout the entire 20-minute defense',
      'Pass the fragile artifact around silently for 15 minutes without discussing methodology or scholarship',
      'Skip explaining the literature gap and scholarly reflection because the sculpture speaks for itself',
    ],
    rationale: 'AP Research encourages creative-process presenters to integrate physical artifacts, recordings, or brief live demonstrations directly into the presentation narrative—connecting tactile evidence to scholarly inquiry.',
    wrongReasons: [
      'Hiding the centerpiece creative artifact misses a powerful visual anchor supporting the research narrative.',
      'Treating the POD as silent show-and-tell omits the scholarly context, process, and evaluation scored by panelists.',
      'Even brilliant artistic creations require explicit scholarly framing linking the work to the gap and New Understanding.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which slide sequence creates the clearest narrative arc for an 11-13-minute AP Research Presentation?',
    answer: 'Gap & Context -> Research Question -> Method & Ethics -> Key Findings -> New Understanding & Limits',
    distractors: [
      'Limitations -> Full Bibliography -> Personal Biography -> Unlabeled Raw Data -> Title Slide',
      'Ten consecutive slides summarizing background textbooks -> 20-second rushed mention of results',
      'Random order switching back and forth between methods, anecdotes, and unrelated clips',
    ],
    rationale: 'Mirroring the scholarly inquiry arc—from motivating gap through replicable method and visual evidence to calibrated New Understanding and honest limitations—lets panelists follow every logical link effortlessly.',
    wrongReasons: [
      'Opening with limitations and raw unlabeled tables before stating the research question disorients the audience completely.',
      'Spending almost the entire presentation on textbook background starves the student\'s own original research contribution.',
      'Jumping erratically across unrelated clips breaks cohesive line of reasoning during live delivery.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which vocal and physical delivery habit most enhances credibility during the AP Research presentation?',
    answer: 'Steady eye contact across all three panelists, clear pacing, and transitions without scripts',
    distractors: [
      'Turning completely away from the panel to read every slide sentence off the projection wall',
      'Speaking at frantic auctioneer speed to squeeze forty slides into ten minutes',
      'Staring downward continuously at printed manuscript pages throughout the entire talk',
    ],
    rationale: 'Engaging all three panelists with natural eye contact, controlled vocal pacing, and brief cue-card mastery signals authentic ownership of the research rather than memorized or read recitation.',
    wrongReasons: [
      'Turning one\'s back to read slides breaks audience connection and signals overreliance on slide text.',
      'Rushing through forty cluttered slides overwhelms panelists and blurs critical analytical transitions.',
      'Staring rigidly down at printed pages prevents engaging delivery and weakens presence.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why is preparing a small set of hidden "backup appendix slides" (such as full codebook rules, IRB flowchart, or secondary statistical checks) after the closing slide a savvy POD tactic?',
    answer: 'If panelists probe technical details during Oral Defense, the presenter can display exact evidence instantly',
    distractors: [
      'Backup slides allow presenters to secretly extend their presentation past thirty minutes',
      'Backup slides replace the requirement to submit appendices inside the written Academic Paper',
      'Having backup slides forces panelists to ask only pre-scripted questions chosen by the student',
    ],
    rationale: 'Keeping the main deck crisp (10-12 slides) while storing technical detail in optional backup slides lets presenters answer deep methodological defense questions visually without cluttering the core narrative.',
    wrongReasons: [
      'The 15-20-minute POD limit remains strictly enforced; backup slides are consulted selectively only if relevant to Q&A.',
      'Written Academic Paper appendices remain independently required for College Board paper readers.',
      'Panelists always choose Oral Defense questions independently from official prompt categories rather than student scripts.',
    ],
  },

  // Topic 5.4 (10 items): Defending Research Choices, Ethics, and New Understanding in the Oral Defense (POD)
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What three overarching domains do the AP Research Oral Defense questions probe after the prepared presentation?',
    answer: 'Research/Inquiry Process, Depth of Understanding, and Reflection Throughout the Inquiry Process',
    distractors: [
      'Memorized historical dates, standardized vocabulary spelling, and rapid mental arithmetic',
      'Personal family finances, favorite extracurricular sports, and future college rankings',
      'Team member conflict grading, stimulus packet summaries, and timed essay outlines',
    ],
    rationale: 'Official AP Research Oral Defense panels select 3-4 questions spanning Inquiry Process (how choices evolved), Depth of Understanding (method, findings, implications), and Reflection (how inquiry reshaped thinking).',
    wrongReasons: [
      'POD questions assess authentic ownership of the student\'s investigation rather than rote trivia or mental math.',
      'Panelists focus strictly on scholarly inquiry, evidence, and reflection rather than personal or college-admissions topics.',
      'Team conflict and stimulus packets belong to AP Seminar; AP Research POD focuses on individual year-long inquiry.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A panelist asks: "How did your initial assumptions change as you gathered and analyzed your data?" Which response follows the strongest "Answer -> Anchor -> Reflect" defense structure?',
    answer: 'State the assumption shift, cite a specific finding or PREP log, and explain its impact',
    distractors: [
      'Claim your initial assumptions were 100% flawless and nothing surprised you at all',
      'Talk for four minutes about unrelated background history without answering the question',
      'Respond with one sentence ("I learned a lot about researching") and immediately stop',
    ],
    rationale: 'Answering directly, anchoring the claim in specific study data or dated PREP evidence, and reflecting on intellectual growth demonstrates genuine mastery and earns top-band POD marks.',
    wrongReasons: [
      'Insisting nothing evolved across an entire year suggests superficial reflection or confirmation bias.',
      'Evading the prompt with off-topic history signals poor listening and weakens defense credibility.',
      'Generic one-liners like "I learned a lot" provide zero concrete evidence of analytical reflection.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During Oral Defense, a panelist challenges the student\'s methodology: "Why did you choose semi-structured interviews over a closed-ended survey?" Which reply demonstrates strongest scholarly command?',
    answer: 'Explain how interviews captured mechanisms surveys miss while noting the sample-breadth trade-off',
    distractors: [
      'Become defensive and tell the panelist that surveys are terrible tools used by lazy scholars',
      'Admit you picked interviews randomly because you forgot how to build a spreadsheet',
      'Insist that interviews have zero methodological limitations compared to quantitative designs',
    ],
    rationale: 'Poised, balanced methodological defense pairs clear alignment reasoning (why interviews fit the question\'s depth) with candid acknowledgment of trade-offs (smaller sample breadth), signaling mature research literacy.',
    wrongReasons: [
      'Defensive dismissal of quantitative surveys reveals narrow bias rather than balanced methodological reasoning.',
      'Admitting arbitrary convenience choices undermines design alignment and scholarly rigor.',
      'Claiming any methodology is limitation-free contradicts core AP Research evaluative principles.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the most credible response if a POD panelist asks a tough follow-up about a real limitation the student did NOT solve during the study?',
    answer: 'Acknowledge the limitation honestly, bound interpretation, and outline a follow-up fix',
    distractors: [
      'Invent fake data or pretend on the spot that you actually ran an extra control group',
      'Interrupt the panelist angrily and refuse to discuss any weaknesses in the project',
      'Collapse into silence and apologize repeatedly for ruining the entire research year',
    ],
    rationale: 'Panelists respect intellectual honesty under pressure; acknowledging a genuine boundary transparently while proposing a rigorous next-step design turns a challenging question into a high-scoring moment.',
    wrongReasons: [
      'Fabricating imaginary control groups during Oral Defense breaches academic integrity severely.',
      'Hostile refusal to engage scholarly critique signals immaturity and lowers defense evaluation.',
      'Self-defeating apologies overlook the genuine value of a bounded, transparently executed study.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A panelist asks: "What ethical considerations shaped your recruitment and data handling?" Which answer demonstrates complete Belmont/IRB fluency?',
    answer: 'Cite IRB sign-off, consent plus minor assent, opt-out rights, and encrypted coded storage',
    distractors: [
      'Say ethics did not apply because every participant seemed friendly and smiled during testing',
      'Offer to hand the panelist a printed list of all participants\' full names and phone numbers',
      'Explain that you checked plagiarism software, without mentioning human-subjects protections',
    ],
    rationale: 'Naming concrete IRB safeguards—consent/assent, voluntariness, confidentiality separation, and risk minimization—proves ethical responsibility was engineered into the method rather than treated as an afterthought.',
    wrongReasons: [
      'Friendly rapport never waives formal IRB review, consent/assent, or privacy protections for human subjects.',
      'Exposing participant names and phone numbers breaches confidentiality directly during the defense itself.',
      'Citation integrity is vital, yet human-subjects ethics questions specifically probe Belmont and IRB protections.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A panelist asks: "Which single source from your Literature Review most transformed the direction of your project, and how?" What distinguishes a top-band defense answer?',
    answer: 'Name the scholar and method, then trace how it reshaped your gap, tool, or analysis',
    distractors: [
      'Say "I forgot the author\'s name, but an online article helped me pick my topic"',
      'Recite all thirty bibliography citations rapidly in alphabetical order without explaining impact',
      'Claim no prior scholars influenced the study because every idea was invented alone',
    ],
    rationale: 'Recalling a pivotal cited scholar accurately and tracing their exact methodological or conceptual impact on the student\'s own inquiry demonstrates authentic deep command of the body of knowledge.',
    wrongReasons: [
      'Forgetting key cited authors and offering vague generalities signals shallow engagement with the Literature Review.',
      'Listing thirty names alphabetically fails to answer HOW one pivotal study transformed research choices.',
      'Denying scholarly lineage contradicts the fundamental AP Research premise of building on a body of knowledge.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During Oral Defense, a panelist asks a nuanced two-part question about real-world implications. What listening habit prevents drifting off-topic?',
    answer: 'Pause briefly, answer Part 1 with study evidence, then pivot clearly to Part 2',
    distractors: [
      'Start speaking instantaneously before the panelist finishes asking the second half of the prompt',
      'Answer only Part 1 while hoping the panelist forgets they also asked Part 2',
      'Deliver a memorized unrelated speech about how hard the student worked in October',
    ],
    rationale: 'A brief, composed pause allows structured thinking so both parts of a complex panelist prompt receive concise, evidence-grounded answers without rambling or dodging.',
    wrongReasons: [
      'Interrupting a panelist mid-question risks missing the core constraint or second half of the prompt.',
      'Ignoring half of a multi-part question leaves scoring criteria visibly unaddressed.',
      'Reciting memorized effort stories instead of addressing real-world implications fails to answer the prompt.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why does College Board prohibit AP Research students from receiving the EXACT three Oral Defense questions in advance?',
    answer: 'Unscripted questioning verifies authentic comprehension, intellectual ownership, and real-time analytical fluency',
    distractors: [
      'Panelists are trying to trick students with impossible trivia unrelated to their research paper',
      'Students are prohibited from studying the general official Oral Defense prompt categories beforehand',
      'Unscripted questions eliminate the need for panelists to read the student\'s paper or watch slides',
    ],
    rationale: 'While students should practice widely across the published broad POD prompt categories, keeping the exact final selection unscripted authenticates genuine mastery over rehearsed robotic scripts.',
    wrongReasons: [
      'Official POD prompts focus fairly on the student\'s own documented inquiry rather than ambush trivia.',
      'Students are explicitly encouraged to rehearse broad Process, Depth, and Reflection prompt categories in advance.',
      'Panelists anchor their follow-up questions directly in the student\'s live presentation and submitted research.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A panelist asks: "If you had another full semester to continue this line of inquiry, what specific next step would you prioritize first?" Which response demonstrates strongest research vision?',
    answer: 'Target your main methodological limitation with one concrete, feasible follow-up design',
    distractors: [
      'Say you would redo the exact same sample and instrument identically just to practice again',
      'Propose an unrelated topic in a completely different academic subject area',
      'Say the topic is now completely finished forever and no scholar needs to study it again',
    ],
    rationale: 'Tying future inquiry directly to the primary limitation or intriguing unexpected finding uncovered by the current project proves the student sees scholarship as an ongoing, iterative scientific conversation.',
    wrongReasons: [
      'Repeating an identical design without upgrading its known limitation wastes an opportunity to strengthen validity.',
      'Jumping to an unrelated field misses the prompt\'s explicit focus on continuing this line of inquiry.',
      'Claiming a single study closes an entire scholarly topic forever violates intellectual humility and academic reality.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'res-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the most effective way for an AP Research student to prepare for the Oral Defense during the final two weeks before their panel date?',
    answer: 'Run timed full-length mock defenses with peers or teachers asking unscripted probes across Process, Depth, and Reflection',
    distractors: [
      'Memorize word-for-word essays for two guessed questions while ignoring all other prompt categories',
      'Avoid practicing aloud so the presentation feels spontaneous and untimed on defense day',
      'Rewrite the entire research question on the slides so it differs from the submitted Academic Paper',
    ],
    rationale: 'Timed mock runs calibrate pacing cleanly to 11-13 minutes while unscripted Q&A rehearsals build calm, agile, PREP-anchored fluency across every official Oral Defense category.',
    wrongReasons: [
      'Gambling on two guessed questions leaves students flustered when panelists choose different official probes.',
      'Skipping timed vocal rehearsal frequently causes severe time overruns that cut off Oral Defense questioning.',
      'The POD must align faithfully with the submitted Academic Paper rather than contradicting its research question.',
    ],
  },
];

module.exports = { RESEARCH_ITEMS_U5 };

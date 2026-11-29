#!/usr/bin/env node
'use strict';

// Deepening Wave 1 — 73 brand-new original AP English Language & Composition items:
// Unit 6 (17: 6.1=4, 6.2=4, 6.3=4, 6.4=5)
// Unit 7 (19: 7.1=5, 7.2=5, 7.3=4, 7.4=5)
// Unit 8 (20: 8.1=5, 8.2=5, 8.3=5, 8.4=5)
// Unit 9 (17: 9.1=4, 9.2=4, 9.3=4, 9.4=5)
// Total = 73 items (87 + 73 = 160 deepening items -> 400 total AP English Language items).

const APEL_ITEMS_DEEPENING_U6_U9 = [
  // ================= UNIT 6 DEEPENING (17 items: 6.1=4, 6.2=4, 6.3=4, 6.4=5) =================
  {
    unit: 6, topicId: '6.1', practiceId: '3.A', cognitiveProcess: 'evaluate', difficulty: 'foundational',
    prompt: 'In a synthesis packet on urban congestion pricing, Source B is a white paper funded by a downtown parking-garage trade association. How should a thoughtful writer treat Source B?',
    answer: 'Weigh its merchant-foot-traffic claims carefully while noting its financial stake in parking volume.',
    distractors: [
      'Accept every projection in Source B uncritically as completely disinterested civic data.',
      'Refuse to read Source B because stakeholders may never speak in public policy debates.',
      'Hide Source B\'s sponsorship so readers assume an independent university authored it.',
    ],
    rationale: 'Vetting source perspective neither accepts biased advocacy blindly nor ignores stakeholder viewpoints; naming the association\'s financial interest lets the writer evaluate its data fairly.',
    wrongReasons: [
      'treating industry-funded projections as disinterested overlooks a clear commercial conflict of interest.',
      'stakeholder voices often surface real operational concerns worth weighing alongside independent studies.',
      'concealing an organization\'s identity misleads readers and violates transparent source attribution.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Comparing two sources on regional aquifer levels—(A) a 2025 U.S. Geological Survey hydrologist report and (B) an anonymous social-media thread—why does Source A carry greater evidentiary authority?',
    answer: 'Source A offers transparent methodology, named domain expertise, and verifiable recent measurements.',
    distractors: [
      'Source A is always shorter and uses more exclamation marks than social-media posts.',
      'Anonymous social-media posts are legally forbidden from discussing groundwater.',
      'Government hydrologists never revise earlier estimates when new rainfall arrives.',
    ],
    rationale: 'Credibility rests on transparent methods, accountable expertise, and timely empirical data—all features present in a current USGS report and absent from anonymous posts.',
    wrongReasons: [
      'scientific reports gain authority from rigor and verification, not brevity or exclamation marks.',
      'the flaw in anonymous threads is unverifiable provenance and lack of peer review, not legality.',
      'reputable scientific agencies update models as new data arrives, which strengthens credibility.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A peer-reviewed study finds that school-uniform rules correlated with calmer hallways across twelve suburban middle schools. What scope limitation should a writer flag before applying it to a large urban high school?',
    answer: 'Suburban middle-school findings may not transfer unchanged to older urban high-school cultures.',
    distractors: [
      'Twelve schools constitute zero evidence because only national censuses count as studies.',
      'Peer-reviewed education research cannot examine student behavior or hallway climate.',
      'Middle schools and high schools never share any overlapping disciplinary routines.',
    ],
    rationale: 'Recognizing sample boundaries—age group and suburban setting—prevents overclaiming while allowing a writer to extract relevant insights cautiously for an urban high-school context.',
    wrongReasons: [
      'a twelve-school peer-reviewed study is meaningful evidence within its stated sample boundaries.',
      'hallway climate and student behavior are standard subjects of empirical educational research.',
      'noting transfer limits qualifies applicability responsibly without claiming zero overlap exists.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '3.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why is checking a secondary news article\'s linked primary study often essential before citing a dramatic headline like "New Study Proves Coffee Doubles Lifespan"?',
    answer: 'Headlines frequently sensationalize modest observational correlations into exaggerated causal claims.',
    distractors: [
      'Primary scientific journals never report numerical findings or sample sizes.',
      'Journalists are legally barred from summarizing university research accurately.',
      'Checking the primary study guarantees the headline\'s extreme claim will double again.',
    ],
    rationale: 'Secondary summaries often strip away caveats, confidence intervals, and observational limits; inspecting the underlying study prevents repeating distorted claims.',
    wrongReasons: [
      'primary studies are the exact place where full sample sizes, methods, and caveats appear.',
      'many journalists report accurately, yet checking primary sources guards against headline hype.',
      'consulting primary data typically reveals measured, qualified conclusions rather than louder claims.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Which sentence integrates a short quotation from urban planner Maya Patel ("walkable blocks anchor neighborhood trust") most smoothly into a writer\'s own syntax?',
    answer: 'As urban planner Maya Patel observes, "walkable blocks anchor neighborhood trust" by multiplying daily encounters.',
    distractors: [
      'Urban design matters greatly. "Walkable blocks anchor neighborhood trust." This is very true.',
      'Patel wrote a book where she said a quote: "Walkable blocks anchor neighborhood trust."',
      'Walkable blocks anchor neighborhood trust without citing Maya Patel anywhere nearby.',
    ],
    rationale: 'Weaving Patel\'s exact five-word phrase grammatically inside an attributed sentence—followed immediately by analytical commentary—avoids clunky dropped quotes and preserves writer voice.',
    wrongReasons: [
      'dropping an unattributed quotation as a standalone sentence ("dropped quote") breaks syntactic flow.',
      'wordy framing ("wrote a book where she said a quote") adds filler without analytical purpose.',
      'borrowing Patel\'s exact wording without quotation marks or attribution constitutes plagiarism.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'When is paraphrasing a source\'s three-sentence statistical methodology generally superior to pasting a full block quotation into a Synthesis essay?',
    answer: 'When the writer needs the factual takeaway concisely without surrendering essay voice to dense prose.',
    distractors: [
      'When the writer hopes to hide which source provided the statistical data.',
      'Whenever a source\'s wording is vivid, brief, and rhetorically unforgettable.',
      'Because paraphrasing eliminates any need to include parenthetical source citations.',
    ],
    rationale: 'Paraphrasing distills routine factual or procedural data cleanly into the writer\'s own cadence while reserving direct quotations for particularly sharp or authoritative phrasing.',
    wrongReasons: [
      'ethical paraphrasing still cites the source clearly rather than hiding attribution.',
      'vivid, compact phrasing is the prime occasion for embedding a brief direct quotation.',
      'both paraphrases and direct quotations require explicit attribution to their original source.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student paraphrases a historian\'s sentence merely by swapping three adjectives with synonyms while keeping the identical sentence structure and most phrasing. What citation/integrity error occurred?',
    answer: 'Patchwriting—too close to the original phrasing to count as an authentic paraphrase.',
    distractors: [
      'Original synthesis combining four distinct archival sources in dialogue.',
      'Proper direct quotation using quotation marks around exact borrowed phrases.',
      'Strategic ellipsis removing irrelevant middle clauses transparently.',
    ],
    rationale: 'Genuine paraphrasing recasts an idea fresh in the writer\'s own syntax and vocabulary (with citation); merely swapping a few words mimics the source\'s sentence frame improperly.',
    wrongReasons: [
      'rewording one sentence lightly does not synthesize multiple independent sources.',
      'omitting quotation marks while keeping the source\'s phrasing is the opposite of proper quoting.',
      'ellipsis marks deliberate omissions inside quotation marks rather than unquoted synonym swaps.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '8.C', cognitiveProcess: 'apply', difficulty: 'challenging',
    prompt: 'A writer wants to shorten a long source quotation ("The committee, after seven months of hearings across four counties, voted unanimously to fund floodwalls") using brackets or ellipses accurately. Which edit preserves original meaning faithfully?',
    answer: 'The report notes that "the committee... voted unanimously to fund floodwalls" (Source C).',
    distractors: [
      'The report notes that "the committee... voted... [against] floodwalls" (Source C).',
      'The report notes that "seven months... four counties... floodwalls" (Source C).',
      'The report notes that the committee voted unanimously to fund floodwalls without quotation marks or citation.',
    ],
    rationale: 'Omitting the parenthetical time/location detail with an ellipsis streamlines syntax cleanly while keeping the subject, unanimous vote, and policy meaning completely faithful.',
    wrongReasons: [
      'inserting "[against]" reverses the source\'s actual unanimous funding vote, distorting evidence.',
      'chopping out the main verb ("voted") leaves a broken, ungrammatical fragment.',
      'dropping both quotation marks and citation borrows exact phrasing without required attribution.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'A student originally claimed, "Eliminating highway tolls always increases municipal revenue." After reading a transit audit showing toll removal cut bridge-maintenance funds in two states, what is the most intellectually honest adjustment?',
    answer: 'Qualify the claim to explain how alternate funding must replace lost toll revenue.',
    distractors: [
      'Hide the transit audit and repeat the word "always" in larger type.',
      'Abandon writing altogether because finding complicating evidence means failing.',
      'Misquote the audit to claim bridge-maintenance funds actually doubled.',
    ],
    rationale: 'Strong argumentation evolves when confronted by complicating data: revising an absolute claim into a conditional one strengthens both accuracy and persuasive ethos.',
    wrongReasons: [
      'suppressing contrary evidence weakens credibility and leaves the claim vulnerable to easy refutation.',
      'encountering nuance is a normal, valuable step toward building a sophisticated thesis.',
      'fabricating or reversing a source\'s findings violates academic integrity completely.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'While researching remote-work policies, a writer discovers that home offices lower commuter emissions yet raise winter residential heating use in northern states. Which sentence best calibrates the claim?',
    answer: 'Remote work cuts net emissions most reliably in mild climates or energy-efficient homes.',
    distractors: [
      'Remote work eliminates every single form of household energy consumption everywhere.',
      'Remote work never reduces commuter driving under any regional condition.',
      'Northern states should ban winter heating whenever employees work from home.',
    ],
    rationale: 'Specifying climate and home-efficiency conditions integrates both findings accurately—honoring commuter savings while acknowledging northern winter heating offsets.',
    wrongReasons: [
      'claiming zero household energy use directly contradicts the winter heating evidence.',
      'denying commuter driving drops ignores the first half of the empirical record.',
      'banning winter heating is an absurd extreme rather than a reasonable policy qualification.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An essayist studying free community-college tuition notes that enrollment jumped 19%, yet completion rates rose primarily where colleges also funded advising. How does this complication deepen the argument?',
    answer: 'It shifts the claim from free tuition alone to pairing tuition relief with advising.',
    distractors: [
      'It proves free tuition had zero effect on initial college enrollment.',
      'It shows academic advising matters only at private graduate universities.',
      'It forces the writer to ignore the 19% enrollment increase entirely.',
    ],
    rationale: 'Integrating complicating evidence converts a simplistic one-variable slogan into a richer policy recommendation that captures both access (tuition) and completion (advising).',
    wrongReasons: [
      'a 19% enrollment rise directly shows tuition removal expanded initial access.',
      'the completion data specifically highlights advising\'s impact inside community colleges.',
      'nuanced synthesis retains the enrollment gain while explaining what turns entry into graduation.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why do AP English Language readers reward writers who adjust a thesis when new evidence introduces friction rather than defending an oversimplified absolute?',
    answer: 'Calibrating claims to fit complex evidence demonstrates genuine inquiry and rhetorical maturity.',
    distractors: [
      'Readers penalize any writer who ever takes a clear position on a public issue.',
      'Adjusted theses require fewer pieces of supporting evidence in body paragraphs.',
      'Oversimplified absolutes are grammatically incomplete sentences.',
    ],
    rationale: 'Sophisticated argumentation does not dodge taking a stance; it frames a clear, defensible claim strong enough to absorb real-world exceptions without collapsing.',
    wrongReasons: [
      'nuanced theses still take a firm, clear stance rather than avoiding commitment.',
      'calibrated claims rely on rich, well-analyzed evidence across multiple perspectives.',
      'absolutes are often grammatically complete yet logically brittle under scrutiny.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'After describing three consecutive train cancellations in freezing sleet, a commuter columnist writes, "Truly, nothing invigorates the spirit like standing on an unheated platform watching a blank arrival board." What tone device operates here?',
    answer: 'Verbal irony, using mock praise to sharpen exasperation over service failures.',
    distractors: [
      'Literal gratitude praising winter transit delays for boosting commuter health.',
      'Neutral technical reporting recording winter platform temperatures objectively.',
      'Melancholy nostalgia longing for nineteenth-century steam locomotives.',
    ],
    rationale: 'Context exposes the gap between literal praise ("invigorates the spirit") and miserable reality (freezing sleet, blank board), generating wry verbal irony.',
    wrongReasons: [
      'taking the praise literally misses the obvious contrast with freezing sleet and canceled trains.',
      'the exaggerated mock-enthusiasm is clearly evaluative rather than neutral meteorological reporting.',
      'the sentence targets current commuter reliability rather than nostalgic steam-train history.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An essay about aging rural bridges begins with brisk, wry humor about potholes rattling coffee mugs, then turns gravely solemn when recounting a school-bus detour around a cracked span. Why is this tonal shift effective?',
    answer: 'Everyday humor lowers readers\' guard so the pivot to student safety hits with sharper force.',
    distractors: [
      'The tonal shift proves the author forgot how the essay began during revision.',
      'Opening lightly forbids the writer from treating structural safety seriously afterward.',
      'Shifting tone automatically confuses readers regardless of transitional cues.',
    ],
    rationale: 'Deliberate tonal contrast creates emotional leverage: opening with relatable commuter annoyance draws readers in before pivoting to undeniable public-safety stakes.',
    wrongReasons: [
      'moving strategically from minor annoyance to serious hazard shows controlled pacing, not forgetfulness.',
      'classic essays routinely move from wry observation to urgent civic gravity.',
      'when anchored by clear context (the school-bus detour), tonal shifts heighten impact clearly.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Describing a massive corporate data leak affecting forty million customers, an editorial calls the firm\'s apology "a somewhat underwhelming reply." What rhetorical figure is "somewhat underwhelming," and what effect does it create?',
    answer: 'Understatement (litotes), whose dry restraint spotlights the absurdity of the weak apology.',
    distractors: [
      'Hyperbole, inflating a tiny typo into an exaggerated global catastrophe.',
      'Alliteration, repeating harsh consonant sounds to imitate computer keyboards.',
      'Literal praise certifying that the company\'s apology satisfied every customer.',
    ],
    rationale: 'Deliberately understating a glaring failure ("somewhat underwhelming" for a 40-million-record breach) conveys cool, biting skepticism more cuttingly than shouting.',
    wrongReasons: [
      'understatement minimizes deliberately, the exact opposite of hyperbolic exaggeration.',
      '"somewhat underwhelming" relies on restrained meaning rather than repeated initial consonants.',
      'dry understatement critiques the apology\'s inadequacy rather than praising it.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'challenging',
    prompt: 'Which pair of adjectives best describes an author who cites flawed industry claims calmly, dismantles their arithmetic without name-calling, and urges stricter auditing?',
    answer: 'Measured yet incisive.',
    distractors: [
      'Hysterical and vindictive.',
      'Apathetic and indifferent.',
      'Whimsical and nostalgic.',
    ],
    rationale: 'Pairing "measured" (calm, disciplined restraint) with "incisive" (sharp analytical dismantling) captures nuanced nonfiction tone far better than a single blunt label.',
    wrongReasons: [
      'calm arithmetic dismantling without name-calling is the opposite of hysterical vindictiveness.',
      'urging stricter auditing shows engaged civic urgency rather than indifference.',
      'analytical auditing critique conveys seriousness rather than whimsical nostalgia.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '8.A', cognitiveProcess: 'apply', difficulty: 'challenging',
    prompt: 'A student wants to convey dry, restrained skepticism toward a stadium developer\'s rosy tax forecast without slipping into angry rant. Which sentence achieves that calibrated tone best?',
    answer: 'If past arena projections are any guide, taxpayers may wait decades to spot the promised windfall.',
    distractors: [
      'These greedy stadium crooks are obviously lying through their teeth to rob every single voter!',
      'Stadium forecasts are printed on paper spreadsheets inside municipal planning offices.',
      'Everyone should celebrate this flawless, guaranteed economic miracle without asking questions.',
    ],
    rationale: 'The wry conditional ("If past arena projections are any guide") paired with understated phrasing ("wait decades to spot") delivers pointed skepticism while keeping dignified ethos intact.',
    wrongReasons: [
      'name-calling ("crooks," "lying through their teeth") and exclamation marks collapse into ranting.',
      'stating where forecasts are printed stays flatly descriptive without expressing skepticism.',
      'uncritical celebration conveys gullible endorsement rather than restrained skepticism.',
    ],
  },

  // ================= UNIT 7 DEEPENING (19 items: 7.1=5, 7.2=5, 7.3=4, 7.4=5) =================
  {
    unit: 7, topicId: '7.1', practiceId: '3.C', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'In the sentence "Peer tutoring typically narrows algebra gaps when tutors receive structured training," which words function as qualifiers protecting the claim from easy refutation?',
    answer: '"Typically" and the conditional clause "when tutors receive structured training."',
    distractors: [
      'Only the two subject nouns "peer tutoring" and "algebra gaps."',
      'The verb "narrows," which makes the claim completely absolute.',
      'Nothing in the sentence qualifies the claim; it is a blanket universal rule.',
    ],
    rationale: 'Frequency adverbs ("typically") and scope conditions ("when tutors receive structured training") establish realistic boundaries so one poorly run tutoring club cannot topple the thesis.',
    wrongReasons: [
      'subject nouns identify the topic rather than setting probabilistic or conditional limits.',
      'the verb "narrows" names the action, while "typically" and "when..." supply the qualification.',
      'both "typically" and the "when" condition explicitly limit the claim away from universality.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A draft asserts: "Every museum should digitize all fragile artifacts immediately." Which qualified revision stays persuasive while respecting conservation limits?',
    answer: 'Museums should prioritize high-demand scans where light will not harm fragile surfaces.',
    distractors: [
      'Maybe some museums might possibly think about scanning a few random items someday.',
      'No museum should ever photograph any historic object under any circumstance.',
      'Every single museum on Earth must scan every thread and shard before Friday.',
    ],
    rationale: 'Replacing "every/all/immediately" with purposeful priorities ("high-demand collections") and a safety guardrail ("where light exposure will not harm") yields authoritative nuance without timidity.',
    wrongReasons: [
      'stacking weak hedges ("maybe," "might possibly," "random") drains conviction instead of qualifying smartly.',
      'flipping to a blanket ban replaces one untenable absolute with the opposite extreme.',
      'adding an absurd Friday deadline makes the absolute even less credible.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Compare weak hedging ("Perhaps public transit might sort of help traffic a bit") with disciplined qualification ("Expanding frequent bus lanes cuts peak congestion most markedly along dense job corridors"). Why does the second succeed?',
    answer: 'It narrows scope with concrete criteria rather than sounding unsure of its own claim.',
    distractors: [
      'It uses softer, vaguer adverbs so readers cannot tell what the writer believes.',
      'It removes all limits to claim buses eliminate every traffic jam worldwide.',
      'It avoids naming any specific geographic setting or commuting condition.',
    ],
    rationale: 'Disciplined qualification sharpens precision ("frequent bus lanes," "dense job corridors") while retaining confident analytical voice, whereas timid hedging signals uncertainty.',
    wrongReasons: [
      'vague adverbs ("perhaps," "sort of," "a bit") belong to the first weak sentence, not the second.',
      'specifying "dense job corridors" and "most markedly" deliberately avoids universal overclaiming.',
      'the revised sentence explicitly identifies dense job corridors as the key condition.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student writing on school dress codes wants to qualify the claim that uniform rules simplify mornings without erasing student expression. Which sentence strikes the best balance?',
    answer: 'Standardized palettes streamline mornings when students keep flexible cultural and fit choices.',
    distractors: [
      'Strict identical uniforms permanently eliminate every personal preference among teenagers.',
      'Dress codes are completely meaningless and no school has ever enforced one.',
      'Students like picking out clothes sometimes, though mornings can occasionally be busy.',
    ],
    rationale: 'Pairing a modest benefit ("streamline morning routines") with an explicit boundary ("provided students retain flexibility in fit, culture, and accessories") builds a thoughtful, defensible policy claim.',
    wrongReasons: [
      'claiming uniforms eliminate every preference states an unrealistic absolute without balance.',
      'asserting no school enforces dress codes contradicts everyday reality.',
      'casual observations about busy mornings lack a focused, arguable policy position.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '3.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'In a legal essay on eyewitness testimony, a writer uses modifiers such as "under dim lighting," "across high-stress intervals," and "absent prompt recording." What cumulative rhetorical effect do these qualifiers produce?',
    answer: 'They isolate exact reliability risk factors rather than attacking eyewitnesses as dishonest.',
    distractors: [
      'They prove eyewitness testimony is 100% infallible whenever recorded indoors.',
      'They pad sentences with unnecessary legal filler that hides the writer\'s stance.',
      'They suggest courts should abolish every witness interview in criminal trials.',
    ],
    rationale: 'Pinpointing specific cognitive conditions (lighting, stress, delay) keeps the critique fair, evidence-based, and constructive—targeting procedural flaws rather than witness integrity.',
    wrongReasons: [
      'naming conditions that impair memory never implies indoor recall is infallible.',
      'each modifier specifies a scientifically documented factor shaping memory accuracy.',
      'isolating risk conditions supports better interview protocols rather than banning witnesses.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'A writer opposing year-round fireworks sales writes: "Advocates reasonably note that seasonal booths help local charities raise funds; however, emergency-room burn costs and wildfire risks outweigh brief fundraising gains." How does this counterargument strengthen the essay?',
    answer: 'Addressing a genuine opposing benefit fairly enhances ethos before outweighing it with higher stakes.',
    distractors: [
      'Mentioning charity booths proves the writer secretly wants to expand fireworks sales.',
      'Acknowledging any opposing argument automatically forfeits the essay\'s main thesis.',
      'The sentence distorts opponents\' views into a ridiculous cartoon straw man.',
    ],
    rationale: 'Fairly granting real charity revenue demonstrates intellectual honesty, making the subsequent weighing against burn injuries and wildfire risk far harder for opponents to dismiss.',
    wrongReasons: [
      'granting one valid benefit before outweighing it reinforces rather than reverses the writer\'s opposition.',
      'thoughtful engagement with counterarguments is a hallmark of persuasive maturity, not surrender.',
      'citing actual charity fundraising represents opponents accurately rather than straw-manning them.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Which sentence commits a straw-man fallacy when addressing critics of mandatory volunteer hours for high school graduation?',
    answer: 'Critics simply want teenagers to stay selfish on couches and never help a single neighbor.',
    distractors: [
      'Critics reasonably worry that mandatory hours burden students who already work after-school jobs.',
      'Opponents note that coerced service can feel transactional rather than cultivating intrinsic civic pride.',
      'Some counselors argue flexible family-caregiving credits address equity gaps better than rigid quotas.',
    ],
    rationale: 'Caricaturing legitimate concerns about after-school jobs or intrinsic motivation as wanting teens "selfish on couches" attacks a distorted dummy instead of the real objection.',
    wrongReasons: [
      'highlighting working students\' schedule constraints represents a genuine, substantive objection fairly.',
      'noting the tension between coercion and intrinsic civic pride engages the real philosophical debate.',
      'citing flexible caregiving credits addresses equity constructively rather than distorting critics.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student writes a solid counterargument paragraph explaining why independent bookstores fear online price matching, then jumps straight to the conclusion without responding. What crucial step is missing?',
    answer: 'A clear rebuttal or reconciliation explaining why the writer\'s thesis still holds despite that concern.',
    distractors: [
      'Deleting the bookstore objection completely so the essay stays strictly one-sided.',
      'Repeating the bookstore owners\' fear three more times in louder exclamation marks.',
      'Switching the essay\'s thesis in the final line to agree entirely with the objection.',
    ],
    rationale: 'Leaving a strong counterargument unanswered undermines your own thesis; effective counterargument follows concession with a direct pivot and evidence-backed response.',
    wrongReasons: [
      'deleting a real objection weakens depth; responding to it constructively strengthens the argument.',
      'amplifying an unanswered objection hands the debate to the opposing side.',
      'abandoning your thesis at the finish breaks structural unity instead of resolving the tension.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why is embedding counterargument early—or integrating concessions inside relevant body paragraphs—often more organic than isolating one brief "Some people disagree" paragraph right before the conclusion?',
    answer: 'Dialogue woven where objections naturally arise makes the argument feel responsive and unified.',
    distractors: [
      'Counterarguments placed near the end of an essay are never read by audiences.',
      'Embedding concessions removes the need to cite any evidence supporting the main claim.',
      'Writing "Some people disagree" is always ungrammatical in standard American English.',
    ],
    rationale: 'Anticipating an objection right at the moment a reader thinks of it (for instance, addressing maintenance costs right after proposing bike lanes) keeps skeptical readers engaged continuously.',
    wrongReasons: [
      'late counterarguments can work too, yet timely inline engagement often feels far less formulaic.',
      'woven concessions still pair with vigorous supporting evidence for the writer\'s thesis.',
      'the drawback of "Some people disagree" is generic vagueness, not ungrammaticality.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '4.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'When refuting a counterargument that solar farms consume farmland, which response demonstrates the most sophisticated synthesis rather than bare denial?',
    answer: 'Acknowledge prime-soil concerns, then cite agrivoltaics—grazing sheep and shade crops beneath panels.',
    distractors: [
      'Claim falsely that solar panels float in midair and require zero square feet of land.',
      'Insist that regional food production does not matter compared with electricity grids.',
      'Ignore land-use questions completely and describe how silicon cells convert photons.',
    ],
    rationale: 'Granting the value of prime farmland and introducing dual-use agrivoltaics resolves the tension constructively—showing the two public goods can reinforce each other.',
    wrongReasons: [
      'denying obvious physical land footprints destroys credibility immediately.',
      'dismissing local food production alienates rural audiences and creates an unnecessary binary.',
      'switching to photovoltaic physics dodges the actual agricultural land-use objection.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '7.B', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Compare two sentences: (1) "Although transit fares rose 10%, ridership reached a record high." (2) "Although ridership reached a record high, transit fares rose 10%." How does clause subordination shift emphasis?',
    answer: 'Sentence 1 spotlights record ridership; Sentence 2 spotlights the fare hike as the main point.',
    distractors: [
      'Both sentences place identical rhetorical emphasis on rising transit fares.',
      'Sentence 1 implies ridership fell 10% because of the opening subordinating word.',
      'Subordinating conjunctions like "although" carry no impact on sentence focus.',
    ],
    rationale: 'In English syntax, the independent (main) clause receives primary prominence while the dependent ("although") clause steps into background concession—so swapping clauses reverses emphasis.',
    wrongReasons: [
      'reversing which idea sits in the independent clause clearly shifts which claim commands focus.',
      'Sentence 1 explicitly states ridership reached a record high despite the fare increase.',
      'subordination is one of the strongest syntactic tools for ranking competing ideas.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '7.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Read this periodic sentence from a civic essay: "After three bond votes, four flood studies, and two decades of shoreline erosion, the town finally approved the seawall." How does delaying the main clause enhance meaning?',
    answer: 'Stacking milestones makes readers feel the long delay before the vote lands.',
    distractors: [
      'Delaying the subject hides who actually voted on the municipal seawall.',
      'The periodic structure suggests the seawall was approved hastily overnight.',
      'Placing phrases before the main clause creates a grammatical comma splice.',
    ],
    rationale: 'A periodic sentence builds syntactic suspense—mirroring twenty years of stalled studies and votes so the final independent clause ("finally approved the seawall") lands with earned relief.',
    wrongReasons: [
      '"the town" clearly appears as the subject of the main clause at the sentence\'s climax.',
      'accumulating three votes, four studies, and two decades dramatizes prolonged delay, not haste.',
      'an introductory prepositional series followed by a comma and one independent clause is fully grammatical.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '8.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student draft contains three choppy simple sentences: "The library opened a tool desk. Renters borrowed drills. Home repairs became cheaper." Which combined revision best shows causal relationship and syntactic polish?',
    answer: 'Once the library opened a tool desk, renters borrowed drills and cut home-repair costs.',
    distractors: [
      'The library opened a tool desk, renters borrowed drills, home repairs became cheaper.',
      'The library opened a tool desk and renters borrowed drills and home repairs became cheaper.',
      'Opening a tool desk, home repairs became cheaper while drills were borrowed.',
    ],
    rationale: 'Subordinating the initial trigger ("Once the library opened...") and pairing active parallel predicates ("borrowed drills and cut costs") clarifies causation cleanly without choppiness or run-ons.',
    wrongReasons: [
      'joining three independent clauses solely with commas creates a double comma splice.',
      'stringing clauses with flat "and... and" coordination masks the cause-and-effect trigger.',
      '"Opening a tool desk, home repairs..." creates a dangling modifier (repairs did not open the desk).',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '8.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Following a 42-word complex sentence tracing tangled zoning rules, an essayist drops a four-word sentence: "Nothing got built." What stylistic effect does this sharp syntactic contrast produce?',
    answer: 'The abrupt short sentence delivers punchy finality that dramatizes bureaucratic paralysis.',
    distractors: [
      'The four-word sentence proves the writer ran out of vocabulary to explain housing.',
      'Short sentences are grammatically invalid immediately after long complex sentences.',
      'Varying sentence length weakens formal voice in academic and civic nonfiction.',
    ],
    rationale: 'Alternating a labyrinthine sentence with a blunt four-word verdict enacts the essay\'s critique structurally—making readers feel the sudden dead-end of tangled red tape.',
    wrongReasons: [
      'a deliberate four-word punchline reflects high rhetorical control rather than limited vocabulary.',
      '"Nothing got built" has a complete subject and verb and is grammatically sound.',
      'intentional variation in sentence length is a hallmark of engaging, authoritative prose.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.C', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Examine how the colon functions in this sentence: "The harbor restoration depends on one unglamorous ingredient: clean oyster shells." What rhetorical effect does the colon create?',
    answer: 'It pauses anticipation after an independent clause to spotlight the surprising answer.',
    distractors: [
      'It joins two unrelated sentences that share no logical connection.',
      'It signals that "clean oyster shells" is an optional parenthetical aside.',
      'It replaces a missing verb inside an incomplete introductory fragment.',
    ],
    rationale: 'Used after a complete independent clause, a colon acts like a rhetorical spotlight—focusing reader attention directly onto the dramatic reveal ("clean oyster shells").',
    wrongReasons: [
      'the colon tightly links the setup ("one unglamorous ingredient") to its exact identity.',
      'parentheses soften optional asides, whereas a colon elevates the element following it.',
      'the clause before the colon ("The harbor restoration depends on one unglamorous ingredient") is already complete.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Compare using parentheses versus em dashes around the same interruption: "The stadium bond—passed by just 412 votes—commits tax revenue for thirty years." Why might a writer pick em dashes over parentheses here?',
    answer: 'Em dashes emphasize the razor-thin 412-vote margin rather than tucking it quietly aside.',
    distractors: [
      'Parentheses are prohibited around numbers in standard American English.',
      'Em dashes signal that the 412-vote detail is irrelevant trivia readers may skip.',
      'Using em dashes converts an independent clause into a dependent fragment.',
    ],
    rationale: 'Punctuation calibrates volume: parentheses whisper supplementary context, commas integrate smoothly, and em dashes amplify an interrupting detail for sharp rhetorical emphasis.',
    wrongReasons: [
      'parentheses routinely enclose numerical figures when a writer wants understated tone.',
      'highlighting a detail with em dashes draws attention to it rather than marking it skippable.',
      'the main clause ("The stadium bond commits tax revenue for thirty years") stays grammatically complete.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '8.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Which revision correctly repairs the comma splice in "Solar installations doubled in two years, grid storage lagged behind"?',
    answer: 'Solar installations doubled in two years; however, grid storage lagged behind.',
    distractors: [
      'Solar installations doubled in two years, however grid storage lagged far behind.',
      'Solar installations doubled in two years; while grid storage lagged behind.',
      'Solar installations doubled in two years grid storage slowly lagged behind.',
    ],
    rationale: 'A semicolon cleanly separates two complete independent clauses while "however," signals the contrast logically—eliminating the comma splice.',
    wrongReasons: [
      'placing a comma before "however" between two independent clauses still produces a comma splice.',
      'a semicolon cannot join an independent clause to a dependent fragment ("while grid storage lagged").',
      'deleting all punctuation between two independent clauses creates a fused run-on sentence.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '8.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Identify the sentence that corrects a misplaced/dangling modifier cleanly: Draft — "Walking along the restored riverbank, dozens of blooming milkweed clusters greeted our class."',
    answer: 'Walking along the restored riverbank, our class spotted dozens of blooming milkweed clusters.',
    distractors: [
      'Walking along the restored riverbank, blooming milkweed clusters were greeting our class.',
      'Dozens of blooming milkweed clusters, walking along the riverbank, greeted our class.',
      'Walking along the restored riverbank; dozens of blooming milkweed clusters greeted us.',
    ],
    rationale: 'An introductory participial phrase ("Walking along the restored riverbank") must be followed immediately by the actual agent walking ("our class"), not the milkweed clusters.',
    wrongReasons: [
      'placing "blooming milkweed clusters" right after the comma still implies the plants were walking.',
      'moving the participial phrase directly beside milkweed clusters locks in the same illogical modifier.',
      'inserting a semicolon turns the participial opener into an ungrammatical standalone fragment.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '8.C', cognitiveProcess: 'apply', difficulty: 'challenging',
    prompt: 'Which sentence correctly uses a semicolon to prevent confusion inside a complex series with internal commas?',
    answer: 'The panel invited Maya Lin, an architect; Dr. Luis Vega, a hydrologist; and Owen Brooks, a mayor.',
    distractors: [
      'The panel invited; Maya Lin, an architect, Dr. Luis Vega, a scientist, and Owen Brooks, a mayor.',
      'The panel invited Maya Lin; an architect, Dr. Luis Vega; a hydrologist, plus Owen Brooks, a mayor.',
      'The panel invited Maya Lin, an architect: Dr. Luis Vega, a hydrologist: and Mayor Owen Brooks.',
    ],
    rationale: 'Super-commas (semicolons) cleanly separate three list items that each contain internal appositive commas, preventing readers from miscounting six separate guests instead of three.',
    wrongReasons: [
      'putting a semicolon immediately after the transitive verb "invited" splits verb from object improperly.',
      'placing semicolons between each person and their own title breaks up each appositive pair.',
      'colons introduce lists or explanations and cannot serve as repeated separators between list items.',
    ],
  },

  // ================= UNIT 8 DEEPENING (20 items: 8.1=5, 8.2=5, 8.3=5, 8.4=5) =================
  {
    unit: 8, topicId: '8.1', practiceId: '1.B', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Speaking to skeptical rural landowners about a new public greenway trail, a conservationist begins by affirming private-property boundary fencing and litter-patrol funding. Why is this opening strategic?',
    answer: 'Meeting listeners\' primary fears upfront builds trust before presenting trail benefits.',
    distractors: [
      'Discussing fencing proves the speaker opposes outdoor walking trails entirely.',
      'Opening with property concerns wastes time that belongs exclusively to scenic trail photos.',
      'Mentioning litter patrols insults landowners by blaming them for roadside trash.',
    ],
    rationale: 'Rogerian and audience-centered persuasion defuses high-stakes objections first—showing skeptical listeners that their core concerns (boundaries and upkeep) are genuinely respected.',
    wrongReasons: [
      'building safeguards into a trail plan advances the proposal responsibly rather than opposing it.',
      'skipping landowners\' central fears would cause them to tune out scenic trail benefits completely.',
      'funding trail litter patrols reassures neighbors about visitor upkeep rather than blaming residents.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '2.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student advocating a four-day summer robotics camp writes to a mixed audience of budget-minded taxpayers and excited middle-school families. Which framing bridges both groups best?',
    answer: 'Pair hands-on student engineering stories with shared school-lab hosting that keeps costs modest.',
    distractors: [
      'Write exclusively about circuit boards while ignoring camp tuition and facility expenses.',
      'Focus solely on municipal utility line items without mentioning what students will build.',
      'Tell taxpayers that anyone questioning camp budgets dislikes youth science education.',
    ],
    rationale: 'Mixed audiences hold overlapping yet distinct priorities: combining engaging student outcomes for families with frugal facility sharing for taxpayers builds broad coalition support.',
    wrongReasons: [
      'omitting budget discipline leaves fiscal taxpayers unaddressed and skeptical.',
      'purely dry utility accounting fails to excite families about student learning.',
      'attacking budget-conscious residents alienates key voters instead of earning consensus.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '1.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In an op-ed urging longtime print subscribers to welcome a newspaper\'s new audio-edition app, the editor writes, "Your Sunday morning ink-stained table is not going anywhere; we are simply adding a voice for Monday\'s commute." What audience fear does she calm?',
    answer: 'Loyal readers\' worry that digital innovation will erase the print paper they cherish.',
    distractors: [
      'Commuters\' fear that audio apps require buying physical newsprint every Monday.',
      'Advertisers\' concern that Sunday newspapers contain too many sports photographs.',
      'Younger readers\' complaint that print editions are too quiet on trains.',
    ],
    rationale: 'Reassuring longtime print readers that the beloved Sunday edition stays intact lowers resistance to change and frames audio as an additive convenience rather than a replacement.',
    wrongReasons: [
      'the reassurance targets print loyalists afraid of losing paper, not commuters afraid of newsprint.',
      'the quote centers on print continuity versus audio convenience, not sports-photo layouts.',
      'the editor addresses Sunday print subscribers\' attachment rather than complaints about quiet trains.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '2.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'When addressing an audience openly hostile to raising local parking-meter rates, which stylistic posture is most persuasive?',
    answer: 'Respectful acknowledgement of driver frustration paired with dedicated sidewalk funds.',
    distractors: [
      'Mocking drivers for expecting affordable parking near downtown grocery stores.',
      'Burying the rate increase in confusing bureaucratic prose hoping nobody notices.',
      'Using all-capital warning banners declaring opponents enemies of urban progress.',
    ],
    rationale: 'Hostile audiences resist condescension or evasiveness immediately; transparent candor plus tangible neighborhood benefits (dedicated sidewalk repair) earns a fair hearing.',
    wrongReasons: [
      'mocking listeners entrenches hostility and destroys any chance of persuasion.',
      'evasive bureaucratic fog triggers suspicion and resentment once voters spot the rate hike.',
      'shouting in all caps and labeling opponents "enemies" guarantees backlash.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '1.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why might a climate scientist switch from saying "anthropogenic radiative forcing" in a journal paper to saying "heat-trapping blanket of exhaust" in a community talk?',
    answer: 'Translating jargon into vivid imagery respects non-specialists without losing scientific accuracy.',
    distractors: [
      'Community audiences have no interest in understanding how atmospheric warming functions.',
      'Using plain imagery proves the scientist no longer trusts peer-reviewed climate physics.',
      'Scientific journals forbid using accurate terminology when publishing research findings.',
    ],
    rationale: 'Audience-aware register adjustment selects vocabulary that illuminates meaning for the room—preserving underlying scientific truth while replacing insider jargon with vivid clarity.',
    wrongReasons: [
      'accessible metaphors invite community comprehension rather than assuming listeners do not care.',
      'translating jargon for public talks reflects skilled communication, not doubt in physics.',
      'specialist journals value exact technical terms because their peer readers share that lexicon.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'A bar chart in a lobbying flyer shows city crime rising sharply, yet close inspection reveals the vertical y-axis starts at 96% instead of 0%—magnifying a 1.5-percentage-point shift into a towering bar. What visual rhetoric distortion is occurring?',
    answer: 'A truncated y-axis exaggerates a tiny numerical change to trigger alarm.',
    distractors: [
      'Starting at 96% makes the visual difference look smaller than it truly is.',
      'Bar charts are mathematically required to start above 90% on every axis.',
      'Truncating an axis proves the raw percentages themselves were never collected.',
    ],
    rationale: 'Because readers judge bar height proportionally, slicing off the lower 96% of a bar chart visually inflates minor fluctuations into dramatic spikes—a classic quantitative rhetoric trap.',
    wrongReasons: [
      'truncating the baseline visually exaggerates rather than shrinks small percentage shifts.',
      'honest bar charts normally begin at zero so bar areas correspond faithfully to true proportions.',
      'the raw numbers may be real while the visual scaling intentionally skews viewer perception.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A regional report argues County A has "twice as many bicycle crashes" as County B (40 vs. 20), yet omits that County A has ten times as many daily bicycle commuters. What quantitative flaw weakens this comparison?',
    answer: 'Comparing raw totals without per-capita or per-trip rates distorts true relative risk.',
    distractors: [
      'Forty is not mathematically twice as large as twenty.',
      'Bicycle crash counts can never be displayed inside municipal traffic tables.',
      'County B\'s twenty crashes prove nobody rides bicycles anywhere in County B.',
    ],
    rationale: 'Raw counts ignore population exposure: 40 crashes across ten times as many riders actually indicates a far LOWER crash rate per trip in County A than 20 crashes in County B.',
    wrongReasons: [
      '40 is indeed double 20 arithmetically; the distortion lies in ignoring vastly different ridership bases.',
      'crash data belongs in traffic reports once properly normalized per rider or per million miles.',
      'twenty crashes obviously confirm people ride bicycles in County B, just in smaller total numbers.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A public-health poster contrasts a tiny faded gray cup representing daily added sugar guidelines beside a towering neon-red stack of sugar cubes labeled "One 20-oz Soda." What visual rhetoric strategy drives its message?',
    answer: 'Dramatic scale and color contrast convert abstract grams into instant physical shock.',
    distractors: [
      'Neutral muted typography asks readers to calculate grams using algebraic formulas.',
      'Matching gray tones on both objects disguise the difference in sugar volume.',
      'The visual relies strictly on dense medical footnotes rather than spatial proportion.',
    ],
    rationale: 'Pairing stark scale contrast with alarming red versus quiet gray translates abstract nutrition labels into an immediately legible visual argument anyone grasps in two seconds.',
    wrongReasons: [
      'the poster replaces mental gram math with direct spatial proportion and bold color emphasis.',
      'the neon-red tower sharply contrasts with—rather than matching—the pale gray guideline cup.',
      'immediate visual proportion drives the persuasion rather than dense medical footnotes.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '3.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'An editorial cartoon depicts a tiny umbrella labeled "Patchwork Local Grants" held beneath a massive storm cloud labeled "Regional Flood Costs." What implicit claim does this visual metaphor advance?',
    answer: 'Small fragmented local grants are vastly inadequate for the scale of regional flooding.',
    distractors: [
      'Local grants have completely stopped regional rainstorms from forming.',
      'Residents should purchase larger personal umbrellas instead of funding infrastructure.',
      'Flooding affects only coastal umbrella factories and spares inland towns.',
    ],
    rationale: 'Visual scale disparity between a fragile umbrella and an overwhelming storm cloud argues visually that coordinated regional funding—not tiny piecemeal grants—is required.',
    wrongReasons: [
      'the overwhelmed umbrella shows inadequacy rather than successful prevention of flooding.',
      'the umbrella is a clear political metaphor for grant size, not literal retail shopping advice.',
      'nothing in the cartoon narrows flooding to umbrella manufacturing.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'When integrating a quantitative chart from a Synthesis source packet into an argument paragraph, which student move demonstrates strongest analytical craft?',
    answer: 'Synthesize the key trend and explain its significance to your claim instead of reciting every cell.',
    distractors: [
      'Transcribe all twenty-four rows of numbers verbatim inside one dense paragraph.',
      'Write "See Source D\'s chart for details" without mentioning what the chart shows.',
      'Round up unfavorable percentages silently so the chart supports your claim harder.',
    ],
    rationale: 'Treating a table or graph as active rhetorical evidence means distilling its decisive trend (or outlier) cleanly and connecting that pattern straight to your line of reasoning.',
    wrongReasons: [
      'dumping twenty-four raw table rows verbatim drowns commentary in unreadable numbers.',
      'telling readers to look at Source D without naming the finding abandons analytical explanation.',
      'altering or inflating numbers falsifies evidence and violates academic integrity.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'A civic speaker arguing for regular bridge inspections states, "Skipping routine paint and bolt checks to save this year\'s budget is like canceling oil changes to save forty dollars before the engine seizes." How does this analogy function?',
    answer: 'It maps unfamiliar municipal infrastructure upkeep onto an everyday false-economy choice readers know.',
    distractors: [
      'It proves municipal bridges run on internal-combustion gasoline engines.',
      'It distracts listeners from infrastructure budgets by advertising local auto shops.',
      'It argues that forty dollars is enough to repaint a suspension bridge.',
    ],
    rationale: 'Effective rhetorical analogy borrows an intuitive everyday truth (neglecting cheap oil changes invites catastrophic engine failure) to clarify why deferring maintenance wastes taxpayer money.',
    wrongReasons: [
      'analogies highlight shared structural logic (false economy), not literal mechanical identity.',
      'citing routine car care clarifies preventive budgeting rather than promoting auto mechanics.',
      'forty dollars anchors the familiar car comparison rather than pricing bridge steel.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In an essay advocating neighborhood tool libraries, the author alludes briefly to Benjamin Franklin\'s 1731 Library Company of Philadelphia. What rhetorical work does this historical allusion perform?',
    answer: 'It roots modern shared-resource borrowing in a respected American tradition of civic pragmatism.',
    distractors: [
      'It proves Benjamin Franklin invented cordless lithium-ion power drills.',
      'It shows that modern lending libraries should exclude anyone living outside Philadelphia.',
      'It replaces all contemporary cost or usage evidence with eighteenth-century trivia.',
    ],
    rationale: 'Connecting tool sharing to Franklin\'s founding civic library elevates a modern grassroots idea into an enduring American tradition of practical self-reliance and cooperation.',
    wrongReasons: [
      'the allusion links shared civic lending principles rather than attributing modern drills to Franklin.',
      'referencing Philadelphia\'s pioneering example models national inspiration rather than geographic exclusion.',
      'brief allusions reinforce ethos and tradition alongside—not instead of—modern evidence.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '7.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'A commentator argues, "Allowing teens to choose one elective course is like letting toddlers fly commercial airliners." Why does this comparison collapse as a faulty analogy?',
    answer: 'Picking a supervised elective carries far lower risk and skill demands than piloting jets.',
    distractors: [
      'Analogies are never allowed to compare two fields from different professions.',
      'High-school students are legally permitted to pilot commercial jets without training.',
      'Comparing two choices always requires citing exact aviation fuel prices.',
    ],
    rationale: 'An analogy succeeds only when relevant structural similarities hold; equating guided adolescent course selection with untrained toddlers flying airliners exaggerates risk absurdly.',
    wrongReasons: [
      'cross-domain analogies work brilliantly when underlying logic aligns—the flaw here is wild disproportion.',
      'neither teens nor toddlers fly commercial airliners without licensing, exposing the comparison\'s absurdity.',
      'fuel pricing is irrelevant; the logical breakdown is mismatched competence and consequence.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '8.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A writer wants a sharp, disciplined metaphor to describe how fragmented transit schedules strand night-shift hospital workers. Which option integrates imagery most cleanly?',
    answer: 'When bus routes stop at ten, the city draws an invisible curfew around night-shift caregivers.',
    distractors: [
      'Buses stopping at ten are a tsunami of broken volcanic jigsaw puzzles raining down on workers.',
      'Late-night buses are literally wooden ships sailing across stormy oceans.',
      'Buses do not run after ten o\'clock at night, which is a metaphor for buses stopping.',
    ],
    rationale: 'Calling ten-o\'clock route cutoffs an "invisible curfew" uses one crisp, apt metaphor that clarifies real mobility restriction without mixed-metaphor clutter.',
    wrongReasons: [
      'piling tsunami, volcano, and jigsaw puzzle together creates a garbled mixed metaphor.',
      'likening city buses to wooden sailing ships is strained and obscures night-shift realities.',
      'calling a literal statement "a metaphor for itself" creates circular nonsense rather than imagery.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An urban ecologist writes that pocket parks act as "stepping-stones for migrating pollinators across a sea of concrete." How does this extended metaphor clarify her conservation claim?',
    answer: 'It visualizes small green patches as vital connected links across an otherwise hostile cityscape.',
    distractors: [
      'It implies cities should flood downtown streets with saltwater for ocean wildlife.',
      'It argues that large regional wildlife preserves are completely useless for bees.',
      'It confuses readers by claiming pollinators walk physically on stone garden paths.',
    ],
    rationale: 'Framing pocket parks as "stepping-stones" across a "sea of concrete" instantly explains habitat connectivity—showing why even small green plots keep migration corridors alive.',
    wrongReasons: [
      '"sea of concrete" is figurative imagery for unbroken pavement, not a call to flood streets.',
      'highlighting urban stepping-stones complements large preserves rather than dismissing them.',
      'ecological "stepping-stones" clearly signify linked rest/forage stops rather than literal footpaths.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '8.B', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Which revision corrects faulty parallelism in "The neighborhood grant funds repairing rooftops, weatherizing windows, and to plant shade trees"?',
    answer: 'The neighborhood grant funds repairing rooftops, weatherizing windows, and planting shade trees.',
    distractors: [
      'The neighborhood grant funds repairing rooftops, to weatherize windows, and shade trees.',
      'The neighborhood grant funds rooftops repaired, weatherizing windows, and to plant trees.',
      'The neighborhood grant funds repairing rooftops; weatherizing windows; and also tree planting.',
    ],
    rationale: 'Aligning all three coordinated items in matching gerund-phrase form ("repairing..., weatherizing..., and planting...") creates crisp grammatical symmetry and rhythmic momentum.',
    wrongReasons: [
      'mixing gerund ("repairing"), infinitive ("to weatherize"), and bare noun ("shade trees") breaks parallelism twice.',
      'mixing past participle, gerund, and infinitive forms keeps the series structurally mismatched.',
      'semicolons are unnecessary without internal commas, and "also tree planting" breaks verb-object symmetry.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In a graduation address, a speaker declares: "We did not inherit quiet libraries by accident; we did not inherit clean rivers by luck; we will not preserve either by silence." How does this anaphora and parallelism heighten impact?',
    answer: 'Repeated cadence links past civic effort to present duty with memorable urgency.',
    distractors: [
      'Repeating "we" three times proves the speaker forgot what nouns to use next.',
      'Parallel clauses soften emotional energy into dry bureaucratic neutrality.',
      'The sentence implies libraries and rivers maintain themselves automatically.',
    ],
    rationale: 'Anaphora ("we did not inherit... we will not preserve") builds rhythmic momentum across two past truths so the third pivot ("by silence") lands as a compelling civic challenge.',
    wrongReasons: [
      'intentional anaphora is a classic oratorical strategy for emphasis, not vocabulary forgetfulness.',
      'tight parallel cadence amplifies persuasive resonance rather than flattening tone.',
      'rejecting "accident," "luck," and "silence" insists active civic stewardship is indispensable.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Consider the antithesis: "Ask not how loudly an institution advertises its values, but how consistently its budget funds them." What makes this syntactic balance effective?',
    answer: 'Contrasting parallel halves exposes the gap between rhetoric and actual resource commitment.',
    distractors: [
      'It recommends that public institutions stop publishing budgets completely.',
      'It argues that advertising slogans always match spending priorities.',
      'Its symmetrical structure hides the speaker\'s skeptical attitude.',
    ],
    rationale: 'Antithesis sharpens moral and logical contrast—juxtaposing "how loudly... advertises" directly against "how consistently... funds" in mirror grammar so the critique rings memorably.',
    wrongReasons: [
      'highlighting budget funding urges transparent accountability rather than hiding budgets.',
      'the antithesis specifically critiques mismatches between loud slogans and actual spending.',
      'balanced syntax sharpens—rather than conceals—the speaker\'s incisive skepticism.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '8.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student wants to emphasize urgency in a conclusion advocating local blood donations by revising: "Donors give time, and they also give comfort, and sometimes they save lives too." Which revision delivers the cleanest ascending parallel rhythm?',
    answer: 'Every donor gives an hour of time, a measure of comfort, and a chance at life.',
    distractors: [
      'Donors give time and also comfort is given by them and lives might get saved.',
      'Time, comfort, and saving lives are things that donors occasionally do give.',
      'Donors give an hour, plus comforting feelings, and to save someone\'s life as well.',
    ],
    rationale: 'Tricolon built from three crisp parallel noun phrases ascending in magnitude ("an hour of time," "a measure of comfort," "a chance at life") creates unmistakable rhetorical elevation.',
    wrongReasons: [
      'shifting abruptly from active to passive voice ("comfort is given") breaks parallel rhythm.',
      'weak phrasing ("things that donors occasionally do give") drains closing impact.',
      'mixing noun phrase, participle phrase, and infinitive breaks grammatical symmetry.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '8.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why should writers deploy striking rhetorical syntax—such as chiasmus, anaphora, or dramatic one-sentence paragraphs—sparingly at pivotal moments rather than in every single paragraph?',
    answer: 'Used at key pivots, heightened cadence lands sharply; overused, it feels gimmicky.',
    distractors: [
      'English style guides prohibit using more than one parallel sentence per essay.',
      'Frequent rhythmic syntax automatically introduces comma splices and fragments.',
      'Readers ignore heightened style unless every paragraph rhymes identically.',
    ],
    rationale: 'Stylistic power relies on contrast: clear, varied prose carries everyday reasoning smoothly so that an occasional antithetical or anaphoric line lands with genuine force.',
    wrongReasons: [
      'parallelism is welcome throughout prose; the caution targets overusing dramatic oratorical flourishes.',
      'rhetorical syntax can be completely grammatical even when overused stylistically.',
      'nonfiction rhetoric relies on varied cadence and precision, never forced rhyming.',
    ],
  },

  // ================= UNIT 9 DEEPENING (17 items: 9.1=4, 9.2=4, 9.3=4, 9.4=5) =================
  {
    unit: 9, topicId: '9.1', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'In a Synthesis packet on banning single-use plastic bags, Source A (marine biologist) cites coastal litter drops of 45%, Source B (grocer) notes thicker paper bags cost twice as much, and Source C (economist) shows a 10-cent fee shifts 80% of shoppers to reusable totes. How should a writer put them in dialogue?',
    answer: 'Pair Source A\'s ecological gain with Source C\'s modest fee to offset Source B\'s paper-cost burden.',
    distractors: [
      'Write three separate summary paragraphs labeled Source A, Source B, and Source C with no links.',
      'Cite only Source A and pretend Sources B and C do not appear in the packet.',
      'Claim Source B and Source A completely agree that paper bags cost nothing.',
    ],
    rationale: 'True synthesis weaves sources into active conversation around your own criteria—here deploying Source C\'s reusable-tote fee directly to solve Source B\'s cost complaint while preserving Source A\'s cleanup.',
    wrongReasons: [
      'isolated source-by-source summaries ("data dumps") fail to synthesize competing perspectives.',
      'ignoring cost tradeoffs in Source B weakens policy depth and misses a strong synthesis move.',
      'Source B specifically flags higher paper-bag costs rather than claiming paper bags are free.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '5.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Source A (a national survey) finds 68% of commuters want rail expansion, while Source D (a local transit budget) reveals maintenance backlogs already exceed $40 million. What synthesis insight emerges from reading A alongside D?',
    answer: 'Demand is strong, yet lasting expansion requires fixing existing backlogs first.',
    distractors: [
      'Source D proves that 68% of commuters secretly oppose riding public trains.',
      'Source A proves that the $40 million maintenance backlog does not exist.',
      'Because A and D show tension, no defensible policy recommendation can be made.',
    ],
    rationale: 'Holding both facts together yields a nuanced, pragmatic policy stance: honoring commuter appetite for rail while sequencing deferred maintenance ahead of new extensions.',
    wrongReasons: [
      'a maintenance deficit reflects funding history rather than contradicting commuters\' desire for rail.',
      'strong public support never erases documented infrastructure repair costs.',
      'navigating tension between demand and budget reality is the exact core of strong synthesis.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '6.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Which topic sentence best leads a Synthesis body paragraph with the WRITER\'S own analytical claim rather than handing control to a source?',
    answer: 'Lasting affordability depends less on startup grants than on steady local upkeep funding.',
    distractors: [
      'Source B is a short municipal report written in 2024 about park budgets.',
      'According to Source C, there are several interesting facts regarding city funding.',
      'First, I will summarize Source A and then explain what Source D says afterward.',
    ],
    rationale: 'Leading with your own conceptual criterion ("predictable local maintenance funding") puts you firmly in charge of the argument, allowing multiple sources to converse beneath your claim.',
    wrongReasons: [
      'introducing a paragraph by describing Source B turns the essay into a passive source summary.',
      'opening with "According to Source C" hands rhetorical authority over to one document.',
      'promising to summarize Source A then Source D signals disconnected reporting instead of synthesis.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '3.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'When two credible sources in a Synthesis packet report conflicting unemployment numbers after a minimum-wage rise, what is the most rigorous analytical response?',
    answer: 'Compare their timeframes, regions, and covered industries to explain why both findings diverge.',
    distractors: [
      'Average the two incompatible charts blindly without checking what each measured.',
      'Declare whichever source contradicts your thesis to be fraudulent propaganda.',
      'Omit both sources completely and rely solely on personal childhood guesses.',
    ],
    rationale: 'Reconciling divergent credible studies by examining methodology—short-term vs. multi-year windows or restaurant vs. retail sectors—demonstrates advanced analytical sophistication.',
    wrongReasons: [
      'averaging mismatched datasets blindly produces a meaningless hybrid number.',
      'dismissing reputable conflicting evidence as propaganda destroys balanced academic ethos.',
      'ignoring packet evidence for personal guesses undermines a synthesis essay\'s foundation.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'In an essay favoring open-access public university textbooks, the writer notes, "Commercial publishers understandably invest heavily in peer-reviewed editing and interactive problem banks." What strategic role does this concession serve?',
    answer: 'It shows fair grasp of editing costs before explaining how public grants fund peer review.',
    distractors: [
      'It proves that open-access textbooks can never undergo peer review.',
      'It contradicts the thesis so thoroughly that the writer should switch sides.',
      'It flatters commercial publishers so they will buy copies of the essay.',
    ],
    rationale: 'Acknowledging legitimate editorial costs proves the writer is not naïve—clearing the way to show how university consortia and public grants replicate peer-reviewed quality at zero student cost.',
    wrongReasons: [
      'crediting commercial editing never implies open-access texts like OpenStax lack peer review.',
      'a measured concession strengthens a thesis when followed by an evidence-backed pivot.',
      'concession serves reader credibility and civic fairness, not commercial flattery.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Which sentence executes a clean "Grant -> Pivot -> Outweigh" concession move in an argument for pedestrianizing a historic main street?',
    answer: 'While pedestrian plazas reroute vans, morning loading windows keep supply access and lift shop foot traffic.',
    distractors: [
      'Delivery drivers are completely wrong to worry about loading crates onto sidewalks.',
      'Converting two blocks to pedestrian plazas hurts deliveries so badly that the plan must be canceled.',
      'Pedestrian plazas have stone pavers, and delivery vans also use gasoline engines.',
    ],
    rationale: 'Granting the real delivery-rerouting friction ("While..."), pivoting immediately, and showing how morning loading windows reconcile supply access with higher foot traffic resolves the conflict cleanly.',
    wrongReasons: [
      'dismissing drivers\' delivery logistics outright skips concession and weakens speaker fairness.',
      'conceding defeat without a pivot abandons the writer\'s own pro-plaza thesis.',
      'listing unrelated physical details neither grants nor resolves the delivery objection.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'What separates a "genuine concession" from a "hollow token nod" in a persuasive essay?',
    answer: 'A genuine concession engages an opponent\'s strongest point rather than dismissing a tiny quibble.',
    distractors: [
      'A genuine concession agrees with 100% of the opposing argument across the entire essay.',
      'A token nod cites three peer-reviewed studies while a genuine concession cites none.',
      'Genuine concessions must always appear in parentheses inside the final footnote.',
    ],
    rationale: 'Steel-manning an opponent\'s most compelling concern shows confidence and rigor; tossing off a vague "Some disagree, but they\'re wrong" convinces nobody.',
    wrongReasons: [
      'conceding one valid point preserves your overarching stance rather than surrendering 100%.',
      'substantive concessions rely on accurate evidence from opposing perspectives, not empty assertions.',
      'concessions belong directly inside the body reasoning where readers actively weigh tradeoffs.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '4.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why does using a subordinate clause for the conceded point ("Although startup desalination plants demand high electricity...") and the main clause for your counter-claim ("...renewable-powered coastal plants still anchor drought resilience") improve persuasive structure?',
    answer: 'Syntactic rank mirrors argumentative rank—crediting cost while landing firmly on resilience.',
    distractors: [
      'Subordinate clauses hide the conceded point so readers never read the words inside them.',
      'Main clauses are reserved strictly for opposing viewpoints in academic rhetoric.',
      'This structure eliminates the need to support drought resilience with evidence.',
    ],
    rationale: 'Pairing concession with grammatical subordination keeps the writer\'s main claim in the position of greatest syntactic force while still demonstrating visible fairness.',
    wrongReasons: [
      'readers clearly register the opening concession; subordination simply ranks it beneath the main claim.',
      'main clauses normally carry the writer\'s primary thrust rather than the opponent\'s objection.',
      'strong syntax frames evidence effectively but never substitutes for proving drought resilience.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'An opponent argues that public libraries should cut print-book budgets because "everything is free online." Which refutation dismantles the premise directly using evidence?',
    answer: 'Cite paywalls, copyright limits, and home broadband gaps proving free online access is a myth.',
    distractors: [
      'Claim that anyone who uses the internet dislikes reading printed literature.',
      'Insist that digital screens never display accurate encyclopedias or public archives.',
      'Ignore the claim and list the library\'s weekday opening hours instead.',
    ],
    rationale: 'Targeting the opponent\'s exact false premise ("everything is free online") with concrete realities—paywalls, copyright, and broadband gaps—refutes the argument cleanly without distortion.',
    wrongReasons: [
      'attacking internet users\' reading tastes sidesteps the actual budget premise with an ad hominem.',
      'denying that accurate online archives exist creates an easily disproved counter-claim.',
      'listing opening hours dodges the funding objection completely.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '3.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In refuting a claim that electric school buses fail in winter, a writer cites three Minnesota districts operating electric routes reliably at -15°F after installing pre-heating chargers. What refutation strategy is this?',
    answer: 'Counter-example refutation showing pre-heating design overcomes cold-weather bus limits.',
    distractors: [
      'Ad hominem attack questioning the personal character of diesel-bus mechanics.',
      'Circular reasoning repeating "electric buses work because they are electric."',
      'False dilemma forcing districts to choose between winter classes and warm buses.',
    ],
    rationale: 'Presenting real cold-climate counter-examples paired with the enabling mechanism (pre-heating chargers) disproves the blanket failure claim constructively.',
    wrongReasons: [
      'citing Minnesota fleet data focuses on empirical performance, not personal attacks.',
      'evidence from three subzero districts breaks circularity with concrete operational proof.',
      'showing how pre-heating chargers keep buses running resolves—rather than manufactures—a dilemma.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A classmate\'s refutation paragraph reads: "Opponents say bike lanes slow ambulances, which is ridiculous because nobody cares about five seconds." How should this refutation be revised?',
    answer: 'Respect safety stakes and cite fire-department tests showing wide lanes clear stalled cars.',
    distractors: [
      'Add stronger insults calling ambulance drivers overly cautious about downtown streets.',
      'Remove all mention of emergency vehicles so the objection disappears from view.',
      'Claim falsely that ambulances never use city streets containing bike lanes.',
    ],
    rationale: 'Dismissing emergency response time as trivial alienates every reader; taking safety seriously and refuting the premise with actual fire-department corridor data wins real persuasion.',
    wrongReasons: [
      'insulting first responders destroys speaker ethos instantly.',
      'hiding a prominent public-safety objection leaves skeptical city leaders unconvinced.',
      'making an easily disproved false claim about ambulance routes undermines credibility.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '3.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why is "refutation by weighing criteria" (showing that even if a minor cost occurs, a larger public value outweighs it) often more realistic than trying to prove an opponent has zero valid facts?',
    answer: 'Real policy involves tradeoffs; proving your priority outweighs a modest cost is far more credible.',
    distractors: [
      'Policy opponents never possess a single accurate statistic or real-world concern.',
      'Weighing criteria avoids using concrete evidence in favor of pure emotional slogans.',
      'Acknowledging a minor cost automatically invalidates every public-policy proposal.',
    ],
    rationale: 'Mature public argumentation accepts that few policies are cost-free: demonstrating transparently why long-term health, safety, or equity outweighs a manageable expense earns durable agreement.',
    wrongReasons: [
      'credible opponents frequently hold real cost or transition facts that cannot be wished away.',
      'effective weighing compares concrete documented magnitudes rather than empty slogans.',
      'nearly every civic policy weighs real costs against larger benefits rather than demanding zero cost.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '6.A', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'When revising a complete Synthesis essay draft with ten minutes remaining, what "global-before-local" order yields the greatest improvement?',
    answer: 'Verify thesis defensibility, multi-source dialogue, and commentary first; polish commas and spelling last.',
    distractors: [
      'Fix every minor comma and font margin first, leaving a missing thesis untouched.',
      'Replace simple verbs with obscure thesaurus words across Paragraph 1 until time expires.',
      'Recount total words repeatedly without checking whether sources converse in body paragraphs.',
    ],
    rationale: 'Global architecture—a clear thesis, multi-source conversation, and explicit commentary—drives argumentative strength far more than surface mechanics, so editing moves top-down.',
    wrongReasons: [
      'polishing punctuation on an argument lacking a defensible thesis leaves core structural flaws unresolved.',
      'swapping natural verbs for stiff thesaurus synonyms harms style while ignoring reasoning.',
      'word-count tallying does not verify synthesis quality or line of reasoning.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '4.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A public-policy synthesis prompt asks what factors a state should weigh before expanding telehealth licensing across state lines. Which thesis synthesizes competing sources most effectively?',
    answer: 'States should adopt reciprocal telehealth licensing for rural access with shared privacy and safety rules.',
    distractors: [
      'Telehealth uses video cameras on computers and smartphones across many medical offices.',
      'Source A likes telehealth, Source B worries about privacy, and Source C mentions rural clinics.',
      'States should either ban all video doctor visits forever or remove every medical license rule.',
    ],
    rationale: 'The thesis synthesizes access (closing rural specialist gaps) with accountability (shared privacy and malpractice standards) into a clear, actionable policy position.',
    wrongReasons: [
      'describing video technology states an obvious fact without taking a policy stance.',
      'listing what each source thinks summarizes the packet without advancing the writer\'s own claim.',
      'framing the choice as total ban versus zero licensing creates a brittle false dilemma.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '6.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'In a capstone policy essay synthesizing four sources on urban tree equity, how does weaving a personal civic observation (such as shaded vs. unshaded bus stops) alongside official heat-map data strengthen the argument?',
    answer: 'Firsthand observation grounds abstract heat maps in daily life while keeping empirical rigor.',
    distractors: [
      'Personal observation replaces all need to cite the official heat-map sources.',
      'Blending lived experience with city data violates standard nonfiction conventions.',
      'Mentioning one bus stop proves every neighborhood lacks public transportation.',
    ],
    rationale: 'Pairing verified city heat-map data with brief concrete lived observation engages both intellect and empathy—uniting logos and human stakes seamlessly.',
    wrongReasons: [
      'civic observation enriches—rather than substituting for—multi-source empirical evidence.',
      'classic public essays routinely combine verifiable lived observation with institutional data.',
      'illustrating heat exposure at unshaded stops supports tree equity without claiming transit absence.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '6.B', cognitiveProcess: 'apply', difficulty: 'challenging',
    prompt: 'A policy essay moves from Paragraph 2 (fiscal cost of repairing aging water mains) to Paragraph 3 (health equity in older low-income neighborhoods). Which transition sentence best unifies both dimensions?',
    answer: 'Yet viewing pipes strictly as a ledger obscures who faces lead-exposure risk when repairs stall.',
    distractors: [
      'Also, health equity is another completely separate thing to talk about in Paragraph 3.',
      'Therefore, repairing water mains costs zero dollars once equity is mentioned.',
      'In summary, water mains carry drinking water underneath paved municipal streets.',
    ],
    rationale: 'Bridging backward ("treating pipe replacement strictly as a ledger entry") and pivoting forward ("obscures who bears the heaviest lead-exposure risk") escalates from fiscal math to moral urgency cleanly.',
    wrongReasons: [
      'calling health equity "another completely separate thing" fractures unity instead of integrating criteria.',
      'introducing health equity clarifies stakes without magically eliminating repair costs.',
      'restating what water mains physically do adds flat trivia rather than an analytical bridge.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '4.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why is proposing a phased pilot or targeted guardrail (such as pairing congestion fees with low-income commuter rebates) often the hallmark of a sophisticated public-policy argument?',
    answer: 'It shows practical care for unintended equity impacts while keeping the core goal intact.',
    distractors: [
      'Adding rebates proves the writer cannot decide whether congestion pricing works.',
      'Sophisticated policy essays must reject every compromise to sound bold.',
      'Phased pilots eliminate the need to explain how the policy addresses traffic.',
    ],
    rationale: 'Anticipating regressive side effects and designing targeted remedies (rebates or phased pilots) resolves opposing objections structurally—turning critique into a stronger, workable policy.',
    wrongReasons: [
      'building an equity safeguard refines implementation without wavering on the policy\'s value.',
      'rigid refusal to address side effects signals dogmatism rather than persuasive sophistication.',
      'targeted guardrails complement—never replace—clear proof of the core traffic benefit.',
    ],
  },
];

module.exports = { APEL_ITEMS_DEEPENING_U6_U9 };

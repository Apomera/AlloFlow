#!/usr/bin/env node
'use strict';

// Full AP English Language & Composition study layers:
// - 9 Quick Reference Cards (1 per unit)
// - 36 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 9 Unscored FRQ 1 (Synthesis), FRQ 2 (Rhetorical Analysis), & FRQ 3 (Argument) Workshops
// - Builders for flashcards (27), memoryAids (9), topicDiagnosticRoutes (27),
//   studySessionPlans (11), spacedReviewPlans (9), unitReviewRoutes (9),
//   reviewLadders (3), and practiceForms (3 x 45-MCQ internal forms).

const { APEL_UNITS, unitReferences } = require('./ap_english_language_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP English Language & Composition written-response planning workshop with synthetic stimuli. AlloFlow does not score essays. Not an official College Board prompt, passage, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Rhetorical Situation, Exigence & Unified Claim Paragraphs',
      purpose: 'Anchors SPACECAT rhetorical mapping and claim-evidence paragraph unity across Reading and Writing/Revision tasks.',
      checklist: [
        'Separate exigence (what urgent event sparked the text now) from purpose (what response the writer seeks).',
        'Test whether a sentence is an arguable claim requiring proof, not an undisputed fact or private preference.',
        'On keep-or-delete revision items, cut factually true details that stray outside the paragraph\'s controlling claim.',
      ],
      formulas: [
        'SPACECAT Map: Speaker Persona + Purpose + Audience + Context + Exigence -> Choices + Appeals + Tone.',
        'Claim Test: Fact = verifiable datum; Preference = private taste; Claim = debatable stance needing evidence.',
        'Unified Body Paragraph: Topic Claim -> Specific Evidence -> Explicit Commentary tying proof to claim.',
      ],
      decisionRules: [
        'When asked why the writer opens with a recent crisis -> identify exigence and urgency, not mere decoration.',
        'When choosing between two draft sentences -> pick the concrete, claim-aligned detail over general praise.',
        'When naming purpose -> use active analytical verbs (urge, reframe, expose, reassure) rather than "inform."',
      ],
      cautions: [
        'Never treat exigence and purpose as interchangeable synonyms.',
        'Do not keep an off-topic sentence just because its historical fact is accurate.',
        'Do not end an analytical paragraph immediately after a dropped statistic without commentary.',
      ],
    },
    {
      unit: 2,
      title: 'Audience Appeals, Evidence Quality & Defensible Theses',
      purpose: 'Connects audience beliefs and values to ethos/pathos/logos choices, sample sufficiency, and arguable thesis drafting.',
      checklist: [
        'Diagnose what the defined audience stands to gain, lose, or protect before selecting appeals or evidence.',
        'Check evidence scope against claim scope so a narrow anecdote never carries a sweeping nationwide claim alone.',
        'Verify every thesis passes the Disagree Test and names specific strategies or reasoning rather than empty device labels.',
      ],
      formulas: [
        'Earned Ethos = fair tone + shared values + transparent sourcing + accurate concessions inside the text.',
        'Evidence Quality Gate = Relevant + Sufficient + Representative + Credible (watch for conflicts of interest).',
        'Rhetorical Thesis Frame = By [specific choices], [writer] [purpose verb] [audience] to [effect/action].',
      ],
      decisionRules: [
        'When addressing a budget committee or skeptical board -> foreground measurable fiscal/operational stakes.',
        'When a draft generalizes from two anecdotes to a national trend -> flag hasty generalization.',
        'When revising "uses ethos, pathos, logos" -> replace device names with specific textual strategies and purpose.',
      ],
      cautions: [
        'Ethos is not merely a famous job title—insulting skeptics destroys ethos instantly.',
        'Fence-sitting ("both sides have pros and cons") fails as a defensible thesis.',
        'More quotes do not repair unrepresentative or biased evidence.',
      ],
    },
    {
      unit: 3,
      title: 'Line of Reasoning, Commentary & Methods of Development',
      purpose: 'Guides tracing logical progression from thesis through subclaims and analyzing narration, cause-effect, comparison, and definition.',
      checklist: [
        'Verify every piece of evidence is followed by explicit commentary answering "how and why does this prove the claim?"',
        'Check whether sequential events prove real causation or merely commit a post hoc temporal leap.',
        'Ensure comparison-contrast uses parallel evaluation criteria and definition sets working boundaries rather than dictionary clichés.',
      ],
      formulas: [
        'Line of Reasoning = Thesis -> Progressive Subclaims -> Concrete Evidence -> Causal/Analytical Commentary.',
        'Methods of Development: Narration (stakes) · Cause-Effect (diagnosis) · Comparison (value criteria) · Definition (scope).',
        'Logical Fallacy Check: Non sequitur (unconnected leap) · Post hoc (sequence != cause) · Circular reasoning.',
      ],
      decisionRules: [
        'When a draft merely paraphrases a quote -> revise to explain the causal or conceptual mechanism.',
        'When a nonfiction essay opens with a brief personal scene -> explain how narrative grounds abstract stakes.',
        'When defining a contested term ("resilient," "equitable") -> stipulate concrete criteria instead of citing Webster\'s.',
      ],
      cautions: [
        'Summary repeats what evidence says; commentary explains why evidence proves the claim.',
        'Essays routinely blend multiple methods of development across paragraphs.',
        'Comparing two options on mismatched metrics produces an unfair comparison.',
      ],
    },
    {
      unit: 4,
      title: 'Introductions, Conclusions, Thesis Refinement & Classification',
      purpose: 'Strengthens essay architecture from concrete exigence hooks and nuanced theses to synthesizing conclusions and clean categories.',
      checklist: [
        'Cut "since the dawn of time" openings in favor of concrete context establishing immediate exigence.',
        'Refine thesis drafts with subordinate concessions ("Although X, Y because Z") that match actual body paragraphs.',
        'Ensure conclusions synthesize reasoning and widen stakes without pasting identical intro sentences or introducing unproved claims.',
      ],
      formulas: [
        'Introduction Arc: Concrete Exigence/Context -> Tension Bridge -> Defensible, Scoped Thesis.',
        'Conclusion Arc: Synthesize Reasoning -> Echo/Widen Stakes -> Grounded Call to Reflection or Action.',
        'Classification Rule: Categories must be mutually distinct, consistent in criterion, and purposeful for solutions.',
      ],
      decisionRules: [
        'When a thesis promises three factors but the draft develops two -> align thesis scope tightly to the actual proof.',
        'When revising a repetitive conclusion -> synthesize the combined consequence of the evidence rather than copying sentences.',
        'When evaluating exemplification -> prefer varied cross-context cases over three near-identical anecdotes.',
      ],
      cautions: [
        'Calling an issue "very complex" does not create a nuanced thesis.',
        'Never launch a brand-new undeveloped counterargument in the final two lines.',
        'Avoid overlapping classification buckets based on mixed criteria.',
      ],
    },
    {
      unit: 5,
      title: 'Coherence, Strategic Transitions, Diction & Tone',
      purpose: 'Builds smooth cross-paragraph bridges, accurate logical connectors, and register-appropriate connotative diction.',
      checklist: [
        'Use backward-forward bridge topic sentences rather than mechanical "First, Second, Third" signposts.',
        'Test transition words by covering the connector and naming the real relationship (contrast, cause, addition, example).',
        'Match word connotation and formal/conversational register cleanly—rejecting both slang and bloated jargon.',
      ],
      formulas: [
        'Transition Map: Contrast (However, Yet, Conversely) · Cause (Consequently, Therefore) · Concession (Admittedly) · Example (For instance).',
        'Sentence-Placement Anchor: Track demonstrative phrases ("this gap," "such training") and cause-before-effect order.',
        'Diction Precision = Denotation + Connotation + Audience Register + Active Verbs.',
      ],
      decisionRules: [
        'When Sentence 2 undercuts Sentence 1 -> require a contrastive pivot ("Nevertheless," "Yet"), never "Therefore."',
        'When analyzing word choice -> cite exact loaded words and name the resulting tone (urgent, sardonic, measured).',
        'When revising student wording -> pick concise active precision over vague filler or pompous Latinate jargon.',
      ],
      cautions: [
        'Never choose a transition merely because it sounds formal.',
        'Avoid empty tone labels like "positive," "negative," or "uses diction."',
        'Obscure thesaurus synonyms often break idiom and weaken clarity.',
      ],
    },
    {
      unit: 6,
      title: 'Source Credibility, Integration, Calibration & Irony',
      purpose: 'Guides ethical multi-source weaving, conditional claim calibration under complicating evidence, and tone-shift/irony detection.',
      checklist: [
        'Vet every source for authority, publication date, methodology, and financial or partisan bias before leaning on it.',
        'Embed concise quoted phrases inside your own syntax with active attribution verbs ("documents," "concedes," "warns").',
        'Read opening and closing paragraphs together to catch verbal irony, understatement, or deliberate tone shifts.',
      ],
      formulas: [
        'Smooth Integration = Active Attribution + Concise Embedded Quote/Paraphrase + Citation + Author Commentary.',
        'Claim Calibration = Core Stance + Explicit Conditions/Limits accounting for complicating evidence.',
        'Irony Check: Literal praise + contradicting surrounding evidence = verbal irony or satire.',
      ],
      decisionRules: [
        'When a dataset complicates a sweeping draft claim -> qualify conditions or add phased remedies rather than deleting the data.',
        'When spotting patchwriting (copied syntax with swapped synonyms) -> paraphrase independently or quote cleanly.',
        'When an author praises an obviously failing policy -> identify skeptical irony, never literal endorsement.',
      ],
      cautions: [
        'Never drop standalone block quotes with zero lead-in or commentary.',
        'Do not treat every document in a synthesis packet as equally unbiased.',
        'Do not confuse ordinary disappointment or criticism with verbal irony.',
      ],
    },
    {
      unit: 7,
      title: 'Qualifiers, Counterarguments, Clause Hierarchy & Mechanics',
      purpose: 'Unites calibrated scope modifiers and fair counterarguments with subordination emphasis and precise punctuation.',
      checklist: [
        'Replace brittle absolutes ("always," "never," "every") with accurate qualifiers matched to evidentiary certainty.',
        'State the strongest opposing concern fairly (steel-man, never straw-man) and answer it explicitly.',
        'Place the primary claim in the independent main clause and put secondary concessions in subordinate clauses.',
      ],
      formulas: [
        'Subordination Rule: Main Clause = primary emphasis; Subordinate Clause ("Although/While") = background or concession.',
        'Punctuation Rules: Semicolon = IC ; IC · Colon = IC : explanation/list · Em dashes = emphatic aside.',
        'Grammar Priority Check: (1) Clause boundaries (no comma splices) -> (2) Modifier attachment (no dangling participles).',
      ],
      decisionRules: [
        'When a prompt asks to emphasize idea B over idea A -> subordinate A ("Although A, B").',
        'When a colon sits directly between a verb and its object ("are: X, Y") -> remove the colon.',
        'When an opening "-ing" phrase describes an action -> ensure the actor is the very next grammatical subject.',
      ],
      cautions: [
        'A single counter-example defeats an unqualified universal claim.',
        'Semicolons and colons are NOT interchangeable punctuation marks.',
        'Comma splices cannot be left intact merely because two clauses are short.',
      ],
    },
    {
      unit: 8,
      title: 'Mixed Audiences, Visual/Chart Rhetoric & Parallel Style',
      purpose: 'Adapts prose for skeptical audiences, audits visual and quantitative framing, and polishes figurative and syntactic rhythm.',
      checklist: [
        'Lead with shared values and moderate combative diction when writing to skeptical or mixed audiences.',
        'Inspect chart y-axis baselines, denominators (per-capita vs. raw counts), cropping, and sponsorship before citing visuals.',
        'Keep parallel list elements in identical grammatical forms and test analogies for hidden structural differences.',
      ],
      formulas: [
        'Visual Audit = Axis Baseline (truncated?) + Denominator (rate vs. raw?) + Framing/Omission + Implied Claim.',
        'Syntactic Craft: Parallelism (equal forms) · Antithesis (paired contrast) · Anaphora (repeated openings).',
        'Analogy Test: Shared mechanism clarifies; stretched equivalence fails as false analogy.',
      ],
      decisionRules: [
        'When a chart y-axis begins well above zero -> warn that modest shifts are visually magnified.',
        'When repairing a list mixing nouns, gerunds, and infinitives -> align every item to one parallel form.',
        'When addressing hesitant stakeholders -> open with operational common ground before introducing new mandates.',
      ],
      cautions: [
        'Charts, photos, and cartoons are rhetorical arguments—never neutral backdrops.',
        'Faulty parallelism breaks rhythmic control and logical clarity.',
        'Inclusive "we" backfires if the speaker presumes experiences they do not share.',
      ],
    },
    {
      unit: 9,
      title: 'Multi-Source Synthesis, Concession-Refutation & Global Revision',
      purpose: 'Integrates competing sources into claim-driven dialogue, executes Grant-Pivot-Outweigh refutation, and prioritizes global revision.',
      checklist: [
        'Organize Synthesis paragraphs by conceptual claims (Cost, Equity, Durability), placing 2+ sources in dialogue per paragraph.',
        'Execute Concession-Refutation via Grant (valid core) -> Pivot ("Yet/However") -> Outweigh (stronger proof/priority).',
        'Revise globally (thesis, reasoning, evidence, counterarguments) before editing locally (wording, commas, polish).',
      ],
      formulas: [
        'Synthesis Dialogue: Claim -> Source X corroborates + Source Y complicates -> Writer resolves trade-off.',
        'Refutation Frame: Fairly represent objection -> Credit valid limit -> Pivot cleanly -> Counter with evidence (no ad hominem).',
        'Revision Hierarchy: (1) Thesis/Scope -> (2) Reasoning/Evidence -> (3) Transitions -> (4) Syntax/Mechanics.',
      ],
      decisionRules: [
        'When experts disagree in a source packet -> diagnose what competing value or timeframe divides them.',
        'When revising a draft with clean commas but missing evidence -> fix the structural evidence/commentary gap first.',
        'When an essay concedes an objection -> make sure the rebuttal clearly re-establishes why the thesis still holds.',
      ],
      cautions: [
        'Never write a source-by-source summary where Paragraph 1 = Source A, Paragraph 2 = Source B.',
        'Ad hominem insults weaken ethos and never refute empirical claims.',
        'Surface proofreading never rescues a missing line of reasoning.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APEL_UNITS[spec.unit - 1];
    return {
      id: `ap-el-ref-${String(spec.unit).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domainLabel: unit.label,
      title: spec.title,
      purpose: spec.purpose,
      checklistLabel: 'Rhetorical & revision checkpoints',
      formulasLabel: 'Core frameworks & decision structures',
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Unit 1
    { unit: 1, term: 'Exigence', definition: 'The urgent event, tension, or defect in a real situation that compels a writer or speaker to compose a text at a specific moment.' },
    { unit: 1, term: 'Rhetorical Situation', definition: 'The interacting circumstances surrounding a text—exigence, speaker persona, audience, context, purpose, and message—that shape every writing choice.' },
    { unit: 1, term: 'Speaker Persona', definition: 'The public role, voice, and credibility a writer intentionally constructs within a text to connect with a specific audience.' },
    { unit: 1, term: 'Paragraph Unity', definition: 'Keeping every sentence, piece of evidence, and commentary move directly focused on a single controlling paragraph claim.' },
    // Unit 2
    { unit: 2, term: 'Ethos', definition: 'Rhetorical appeal to credibility and trustworthiness earned through fair tone, accurate evidence, shared values, and thoughtful concessions.' },
    { unit: 2, term: 'Pathos', definition: 'Rhetorical appeal engaging an audience\'s emotions, lived values, hopes, or anxieties through vivid detail and human stakes.' },
    { unit: 2, term: 'Hasty Generalization', definition: 'A logical fallacy drawing a sweeping broad conclusion from an unrepresentative, narrow, or isolated sample of evidence.' },
    { unit: 2, term: 'Defensible Thesis', definition: 'An arguable central claim requiring proof and commentary that stakes a clear stance rather than merely announcing a topic or sitting on the fence.' },
    // Unit 3
    { unit: 3, term: 'Line of Reasoning', definition: 'The coherent, progressive chain of subclaims, evidence, and explicit commentary connecting individual body points to the thesis.' },
    { unit: 3, term: 'Commentary', definition: 'Analytical explanation showing how and why a specific piece of evidence supports a claim rather than merely summarizing the evidence.' },
    { unit: 3, term: 'Post Hoc Fallacy', definition: 'The flawed assumption that because one event occurred chronologically after another, the first event must have caused the second.' },
    { unit: 3, term: 'Stipulative Definition', definition: 'A writer\'s purposeful working definition establishing concrete operational boundaries for a contested term inside an argument.' },
    // Unit 4
    { unit: 4, term: 'Concluding Synthesis', definition: 'A closing move that integrates an essay\'s line of reasoning and projects wider significance or action without copying the introduction verbatim.' },
    { unit: 4, term: 'Subordinate Concession', definition: 'Placing a fair opposing factor inside an introductory dependent clause ("Although...") to refine scope while foregrounding the main thesis.' },
    { unit: 4, term: 'Exemplification', definition: 'A method of development using concrete, varied examples to demonstrate that an analytical claim holds across situations.' },
    { unit: 4, term: 'Classification and Division', definition: 'Organizing a broad subject into distinct, non-overlapping analytical categories based on a consistent sorting principle.' },
    // Unit 5
    { unit: 5, term: 'Coherence', definition: 'Logical unity across sentences and paragraphs achieved through intentional ordering, conceptual echoes, and clear topic bridges.' },
    { unit: 5, term: 'Connotation', definition: 'The emotional, cultural, or evaluative associations carried by a word beyond its literal dictionary denotation.' },
    { unit: 5, term: 'Register', definition: 'The level of formality, vocabulary, and stylistic convention calibrated to match a specific rhetorical context and audience.' },
    { unit: 5, term: 'Rhetorical Shift', definition: 'A deliberate pivot in tone, focus, time frame, or perspective signaling a turning point in an author\'s reasoning.' },
    // Unit 6
    { unit: 6, term: 'Syntactic Integration', definition: 'Weaving concise quoted words or accurate paraphrases seamlessly into the writer\'s own sentence grammar with active attribution.' },
    { unit: 6, term: 'Patchwriting', definition: 'An unethical drafting error that copies a source\'s sentence structure while swapping only a few synonyms, bordering on plagiarism.' },
    { unit: 6, term: 'Verbal Irony', definition: 'A rhetorical contrast in which a writer\'s literal phrasing states the opposite of the implied meaning signaled by context.' },
    { unit: 6, term: 'Understatement', definition: 'Deliberately describing a serious event or defect in restrained, minimized language to sharpen ironic or critical emphasis.' },
    // Unit 7
    { unit: 7, term: 'Qualifier', definition: 'A precise modifier or conditional phrase ("frequently," "in rural corridors," "unless") that calibrates claim certainty to match evidence.' },
    { unit: 7, term: 'Subordination', definition: 'Syntactically placing secondary background or concession in a dependent clause so the independent main clause carries primary emphasis.' },
    { unit: 7, term: 'Periodic Sentence', definition: 'A sentence structure that builds suspense by layering modifiers or dependent clauses before delivering its independent main clause at the end.' },
    { unit: 7, term: 'Dangling Modifier', definition: 'A grammatical clarity error in which an introductory modifying phrase lacks its logical actor as the grammatical subject of the main clause.' },
    // Unit 8
    { unit: 8, term: 'Visual Rhetoric', definition: 'The persuasive choices embedded in charts, photographs, infographics, and cartoons—including axis scale, cropping, proportion, and framing.' },
    { unit: 8, term: 'Truncated Axis', definition: 'A graph vertical axis starting above zero that visually exaggerates small numeric differences unless carefully contextualized.' },
    { unit: 8, term: 'Antithesis', definition: 'A stylistic balance pairing strongly contrasting ideas inside parallel grammatical clauses to sharpen memorable distinctions.' },
    { unit: 8, term: 'Anaphora', definition: 'Deliberate repetition of an opening word or phrase across successive clauses or sentences to build cumulative rhythm and urgency.' },
    // Unit 9
    { unit: 9, term: 'Source Dialogue', definition: 'Placing multiple corroborating and conflicting sources into conversation inside claim-driven paragraphs rather than summarizing documents separately.' },
    { unit: 9, term: 'Steel-Manning', definition: 'Representing an opposing argument in its strongest, fairest form before responding to it, contrasting sharply with straw-man caricature.' },
    { unit: 9, term: 'Ad Hominem', definition: 'A logical fallacy attacking an opponent\'s personal character or motives instead of engaging the evidence behind their claim.' },
    { unit: 9, term: 'Global Revision', definition: 'High-impact structural editing focused on thesis precision, line of reasoning, evidence sufficiency, and counterarguments ahead of surface proofreading.' },
  ];

  return entries.map((entry, idx) => {
    const unit = APEL_UNITS[entry.unit - 1];
    const chapter = chapters[entry.unit - 1];
    return {
      id: `ap-el-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapter.id,
      references: unitReferences(entry.unit),
      reviewStatus: 'editorial-reviewed-source-pending',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const byUnit = (units) => items.filter((it) => units.includes(APEL_UNITS.findIndex((u) => u.id === it.domainId) + 1)).slice(0, 12).map((it) => it.id);
  const specs = [
    {
      slug: 'device-hunting-without-function',
      units: [1, 2],
      label: 'Labeling devices without explaining rhetorical function',
      title: 'Connect rhetorical choices directly to audience and purpose',
      recognitionCue: 'Choosing or writing "The author uses diction, ethos, and syntax" without specifying WHICH textual move shifts a specific audience\'s thinking.',
      repairQuestion: 'What exact audience belief, fear, or value does THIS specific choice target, and what shift does the speaker want?',
      remediationMove: 'Replace every generic device label ("uses pathos") with a concrete verb-plus-effect formula: "By contrasting [specific detail], the speaker urges [audience] to [action/view]."',
    },
    {
      slug: 'summary-confused-with-commentary',
      units: [3, 4],
      label: 'Confusing evidence summary with analytical commentary',
      title: 'Build explicit reasoning links after every piece of proof',
      recognitionCue: 'Ending a paragraph right after a statistic or paraphrasing a quotation ("This shows that...") without explaining how the evidence proves the topic claim.',
      repairQuestion: 'If a skeptical reader asks "So what? Why does this fact prove your claim?", which sentence directly answers that question?',
      remediationMove: 'Add a two-part commentary check after every quotation or figure: name the underlying mechanism, then tie that mechanism back to the paragraph\'s claim and thesis.',
    },
    {
      slug: 'transition-by-sound-not-logic',
      units: [5],
      label: 'Picking formal transitions that contradict sentence logic',
      title: 'Match transition connectors strictly to logical relationships',
      recognitionCue: 'Selecting "Therefore" or "Consequently" between contrasting ideas, or keeping off-topic true sentences that break paragraph unity.',
      repairQuestion: 'With the transition covered up, does Sentence 2 extend, cause, exemplify, or push back against Sentence 1?',
      remediationMove: 'Always classify the unlabeled relationship into one of four buckets (contrast, cause, addition, illustration) before inspecting answer choices.',
    },
    {
      slug: 'literal-misreading-of-irony',
      units: [6, 8],
      label: 'Reading verbal irony or biased visuals literally',
      title: 'Audit context clues for tone shifts, irony, and visual framing',
      recognitionCue: 'Taking sarcastic praise at face value, missing a mid-passage tone pivot, or citing a truncated-axis bar chart as neutral proof.',
      repairQuestion: 'Do the literal words clash with the passage\'s surrounding evidence, or does the chart\'s scale/denominator distort the real magnitude?',
      remediationMove: 'Read opening and closing paragraphs together for attitude shifts, and inspect every chart\'s y-axis zero point, sample date, and per-capita rate before citing.',
    },
    {
      slug: 'syntax-and-punctuation-flattening',
      units: [7, 8],
      label: 'Flattening emphasis through faulty subordination or mechanics',
      title: 'Control emphasis via main clauses, parallelism, and clean punctuation',
      recognitionCue: 'Putting the main claim inside an "Although" clause, joining independent clauses with a comma splice, or mixing parallel verb forms.',
      repairQuestion: 'Which idea belongs in the independent main clause, and do punctuation boundaries and opening modifiers attach cleanly to their subjects?',
      remediationMove: 'Put the target emphasis in the main clause, verify complete clauses before colons/semicolons, and align parallel series to identical grammatical forms.',
    },
    {
      slug: 'source-report-instead-of-synthesis',
      units: [6, 9],
      label: 'Summarizing sources separately instead of synthesizing dialogue',
      title: 'Drive synthesis paragraphs with claims, concession, and refutation',
      recognitionCue: 'Structuring paragraphs as "Source A says... Source B says..." or attacking opponents with straw-man caricatures instead of fair concessions.',
      repairQuestion: 'What original conceptual claim leads this paragraph, how do two sources interact inside it, and what valid opposing concern must be answered?',
      remediationMove: 'Outline Synthesis by conceptual criteria (Cost, Equity, Durability), embed short attributed quotes from 2+ sources per paragraph, and apply the Grant-Pivot-Outweigh rebuttal move.',
    },
  ];

  const misconceptionFamilies = specs.map((spec) => ({
    id: `ap-el-mf-${spec.slug}`,
    label: spec.label,
    description: `${spec.recognitionCue} Repair focus: ${spec.remediationMove}`,
    recognitionCue: spec.recognitionCue,
    repairQuestion: spec.repairQuestion,
    remediationMove: spec.remediationMove,
    unitIds: spec.units.map((n) => APEL_UNITS[n - 1].id),
    itemIds: byUnit(spec.units),
  }));

  const misconceptionRemediationPlaybooks = specs.map((spec) => ({
    id: `ap-el-pb-${spec.slug}`,
    familyId: `ap-el-mf-${spec.slug}`,
    familyLabel: spec.label,
    title: spec.title,
    recognitionCue: spec.recognitionCue,
    repairQuestion: spec.repairQuestion,
    stages: [
      {
        order: 1,
        id: 'recognize',
        label: 'Recognize',
        instruction: `Re-read the missed item and underline the exact rhetorical clue, transition, or draft constraint behind "${spec.label}".`,
        requiredOutput: 'A short diagnostic note explaining why the tempting distractor failed the rhetorical or revision test.',
      },
      {
        order: 2,
        id: 'repair',
        label: 'Repair',
        instruction: spec.remediationMove,
        requiredOutput: 'One revised sentence or analytical comparison applying the target rhetoric or revision rule cleanly.',
      },
      {
        order: 3,
        id: 'practice',
        label: 'Targeted practice',
        instruction: 'Compare one Reading/Rhetorical Analysis item and one Writing/Revision item in the linked unit, stating the controlling purpose of each.',
        requiredOutput: 'Two concise justifications naming the winning rhetorical choice and rejecting all three distractors.',
      },
      {
        order: 4,
        id: 'retry',
        label: 'Retry & transfer',
        instruction: 'Re-attempt the missed item and solve a fresh item in the same skill category without notes.',
        requiredOutput: 'Correct answers on both items verified with a one-line function or emphasis check.',
      },
    ],
    status: 'internal-remediation-playbook',
    reviewStatus: 'source-reviewed-editorial-pass',
    releaseEligible: false,
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildApelWorkshops() {
  const specs = [
    {
      unit: 1, topicIds: ['1.1', '1.2', '1.3'], taskType: 'FRQ 2 Workshop: Rhetorical Analysis (Civic Speech)',
      title: 'Analyze rhetorical choices in an original coastal watershed address',
      prompt: 'Plan a Rhetorical Analysis essay examining how a municipal hydrologist uses exigence, persona, and concrete local evidence to persuade hesitant town council members to fund wetland restoration. Planning exercise only; not an official AP prompt or rubric.',
      stimulus: 'Original synthetic nonfiction excerpt: "Last November\'s king tide did not merely dampen our boat launch; it backed brackish water up three storm drains behind Lincoln Elementary. For eighteen years I have mapped every culvert beneath this peninsula, and I can tell you what concrete sea walls alone do: they push the surge next door while doubling maintenance bills every decade. Restoring forty acres of salt marsh along Mill Creek will not make headlines overnight, yet marsh grasses absorb storm energy quietly, filter street runoff, and cost half as much per mile as pouring higher walls."',
      taskParts: [
        'Write a defensible rhetorical analysis thesis identifying the speaker\'s specific purpose and at least two concrete rhetorical choices in the excerpt.',
        'Outline two analytical paragraphs connecting exact textual phrasing (such as the Lincoln Elementary storm-drain detail and the seawall-vs-marsh contrast) to the council audience\'s priorities.',
        'Draft a commentary bridge explaining how the speaker\'s eighteen-year hydrologist persona strengthens ethos without alienating budget-conscious officials.',
      ],
      planningFrame: [
        { label: 'Map SPACECAT', guidance: 'Pin exigence (November king tide flooding school drains), audience (budget-minded council), and purpose (fund salt-marsh restoration over higher walls).' },
        { label: 'Thesis Draft', guidance: 'Link concrete local flooding imagery, pragmatic cost comparison, and professional humility directly to persuading skeptical council members.' },
        { label: 'Choice + Commentary', guidance: 'Analyze WHY contrasting "push the surge next door" with "absorb storm energy quietly" reframes marshes as practical infrastructure.' },
        { label: 'Ethos Check', guidance: 'Explain how citing eighteen years of local culvert mapping earns insider credibility grounded in shared community stakes.' },
      ],
      successCriteria: [
        'Thesis states a defensible analytical claim linking concrete strategies to purpose rather than listing bare labels like "ethos and pathos."',
        'Body outlines embed brief exact phrases from the excerpt and explain their persuasive effect on the council audience.',
        'Commentary connects cost comparisons ("half as much per mile") directly to municipal budget values.',
        'Analysis accurately reflects the excerpt\'s calm, pragmatic tone without exaggerating claims.',
      ],
      commonPitfalls: [
        'Summarizing what wetlands do environmentally instead of analyzing how the speaker persuades the council.',
        'Writing "The speaker uses pathos, ethos, and logos" with no specific textual mechanism.',
        'Ignoring the audience\'s fiscal concerns when explaining why cost-per-mile data appears.',
        'Confusing the November king tide (exigence) with the speaker\'s policy goal (purpose).',
      ],
      sampleOutline: [
        'Thesis: By anchoring her appeal in recent school-yard flooding, establishing eighteen years of local engineering credibility, and contrasting escalating seawall bills with quieter marsh protection, the hydrologist urges council members to view wetland restoration as prudent fiscal defense.',
        'Body 1 (Exigence & Ethos): Opening with brackish water behind Lincoln Elementary establishes shared civic urgency while eighteen years of culvert mapping builds pragmatic insider ethos.',
        'Body 2 (Contrast & Fiscal Logic): Contrasting seawalls that "push the surge next door" with marshes costing "half as much per mile" reframes ecology as cost-effective municipal engineering.',
      ],
    },
    {
      unit: 2, topicIds: ['2.1', '2.2', '2.4'], taskType: 'FRQ 3 Workshop: Argument (Public Spaces & Digital Convenience)',
      title: 'Develop an evidence-based argument on physical public spaces in a digital era',
      prompt: 'Plan an Argument essay taking a defensible position on the value of maintaining free physical civic spaces—such as public libraries, parks, and community centers—when most information and social contact are available online. Planning exercise only.',
      stimulus: 'Original synthetic argument prompt: Many municipal budgets face rising pressure as residents stream media, shop, and socialize from home screens. Some civic commentators contend that maintaining brick-and-mortar libraries and neighborhood plazas is an outdated expense; others argue that free, non-commercial physical spaces are more vital than ever to democratic life.',
      taskParts: [
        'Write a defensible, calibrated thesis staking a clear position on the civic role of physical public spaces in a digital era.',
        'Select three specific, concrete pieces of evidence drawn from history, current events, community observation, or reading—avoiding vague hypothetical generalizations.',
        'Draft one concession-response move addressing genuine municipal budget constraints without abandoning your core thesis.',
      ],
      planningFrame: [
        { label: 'Calibrated Thesis', guidance: 'Acknowledge digital convenience while arguing why free physical spaces uniquely sustain cross-class civic trust and equitable access.' },
        { label: 'Specific Proof 1', guidance: 'Ground point 1 in a concrete case—such as public libraries serving as broadband, job-application, and extreme-heat cooling hubs.' },
        { label: 'Specific Proof 2', guidance: 'Ground point 2 in historical or civic evidence—such as neighborhood parks or town halls fostering unscripted face-to-face community.' },
        { label: 'Budget Rebuttal', guidance: 'Concede operating costs fairly, then show how multi-use shared spaces prevent far costlier social isolation and digital divides.' },
      ],
      successCriteria: [
        'Thesis takes a clear, arguable stance rather than claiming "physical spaces have both pros and cons."',
        'Evidence cites concrete, verifiable institutions or real civic uses rather than vague "many people like parks" statements.',
        'Commentary explicitly links each example to democratic vitality, equity, or social cohesion.',
        'Counterargument addresses real municipal budget trade-offs fairly and substantively.',
      ],
      commonPitfalls: [
        'Relying solely on abstract generalizations ("screens make people lonely") with zero concrete examples.',
        'Dismissing digital tools entirely instead of acknowledging their real convenience and reach.',
        'Listing three examples without explaining how each advances a progressive line of reasoning.',
        'Ignoring municipal funding constraints that skeptical taxpayers raise.',
      ],
      sampleOutline: [
        'Thesis: Although digital platforms expand convenient access to information, municipalities must protect free physical civic spaces because they bridge unequal home connectivity and cultivate face-to-face trust that commercial algorithms cannot replicate.',
        'Body 1 (Equitable Access): Public libraries function as essential civic infrastructure—providing free Wi-Fi, resume tutoring, and summer cooling shelters for households priced out of commercial spaces.',
        'Body 2 (Civic Cohesion & Concession): While building upkeep strains city budgets, multi-use libraries and parks generate unscripted cross-generational community that curtails costly civic polarization.',
      ],
    },
    {
      unit: 3, topicIds: ['3.1', '3.3', '3.4'], taskType: 'FRQ 1 Workshop: Synthesis (Municipal Four-Day Workweek)',
      title: 'Synthesize competing sources on adopting a municipal four-day workweek',
      prompt: 'Plan a Synthesis essay evaluating the key factors a mid-sized city should weigh before adopting a four-day workweek for non-emergency municipal staff, integrating at least three original synthetic sources in dialogue. Planning exercise only.',
      stimulus: 'Original synthetic source packet summary: (Source A, City HR Pilot Report) A 12-month trial across 140 permitting and finance staff cut employee turnover 22% and lowered office utility bills 14% with steady permit processing times; (Source B, Small Business Owner Letter) A local contractor complains Friday morning office closures delayed an urgent building-inspection signature by three days; (Source C, Labor Economist Study) Notes four-day schedules succeed primarily when agencies stagger Monday-Thursday and Tuesday-Friday shifts so public counters stay open five days; (Source D, Municipal Transit Table) Shows Friday commuter bus ridership fell 18% during the trial, saving $95,000 in peak fuel costs.',
      taskParts: [
        'Write a nuanced synthesis thesis identifying the decisive operational conditions a city must satisfy to adopt a four-day municipal schedule responsibly.',
        'Plan two claim-driven body paragraphs that place at least two sources in active conversation per paragraph (never summarizing Source A, B, C, D in isolation).',
        'Explain how Source C\'s staggered-shift evidence resolves the direct conflict between Source A\'s retention gains and Source B\'s Friday-access complaint.',
      ],
      planningFrame: [
        { label: 'Synthesis Thesis', guidance: 'Advocate a four-day schedule ONLY on a staggered-shift model that captures retention/utility savings while preserving five-day public access.' },
        { label: 'Paragraph 1 (Value)', guidance: 'Pair Source A (22% lower turnover, 14% utility savings) with Source D (reduced Friday commuter fuel costs) around fiscal and workforce sustainability.' },
        { label: 'Paragraph 2 (Tension)', guidance: 'Put Source B (delayed Friday permit signature) into dialogue with Source C (staggered Mon-Thu / Tue-Fri coverage) to resolve service gaps.' },
        { label: 'Voice Check', guidance: 'Make your own operational criteria—not "Source A says"—the subject of every topic sentence.' },
      ],
      successCriteria: [
        'Thesis synthesizes competing factors into a clear, conditional policy recommendation.',
        'Every body paragraph centers on an analytical criterion and puts at least two sources into dialogue.',
        'Source B\'s contractor objection is treated fairly and resolved structurally through Source C.',
        'Citations integrate concise paraphrased data and short embedded quotes smoothly.',
      ],
      commonPitfalls: [
        'Writing four isolated summary paragraphs ("Paragraph 1: Source A... Paragraph 2: Source B...").',
        'Ignoring Source B\'s public-service access complaint to make the four-day schedule look flawless.',
        'Misreading Source D\'s 18% Friday bus dip as proof that transit failed rather than peak commuter demand easing.',
        'Letting long block quotes replace original analytical commentary.',
      ],
      sampleOutline: [
        'Thesis: A mid-sized city should adopt a four-day municipal workweek only through staggered staff cohorts, capturing documented workforce and energy savings while safeguarding uninterrupted five-day public service.',
        'Body 1 (Retention & Fiscal Savings): Corroborating Source A\'s 22% turnover drop and 14% utility savings with Source D\'s $95,000 Friday peak-transit savings shows measurable municipal efficiency.',
        'Body 2 (Public Access & Mitigation): Source B rightly exposes the risk of Friday inspection delays under uniform closures, yet Source C demonstrates that staggered Mon-Thu and Tue-Fri teams eliminate counter shutdowns.',
      ],
    },
    {
      unit: 4, topicIds: ['4.1', '4.2', '4.3'], taskType: 'FRQ 2 Workshop: Rhetorical Analysis (Essay Architecture)',
      title: 'Analyze framing, exemplification, and closure in an original craft-repair essay',
      prompt: 'Plan a Rhetorical Analysis essay examining how an essayist uses opening contrast, varied exemplification, and an echoing conclusion to challenge throwaway consumer habits. Planning exercise only.',
      stimulus: 'Original synthetic nonfiction excerpt: "On the first Saturday of each month, our library\'s basement smells faintly of solder and sewing-machine oil. Upstairs, sleek tablets gleam beneath recessed lights; downstairs, retired machinists coax twenty-year-old toasters, split canvas backpacks, and silent desk lamps back to life beside teenagers learning how a screwdriver bites. We have been taught to treat a loose hinge as an obituary, yet every repaired latch chips away at the quiet helplessness of disposable design. When a ninth grader walks out carrying a humming fan she fixed herself, the basement smells less like oil than like independence."',
      taskParts: [
        'Write an analytical thesis explaining how the essayist\'s spatial contrast, concrete examples, and concluding image advance her claim about repair culture.',
        'Analyze the rhetorical function of contrasting the "upstairs" tablets with the "downstairs" repair clinic in sentence two.',
        'Explain how the concluding echo ("smells less like oil than like independence") synthesizes the essay\'s argument without repeating earlier points mechanically.',
      ],
      planningFrame: [
        { label: 'Thesis Focus', guidance: 'Connect sensory detail, spatial juxtaposition, and metaphoric redefinition ("hinge as an obituary") to reframing repair as self-reliance.' },
        { label: 'Spatial Contrast', guidance: 'Analyze how "upstairs sleek tablets" vs. "downstairs machinists and teenagers" contrasts passive consumption with intergenerational mastery.' },
        { label: 'Exemplification', guidance: 'Explain why naming varied everyday items (toasters, backpacks, lamps) makes repair feel broadly accessible rather than elite.' },
        { label: 'Echo Closure', guidance: 'Show how returning to the opening scent of oil elevates a mundane workshop into civic and personal agency.' },
      ],
      successCriteria: [
        'Thesis identifies specific structural and stylistic moves tied to the writer\'s persuasive reframing.',
        'Analysis explains the rhetorical effect of the upstairs/downstairs contrast beyond mere physical description.',
        'Commentary explains how everyday examples and the "obituary" metaphor critique disposable culture.',
        'Discussion of the ending explains how echoing the opening image widens thematic stakes.',
      ],
      commonPitfalls: [
        'Simply praising the author\'s "good imagery" without explaining how sensory details serve her argument.',
        'Treating the upstairs tablets as evil rather than analyzing the contrast between passive slickness and active skill.',
        'Missing the ironic metaphor in "treat a loose hinge as an obituary."',
        'Summarizing the repair cafe scene chronologically without analyzing structural framing.',
      ],
      sampleOutline: [
        'Thesis: Through sensory opening framing, upstairs-downstairs contrast, accessible household examples, and an echoing final metaphor, the essayist recasts everyday repair from quaint thrift into empowering self-reliance.',
        'Body 1 (Framing & Examples): Contrasting gleaming upstairs tablets with downstairs machinists fixing toasters, backpacks, and lamps demystifies repair across generations.',
        'Body 2 (Metaphor & Echoing Closure): Calling disposable habits treating a loose hinge "as an obituary" exposes learned helplessness, while transforming the scent of oil into "independence" provides resonant closure.',
      ],
    },
    {
      unit: 5, topicIds: ['5.1', '5.2', '5.3'], taskType: 'FRQ 3 Workshop: Argument (The Role of Unstructured Time)',
      title: 'Argue for or against preserving unstructured time in high school schedules',
      prompt: 'Plan an Argument essay evaluating the extent to which overscheduled academic and extracurricular calendars help or hinder adolescent intellectual growth and civic readiness. Planning exercise only.',
      stimulus: 'Original synthetic argument prompt: Across many communities, high school students move tightly from early classes to competitive clubs, test-prep sessions, and evening tutoring. Defenders argue structured schedules cultivate discipline and college competitiveness; critics counter that eliminating unstructured downtime erodes curiosity, sleep, and independent problem-solving.',
      taskParts: [
        'Draft a qualified, defensible thesis establishing a clear line of reasoning on structured commitments versus unstructured downtime.',
        'Sequence three body paragraphs with explicit backward-forward conceptual transitions (avoiding bare "First, Second, Third" signposts).',
        'Choose calibrated, precise diction—avoiding slang or sweeping absolutes—to maintain a credible academic voice.',
      ],
      planningFrame: [
        { label: 'Nuanced Thesis', guidance: 'Acknowledge that purposeful structure builds habits while arguing that chronic overscheduling crowds out reflection, health, and self-directed inquiry.' },
        { label: 'Body 1 (Cognition)', guidance: 'Use concrete evidence on adolescent sleep and memory consolidation to show why nonstop scheduling produces diminishing returns.' },
        { label: 'Body 2 (Agency)', guidance: 'Bridge backward ("Beyond cognitive fatigue...") into how unscheduled hours let students pursue original projects, reading, or part-time work.' },
        { label: 'Body 3 (Concession)', guidance: 'Address structured equity benefits (safe after-school programs for working families) by advocating balanced caps rather than abolishing clubs.' },
      ],
      successCriteria: [
        'Thesis sets a clear, calibrated stance balancing real benefits of structure against costs of chronic overscheduling.',
        'Transitions build progressive conceptual links across health, independent curiosity, and equitable after-school support.',
        'Evidence relies on concrete educational, scientific, or community observations rather than clichés.',
        'Diction stays measured, vivid, and appropriately formal throughout.',
      ],
      commonPitfalls: [
        'Arguing that ALL extracurricular activities or schedules are harmful (brittle absolute).',
        'Using mechanical transitions ("First," "Also," "Another reason") that obscure logical progression.',
        'Slipping into casual rant tone ("schools are totally stressing kids out 24/7").',
        'Overlooking families who rely on safe structured after-school programs during work shifts.',
      ],
      sampleOutline: [
        'Thesis: While structured extracurricular programs build teamwork and safe after-school routines, chronically overscheduled teenage calendars undermine deep learning by crowding out restorative sleep and self-directed curiosity.',
        'Body 1 (Cognitive Cost): Adolescent sleep research and burnout patterns demonstrate that cramming late-night commitments after early bells erodes retention rather than boosting mastery.',
        'Body 2 (Bridge to Independence & Equity): Beyond fatigue, unstructured afternoons cultivate intrinsic reading, tinkering, and reflection—suggesting schools should preserve safe optional hubs while curbing mandatory overload.',
      ],
    },
    {
      unit: 6, topicIds: ['6.1', '6.2', '6.3'], taskType: 'FRQ 1 Workshop: Synthesis (Historic Preservation vs. Transit Housing)',
      title: 'Synthesize competing sources on zoning near historic rail corridors',
      prompt: 'Plan a Synthesis essay evaluating how a growing city should balance historic neighborhood preservation with higher-density housing near commuter rail stations, integrating at least three original synthetic sources. Planning exercise only.',
      stimulus: 'Original synthetic source packet summary: (Source A, Regional Housing Board Data) Shows median rents rose 34% over six years near three rail stops zoned strictly for single-family homes; (Source B, Historic Trust Essay) Argues nineteenth-century brick rowhouses anchor neighborhood memory, walkable streetscapes, and embodied carbon savings over demolition; (Source C, Urban Design Proposal) Demonstrates "adaptive infill"—preserving historic front facades while allowing four-story apartments behind corridors and on vacant surface parking lots; (Source D, Transit Authority Brief) Documents that riders living within half a mile of stations commute by train four times more often than suburban drivers.',
      taskParts: [
        'Draft a synthesis thesis calibrating preservation and housing growth into a coherent policy stance.',
        'Vet source perspectives explicitly—identifying what priorities shape Source B (Historic Trust) versus Source A/D (Housing/Transit agencies).',
        'Integrate short embedded quotations and accurate paraphrases from at least three sources into two cohesive, claim-driven paragraphs.',
      ],
      planningFrame: [
        { label: 'Calibrated Thesis', guidance: 'Reject a false binary by backing adaptive infill zoning—protecting landmark facades while adding transit-adjacent apartments on underused lots.' },
        { label: 'Affordability + Transit', guidance: 'Weave Source A (34% rent jump) with Source D (4x rail commuting within 0.5 miles) to establish urgent housing and climate stakes.' },
        { label: 'Heritage + Resolution', guidance: 'Credit Source B\'s embodied-carbon and streetscape value fairly, then deploy Source C\'s adaptive infill to reconcile both goals.' },
        { label: 'Attribution Check', guidance: 'Use active verbs ("documents," "cautions," "demonstrates") with clean parenthetical citations.' },
      ],
      successCriteria: [
        'Thesis resolves the preservation-vs-housing tension cleanly rather than ignoring either side.',
        'Sources converse directly inside claim-led paragraphs with explicit awareness of each organization\'s priorities.',
        'Quotations stay concise and syntactically woven into the writer\'s own sentences.',
        'Commentary connects rent affordability, transit ridership, and architectural heritage into one unified argument.',
      ],
      commonPitfalls: [
        'Treating preservationists (Source B) as anti-housing villains instead of crediting embodied-carbon and walkable heritage points.',
        'Dropping standalone block quotes from Source B or Source C without analytical commentary.',
        'Summarizing all four sources one by one in separate paragraphs.',
        'Forgetting to tie Source D\'s ridership data back to zoning density near rail stops.',
      ],
      sampleOutline: [
        'Thesis: Rather than choosing between cultural erasure and soaring rents, growing cities should adopt adaptive infill zoning near rail stops—preserving landmark street facades while adding multi-story housing on underused lots.',
        'Body 1 (Housing & Ridership Stakes): Pairing Source A\'s 34% rent surge with Source D\'s finding that half-mile proximity quadruples rail commuting proves restrictive single-family zoning worsens both affordability and emissions.',
        'Body 2 (Preservation & Adaptive Design): While Source B rightly notes historic brick structures preserve neighborhood continuity and embodied carbon, Source C shows facade-preserving infill and parking-lot redevelopment satisfy both values.',
      ],
    },
    {
      unit: 7, topicIds: ['7.1', '7.2', '7.3'], taskType: 'FRQ 2 Workshop: Rhetorical Analysis (Syntax, Irony & Counterargument)',
      title: 'Analyze ironic understatement, periodic syntax, and counterargument in an op-ed',
      prompt: 'Plan a Rhetorical Analysis essay examining how a columnist deploys ironic understatement, subordinate clause hierarchy, and fair anticipation of objections to critique automated customer-service loops. Planning exercise only.',
      stimulus: 'Original synthetic nonfiction excerpt: "To be fair, automated phone menus save large utilities millions in annual payroll—a triumph of spreadsheet elegance. Yet after pressing nine for billing, reciting an account number twice to a voice that hears \'five\' as \'nine,\' and waiting forty minutes to a tinny loop of Vivaldi, a homeowner with a flooded basement rarely applauds the firm\'s quarterly efficiency. Calling this labyrinth \'enhanced self-service\' ranks among modern marketing\'s quieter jokes. If companies genuinely value customer trust, they must pair digital triage for routine balance checks with swift human handoffs when emergencies strike."',
      taskParts: [
        'Write an analytical thesis linking the columnist\'s opening concession, periodic sentence buildup, and ironic diction to her persuasive goal.',
        'Analyze how the periodic structure of sentence two ("Yet after pressing nine..., reciting..., and waiting..., a homeowner rarely applauds...") mirrors the customer\'s mounting frustration.',
        'Explain how the final sentence qualifies the critique rather than demanding a blanket ban on all automation.',
      ],
      planningFrame: [
        { label: 'Thesis Frame', guidance: 'Connect fair payroll concession, exhausting periodic syntax, ironic labeling ("quieter jokes"), and pragmatic closing qualification.' },
        { label: 'Syntax as Meaning', guidance: 'Show how delaying the main clause across three tedious phone steps makes readers EXPERIENCE the maze before the wry punchline.' },
        { label: 'Irony & Ethos', guidance: 'Analyze "triumph of spreadsheet elegance" and "enhanced self-service" as verbal irony exposing corporate jargon, balanced by "To be fair."' },
        { label: 'Qualified Solution', guidance: 'Note how keeping digital triage for routine checks while demanding human handoffs in crises makes the recommendation hard to dismiss.' },
      ],
      successCriteria: [
        'Thesis names concrete syntactic and tonal choices rather than vague claims about "good tone."',
        'Commentary demonstrates HOW the periodic clause buildup enacts the frustration it critiques.',
        'Verbal irony ("spreadsheet elegance," "quieter jokes") is accurately decoded using surrounding context.',
        'Analysis recognizes the opening concession and closing qualification as ethos-building moves.',
      ],
      commonPitfalls: [
        'Reading "a triumph of spreadsheet elegance" literally as genuine admiration for automated menus.',
        'Naming "periodic sentence" without explaining how delaying the main clause mirrors waiting on hold.',
        'Claiming the author wants to eliminate every automated tool instead of noticing her closing distinction.',
        'Overlooking how "To be fair" strengthens speaker credibility before the sharp critique.',
      ],
      sampleOutline: [
        'Thesis: By pairing a measured opening concession with an exhausting periodic buildup, pointed verbal irony, and a calibrated closing compromise, the columnist exposes the human cost of inflexible automated customer-service menus.',
        'Body 1 (Syntax & Irony): The prolonged periodic clauses force readers through keypad prompts and hold music before ironic barbs ("spreadsheet elegance," "quieter jokes") puncture corporate euphemisms.',
        'Body 2 (Ethos & Calibration): Opening with "To be fair" and closing by preserving digital triage for routine checks frames the speaker as pragmatic rather than anti-technology.',
      ],
    },
    {
      unit: 8, topicIds: ['8.1', '8.3', '8.4'], taskType: 'FRQ 3 Workshop: Argument (Metrics vs. Craftsmanship)',
      title: 'Evaluate the trade-offs of quantitative metrics in schools and workplaces',
      prompt: 'Plan an Argument essay evaluating whether heavy reliance on numerical performance metrics—such as timed quotas, automated rankings, or narrow score dashboards—improves institutional quality or distorts human craft. Planning exercise only.',
      stimulus: 'Original synthetic argument prompt: Modern hospitals, schools, and businesses track performance through real-time dashboards—measuring minutes per patient, standardized test averages, and clicks per hour. Proponents credit transparent metrics with exposing bottlenecks and bias; critics warn that when a number becomes the sole target, people optimize the metric while neglecting deeper quality.',
      taskParts: [
        'Craft a defensible, nuanced thesis distinguishing when quantitative metrics illuminate problems from when they distort craft and judgment.',
        'Use at least one purposeful analogy or historical/institutional example alongside parallel syntactic craft to sharpen persuasive impact.',
        'Integrate a fair concession crediting legitimate transparency benefits of metrics before defining clear guardrails.',
      ],
      planningFrame: [
        { label: 'Nuanced Thesis', guidance: 'Argue metrics serve best as diagnostic compasses paired with qualitative judgment—not as rigid rewards that incentivize gaming.' },
        { label: 'Concrete Case 1', guidance: 'Cite an authentic institutional scenario (e.g., hospital readmission/minute quotas rushing complex patients, or teaching solely to narrow drills).' },
        { label: 'Analogy & Style', guidance: 'Use a clean analogy (a thermometer diagnoses fever without curing infection) and parallel cadence ("measure clearly, interpret humbly, judge holistically").' },
        { label: 'Fair Concession', guidance: 'Credit how transparent data exposes unequal funding or safety lapses before warning against single-metric tunnel vision.' },
      ],
      successCriteria: [
        'Thesis calibrates when metrics help versus distort rather than rejecting all measurement blindly.',
        'Specific institutional evidence grounds abstract concepts like metric gaming (Goodhart\'s Law) in lived reality.',
        'Analogy and parallel syntax clarify logic rather than reading as strained decoration.',
        'Concession genuinely credits transparency and equity auditing before establishing balanced limits.',
      ],
      commonPitfalls: [
        'Claiming all numbers, grades, or statistics are useless in schools and medicine.',
        'Using an exaggerated false analogy that misrepresents how institutional dashboards operate.',
        'Offering abstract philosophical prose without concrete real-world examples.',
        'Forgetting to explain WHY rewarding a single proxy metric crowds out unmeasured craft.',
      ],
      sampleOutline: [
        'Thesis: Although transparent metrics uncover hidden inequities and operational bottlenecks, institutions erode true craftsmanship whenever narrow numerical targets replace holistic professional judgment.',
        'Body 1 (Transparency Concession & Diagnostic Value): Tracking clinic wait times or literacy gaps exposes disparities that intuition alone misses—functioning like a reliable diagnostic thermometer.',
        'Body 2 (Distortion & Parallel Guardrails): Yet turning minutes-per-patient or single scores into rigid quotas incentivizes rushed care and test-narrowing; durable institutions measure carefully, interpret contextually, and reward substance.',
      ],
    },
    {
      unit: 9, topicIds: ['9.1', '9.2', '9.3', '9.4'], taskType: 'FRQ 1 Workshop: Capstone Synthesis (Community AI Literacy & Civic Policy)',
      title: 'Synthesize competing sources on public-school digital and media literacy mandates',
      prompt: 'Plan a capstone Synthesis essay evaluating whether state education departments should require a dedicated media-and-source-verification course for high school graduation, synthesizing at least three original synthetic sources with concession and refutation. Planning exercise only.',
      stimulus: 'Original synthetic source packet summary: (Source A, Civic Research Survey) Found 74% of surveyed teenagers struggled to distinguish sponsored native advertisements from independent news reporting; (Source B, Rural Superintendent Testimony) Warns that adding a standalone graduation mandate without funding new teachers forces small schools to cut arts or world-language electives; (Source C, Curriculum Integration Study) Reports schools embedding weekly source-verification labs inside existing history, science, and English classes matched standalone-course gains at one-third the scheduling cost; (Source D, Public Library Coalition Brief) Offers free statewide media-literacy toolkits and librarian co-teaching workshops for under-resourced districts.',
      taskParts: [
        'Draft a capstone synthesis thesis taking a clear, nuanced position that accounts for both civic urgency (Source A) and rural resource limits (Source B).',
        'Construct a concession-refutation sequence granting Source B\'s staffing constraint fairly before refuting inaction via Source C and Source D.',
        'Apply a global-then-local revision checklist to ensure multi-source dialogue, strong commentary, and clean syntactic emphasis.',
      ],
      planningFrame: [
        { label: 'Capstone Thesis', guidance: 'Support mandatory media-literacy standards delivered through funded cross-curricular integration (Source C/D) rather than unfunded standalone mandates.' },
        { label: 'Urgency Synthesis', guidance: 'Pair Source A\'s 74% verification gap with civic stakes showing why passive exposure to screens never teaches source evaluation.' },
        { label: 'Grant-Pivot-Outweigh', guidance: 'Grant Source B\'s rural elective-squeeze warning, pivot with "Yet," and deploy Source C\'s embedded labs + Source D\'s free librarian co-teaching.' },
        { label: 'Global Revision', guidance: 'Verify every paragraph leads with a policy claim, converses across 2+ sources, and closes by extending democratic stakes.' },
      ],
      successCriteria: [
        'Thesis reconciles urgent civic literacy needs with real rural staffing constraints cleanly.',
        'Concession-refutation accurately steel-mans Source B without dismissing rural superintendents as anti-literacy.',
        'Source C and Source D interact directly to solve the structural barrier identified in Source B.',
        'Line of reasoning sustains writer ownership from opening context through synthesizing conclusion.',
      ],
      commonPitfalls: [
        'Supporting an unfunded standalone course while ignoring Source B\'s documented elective cuts.',
        'Rejecting media-literacy instruction completely because standalone courses cost extra staff.',
        'Listing Sources A, B, C, and D in four disconnected summary paragraphs.',
        'Focusing revision energy on decorative vocabulary instead of tightening source dialogue and commentary.',
      ],
      sampleOutline: [
        'Thesis: Because pervasive digital misinformation demands explicit verification skills yet rural districts face tight staffing budgets, states should mandate media-literacy standards embedded across core subjects and backed by public library partnerships rather than unfunded standalone courses.',
        'Body 1 (Civic Exigence): Source A\'s finding that 74% of teens miss sponsored native ads proves digital fluency does not automatically yield critical source evaluation.',
        'Body 2 (Concession & Structural Refutation): Source B rightly warns standalone mandates could squeeze rural arts and languages; however, Source C\'s one-third-cost embedded labs paired with Source D\'s free librarian workshops achieve equal gains equitably.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APEL_UNITS[spec.unit - 1];
    return {
      id: `ap-el-ws-${String(spec.unit).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      topicIds: spec.topicIds,
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts,
      planningFrame: spec.planningFrame,
      successCriteria: spec.successCriteria,
      commonPitfalls: spec.commonPitfalls,
      sampleOutline: spec.sampleOutline,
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
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => ({
      id: secIndex === 0
        ? `ap-el-card-${String(chIndex + 1).padStart(2, '0')}`
        : `ap-el-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIndex === 0
        ? `Unit ${chIndex + 1} Core Rhetoric Focus: ${chapter.objectives[0]}`
        : `What core reading and revision principles anchor ${section.heading}?`,
      back: `${(section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '')}.`,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP English Language & Composition foundation study card; independent subject-expert review remains pending.',
    }))
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Unit 1 (RHS & Claims): Map SPACECAT fast—Exigence is the urgent trigger NOW; Purpose is the response sought. Fact != Claim; delete true but off-focus sentences to protect paragraph unity.',
    'Unit 2 (Audience & Thesis): Ethos is earned INSIDE the text via fair tone and shared values; match evidence breadth to claim scope (no hasty generalizations); every thesis must pass the Disagree Test.',
    'Unit 3 (Reasoning & Methods): Evidence never speaks alone—Commentary answers "how and why does this prove the claim?" Match methods cleanly: Narration (stakes), Cause-Effect (no post hoc), Comparison (parallel criteria), Definition (working boundaries).',
    'Unit 4 (Intros, Conclusions & Refinement): Cut "dawn of time" clichés for concrete exigence hooks; refine theses with "Although X, Y because Z"; conclusions synthesize and widen stakes without copying the intro.',
    'Unit 5 (Coherence & Diction): Bridge paragraphs backward-and-forward; cover transitions first to verify Contrast vs. Cause vs. Concession; choose precise active verbs over slang or bloated jargon.',
    'Unit 6 (Sources, Calibration & Tone): Vet authority/date/bias; weave short attributed quotes into your own syntax; calibrate claims when data complicates them; read opening + closing together to catch verbal irony.',
    'Unit 7 (Syntax & Counterarguments): Replace absolutes ("always/never") with qualifiers; steel-man objections; place main emphasis in the independent clause; Semicolon = IC ; IC, Colon = IC : reveal.',
    'Unit 8 (Visuals & Style): Open with common ground for skeptical audiences; audit chart y-axis baselines and per-capita rates; align parallel grammatical forms and verify analogies hold up.',
    'Unit 9 (Capstone Synthesis & Revision): Lead Synthesis paragraphs with IDEAS putting 2+ sources in dialogue; execute Grant -> Pivot -> Outweigh refutation; revise globally (thesis/reasoning) before editing commas.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-el-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'rhetorical cue',
    title: `${APEL_UNITS[index].shortLabel}: reading & revision anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP English Language & Composition retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APEL_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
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
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-el-diagnostic-u${unit.number}-s${secIdx + 1}`;
      const primaryTopic = sectionTopics[0] || unit.topics[0].split(' ')[0];
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: primaryTopic,
        topicLabel: section.heading,
        frameworkTopicIds: sectionTopics.length ? sectionTopics : [primaryTopic],
        learningObjectiveId: `ap-el-lo-${primaryTopic.replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation reading and rhetoric check',
            purpose: 'Verify core rhetorical-situation, claim-evidence, and structural recognition skills.',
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
            label: 'Depth analysis and draft revision check',
            purpose: 'Apply analytical commentary, transition logic, source integration, and revision judgment.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section rhetoric table, and retry this set.`,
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
            label: 'Transfer synthesis and style check',
            purpose: 'Evaluate nuanced qualification, tone shifts, syntax emphasis, and multi-source synthesis.',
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
          { signal: 'depth-needs-repair', action: 'Rework the section rhetorical analysis table and revision checkpoints, then retry.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and style/concession check, then retry.' },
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

  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = APEL_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-english-language-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Work through "${unit.label}" (${unit.shortLabel}) from rhetorical framing and concept flow to worked analysis tables, targeted Reading/Writing MCQ drill, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" with its ordered text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Work through the rhetorical tables and complete the three inline knowledge checks across "${unit.shortLabel}".` },
        { order: 4, id: 'targeted-drill', label: 'Targeted Reading & Revision drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked Reading and Writing/Revision items for "${unit.label}".` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and record one concrete reading or editing rule.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationSample = APEL_UNITS.slice(0, 4).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 4).map((i) => i.id));
  const synthesisStyleSample = APEL_UNITS.slice(4, 9).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 3).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-english-language-foundation-pilot-session-mixed-01',
      title: 'Units 1-4 Rhetorical Foundations, Reasoning & Essay Architecture',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave rhetorical situation, audience appeals, line of reasoning, methods of development, and thesis/intro/conclusion design across a 45-minute block.',
      durationMinutes: 45,
      chapterId: chapters[0].id,
      itemIds: foundationSample,
      steps: [
        { order: 1, id: 'orient', label: 'Framework sweep', durationMinutes: 5, action: 'Review SPACECAT, the Disagree Test for theses, and the boundary between evidence summary and commentary.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 16 interleaved Reading and Writing/Revision items spanning Units 1-4.' },
        { order: 3, id: 'repair', label: 'FRQ 2/3 planning', durationMinutes: 15, action: 'Audit missed items and outline either the Unit 1 Rhetorical Analysis or Unit 2 Argument workshop.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-english-language-foundation-pilot-session-mixed-02',
      title: 'Units 5-9 Transitions, Sources, Syntax, Style & Capstone Synthesis',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave diction, tone shifts, source integration, subordination, visual rhetoric, and concession-refutation across a 45-minute capstone session.',
      durationMinutes: 45,
      chapterId: chapters[8].id,
      itemIds: synthesisStyleSample,
      steps: [
        { order: 1, id: 'orient', label: 'Style & synthesis sweep', durationMinutes: 5, action: 'Review logical transition tests, semicolon/colon rules, chart baseline checks, and Grant-Pivot-Outweigh refutation.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 5-9 without unit hints.' },
        { order: 3, id: 'repair', label: 'Capstone Synthesis outline', durationMinutes: 15, action: 'Outline the unscored Unit 9 Synthesis workshop integrating at least three sources in dialogue.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = APEL_UNITS[idx];
    return {
      id: `ap-english-language-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed inline checks and trace the unit concept-flow diagram', completionEvidence: `Record one corrected reading or revision rationale for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key rhetorical concepts and revision checkpoints from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Draft a thesis and 3-part outline for the unit\'s unscored FRQ workshop', completionEvidence: 'Produce a defensible thesis paired with concrete commentary or source dialogue.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Complete an interleaved Reading + Revision set across adjacent units', completionEvidence: 'Confirm independent accuracy across mixed rhetorical and editing items.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = APEL_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-english-language-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" (${unit.shortLabel}) across 3 lessons and ${unitItemIds.length} linked Reading and Writing/Revision items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 45).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 45).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 45).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-english-language-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation rhetorical situation, claims, and unity',
      studyMode: 'foundation',
      purpose: 'Build reliable fluency identifying exigence, audience appeals, arguable claims, and focused revision cuts.',
      focus: ['Rhetorical Situation', 'Claims & Evidence', 'Paragraph Unity'],
      itemIds: foundationalIds.length ? foundationalIds : items.slice(0, 45).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-english-language-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Reasoning, transitions, source integration, and tone',
      studyMode: 'depth',
      purpose: 'Strengthen line-of-reasoning commentary, logical transitions, ethical source weaving, and irony detection.',
      focus: ['Reasoning & Organization', 'Diction & Tone', 'Source Integration'],
      itemIds: moderateIds.length ? moderateIds : items.slice(45, 90).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-english-language-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Syntactic craft, visual rhetoric, and complex synthesis',
      studyMode: 'transfer',
      purpose: 'Master subordination emphasis, visual/chart critique, concession-refutation, and holistic argument revision.',
      focus: ['Style & Syntax', 'Visual Rhetoric', 'Complex Synthesis'],
      itemIds: challengingIds.length ? challengingIds : items.slice(-45).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  // Build 3 balanced 45-item internal practice forms (matching official 45-MCQ Section I length)
  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 45; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-english-language-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP English Language & Composition Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: APEL_UNITS.map((u) => u.id),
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
  buildApelWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

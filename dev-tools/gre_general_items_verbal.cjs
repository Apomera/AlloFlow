#!/usr/bin/env node
'use strict';

// 110 100% original, text-accessible GRE General Test Verbal Reasoning items:
// - Domain 1 (verbal-text-completion): 40 items (V1.1: 10, V1.2: 10, V1.3: 10, V1.4: 10)
// - Domain 2 (verbal-sentence-equivalence): 30 items (V2.1: 8, V2.2: 8, V2.3: 7, V2.4: 7)
// - Domain 3 (verbal-reading-comprehension): 40 items (V3.1: 10, V3.2: 10, V3.3: 10, V3.4: 10)
// Zero copyrighted ETS passages or items; zero overlaps with LSAT, MCAT, Digital SAT, or ACT.

const GRE_ITEMS_VERBAL = [
  // =========================================================================
  // DOMAIN 1: VERBAL TEXT COMPLETION (40 items: V1.1 10, V1.2 10, V1.3 10, V1.4 10)
  // =========================================================================
  // --- V1.1 Single-Blank Context Signals and Precision (10) ---
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Because the medieval parish chronicle survived only in charred fragments recovered after a 1780 fire, historians regard its account of local taxation as unavoidably _____.',
    answer: 'lacunary',
    distractors: ['exhaustive', 'flamboyant', 'unanimous'],
    rationale: 'The causal marker "Because" links "survived only in charred fragments" directly to an incomplete historical record, which "lacunary" (filled with gaps or missing portions) captures precisely.',
    wrongReasons: [
      'exhaustive means completely thorough, directly contradicting the surviving charred fragments.',
      'flamboyant describes showy ornament rather than missing documentary pages.',
      'unanimous refers to full group agreement rather than physical gaps in a manuscript.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'The marine acoustician\'s monograph was praised for its _____: within ninety pages it synthesized four decades of sonar research without a single redundant paragraph.',
    answer: 'economy',
    distractors: ['prolixity', 'levity', 'acrimony'],
    rationale: 'The colon introduces a direct definition—"synthesized four decades of sonar research without a single redundant paragraph"—which corresponds cleanly to "economy" in its scholarly sense of concise efficiency.',
    wrongReasons: [
      'prolixity means tedious wordiness, the exact opposite of zero redundant paragraphs.',
      'levity denotes light humor or lack of seriousness unrelated to concise synthesis.',
      'acrimony means bitter hostility, which clashes with praise for tight scholarship.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Given that the newly isolated soil bacterium grows exclusively inside high-altitude geothermal vents, microbiologists classify its natural distribution as remarkably _____.',
    answer: 'circumscribed',
    distractors: ['omnipresent', 'capricious', 'munificent'],
    rationale: '"Exclusively inside high-altitude geothermal vents" signals a tightly bounded habitat; "circumscribed" (restricted within narrow limits) matches the causal cue "Given that" accurately.',
    wrongReasons: [
      'omnipresent means present everywhere, directly reversing an exclusive geothermal niche.',
      'capricious describes unpredictable whims rather than geographic confinement.',
      'munificent means lavishly generous, which has no semantic fit with microbial range.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Every speaker at the urban-forestry symposium echoed the same familiar warnings about asphalt heat islands, making the afternoon panel feel depressingly _____.',
    answer: 'hackneyed',
    distractors: ['iconoclastic', 'recondite', 'propitious'],
    rationale: '"Echoed the same familiar warnings" combined with "depressingly" points directly to overused, stale commentary, which "hackneyed" captures in exact formal register.',
    wrongReasons: [
      'iconoclastic describes bold attacks on tradition rather than tired repetition.',
      'recondite means obscure or hard to grasp, contradicting "familiar warnings."',
      'propitious means favorable or promising, clashing with "depressingly."',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Because the treaty\'s enforcement clause omitted any mechanism for independent inspection, legal analysts warned that its verification provisions were effectively _____.',
    answer: 'nugatory',
    distractors: ['draconian', 'pellucid', 'salubrious'],
    rationale: 'Omitting any mechanism for independent inspection renders verification rules toothless or ineffectual, which "nugatory" (of little force or practical consequence) conveys precisely.',
    wrongReasons: [
      'draconian means excessively harsh and punitive, the reverse of lacking enforcement.',
      'pellucid means transparently clear in style rather than powerless in execution.',
      'salubrious means health-promoting, which does not apply to weak treaty oversight.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'The conservatory archivist possessed an almost _____ memory for nineteenth-century orchestral scores, able to name the exact measure where a woodwind motif first entered.',
    answer: 'encyclopedic',
    distractors: ['ephemeral', 'perfunctory', 'diffident'],
    rationale: 'Recalling exact measure numbers across nineteenth-century scores defines vast, comprehensive mastery, matching "encyclopedic" without introducing unsupported negative tone.',
    wrongReasons: [
      'ephemeral means short-lived or fleeting, contradicting sustained exact recall.',
      'perfunctory describes careless routine effort rather than deep archival mastery.',
      'diffident means shy and lacking confidence, unrelated to breadth of recall.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'By issuing three contradictory scheduling memoranda in forty-eight hours, the registrar managed only to _____ the confusion already frustrating incoming graduate fellows.',
    answer: 'exacerbate',
    distractors: ['ameliorate', 'corroborate', 'exculpate'],
    rationale: 'Issuing three contradictory memoranda inevitably worsens existing confusion; "exacerbate" (make an already bad situation more severe) fits the sentence logic cleanly.',
    wrongReasons: [
      'ameliorate means improve or relieve, opposite to the effect of contradictory memos.',
      'corroborate means confirm evidence with independent proof rather than worsen confusion.',
      'exculpate means clear someone from blame, which does not fit worsening confusion.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Her dissertation advisor praised the draft\'s _____ tone, noting that it evaluated rival econometric models without either partisan zeal or dismissive sarcasm.',
    answer: 'dispassionate',
    distractors: ['polemical', 'sycophantic', 'languorous'],
    rationale: 'Evaluating rivals "without either partisan zeal or dismissive sarcasm" defines calm, impartial objectivity, which "dispassionate" expresses directly.',
    wrongReasons: [
      'polemical means aggressively controversial, directly echoing the partisan zeal she avoided.',
      'sycophantic describes flattering servility rather than balanced scholarly impartiality.',
      'languorous denotes dreamy fatigue or slowness rather than analytical neutrality.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Because the municipal water-metering pilot lasted only six weeks during an unusually rainy spring, hydrologists dismissed its drought projections as hopelessly _____.',
    answer: 'tenuous',
    distractors: ['irrefutable', 'scrupulous', 'veracious'],
    rationale: 'A six-week pilot conducted during unseasonable rain provides weak, flimsy support for long-term drought projections, matching "tenuous" (weakly grounded).',
    wrongReasons: [
      'irrefutable means impossible to disprove, contradicting the hydrologists\' dismissal.',
      'scrupulous means painstakingly thorough, clashing with a brief unrepresentative pilot.',
      'veracious means habitually truthful, which does not fit weak statistical projections.',
    ],
  },
  {
    unit: 1, topicId: 'V1.1', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'The diplomat\'s memoir is frustratingly _____, hinting at back-channel negotiations during the border crisis while withholding every name, date, and concrete concession.',
    answer: 'elliptical',
    distractors: ['garrulous', 'trenchant', 'strident'],
    rationale: '"Hinting at... while withholding every name, date, and concrete concession" defines an intentionally opaque, incomplete style that leaves crucial details unsaid—"elliptical."',
    wrongReasons: [
      'garrulous means excessively talkative and rambling rather than withholding key facts.',
      'trenchant means incisive and sharply articulated, contradicting vague hints.',
      'strident describes harsh, grating loudness rather than guarded omission.',
    ],
  },

  // --- V1.2 Contrast, Concession, and Irony Pivots (10) ---
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Although the architect\'s public lectures were famously austere and understated, his private correspondence revealed a surprisingly _____ sense of humor.',
    answer: 'ebullient',
    distractors: ['lugubrious', 'taciturn', 'stolid'],
    rationale: '"Although" paired with "surprisingly" reverses "austere and understated," requiring a lively, buoyant quality—captured cleanly by "ebullient."',
    wrongReasons: [
      'lugubrious means mournfully gloomy, failing to contrast with austere restraint.',
      'taciturn means habitually silent, reinforcing rather than reversing understatement.',
      'stolid describes impassive calm, echoing austerity instead of contrasting with it.',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Once hailed as an indestructible triumph of twentieth-century metallurgy, the suspension bridge\'s alloy cables are now viewed by structural engineers as dangerously _____.',
    answer: 'friable',
    distractors: ['impervious', 'malleable', 'resilient'],
    rationale: 'The temporal pivot "Once hailed as indestructible... are now viewed as dangerously" demands an antonym of indestructible; "friable" (easily crumbled or brittle) supplies the exact contrast.',
    wrongReasons: [
      'impervious means immune to damage, echoing rather than reversing "indestructible."',
      'malleable describes useful pliability under shaping rather than dangerous crumbling.',
      'resilient means able to recover from stress, contradicting a structural warning.',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Despite advance publicity promising a scorching indictment of pharmaceutical pricing, the documentary proved anything but _____, offering gentle profiles of clinic volunteers instead.',
    answer: 'acerbic',
    distractors: ['benign', 'soporific', 'deferential'],
    rationale: 'Here a double reversal operates: "Despite" flips "scorching indictment," and "anything but" flips back, so the blank must echo "scorching indictment"—matching "acerbic" (sharp and biting).',
    wrongReasons: [
      'benign means gentle and harmless, which fails the double reversal ("anything but benign").',
      'soporific means sleep-inducing, unrelated to the promised scorching indictment.',
      'deferential means respectfully yielding, contradicting the publicity\'s sharp tone.',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Far from being a _____ footnote to Renaissance cartography, the portolan atlas actually pioneered coastal compass networks adopted across the Mediterranean.',
    answer: 'peripheral',
    distractors: ['seminal', 'pivotal', 'indispensable'],
    rationale: '"Far from being" contrasts with "actually pioneered coastal compass networks," requiring a word meaning marginal or secondary—"peripheral."',
    wrongReasons: [
      'seminal means strongly influential and original, agreeing with pioneering instead of contrasting.',
      'pivotal means centrally decisive, contradicting the reversal triggered by "Far from."',
      'indispensable means absolutely essential, which undermines the contrast with "footnote."',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Notwithstanding the committee\'s reputation for sluggish consensus-building, its response to the coastal erosion emergency was remarkably _____.',
    answer: 'expeditious',
    distractors: ['dilatory', 'circuitous', 'languid'],
    rationale: '"Notwithstanding" establishes a direct contrast against "sluggish consensus-building," requiring swift, prompt action—precisely captured by "expeditious."',
    wrongReasons: [
      'dilatory means slow and inclined to delay, echoing rather than reversing "sluggish."',
      'circuitous means roundabout and indirect, failing to contrast with slowness.',
      'languid means lacking energy or speed, reinforcing the committee\'s sluggish reputation.',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Whereas earlier biographers portrayed the botanist as an eccentric recluse indifferent to fame, newly cataloged letters show him to have been intensely _____ in cultivating patrons.',
    answer: 'assiduous',
    distractors: ['nonchalant', 'apathetic', 'reclusive'],
    rationale: 'The contrast marker "Whereas" reverses "indifferent to fame," calling for persistent, diligent, and systematic effort in cultivating patrons—"assiduous."',
    wrongReasons: [
      'nonchalant means casually unconcerned, repeating rather than reversing indifference.',
      'apathetic means lacking interest or drive, contradicting active patron cultivation.',
      'reclusive merely repeats the earlier biographers\' stereotype instead of contrasting it.',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Even observers sympathetic to the symphony\'s experimental premiere could scarcely call its jarring, ninety-minute finale _____.',
    answer: 'ingratiating',
    distractors: ['discordant', 'abrasive', 'interminable'],
    rationale: 'Both "Even observers sympathetic" and the negator "scarcely" indicate that the finale lacked pleasing charm—so "scarcely call it ingratiating" (winning or crowd-pleasing) fits the double constraint.',
    wrongReasons: [
      'discordant agrees with "jarring," so sympathetic listeners would not "scarcely" call it discordant.',
      'abrasive echoes harshness rather than naming the appealing quality the finale lacked.',
      'interminable echoes "ninety-minute," reversing the direction of "scarcely."',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Paradoxically, the software manual\'s effort to anticipate every conceivable user mistake rendered its troubleshooting chapter less helpful and far more _____.',
    answer: 'labyrinthine',
    distractors: ['streamlined', 'lucid', 'parsimonious'],
    rationale: '"Paradoxically" signals an unintended backfire: trying to cover every conceivable mistake made the chapter tangled and hard to navigate ("labyrinthine") rather than helpful.',
    wrongReasons: [
      'streamlined means simplified and efficient, contradicting "less helpful."',
      'lucid means crystal clear, reversing the paradoxical backfire described.',
      'parsimonious means sparing or overly frugal, opposite to exhaustive over-inclusion.',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'While the candidate\'s stump speeches often sounded sweeping and dogmatic, her published policy white papers were unexpectedly _____ about the limits of federal subsidies.',
    answer: 'nuanced',
    distractors: ['doctrinaire', 'strident', 'categorical'],
    rationale: 'Both "While" and "unexpectedly" contrast "sweeping and dogmatic" stump speeches with carefully qualified recognition of federal subsidy limits—"nuanced."',
    wrongReasons: [
      'doctrinaire means rigidly ideological, repeating rather than contrasting with "dogmatic."',
      'strident describes forceful loudness rather than careful recognition of limits.',
      'categorical means absolute and unqualified, matching "sweeping" instead of reversing it.',
    ],
  },
  {
    unit: 1, topicId: 'V1.2', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Critics who expected the veteran playwright\'s farewell comedy to be mellow and nostalgic were startled by a script that was anything but _____.',
    answer: 'valedictory',
    distractors: ['caustic', 'mordant', 'iconoclastic'],
    rationale: '"Startled" plus "anything but" forms a double reversal back to the critics\' expectation ("mellow and nostalgic farewell"), which "valedictory" (bidding a fond, reflective farewell) captures directly.',
    wrongReasons: [
      'caustic means bitingly sarcastic, which contradicts the gentle expectation negated by "anything but."',
      'mordant means sharply cynical, failing the double reversal back to nostalgic.',
      'iconoclastic means tradition-shattering, opposite to a mellow farewell tone.',
    ],
  },

  // --- V1.3 Double-Blank Interdependent Clause Logic (10) ---
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Because the glacier\'s retreat has been (i) _____ rather than steady, climatologists caution that single-year measurements can (ii) _____ long-term melting trends. Which ordered pair best completes (i) and (ii)?',
    answer: '(i) erratic ... (ii) obscure',
    distractors: [
      '(i) uniform ... (ii) clarify',
      '(i) gradual ... (ii) corroborate',
      '(i) predictable ... (ii) simplify',
    ],
    rationale: '"Rather than steady" locks Blank (i) to "erratic" (irregular); because erratic year-to-year swings create noise, single-year data can "obscure" (hide) the underlying long-term trend.',
    wrongReasons: [
      'uniform repeats "steady" instead of contrasting with it after "rather than."',
      'gradual fails to create a reason for single-year measurements to mislead analysts.',
      'predictable contradicts the contrast with "steady" and breaks the causal caution.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Although the startup\'s prototype initially drew (i) _____ from skeptical hardware engineers, its flawless performance in arctic stress tests quickly (ii) _____ their doubts. Which pair fits (i) and (ii)?',
    answer: '(i) derision ... (ii) dispelled',
    distractors: [
      '(i) acclaim ... (ii) vindicated',
      '(i) apathy ... (ii) compounded',
      '(i) reverence ... (ii) prolonged',
    ],
    rationale: '"Skeptical hardware engineers" anchors Blank (i) to a negative reaction ("derision"), while "Although" plus "flawless performance" requires Blank (ii) to eliminate those doubts ("dispelled").',
    wrongReasons: [
      'acclaim contradicts "skeptical hardware engineers" in the opening clause.',
      'compounded means worsened doubts, directly contradicting "flawless performance."',
      'reverence clashes with skeptical engineers and prolonged contradicts flawless results.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'The curator\'s essay is less an (i) _____ of the sculptor\'s early bronzes than a (ii) _____ plea to rescue her overlooked architectural reliefs from municipal neglect. Which pair fits?',
    answer: '(i) encomium ... (ii) pragmatic',
    distractors: [
      '(i) autopsy ... (ii) indifferent',
      '(i) indictment ... (ii) apathetic',
      '(i) inventory ... (ii) hostile',
    ],
    rationale: '"Less X than Y" contrasts conventional praise of celebrated early bronzes ("encomium") with a practical, action-oriented appeal ("pragmatic") to preserve neglected reliefs.',
    wrongReasons: [
      'indifferent directly contradicts making a "plea to rescue" neglected artworks.',
      'apathetic clashes with advocating urgently against municipal neglect.',
      'hostile reverses the supportive preservation goal expressed in the second clause.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'By refusing to (i) _____ the town\'s zoning variance even after three vocal public hearings, the planning board demonstrated an unexpectedly (ii) _____ adherence to watershed rules. Which pair fits?',
    answer: '(i) ratify ... (ii) steadfast',
    distractors: [
      '(i) reject ... (ii) wavering',
      '(i) contest ... (ii) pliant',
      '(i) rescind ... (ii) erratic',
    ],
    rationale: 'Holding firm against three vocal hearings establishes "steadfast" adherence in Blank (ii), which requires Blank (i) to mean formally approve ("ratify") the variance they refused.',
    wrongReasons: [
      'refusing to reject implies granting the variance, contradicting strict watershed adherence.',
      'pliant means easily bent, contradicting resistance to three vocal public hearings.',
      'erratic clashes with consistent refusal to weaken watershed protections.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Far from (i) _____ regional dialects, the expansion of community radio stations actually (ii) _____ local idioms by broadcasting oral histories in neighborhood vernaculars. Which pair fits?',
    answer: '(i) homogenizing ... (ii) revitalized',
    distractors: [
      '(i) preserving ... (ii) eradicated',
      '(i) diversifying ... (ii) suppressed',
      '(i) celebrating ... (ii) diluted',
    ],
    rationale: 'Broadcasting oral histories in neighborhood vernaculars anchors Blank (ii) to "revitalized," and "Far from... actually" forces Blank (i) to name the opposite fear of wiping out local differences ("homogenizing").',
    wrongReasons: [
      'eradicated contradicts broadcasting oral histories in local vernaculars.',
      'suppressed reverses the supportive role of community radio described at the end.',
      'diluted contradicts strengthening local idioms through vernacular broadcasts.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Because the archaeologist\'s field notes were both (i) _____ and meticulously indexed, later teams could (ii) _____ her stratigraphic sequence without re-excavating the trench. Which pair fits?',
    answer: '(i) copious ... (ii) reconstruct',
    distractors: [
      '(i) sparse ... (ii) corroborate',
      '(i) illegible ... (ii) replicate',
      '(i) terse ... (ii) fabricate',
    ],
    rationale: '"Both (i) and meticulously indexed" links Blank (i) to abundant detail ("copious"), enabling later teams to "reconstruct" the stratigraphic sequence from paper records alone.',
    wrongReasons: [
      'sparse notes would hinder rather than enable avoiding re-excavation.',
      'illegible records could never allow later teams to replicate exact layers.',
      'fabricate means invent dishonestly, contradicting careful scientific indexing.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'What initially appeared to be an (i) _____ gesture—donating prime riverfront parcels to the city—proved far more (ii) _____ once disclosures showed the firm shed millions in cleanup liabilities. Which pair fits?',
    answer: '(i) altruistic ... (ii) self-serving',
    distractors: [
      '(i) mercenary ... (ii) benevolent',
      '(i) prudent ... (ii) charitable',
      '(i) reckless ... (ii) magnanimous',
    ],
    rationale: 'Shedding millions in cleanup liabilities anchors Blank (ii) to "self-serving," which via "What initially appeared... proved far more" flips Blank (i) to apparently generous ("altruistic").',
    wrongReasons: [
      'benevolent contradicts shedding expensive cleanup liabilities onto the city.',
      'charitable reverses the exposed financial motive revealed by the disclosures.',
      'magnanimous means nobly generous, clashing with offloading cleanup costs.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Rather than (i) _____ the debate over urban tree canopies, the conflicting satellite studies merely (ii) _____ competing municipal coalitions already entrenched in their budgets. Which pair fits?',
    answer: '(i) settling ... (ii) galvanized',
    distractors: [
      '(i) inflaming ... (ii) pacified',
      '(i) prolonging ... (ii) unified',
      '(i) ignoring ... (ii) dissolved',
    ],
    rationale: '"Conflicting satellite studies" cannot resolve a dispute ("Rather than settling"), and instead energize ("galvanized") already entrenched opposing coalitions.',
    wrongReasons: [
      'conflicting studies would not pacify entrenched opposing municipal coalitions.',
      'unified contradicts the persistence of "competing" entrenched coalitions.',
      'dissolved clashes with coalitions staying mobilized around conflicting studies.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'The literary critic argued that the novelist\'s (i) _____ syntax was not a symptom of carelessness, as early reviewers complained, but a deliberate technique to mirror a narrator\'s (ii) _____ memory. Which pair fits?',
    answer: '(i) disjointed ... (ii) fractured',
    distractors: [
      '(i) fluid ... (ii) coherent',
      '(i) ornate ... (ii) immaculate',
      '(i) austere ... (ii) effortless',
    ],
    rationale: '"Not a symptom of carelessness" requires Blank (i) to describe a style that might look sloppy ("disjointed"), which intentionally mirrors a "fractured" memory in Blank (ii).',
    wrongReasons: [
      'fluid syntax would not provoke early reviewers to complain about carelessness.',
      'immaculate memory gives no reason to adopt syntax critics mistook for carelessness.',
      'effortless memory fails to explain a deliberate stylistic roughness.',
    ],
  },
  {
    unit: 1, topicId: 'V1.3', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'While the astronomer\'s model of exoplanet migration remains (i) _____ due to sparse infrared spectra, its ability to predict orbital resonances makes it far too promising to (ii) _____. Which pair fits?',
    answer: '(i) speculative ... (ii) jettison',
    distractors: [
      '(i) definitive ... (ii) embrace',
      '(i) proven ... (ii) endorse',
      '(i) obsolete ... (ii) verify',
    ],
    rationale: '"Sparse infrared spectra" anchors Blank (i) to unconfirmed ("speculative"), while "While... far too promising to" demands Blank (ii) mean discard ("jettison").',
    wrongReasons: [
      'definitive directly contradicts "due to sparse infrared spectra."',
      'proven clashes with sparse data and "too promising to endorse" is illogical.',
      'too promising to verify reverses scientific practice for a promising hypothesis.',
    ],
  },

  // --- V1.4 Triple-Blank Paragraph Cohesion and Scope (10) ---
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'For decades, economists treated informal street markets as (i) _____ remnants of preindustrial trade. That dismissive framing began to (ii) _____ once census surveys revealed how swiftly micro-vendors adapt to supply shocks, proving the sector is remarkably (iii) _____. Which triple fits?',
    answer: '(i) vestigial ... (ii) erode ... (iii) agile',
    distractors: [
      '(i) pioneering ... (ii) harden ... (iii) rigid',
      '(i) indispensable ... (ii) triumph ... (iii) stagnant',
      '(i) modern ... (ii) intensify ... (iii) brittle',
    ],
    rationale: '"Remnants of preindustrial trade" and "That dismissive framing" anchor (i) to "vestigial"; new data showing rapid adaptation causes the old view to "erode" (ii) and shows the sector is "agile" (iii).',
    wrongReasons: [
      'pioneering contradicts both "remnants of preindustrial trade" and "dismissive framing."',
      'stagnant directly contradicts adapting swiftly to supply shocks.',
      'brittle contradicts resilient rapid adaptation to supply disruptions.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Early reviewers faulted the biographer for an overly (i) _____ portrait that glossed over the industrialist\'s labor disputes. Such uncritical flattery proved (ii) _____, however, because archival diaries released a year later (iii) _____ the glowing image. Which triple fits?',
    answer: '(i) hagiographic ... (ii) short-lived ... (iii) punctured',
    distractors: [
      '(i) scathing ... (ii) enduring ... (iii) confirmed',
      '(i) objective ... (ii) timeless ... (iii) bolstered',
      '(i) cynical ... (ii) permanent ... (iii) validated',
    ],
    rationale: '"Such uncritical flattery" retroactively defines Blank (i) as "hagiographic"; "however" plus newly released diaries reversing "the glowing image" locks (ii) to "short-lived" and (iii) to "punctured."',
    wrongReasons: [
      'scathing contradicts "glossed over disputes" and "uncritical flattery."',
      'bolstered contradicts the contrast marker "however" undermining the glowing portrait.',
      'cynical clashes directly with "uncritical flattery" in Sentence 2.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Although the laboratory\'s new catalyst initially seemed (i) _____, cutting synthesis temperatures in half, pilot-scale trials uncovered a (ii) _____ drawback: the compound degraded after two hours, rendering commercial deployment (iii) _____. Which triple fits?',
    answer: '(i) transformative ... (ii) crippling ... (iii) unviable',
    distractors: [
      '(i) negligible ... (ii) minor ... (iii) imminent',
      '(i) hazardous ... (ii) trivial ... (iii) inevitable',
      '(i) redundant ... (ii) welcome ... (iii) profitable',
    ],
    rationale: 'Cutting synthesis temperatures in half supports "transformative" (i), while "Although" pivots to a "crippling" (ii) two-hour degradation that makes commercial deployment "unviable" (iii).',
    wrongReasons: [
      'negligible clashes with halving synthesis temperatures and imminent clashes with rapid failure.',
      'trivial contradicts a catalyst degrading after only two hours in pilot trials.',
      'welcome and profitable directly reverse the negative drawback described.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an era of rapid journalistic summaries, the historian\'s refusal to (i) _____ complex diplomatic archives may strike impatient readers as (ii) _____. Yet it is precisely this patient rigor that makes her conclusions so (iii) _____. Which triple fits?',
    answer: '(i) oversimplify ... (ii) pedantic ... (iii) authoritative',
    distractors: [
      '(i) sensationalize ... (ii) reckless ... (iii) flimsy',
      '(i) misrepresent ... (ii) breezy ... (iii) dubious',
      '(i) abbreviate ... (ii) hasty ... (iii) ephemeral',
    ],
    rationale: 'Resisting "rapid journalistic summaries" anchors (i) to "oversimplify," which impatient readers call "pedantic" (ii), yet "Yet... patient rigor" yields "authoritative" (iii) conclusions.',
    wrongReasons: [
      'flimsy contradicts praise for patient archival rigor introduced by "Yet."',
      'breezy and dubious clash with careful, thorough archival scholarship.',
      'hasty directly contradicts "this patient rigor" in the final sentence.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'The museum\'s restoration team faced an (i) _____ dilemma: heavy varnishes had darkened the canvas, yet harsh solvents risked stripping original glazes. Opting for laser micro-cleaning (ii) _____ that impasse, yielding colors that appear vivid without looking artificially (iii) _____. Which triple fits?',
    answer: '(i) acute ... (ii) resolved ... (iii) garish',
    distractors: [
      '(i) imaginary ... (ii) deepened ... (iii) muted',
      '(i) trivial ... (ii) prolonged ... (iii) faded',
      '(i) comical ... (ii) worsened ... (iii) somber',
    ],
    rationale: 'Balancing darkened varnish against fragile glazes is an "acute" (i) dilemma; laser micro-cleaning "resolved" (ii) the impasse, restoring vivid tones that avoid looking "garish" (iii, overly loud).',
    wrongReasons: [
      'deepened contradicts yielding vivid, safe restoration colors.',
      'prolonged and faded contradict resolving the darkening problem cleanly.',
      'worsened fails to match the successful technical outcome described.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Superficially, the two urban-transit proposals appear (i) _____, since both promise electric rail corridors. Closer inspection of their financing clauses, however, exposes a (ii) _____ divide: one relies on municipal bonds while the other (iii) _____ control to private toll operators. Which triple fits?',
    answer: '(i) interchangeable ... (ii) fundamental ... (iii) cedes',
    distractors: [
      '(i) irreconcilable ... (ii) cosmetic ... (iii) restricts',
      '(i) antagonistic ... (ii) negligible ... (iii) denies',
      '(i) incompatible ... (ii) fleeting ... (iii) blocks',
    ],
    rationale: '"Superficially... since both promise electric rail" anchors (i) to "interchangeable"; "however" pivots to a "fundamental" (ii) financing divide in which the second plan "cedes" (iii, hands over) control.',
    wrongReasons: [
      'irreconcilable contradicts both proposals promising electric rail superficially.',
      'negligible reverses the sharp contrast introduced by "Closer inspection... however."',
      'incompatible clashes with the opening appearance of similarity.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Critics once dismissed folk weather proverbs as (i) _____ superstition devoid of empirical merit. Recent atmospheric studies have (ii) _____ that blanket verdict, confirming that several rhymes accurately (iii) _____ barometric pressure shifts ahead of coastal storms. Which triple fits?',
    answer: '(i) baseless ... (ii) tempered ... (iii) track',
    distractors: [
      '(i) rigorous ... (ii) ratified ... (iii) ignore',
      '(i) infallible ... (ii) echoed ... (iii) fabricate',
      '(i) scientific ... (ii) reinforced ... (iii) obscure',
    ],
    rationale: '"Devoid of empirical merit" anchors (i) to "baseless"; finding that several rhymes work "tempered" (ii, moderated) that blanket dismissal because those rhymes accurately "track" (iii) pressure shifts.',
    wrongReasons: [
      'rigorous directly contradicts "dismissed... as superstition devoid of empirical merit."',
      'fabricate contradicts confirming empirical accuracy in atmospheric studies.',
      'obscure reverses the finding that the rhymes capture real barometric changes.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Far from fostering genuine dialogue, the panel\'s rigid three-minute timer encouraged (i) _____ soundbites rather than sustained inquiry. Audience members hoping for nuanced debate left (ii) _____, concluding that the format had (iii) _____ substantive disagreement. Which triple fits?',
    answer: '(i) glib ... (ii) disillusioned ... (iii) stifled',
    distractors: [
      '(i) probing ... (ii) invigorated ... (iii) nurtured',
      '(i) painstaking ... (ii) gratified ... (iii) amplified',
      '(i) scholarly ... (ii) inspired ... (iii) illuminated',
    ],
    rationale: '"Far from fostering genuine dialogue" links three-minute soundbites to "glib" (i, superficial); frustrated listeners left "disillusioned" (ii) because the rigid timer "stifled" (iii) real debate.',
    wrongReasons: [
      'probing and nurtured directly contradict "Far from fostering genuine dialogue."',
      'gratified reverses the disappointment of an audience hoping for nuanced debate.',
      'inspired and illuminated contradict blaming the rigid format for shallow soundbites.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'When the marine sanctuary first banned bottom trawling, local skeptics predicted (i) _____ economic collapse across coastal harbors. Five years later, rebounding fish stocks have (ii) _____ those bleak forecasts, turning former opponents into (iii) _____ advocates of seasonal closures. Which triple fits?',
    answer: '(i) precipitous ... (ii) belied ... (iii) vocal',
    distractors: [
      '(i) negligible ... (ii) corroborated ... (iii) reluctant',
      '(i) welcome ... (ii) fulfilled ... (iii) bitter',
      '(i) mild ... (ii) validated ... (iii) silent',
    ],
    rationale: '"Those bleak forecasts" anchors (i) to "precipitous" (steep and sudden); rebounding stocks "belied" (ii, proved false) those predictions, converting opponents into "vocal" (iii) advocates.',
    wrongReasons: [
      'corroborated contradicts rebounding fish stocks overturning bleak predictions.',
      'welcome clashes with "economic collapse" and bitter clashes with becoming advocates.',
      'validated contradicts stocks rebounding and converting former skeptics.',
    ],
  },
  {
    unit: 1, topicId: 'V1.4', practiceId: 'GRE1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Although the physicist\'s autobiography devotes entire chapters to obscure committee disputes, it remains oddly (i) _____ about the breakthrough experiment that won her international renown. Reviewers lamented this (ii) _____, wishing she had been far more (iii) _____ about her laboratory insights. Which triple fits?',
    answer: '(i) reticent ... (ii) reticence ... (iii) forthcoming',
    distractors: [
      '(i) voluble ... (ii) candor ... (iii) evasive',
      '(i) loquacious ... (ii) generosity ... (iii) guarded',
      '(i) effusive ... (ii) frankness ... (iii) secretive',
    ],
    rationale: '"Although" contrasts extensive detail on minor disputes with being "reticent" (i, reserved) about her landmark work; reviewers lamented this "reticence" (ii) and wished she were "forthcoming" (iii).',
    wrongReasons: [
      'voluble and evasive invert the contrast between verbosity on trivia and silence on breakthroughs.',
      'loquacious clashes with reviewers wishing she had shared more laboratory insights.',
      'effusive and secretive contradict the lament over withheld experimental details.',
    ],
  },

  // =========================================================================
  // DOMAIN 2: VERBAL SENTENCE EQUIVALENCE & PRECISION (30 items: V2.1 8, V2.2 8, V2.3 7, V2.4 7)
  // =========================================================================
  // --- V2.1 Synonymous Meaning and Exact Register (8) ---
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Because the decorative ice pavilion melted within forty-eight hours of the festival\'s close, art historians cite it as an emblem of _____ beauty. Which pair of words produces two equivalent sentences?',
    answer: 'ephemeral / transitory',
    distractors: [
      'trivial / negligible',
      'ornate / ostentatious',
      'enduring / perennial',
    ],
    rationale: 'Melting within forty-eight hours tests the semantic axis of brief duration; "ephemeral" and "transitory" both mean fleeting, yielding two sentences with identical meaning.',
    wrongReasons: [
      'trivial and negligible concern low importance rather than brief physical duration.',
      'ornate and ostentatious describe flashy decoration rather than short lifespan.',
      'enduring and perennial mean long-lasting, directly contradicting a two-day melt.',
    ],
  },
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Independent sediment cores from three neighboring lakes _____ the paleoclimatologist\'s claim that a severe megadrought struck the basin in the twelfth century. Which equivalent pair fits?',
    answer: 'corroborate / substantiate',
    distractors: [
      'initiate / inaugurate',
      'contradict / impugn',
      'embellish / exaggerate',
    ],
    rationale: 'Independent sediment cores from three lakes supply confirming evidence for the claim, which both "corroborate" and "substantiate" express in matching scholarly register.',
    wrongReasons: [
      'initiate and inaugurate mean start a process rather than confirm an existing claim.',
      'contradict and impugn reverse the supportive alignment of independent cores.',
      'embellish and exaggerate imply distorting facts rather than providing empirical support.',
    ],
  },
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'The dean\'s _____ refusal to explain why two laboratory fellowships were canceled only deepened faculty distrust. Which equivalent pair fits?',
    answer: 'obstinate / obdurate',
    distractors: [
      'courteous / affable',
      'hesitant / vacillating',
      'concise / succinct',
    ],
    rationale: 'Refusing to explain while deepening distrust points to stubborn, unyielding persistence; "obstinate" and "obdurate" produce two sentences with the exact same logical force.',
    wrongReasons: [
      'courteous and affable describe pleasant friendliness, clashing with deepening distrust.',
      'hesitant and vacillating imply wavering indecision rather than stubborn refusal.',
      'concise and succinct praise brief clarity rather than inflexible silence.',
    ],
  },
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Although the composer borrowed folk melodies from four provinces, her orchestration remained so _____ that listeners instantly recognized her signature style. Which equivalent pair fits?',
    answer: 'idiosyncratic / distinctive',
    distractors: [
      'derivative / imitative',
      'monotonous / tedious',
      'orthodox / conventional',
    ],
    rationale: '"Instantly recognized her signature style" contrasts with borrowing folk melodies ("Although"), matching "idiosyncratic" and "distinctive" (uniquely characteristic).',
    wrongReasons: [
      'derivative and imitative contradict having an instantly recognizable signature style.',
      'monotonous and tedious inject dullness unsupported by the recognition clue.',
      'orthodox and conventional describe standard conformity rather than personal uniqueness.',
    ],
  },
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'With storm waters rising rapidly behind the levee, city engineers recognized that repairing the spillway was an _____ priority that could not wait until next quarter. Which equivalent pair fits?',
    answer: 'exigent / pressing',
    distractors: [
      'arcane / esoteric',
      'ancillary / secondary',
      'optional / discretionary',
    ],
    rationale: '"Rising rapidly" and "could not wait until next quarter" demand immediate urgency, cleanly matched by "exigent" and "pressing."',
    wrongReasons: [
      'arcane and esoteric mean obscure to outsiders rather than urgently needed.',
      'ancillary and secondary mean subordinate, contradicting top emergency priority.',
      'optional and discretionary mean non-mandatory, opposite to "could not wait."',
    ],
  },
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Long accustomed to polite deference from junior associates, the senior partner was visibly rattled by the auditor\'s _____ questions about billing practices. Which equivalent pair fits?',
    answer: 'incisive / trenchant',
    distractors: [
      'deferential / obsequious',
      'rambling / digressive',
      'vague / nebulous',
    ],
    rationale: 'Contrasting with "polite deference" and visibly rattling the partner calls for sharp, penetrating questions—precisely matched by "incisive" and "trenchant."',
    wrongReasons: [
      'deferential and obsequious echo polite deference instead of rattling the partner.',
      'rambling and digressive describe unfocused talk rather than sharp scrutiny.',
      'vague and nebulous mean unclear, lacking the precision that rattles an executive.',
    ],
  },
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'The sociologist warned that relying on a single neighborhood\'s survey to forecast national voting trends represents a _____ leap of generalization. Which equivalent pair fits?',
    answer: 'tenuous / precarious',
    distractors: [
      'cogent / compelling',
      'mundane / commonplace',
      'lucrative / profitable',
    ],
    rationale: 'Extrapolating national voting from one neighborhood is a fragile, weakly supported inference, captured identically by "tenuous" and "precarious."',
    wrongReasons: [
      'cogent and compelling mean logically persuasive, reversing the sociologist\'s warning.',
      'mundane and commonplace mean ordinary rather than methodologically unsound.',
      'lucrative and profitable refer to financial gain unrelated to statistical validity.',
    ],
  },
  {
    unit: 2, topicId: 'V2.1', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Even after funding dried up, the retired astronomer remained _____ in tracking near-Earth asteroids from her backyard observatory every clear night. Which equivalent pair fits?',
    answer: 'unflagging / indefatigable',
    distractors: [
      'intermittent / sporadic',
      'capricious / erratic',
      'lethargic / indolent',
    ],
    rationale: '"Even after funding dried up" and "every clear night" establish tireless persistence, matching both "unflagging" and "indefatigable."',
    wrongReasons: [
      'intermittent and sporadic contradict observing on every single clear night.',
      'capricious and erratic describe impulsive inconsistency rather than steady dedication.',
      'lethargic and indolent mean sluggish and lazy, reversing tireless persistence.',
    ],
  },

  // --- V2.2 Contrast and Qualification Equivalence Cues (8) ---
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Rather than dismissing the junior researcher\'s hypothesis outright, the peer reviewers offered _____ approval, endorsing her mechanism while requesting a larger sample. Which equivalent pair fits?',
    answer: 'qualified / measured',
    distractors: [
      'scathing / vitriolic',
      'rapturous / unqualified',
      'indifferent / perfunctory',
    ],
    rationale: 'Endorsing the mechanism while requesting a larger sample defines conditional, restrained praise—matching "qualified" and "measured" identically.',
    wrongReasons: [
      'scathing and vitriolic express harsh hostility, contradicting "approval."',
      'rapturous and unqualified ignore the reviewers\' request for a larger sample.',
      'indifferent and perfunctory imply apathy rather than engaged partial endorsement.',
    ],
  },
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Her assessment of the regional rail plan was not so much pessimistic as _____: she supported ridership expansion yet insisted revenue forecasts reflect off-peak maintenance costs. Which equivalent pair fits?',
    answer: 'pragmatic / sober',
    distractors: [
      'cynical / jaundiced',
      'utopian / quixotic',
      'reckless / impetuous',
    ],
    rationale: '"Not so much pessimistic as" paired with realistic attention to maintenance costs calibrates the tone to practical, level-headed realism ("pragmatic" / "sober").',
    wrongReasons: [
      'cynical and jaundiced intensify pessimism instead of contrasting with it.',
      'utopian and quixotic describe impractical idealism, clashing with cost realism.',
      'reckless and impetuous describe rashness rather than disciplined budgeting.',
    ],
  },
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'The treatise is only superficially _____; beneath its playful anecdotes about eighteenth-century coffeehouses lies a rigorous theory of public credit. Which equivalent pair fits?',
    answer: 'frivolous / lighthearted',
    distractors: [
      'abstruse / impenetrable',
      'profound / weighty',
      'belligerent / pugnacious',
    ],
    rationale: '"Only superficially" contrasts surface "playful anecdotes" against the deep "rigorous theory" underneath, matching "frivolous" and "lighthearted."',
    wrongReasons: [
      'abstruse and impenetrable contradict the accessible surface of playful anecdotes.',
      'profound and weighty describe the hidden theory rather than the playful surface.',
      'belligerent and pugnacious denote hostility completely absent from the sentence.',
    ],
  },
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Tempered by decades of failed river-diversion projects, the water board\'s latest master plan is far more _____ than the grandiose blueprints of the 1960s. Which equivalent pair fits?',
    answer: 'modest / restrained',
    distractors: [
      'ambitious / sweeping',
      'extravagant / lavish',
      'chaotic / haphazard',
    ],
    rationale: '"Tempered by decades of failed projects" and "than the grandiose blueprints" require a calibrated, scaled-back quality—expressed equivalently by "modest" and "restrained."',
    wrongReasons: [
      'ambitious and sweeping echo "grandiose" instead of contrasting with it.',
      'extravagant and lavish reinforce excess rather than tempered restraint.',
      'chaotic and haphazard imply disorganization rather than deliberate modesty.',
    ],
  },
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Though hardly _____, the new battery chemistry offers a meaningful fifteen-percent jump in cold-weather range for rural electric buses. Which equivalent pair fits?',
    answer: 'revolutionary / groundbreaking',
    distractors: [
      'insignificant / inconsequential',
      'incremental / modest',
      'reliable / dependable',
    ],
    rationale: '"Though hardly" concedes the improvement is not earth-shattering while still "meaningful," fitting "revolutionary" and "groundbreaking."',
    wrongReasons: [
      'insignificant and inconsequential weaken the contrast because "hardly insignificant" undercuts "meaningful."',
      'incremental and modest describe what the battery actually IS, not what it is "hardly."',
      'reliable and dependable shift from novelty to dependability without matching the contrast.',
    ],
  },
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'While his critics branded the regulatory compromise as outright capitulation, neutral observers viewed it as a _____ concession that preserved the agency\'s core inspection mandate. Which equivalent pair fits?',
    answer: 'tactical / strategic',
    distractors: [
      'ruinous / catastrophic',
      'accidental / inadvertent',
      'unconditional / total',
    ],
    rationale: 'Contrasting "outright capitulation" with "preserved the agency\'s core inspection mandate" identifies a calculated, purposeful compromise—"tactical" / "strategic."',
    wrongReasons: [
      'ruinous and catastrophic echo the critics\' condemnation instead of neutral observers\' view.',
      'accidental and inadvertent contradict deliberate protection of the core mandate.',
      'unconditional and total repeat "outright capitulation" rather than contrasting with it.',
    ],
  },
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'The historian\'s prose is scarcely _____; even when recounting bitter parliamentary rivalries, she refuses to indulge in partisan invective. Which equivalent pair fits?',
    answer: 'inflammatory / incendiary',
    distractors: [
      'temperate / restrained',
      'informative / instructive',
      'chronological / sequential',
    ],
    rationale: 'Refusing "partisan invective" defines what her prose is "scarcely," pointing to provocative, heat-stoking rhetoric—"inflammatory" and "incendiary."',
    wrongReasons: [
      'temperate and restrained describe her actual tone rather than what it is "scarcely."',
      'informative and instructive ignore the contrast with partisan invective.',
      'chronological and sequential refer to ordering rather than rhetorical heat.',
    ],
  },
  {
    unit: 2, topicId: 'V2.2', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'If the committee\'s final recommendations seem somewhat _____, that caution reflects genuine uncertainty in the coastal flood models rather than political cowardice. Which equivalent pair fits?',
    answer: 'tentative / provisional',
    distractors: [
      'dogmatic / inflexible',
      'audacious / bold',
      'transparent / candid',
    ],
    rationale: '"That caution" and "genuine uncertainty in the coastal flood models" define hedged, non-final recommendations—"tentative" and "provisional."',
    wrongReasons: [
      'dogmatic and inflexible describe rigid certainty, opposite to model uncertainty.',
      'audacious and bold contradict the explicit backward cue "that caution."',
      'transparent and candid describe openness rather than cautious hedging.',
    ],
  },

  // --- V2.3 Secondary Academic Meanings in Context (7) ---
  {
    unit: 2, topicId: 'V2.3', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Despite its dazzling marble atrium, architectural critics judged the museum\'s gallery layout disappointingly _____, repeating clichés found in dozens of suburban malls. Which equivalent pair fits?',
    answer: 'pedestrian / prosaic',
    distractors: [
      'ambulatory / peripatetic',
      'baroque / flamboyant',
      'precarious / hazardous',
    ],
    rationale: '"Repeating clichés" signals dull, unimaginative design; in formal criticism, "pedestrian" shares its secondary meaning directly with "prosaic" (commonplace).',
    wrongReasons: [
      'ambulatory and peripatetic trap readers on the literal "walking" meaning of pedestrian.',
      'baroque and flamboyant describe extravagant ornament rather than dull clichés.',
      'precarious and hazardous describe physical danger unrelated to unoriginal layout.',
    ],
  },
  {
    unit: 2, topicId: 'V2.3', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Neuroscientists emphasize that the adolescent cortex remains remarkably _____, reorganizing synaptic pathways rapidly in response to sustained musical or linguistic training. Which equivalent pair fits?',
    answer: 'plastic / malleable',
    distractors: [
      'synthetic / artificial',
      'brittle / inflexible',
      'dormant / quiescent',
    ],
    rationale: '"Reorganizing synaptic pathways rapidly" invokes the scientific secondary meaning of "plastic" (capable of being molded or reshaped), equivalent to "malleable."',
    wrongReasons: [
      'synthetic and artificial misread "plastic" in its everyday polymer sense.',
      'brittle and inflexible describe rigidity, the direct opposite of rapid reorganization.',
      'dormant and quiescent mean inactive rather than actively reshaping connections.',
    ],
  },
  {
    unit: 2, topicId: 'V2.3', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Later botanical surveys forced ecologists to _____ their sweeping assertion that alpine meadows respond identically to warming across all latitudes. Which equivalent pair fits?',
    answer: 'qualify / temper',
    distractors: [
      'certify / accredit',
      'amplify / magnify',
      'fabricate / invent',
    ],
    rationale: 'New evidence restricting a "sweeping assertion" invokes the academic verb "qualify" (add limiting conditions), equivalent to "temper" (moderate).',
    wrongReasons: [
      'certify and accredit reflect the licensing sense of qualify rather than narrowing a claim.',
      'amplify and magnify strengthen a sweeping assertion instead of limiting it.',
      'fabricate and invent imply dishonesty rather than scientific refinement.',
    ],
  },
  {
    unit: 2, topicId: 'V2.3', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'By introducing native predator beetles into the orchard, agronomists hoped to _____ the invasive moth population without resorting to synthetic sprays. Which equivalent pair fits?',
    answer: 'check / curb',
    distractors: [
      'inspect / audit',
      'accelerate / spur',
      'catalog / enumerate',
    ],
    rationale: 'Using predator beetles against an invasive pest invokes the secondary meaning of "check" (restrain or hold in bounds), matching "curb" identically.',
    wrongReasons: [
      'inspect and audit reflect the everyday "examine" sense of check rather than biological control.',
      'accelerate and spur increase the pest population, reversing the agronomists\' goal.',
      'catalog and enumerate mean count or list rather than suppress an invasive species.',
    ],
  },
  {
    unit: 2, topicId: 'V2.3', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Although the startup\'s marketing deck was visually polished, venture analysts found its underlying cash-flow projections seriously _____. Which equivalent pair fits?',
    answer: 'wanting / deficient',
    distractors: [
      'covetous / acquisitive',
      'robust / formidable',
      'superfluous / redundant',
    ],
    rationale: 'Contrasting visual polish against weak cash-flow projections uses the formal secondary sense of "wanting" (lacking adequacy), directly equivalent to "deficient."',
    wrongReasons: [
      'covetous and acquisitive misread "wanting" as greedy desiring rather than lacking.',
      'robust and formidable contradict the contrast marker "Although" against polished slides.',
      'superfluous and redundant mean excessive rather than falling short.',
    ],
  },
  {
    unit: 2, topicId: 'V2.3', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Opening the symphony with a lone bassoon solo over bowed cymbals creates an _____ contrast that immediately commands the concert hall\'s attention. Which equivalent pair fits?',
    answer: 'arresting / striking',
    distractors: [
      'detaining / confining',
      'soporific / lulling',
      'imperceptible / faint',
    ],
    rationale: '"Immediately commands the concert hall\'s attention" activates the secondary meaning of "arresting" (captivating or remarkable), paired identically with "striking."',
    wrongReasons: [
      'detaining and confining trap readers on the law-enforcement meaning of arrest.',
      'soporific and lulling induce sleep, contradicting commanding attention.',
      'imperceptible and faint mean barely noticeable, opposite to a vivid opening contrast.',
    ],
  },
  {
    unit: 2, topicId: 'V2.3', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'When rural attendance began _____ during the winter freeze, the mobile library added insulated reading vans to keep circulation steady. Which equivalent pair fits?',
    answer: 'flagging / waning',
    distractors: [
      'signaling / beckoning',
      'surging / ballooning',
      'stabilizing / plateauing',
    ],
    rationale: 'Needing insulated vans to "keep circulation steady" signals declining attendance, matching the secondary meaning of "flagging" (losing momentum) and "waning."',
    wrongReasons: [
      'signaling and beckoning confuse "flagging" with waving a flag or banner.',
      'surging and ballooning mean rising sharply, opposite to a winter drop.',
      'stabilizing and plateauing mean holding flat rather than slipping downward.',
    ],
  },

  // --- V2.4 Eliminating Near-Synonyms and Tone Traps (7) ---
  {
    unit: 2, topicId: 'V2.4', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'The audit concluded that the grant budget\'s mismatch stemmed from an honest spreadsheet formula slip rather than any _____ effort to mislead federal monitors. Which equivalent pair fits?',
    answer: 'duplicitous / deceitful',
    distractors: [
      'erroneous / inaccurate',
      'tedious / laborious',
      'frugal / thrifty',
    ],
    rationale: '"Honest spreadsheet formula slip rather than" contrasts accidental mistake against intentional fraud, requiring "duplicitous" and "deceitful" rather than merely "erroneous."',
    wrongReasons: [
      'erroneous and inaccurate describe the honest slip itself rather than intentional deceit.',
      'tedious and laborious describe tiring effort unrelated to misleading monitors.',
      'frugal and thrifty praise careful spending, clashing with a budget mismatch.',
    ],
  },
  {
    unit: 2, topicId: 'V2.4', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A healthy peer-review culture encourages _____ inquiry—demanding reproducible protocols without automatically assuming rival scientists act from selfish motives. Which equivalent pair fits?',
    answer: 'skeptical / questioning',
    distractors: [
      'cynical / jaundiced',
      'credulous / gullible',
      'deferential / submissive',
    ],
    rationale: 'Demanding reproducible evidence "without automatically assuming selfish motives" cleanly separates evidence-based "skeptical / questioning" inquiry from motive-distrusting cynicism.',
    wrongReasons: [
      'cynical and jaundiced explicitly assume selfish motives, violating the sentence\'s guardrail.',
      'credulous and gullible accept claims without proof, reversing reproducible standards.',
      'deferential and submissive avoid challenging protocols altogether.',
    ],
  },
  {
    unit: 2, topicId: 'V2.4', practiceId: 'GRE2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Although only six crimson-crested cranes wintered along the estuary, their bright plumage made them immediately _____ from the observation tower. Which equivalent pair fits?',
    answer: 'conspicuous / prominent',
    distractors: [
      'ubiquitous / pervasive',
      'clandestine / furtive',
      'abundant / plentiful',
    ],
    rationale: '"Only six" rules out widespread frequency ("ubiquitous"), while "bright plumage" establishes high visibility—"conspicuous" and "prominent."',
    wrongReasons: [
      'ubiquitous and pervasive mean found everywhere, directly contradicting "only six."',
      'clandestine and furtive mean hidden and secretive, clashing with bright plumage.',
      'abundant and plentiful contradict the tiny count of six wintering birds.',
    ],
  },
  {
    unit: 2, topicId: 'V2.4', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In board meetings the chief engineer was notoriously _____, speaking rarely out of natural shyness rather than any desire to conceal technical risks. Which equivalent pair fits?',
    answer: 'reticent / reserved',
    distractors: [
      'secretive / covert',
      'garrulous / loquacious',
      'bellicose / combative',
    ],
    rationale: '"Natural shyness rather than any desire to conceal" separates quiet restraint ("reticent" / "reserved") from deliberate hiding ("secretive" / "covert").',
    wrongReasons: [
      'secretive and covert imply deliberate concealment, which the sentence explicitly rules out.',
      'garrulous and loquacious mean overly talkative, directly contradicting "speaking rarely."',
      'bellicose and combative describe eagerness to fight rather than quiet shyness.',
    ],
  },
  {
    unit: 2, topicId: 'V2.4', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Historians note that the governor\'s _____ budget—trimming ceremonial travel while fully funding rural clinics—reflected disciplined priorities rather than stingy indifference. Which equivalent pair fits?',
    answer: 'frugal / economical',
    distractors: [
      'parsimonious / miserly',
      'profligate / spendthrift',
      'erratic / capricious',
    ],
    rationale: '"Disciplined priorities rather than stingy indifference" requires positive-to-neutral thrift ("frugal" / "economical") rather than negatively charged stinginess ("miserly").',
    wrongReasons: [
      'parsimonious and miserly carry the exact stingy charge rejected by "rather than."',
      'profligate and spendthrift mean recklessly wasteful, contradicting trimming travel.',
      'erratic and capricious describe unpredictable swings rather than disciplined priorities.',
    ],
  },
  {
    unit: 2, topicId: 'V2.4', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Because the coastal breeze shifted direction every twenty minutes without warning, sailors described the afternoon winds as thoroughly _____. Which equivalent pair fits?',
    answer: 'capricious / mercurial',
    distractors: [
      'transient / fleeting',
      'ferocious / violent',
      'steady / invariable',
    ],
    rationale: 'Changing direction unpredictably every twenty minutes targets erratic changeability ("capricious" / "mercurial") rather than brief duration ("transient") or high force ("ferocious").',
    wrongReasons: [
      'transient and fleeting mean short-lived rather than shifting unpredictably all afternoon.',
      'ferocious and violent describe extreme strength unsupported by direction shifts alone.',
      'steady and invariable directly contradict shifting every twenty minutes without warning.',
    ],
  },
  {
    unit: 2, topicId: 'V2.4', practiceId: 'GRE2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Unlike her predecessor\'s rigid adherence to outdated manuals, the new lab director fostered a _____ workflow that adapted quickly to novel assay formats. Which equivalent pair fits?',
    answer: 'flexible / adaptable',
    distractors: [
      'lax / negligent',
      'stringent / draconian',
      'opaque / cryptic',
    ],
    rationale: '"Unlike rigid adherence" paired with "adapted quickly" calls for constructive agility ("flexible" / "adaptable") rather than sloppy carelessness ("lax" / "negligent").',
    wrongReasons: [
      'lax and negligent carry a negative charge of carelessness unsupported by quick adaptation.',
      'stringent and draconian echo the predecessor\'s rigidity instead of contrasting with it.',
      'opaque and cryptic describe unclear communication unrelated to workflow adaptability.',
    ],
  },

  // =========================================================================
  // DOMAIN 3: VERBAL READING COMPREHENSION & ARGUMENTS (40 items: V3.1-V3.4 10 each)
  // =========================================================================
  // --- V3.1 Main Idea, Primary Purpose, and Organization (10) ---
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Passage: For fifty years, marine biologists assumed deep-sea hydrothermal communities depended solely on organic detritus sinking from sunlit surface waters. In 1977, submersible surveys along the Galapagos Rift overturned that premise by uncovering dense worm colonies nourished by chemosynthetic bacteria oxidizing hydrogen sulfide. Subsequent expeditions confirmed similar sunlight-independent food webs across mid-ocean ridges worldwide. What is the primary purpose of the passage?',
    answer: 'To describe a discovery that overturned a longstanding assumption',
    distractors: [
      'To argue that sunlit surface ecosystems are less productive than ocean vents',
      'To compare the engineering budgets of deep-sea submersibles built after 1977',
      'To prove that hydrogen sulfide is toxic to all multicellular marine organisms',
    ],
    rationale: 'The passage moves from a fifty-year biological assumption ("depended solely on sinking detritus") to the 1977 discovery and follow-up surveys that overturned it—matching a discovery-revises-assumption purpose.',
    wrongReasons: [
      'the text never compares total productivity between sunlit ecosystems and deep vents.',
      'engineering budgets for submersibles are completely absent from the passage.',
      'the passage highlights worms thriving on sulfide-oxidizing bacteria rather than universal toxicity.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Passage: Two competing models explain why some desert shrubs space themselves evenly across arid flats. The root-competition hypothesis holds that established shrubs exhaust nearby moisture, preventing seedlings from surviving close by. An alternative allelopathy model proposes that mature roots secrete growth-inhibiting compounds into surrounding soil. Field experiments that block root contact while permitting chemical diffusion suggest both mechanisms operate, with root competition dominating during extreme drought. How is the passage organized?',
    answer: 'Two rival explanations are outlined and reconciled via field tests',
    distractors: [
      'A single ecological theory is defended against every rival critique',
      'A chronological biography traces the careers of two desert botanists',
      'A policy proposal urges governments to irrigate arid shrubland flats',
    ],
    rationale: 'The passage introduces two competing models (root competition vs allelopathy) and then cites field experiments showing that both operate under different moisture conditions.',
    wrongReasons: [
      'the passage explicitly concludes both mechanisms operate rather than defending only one.',
      'no biographical details about individual botanists appear anywhere in the text.',
      'no government irrigation policy is mentioned or advocated.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Nineteenth-century textile historians frequently credited power looms alone for the surge in British cotton output after 1820. Recent ledger analyses complicate that account: many Lancashire mills achieved sharp productivity gains before installing steam looms by reorganizing shift schedules, standardizing yarn tension, and specializing floor tasks. Technology mattered, yet organizational innovation accounted for a substantial share of early output growth. Which best states the main idea?',
    answer: 'Organizational reforms drove major mill gains alongside mechanization',
    distractors: [
      'Power looms had zero measurable effect on nineteenth-century cotton output',
      'Lancashire workers preferred hand looms over steam-driven factory equipment',
      'British cotton exports declined steadily throughout the decade after 1820',
    ],
    rationale: 'The passage qualifies a single-cause technological story ("Technology mattered, yet organizational innovation accounted for a substantial share"), balancing both drivers without denying power looms.',
    wrongReasons: [
      'saying power looms had zero effect directly contradicts "Technology mattered."',
      'worker preferences between loom types are never discussed in the ledger analysis.',
      'the passage begins by acknowledging a "surge in British cotton output," not a decline.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Urban planners often celebrate pedestrian plazas as universal catalysts for neighborhood retail. Yet longitudinal storefront data from twelve midsize cities reveal uneven outcomes: plazas bordered by mixed-income apartments and frequent bus routes saw retail occupancy climb 18%, whereas isolated plazas severed from transit lost small tenants after initial novelty faded. Pedestrianization appears to amplify surrounding connectivity rather than substitute for it. What is the author\'s primary purpose?',
    answer: 'To qualify a popular urban-planning claim using comparative city data',
    distractors: [
      'To urge city councils to dismantle every pedestrian plaza nationwide',
      'To prove that bus routes are always cheaper to build than apartment housing',
      'To catalog the architectural styles of twelve historic city squares',
    ],
    rationale: 'The author tests a sweeping claim ("universal catalysts") against twelve-city data to specify the connectivity conditions under which plazas succeed—a classic qualification purpose.',
    wrongReasons: [
      'dismantling every plaza ignores the 18% occupancy gain in well-connected districts.',
      'construction costs of buses versus apartments are never compared in the passage.',
      'architectural styles of historic squares are completely outside the passage\'s scope.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Early literary studies treated medieval marginalia—handwritten notes squeezed beside manuscript columns—as mere distractions from authoritative texts. Modern codicologists instead read these annotations as vital records of how readers debated, corrected, and cross-referenced arguments across generations. By tracking ink chemistry and handwriting shifts, scholars now reconstruct entire intellectual networks from what predecessors dismissed as clutter. What is the passage\'s main point?',
    answer: 'Scholars now value manuscript marginalia as evidence of reader networks',
    distractors: [
      'Medieval scribes banned readers from writing commentary in book margins',
      'Ink chemistry can determine the exact commercial price of medieval parchment',
      'Authoritative medieval texts contained fewer arguments than their margins',
    ],
    rationale: 'The passage contrasts an older dismissal ("mere distractions") with modern codicology\'s use of marginalia to reconstruct generational reader debates and intellectual networks.',
    wrongReasons: [
      'the passage mentions abundant marginalia rather than any ban by medieval scribes.',
      'commercial parchment prices are never mentioned in connection with ink chemistry.',
      'the text never claims margins contained more arguments than main texts.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Why do some migrating songbirds detour hundreds of kilometers around open water even when direct flights would save days? Wind-tunnel physiology shows that tiny warblers burn fat reserves far faster in crosswinds with no emergency landing sites. Although calm-weather crossings succeed rapidly, a single unexpected headwind over open sea can be fatal, favoring conservative coastal routes over risky shortcuts. What is the primary purpose of this passage?',
    answer: 'To explain an apparently inefficient migration behavior via survival risk',
    distractors: [
      'To challenge the accuracy of wind-tunnel measurements in avian physiology',
      'To argue that songbirds are incapable of navigating across open oceans',
      'To compare fat-storage efficiency between songbirds and coastal seabirds',
    ],
    rationale: 'Opening with a "Why" puzzle about long detours, the passage uses physiological risk (fatal unexpected headwinds with no landing sites) to explain why conservative coastal routes evolve.',
    wrongReasons: [
      'wind-tunnel physiology is cited as supporting evidence rather than challenged.',
      'the passage notes "calm-weather crossings succeed rapidly," contradicting total incapability.',
      'coastal seabirds are never mentioned or compared in the text.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Economists studying open-source software once struggled to explain why skilled engineers contributed thousands of unpaid hours to public codebases. Traditional models predicted widespread free-riding. Empirical career tracking resolved much of the puzzle: visible contributions function as verifiable skill signals to prospective employers, while firms themselves pay staff to maintain shared tools that lower internal infrastructure costs. Thus unpaid public code often rests on indirect career and corporate incentives. What is the main idea?',
    answer: 'Indirect signaling and firm incentives help explain unpaid open-source work',
    distractors: [
      'Software engineers refuse to accept salaries when building public infrastructure',
      'Traditional economic models successfully predicted open-source growth from the start',
      'Corporate sponsorship has eliminated individual hobbyists from public coding projects',
    ],
    rationale: 'The passage resolves a puzzle for traditional free-riding models by highlighting career signaling and corporate cost-saving incentives behind seemingly unpaid contributions.',
    wrongReasons: [
      'the text explicitly notes firms pay staff rather than claiming engineers refuse salaries.',
      'traditional models struggled because they predicted free-riding, not growth.',
      'nothing states corporate sponsorship eliminated individual contributors.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Glassmakers in ancient Mesopotamia produced opaque turquoise vessels centuries before Roman artisans perfected blown transparent glass. Because archaeologists long equated technological sophistication with optical clarity, early Mesopotamian core-formed glass was frequently treated as an immature prelude to Roman mastery. Material analysis reveals, however, that Mesopotamian artisans deliberately added antimony opacifiers to mimic prized lapis lazuli and turquoise gemstones—achieving a distinct aesthetic goal rather than failing at transparency. What is the primary purpose?',
    answer: 'To reframe an ancient craft\'s goal rather than judge it by later standards',
    distractors: [
      'To demonstrate that Roman glassblowers imported antimony from Mesopotamia',
      'To prove that lapis lazuli gemstones were rarer than Roman transparent glass',
      'To argue that transparent glass requires simpler furnaces than opaque glass',
    ],
    rationale: 'The passage corrects an anachronistic judgment ("immature prelude") by showing Mesopotamian glassmakers intentionally engineered opacity to emulate precious stones.',
    wrongReasons: [
      'Roman import networks for antimony are never discussed in the passage.',
      'the text never compares the scarcity of lapis lazuli against Roman glass.',
      'furnace complexity for transparent versus opaque glass is not addressed.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Public-health campaigns often pair dramatic fear appeals with urgent calls to change behavior. Meta-analyses of preventive screening trials indicate that high-fear messaging backfires unless paired with concrete, low-friction action steps: without clear self-efficacy pathways, anxious recipients tend to avoid clinic reminders altogether. Consequently, behavioral researchers advise pairing modest risk framing with immediate scheduling tools. What is the structural flow of the passage?',
    answer: 'Common tactic -> empirical flaw -> evidence-based recommendation',
    distractors: [
      'Historical biography -> personal anecdote -> unresolved philosophical question',
      'Statistical proof -> counterexample -> dismissal of meta-analytic methods',
      'Policy mandate -> legal objection -> endorsement of high-fear advertising',
    ],
    rationale: 'Sentence 1 notes a common campaign tactic (fear appeals), Sentence 2 cites meta-analyses showing when it backfires, and Sentence 3 offers the researchers\' practical recommendation.',
    wrongReasons: [
      'no biography, personal anecdote, or philosophical question appears in the text.',
      'meta-analytic methods are relied upon as evidence rather than dismissed.',
      'the passage cautions against standalone high-fear messaging rather than endorsing it.',
    ],
  },
  {
    unit: 3, topicId: 'V3.1', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Paleontologists debating the origins of avian flight have long divided into "trees-down" (gliding from branches) and "ground-up" (running takeoffs) camps. High-speed video of juvenile ground birds flapping immature wings while sprinting up steep inclines—termed wing-assisted incline running—blurs that dichotomy: partial wings provide immediate aerodynamic traction long before full powered flight evolves. Which best captures the passage\'s main claim?',
    answer: 'Incline-running observations bridge a rigid divide in flight-origin theories',
    distractors: [
      'Juvenile ground birds can fly longer distances than tree-dwelling species',
      'High-speed cameras have proved that ancient dinosaurs never climbed trees',
      'Partial wings offer no survival advantage until full aerial gliding emerges',
    ],
    rationale: 'The passage introduces two rival camps and explains how wing-assisted incline running "blurs that dichotomy" by demonstrating an intermediate functional benefit for partial wings.',
    wrongReasons: [
      'flight distance comparisons between juvenile and tree-dwelling birds are absent.',
      'the passage blurs the dichotomy rather than disproving tree climbing.',
      'the text explicitly states partial wings provide immediate aerodynamic traction.',
    ],
  },

  // --- V3.2 Explicit Details, Evidence, and Sentence Function (10) ---
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Passage: Although solar-thermal desalination requires no fossil fuel once built, coastal engineers note that brine discharge can harm seagrass beds if released into shallow bays with weak tidal flushing. For example, a pilot plant in a sheltered lagoon raised bottom salinity by 18% before engineers extended its outfall pipe into deeper currents. Why does the author mention the sheltered lagoon pilot plant?',
    answer: 'To illustrate how shallow-bay brine release affects local salinity',
    distractors: [
      'To prove that fossil-fuel desalination plants never produce salty brine',
      'To argue that seagrass beds can survive any level of industrial salinity',
      'To claim that deep-current outfall pipes eliminate all construction costs',
    ],
    rationale: 'Introduced by "For example" right after the claim about brine discharge in shallow bays with weak flushing, the lagoon pilot concretely illustrates that ecological risk and its mitigation.',
    wrongReasons: [
      'the text never claims fossil-fuel plants avoid producing salty brine.',
      'raising bottom salinity by 18% illustrates a hazard, not seagrass invulnerability.',
      'construction cost savings are never mentioned anywhere in the passage.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Passage: Acoustic surveys of tropical forests can monitor amphibian diversity continuously without disturbing nocturnal habitats. Unlike visual transects—which miss camouflaged tree frogs high in the canopy—automated microphones record chorus activity across rainstorms and dense foliage, though distinguishing overlapping species calls still demands careful spectrogram calibration. According to the passage, what advantage do automated microphones hold over visual transects?',
    answer: 'They capture canopy and camouflaged species missed by sight',
    distractors: [
      'They completely eliminate the need to calibrate overlapping audio calls',
      'They cost significantly less to maintain than manual field notebooks',
      'They measure daytime reptile populations more accurately than frogs',
    ],
    rationale: 'The passage explicitly contrasts microphones with visual transects, noting that visual transects "miss camouflaged tree frogs high in the canopy" while microphones record chorus activity through dense foliage.',
    wrongReasons: [
      'the final clause explicitly notes spectrogram calibration is still required.',
      'maintenance costs versus manual notebooks are never compared in the text.',
      'daytime reptiles are never mentioned anywhere in the passage.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Historians once assumed seventeenth-century Dutch flower auctions were reckless gambling arenas disconnected from agricultural science. Yet surviving guild rulebooks prescribed strict bulb-weight inspections, disease-free warranties, and standardized grading scales before lots reached auction tables. Why does the author cite the surviving guild rulebooks?',
    answer: 'To provide documentary evidence against a purely speculative stereotype',
    distractors: [
      'To show that seventeenth-century buyers routinely ignored written warranties',
      'To argue that modern financial exchanges should adopt Dutch flower grades',
      'To estimate how many tulip bulbs perished during winter sea voyages',
    ],
    rationale: 'Introduced by "Yet" right after the stereotype of "reckless gambling arenas," the guild rulebooks document structured quality-control standards that undercut that dismissal.',
    wrongReasons: [
      'the text cites the existence of warranties as structure, not widespread violation.',
      'no recommendation for modern financial exchanges appears in the passage.',
      'winter sea-voyage losses are never mentioned in the text.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: While cold-water kelp forests absorb carbon rapidly during spring growth, measuring their net climate benefit remains tricky. Much kelp biomass breaks loose during autumn storms and decays in nearshore surf zones, returning carbon to the atmosphere; only fragments exported into deep ocean sediments sequester carbon for centuries. According to the passage, why is kelp\'s net climate benefit difficult to quantify?',
    answer: 'Only exported deep-sediment fragments retain carbon long-term',
    distractors: [
      'Kelp forests stop absorbing carbon entirely during spring growth cycles',
      'Autumn storms permanently freeze nearshore surf zones along rocky coasts',
      'Deep ocean sediments release carbon faster than shallow surf zones',
    ],
    rationale: 'The passage specifies that decaying nearshore biomass returns carbon to the air, whereas only the fraction exported to deep sediments achieves century-scale sequestration.',
    wrongReasons: [
      'Sentence 1 states kelp absorbs carbon rapidly during spring, not that it stops.',
      'autumn storms break biomass loose rather than freezing nearshore surf zones.',
      'deep sediments sequester carbon for centuries rather than releasing it faster.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Most alpine conifers rely on wind to disperse lightweight seeds across ridges. The whitebark pine, however, produces heavy, wingless seeds sealed inside closed cones that depend almost entirely on Clark\'s nutcrackers—birds that pry open cones and cache thousands of seeds in soil, forgetting enough caches to regenerate entire groves. What is the function of the second sentence?',
    answer: 'To present a notable exception relying on animal seed dispersal',
    distractors: [
      'To prove that wind dispersal is inefficient for all mountain tree species',
      'To show that Clark\'s nutcrackers consume every seed they bury in soil',
      'To explain how alpine soil chemistry alters conifer cone coloration',
    ],
    rationale: 'Signaled by "however" following the general rule about wind-dispersed conifers, Sentence 2 introduces the whitebark pine as a striking mutualistic exception dependent on birds.',
    wrongReasons: [
      'Sentence 1 accepts that most alpine conifers use wind without calling it inefficient.',
      'the text explicitly notes birds forget enough caches to regenerate entire groves.',
      'soil chemistry and cone coloration are not mentioned in the passage.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: In blind tasting trials of heirloom tomatoes, panelists consistently rated fruit picked fully ripe above fruit harvested green and ripened with ethylene gas. Gas chromatography confirmed that although both groups held comparable sugar levels, vine-ripened fruit retained twice the concentration of volatile aromatic compounds derived from fatty acids. According to the passage, what chemical factor distinguished the preferred tomatoes?',
    answer: 'Higher concentrations of volatile aromatic compounds',
    distractors: [
      'Twice the total concentration of dissolved fruit sugars',
      'Higher residual traces of commercial ethylene ripening gas',
      'Complete absence of fatty acids in vine-ripened tomato skins',
    ],
    rationale: 'Gas chromatography showed both groups had "comparable sugar levels," pinpointing "twice the concentration of volatile aromatic compounds" as the distinguishing chemical difference.',
    wrongReasons: [
      'the text explicitly notes sugar levels were comparable between both groups.',
      'ethylene gas was used on the green-harvested, less preferred fruit.',
      'aromatic compounds were derived from fatty acids rather than reflecting their absence.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Early advocates of open-plan offices predicted that removing interior partitions would boost spontaneous cross-team collaboration. Yet sensor-badge studies in two Fortune 500 headquarters recorded a 70% drop in face-to-face interaction after wall removal, accompanied by a sharp rise in instant messaging as workers donned headphones to recover acoustic privacy. Why does the author mention workers donning headphones and using instant messaging?',
    answer: 'To explain how employees adapted to lost privacy after walls fell',
    distractors: [
      'To prove that instant messaging platforms reduce total office electricity use',
      'To argue that Fortune 500 firms banned spoken meetings across all floors',
      'To illustrate how open partitions boosted spontaneous hallway brainstorming',
    ],
    rationale: 'The author cites headphones and instant messaging as the behavioral mechanism explaining why removing walls counterintuitively caused a 70% drop in face-to-face talk.',
    wrongReasons: [
      'electricity usage of messaging software is never mentioned in the study.',
      'the reduction came from worker adaptation for privacy, not a corporate ban.',
      'the data showed a 70% drop in face-to-face interaction, reversing the brainstorming prediction.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Archaeometallurgists testing Bronze Age swords initially assumed that edge notches came solely from combat clashes. Microscopic wear analysis paired with bronze-casting replicas later revealed that ritual decommissioning—deliberately bending or striking blades before depositing them in wetlands—produced distinct blunt-impact marks distinguishable from battle nicks. According to the passage, how did researchers separate battle marks from ritual wear?',
    answer: 'By pairing microscopic wear analysis with bronze replica experiments',
    distractors: [
      'By reading contemporary Bronze Age written treatises on wetland burials',
      'By showing that combat clashes never left visible notches on bronze edges',
      'By measuring the depth of peat layers above each excavated wetland blade',
    ],
    rationale: 'The passage directly credits "Microscopic wear analysis paired with bronze-casting replicas" for distinguishing blunt-impact decommissioning marks from battle nicks.',
    wrongReasons: [
      'no contemporary written treatises are mentioned anywhere in the passage.',
      'the text distinguishes ritual marks from battle nicks rather than denying battle notches.',
      'peat-layer depth is never cited as the diagnostic method.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Although municipal tree-planting initiatives often prioritize fast-growing ornamental species for quick street shade, urban arborists warn that monoculture avenues face severe pest outbreaks. When emerald ash borers swept across Midwestern towns in the 2000s, cities that had planted 30% ash lost entire canopies simultaneously, whereas towns capping any single genus below 10% preserved street shade throughout the infestation. Why does the author cite the 10% genus cap?',
    answer: 'To illustrate how species diversity cushions urban canopies from pests',
    distractors: [
      'To prove that emerald ash borers attack only slow-growing ornamental trees',
      'To claim that cities should prohibit planting any ash trees anywhere in North America',
      'To demonstrate that monoculture avenues are cheaper to water during summer droughts',
    ],
    rationale: 'Contrasting 30% ash monocultures with towns capping any single genus below 10% demonstrates concretely how genus diversity preserves canopy shade during pest outbreaks.',
    wrongReasons: [
      'the passage associates monocultures with fast-growing species, not slow-growing ones.',
      'capping a genus below 10% illustrates diversification rather than a continental ban.',
      'summer watering costs are completely absent from the passage.',
    ],
  },
  {
    unit: 3, topicId: 'V3.2', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Translators of classical Chinese poetry face an unavoidable trade-off because concise four-character lines compress syntax, tense, and pronouns that English grammar normally requires spelling out. Adding explicit pronouns clarifies narrative voice for newcomers, yet it can strip away the deliberate ambiguity that allows a poem to resonate simultaneously as personal lament and political allegory. According to the passage, what is a potential cost of adding explicit English pronouns?',
    answer: 'Narrowing the original poem\'s deliberate multi-layered ambiguity',
    distractors: [
      'Making the translated narrative voice harder for newcomers to follow',
      'Violating standard rules of English subject-verb agreement in every line',
      'Erasing all references to historical seasons within classical poetry',
    ],
    rationale: 'Sentence 2 explicitly warns that spelling out pronouns "can strip away the deliberate ambiguity that allows a poem to resonate simultaneously as personal lament and political allegory."',
    wrongReasons: [
      'the text says adding pronouns clarifies voice for newcomers rather than obscuring it.',
      'English grammar requires spelling out pronouns; doing so does not violate agreement.',
      'seasonal references are never mentioned as what gets lost.',
    ],
  },

  // --- V3.3 Logical Inference, Author Attitude, and Transfer (10) ---
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Passage: Every manuscript preserved in the monastery\'s north vault predates 1450, and none of the north-vault manuscripts contains printed woodcut borders. Catalog Entry 88 is a fifteenth-century hymnal decorated with printed woodcut borders. What can be strictly inferred from the passage?',
    answer: 'Catalog Entry 88 is not preserved in the monastery\'s north vault',
    distractors: [
      'Catalog Entry 88 was definitely printed after the year 1500',
      'Every manuscript outside the north vault features printed woodcut borders',
      'The monastery destroyed all hymnals produced before the fifteenth century',
    ],
    rationale: 'Since no manuscript in the north vault has printed woodcut borders and Entry 88 has printed woodcut borders, Entry 88 cannot be stored in the north vault by strict contrapositive deduction.',
    wrongReasons: [
      'Entry 88 is explicitly called a fifteenth-century hymnal, so it need not postdate 1500.',
      'ruling out woodcuts in the north vault does not imply all other manuscripts have them.',
      'nothing in the passage mentions destroying earlier hymnals.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Passage: Dr. Alvarez\'s anthology of coastal folklore deserves praise for transcribing sixty endangered oral narratives with painstaking phonetic accuracy. One wishes, however, that her brief introductory essays had situated those stories more thoroughly within the economic history of regional fishing cooperatives. Which best characterizes the author\'s attitude toward Dr. Alvarez\'s anthology?',
    answer: 'Qualified admiration',
    distractors: [
      'Unreserved enthusiasm',
      'Bitter condemnation',
      'Detached indifference',
    ],
    rationale: 'The author praises the phonetic transcription ("deserves praise... painstaking") while expressing one specific scholarly reservation ("One wishes, however..."), embodying classic GRE "qualified admiration."',
    wrongReasons: [
      'unreserved enthusiasm ignores the explicit critique of the brief introductory essays.',
      'bitter condemnation overshoots a respectful review that praises sixty careful transcriptions.',
      'detached indifference clashes with both genuine praise and a concrete editorial wish.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: In glacial lakes fed by finely ground rock flour, suspended mineral silt scatters blue-green wavelengths while blocking sunlight below two meters of depth. Because photosynthetic algae require sustained sunlight, food webs in heavily silt-laden glacial lakes rely primarily on terrestrial leaf litter washed in from shore rather than open-water algal blooms. Which statement is most strongly supported by the passage?',
    answer: 'Clearing suspended silt would likely increase open-water algal growth',
    distractors: [
      'Glacial lakes with heavy silt contain more fish species than clear lakes',
      'Terrestrial leaf litter is the sole cause of blue-green lake coloration',
      'Photosynthetic algae thrive best at depths greater than twenty meters',
    ],
    rationale: 'Because suspended silt blocks sunlight below two meters and algae need sustained sunlight, reducing silt would allow deeper light penetration and favor open-water algal photosynthesis.',
    wrongReasons: [
      'fish species richness is never compared between silty and clear lakes.',
      'the text attributes blue-green scattering to suspended mineral silt, not leaf litter.',
      'blocking sunlight below two meters limits algae rather than making twenty-meter depths ideal.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: During the 1930s, regional symphony orchestras that paired one unfamiliar contemporary piece between two beloved classical staples retained 92% of subscribers, whereas ensembles devoting entire concerts exclusively to avant-garde premieres saw steep subscription drops. Which programming strategy best applies the passage\'s insight to a modern independent cinema?',
    answer: 'Screening an experimental short film before a popular classic feature',
    distractors: [
      'Devoting an entire month exclusively to unadvertised experimental premieres',
      'Eliminating all contemporary independent films from the theater\'s annual schedule',
      'Lowering popcorn prices without changing the theater\'s film programming mix',
    ],
    rationale: 'Pairing an unfamiliar experimental work alongside an established crowd favorite mirrors the orchestras\' successful sandwich strategy for introducing novel art while retaining audiences.',
    wrongReasons: [
      'an entire month of premieres repeats the high-attrition all-avant-garde pattern.',
      'eliminating contemporary films abandons introducing new works altogether.',
      'changing concession prices ignores the programming-mix mechanism highlighted by the passage.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Although battery-swapping kiosks allow electric scooters to resume riding in ninety seconds, standardization remains a hurdle: swapping works seamlessly only when multiple manufacturers adopt identical casing dimensions and voltage connectors, a level of coordination rarely achieved without municipal procurement mandates. What can be inferred about a city where five scooter brands use incompatible battery housings and no procurement rule exists?',
    answer: 'Shared battery-swapping kiosks are unlikely to operate seamlessly there',
    distractors: [
      'Scooter riders in that city will refuse to use electric vehicles altogether',
      'Manufacturers in that city have already adopted identical voltage connectors',
      'Ninety-second battery swaps are physically impossible even with standard casings',
    ],
    rationale: 'The passage states swapping works seamlessly only with identical dimensions/connectors and rarely emerges without municipal mandates, directly supporting skepticism in a fragmented, unregulated market.',
    wrongReasons: [
      'total refusal to ride electric vehicles goes far beyond kiosk-swapping friction.',
      'five incompatible housings directly contradicts already sharing standardized hardware.',
      'Sentence 1 explicitly confirms ninety-second swaps work when hardware is standardized.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Passage: Researchers examining historic ship logs discovered that nineteenth-century whalers recorded sea-ice edges with remarkable precision because trapped vessels risked crushing loss. While these logs cover only commercial hunting corridors, climate scientists value them as rare pre-satellite baselines for reconstructing Arctic ice retreat. Which best describes the researchers\' view of the whaling logs?',
    answer: 'Valuable empirical records despite geographic sampling limits',
    distractors: [
      'Unreliable travel narratives distorted by commercial exaggeration',
      'Comprehensive global surveys covering every Arctic basin equally',
      'Obsolete documents superseded completely by modern satellite photography',
    ],
    rationale: 'The text highlights both their high value ("remarkable precision... rare pre-satellite baselines") and their explicit geographic boundary ("only commercial hunting corridors").',
    wrongReasons: [
      'the passage stresses remarkable precision rather than commercial exaggeration.',
      'restricting logs to hunting corridors explicitly rules out comprehensive Arctic coverage.',
      'satellites cannot retroactively observe nineteenth-century baselines, so logs are not obsolete.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Many museum curators assume that adding longer wall labels deepens visitor comprehension. Eye-tracking studies in natural-history halls show, however, that once label length exceeds eighty words, median reading time actually falls as visitors glance at the dense block and walk past; concise sixty-word labels paired with one guiding question doubled engagement with the adjacent specimen. Which inference is best supported?',
    answer: 'Trimming overly dense labels can increase visitor attention to exhibits',
    distractors: [
      'Visitors prefer reading sixty-word labels only when no specimens are nearby',
      'Longer wall labels improve comprehension for every visitor who enters a museum',
      'Removing all written labels completely maximizes visitor understanding of specimens',
    ],
    rationale: 'Since exceeding eighty words causes visitors to walk past whereas sixty-word labels with a guiding question doubled engagement, shortening dense labels can boost attention.',
    wrongReasons: [
      'the study measured doubled engagement WITH the adjacent specimen, not without it.',
      'median reading time fell past eighty words, contradicting universal comprehension gains.',
      'zero written text goes beyond the evidence favoring concise sixty-word guided labels.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: When an invasive mussel colonized Clearview Reservoir, water clarity tripled within two summers because mussels filtered microscopic plankton voraciously. Anglers initially applauded the crystal-clear water, unaware that deeper sunlight penetration was triggering explosive blooms of benthic weeds that later clogged boat motors and depleted overnight dissolved oxygen. Which statement does the passage most strongly support?',
    answer: 'Improved water clarity does not guarantee ecological health in a lake',
    distractors: [
      'Invasive mussels are the primary food source for benthic aquatic weeds',
      'Clearview Reservoir anglers deliberately introduced mussels to clear plankton',
      'Overnight dissolved oxygen levels always rise when microscopic plankton vanish',
    ],
    rationale: 'Tripled water clarity accompanied by destructive weed blooms and overnight oxygen depletion directly illustrates that clear water can mask ecological harm.',
    wrongReasons: [
      'mussels aided weeds indirectly via sunlight penetration, not by serving as weed food.',
      'anglers applauded after colonization; nothing suggests they introduced the mussels.',
      'the passage explicitly states weed blooms depleted overnight dissolved oxygen.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: The policy brief\'s proposal to eliminate late fees at branch libraries rests on promising circulation spikes observed in three metropolitan pilot systems. Still, because rural county branches operate with far smaller replacement budgets and fewer duplicate copies of popular titles, extrapolating urban pilot outcomes nationwide warrants considerable caution. The author\'s tone toward extending the policy nationwide is best described as:',
    answer: 'Cautiously skeptical',
    distractors: [
      'Overtly mocking',
      'Wholeheartedly supportive',
      'Completely bewildered',
    ],
    rationale: 'Acknowledging "promising circulation spikes" in cities while citing structural budget differences in rural counties to advise "considerable caution" reflects a measured, cautiously skeptical tone.',
    wrongReasons: [
      'overtly mocking clashes with acknowledging promising urban pilot results respectfully.',
      'wholeheartedly supportive overlooks the explicit caution against nationwide extrapolation.',
      'completely bewildered misses the clear economic reasoning behind the author\'s reservation.',
    ],
  },
  {
    unit: 3, topicId: 'V3.3', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passage: Every bridge on Route 9 inspected in 2025 received either a "satisfactory" or "priority-repair" rating, and every steel-truss bridge built before 1955 received a "priority-repair" rating. The Cedar Creek span on Route 9 was inspected in 2025 and received a "satisfactory" rating. What must be true?',
    answer: 'The Cedar Creek span is not a pre-1955 steel-truss bridge',
    distractors: [
      'The Cedar Creek span was constructed entirely from reinforced concrete after 1990',
      'No bridge on Route 9 built after 1955 received a priority-repair rating',
      'All satisfactory bridges on Route 9 are located near Cedar Creek',
    ],
    rationale: 'By contrapositive logic, if every pre-1955 steel-truss bridge got "priority-repair" and Cedar Creek got "satisfactory" (mutually exclusive of priority-repair), it cannot be a pre-1955 steel-truss span.',
    wrongReasons: [
      'it could be a post-1955 steel-truss bridge or a pre-1955 stone arch, not strictly post-1990 concrete.',
      'the premise states a sufficient rule for pre-1955 steel-truss bridges, not that newer bridges are exempt.',
      'geographic clustering of satisfactory bridges is never stated or implied.',
    ],
  },

  // --- V3.4 Short-Argument Assumptions, Strengthen, Weaken, and Paradox (10) ---
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Argument: After Oakridge Hospital installed brighter LED hallways in January, staff reports of late-shift medication errors fell by 24% over the next six months. Hospital executives concluded that brighter lighting dramatically improved pharmacist accuracy. Which finding most strongly WEAKENS the executives\' conclusion?',
    answer: 'Barcode wrist-band scanners for medication checks launched in January',
    distractors: [
      'The new LED fixtures also reduced hallway electricity bills by eighteen percent',
      'Hospital executives plan to install identical LED lights in visitor parking garages',
      'Day-shift nurses reported that the hallway lights appeared pleasant and warm',
    ],
    rationale: 'Launching barcode wrist-band verification scanners in the exact same month supplies a powerful alternative cause for the 24% drop in medication errors, weakening the causal credit given to lighting.',
    wrongReasons: [
      'lower electricity bills are an unrelated side benefit that does not undercut error attribution.',
      'future parking-garage plans have no bearing on what caused past medication accuracy gains.',
      'day-shift aesthetic comfort neither explains nor weakens late-shift error reductions.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Argument: A survey of 1,200 marathon finishers found that 78% stretch daily and report fewer knee injuries than national averages. Therefore, daily stretching prevents knee injuries among adults. Which option identifies the most serious flaw in this argument?',
    answer: 'It generalizes from self-selected marathon finishers to all adults',
    distractors: [
      'It fails to specify the exact brands of running shoes worn by respondents',
      'It relies on a sample size of fewer than one hundred survey participants',
      'It ignores whether marathon finishers also enjoy swimming or cycling',
    ],
    rationale: 'Marathon finishers are a highly self-selected athletic group (survivorship bias: injured runners drop out before finishing), making broad causal generalization to all adults invalid.',
    wrongReasons: [
      'shoe brand names are minor details compared to the core sampling and selection flaw.',
      'the prompt explicitly reports 1,200 respondents, not fewer than one hundred.',
      'enjoying swimming or cycling does not pinpoint the core sampling generalization error.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Paradox: Over the past decade, passenger cars in Country X became 30% more fuel-efficient per kilometer, yet total annual gasoline consumption by passenger cars in Country X rose by 12%. Which fact best RESOLVES this apparent paradox?',
    answer: 'Total kilometers driven by passenger cars rose over 60% in that decade',
    distractors: [
      'Commercial freight trucks in Country X switched primarily to diesel engines',
      'Automakers in Country X exported more compact sedans to neighboring nations',
      'Average gasoline pump prices fluctuated slightly during summer holiday weeks',
    ],
    rationale: 'Total fuel = (fuel per km) * (total km); if per-km fuel use falls by 30% (factor 0.70) while total distance rises over 60% (factor > 1.60), total fuel rises (0.70 * 1.60 = 1.12 -> +12%), reconciling both facts.',
    wrongReasons: [
      'commercial freight trucks do not explain gasoline burned by passenger cars.',
      'exported sedans are driven outside Country X and do not raise domestic consumption.',
      'slight summer price fluctuations do not account for a decade-long 12% rise.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Argument: City transit officials propose cutting subway fares in half during midday hours to reduce rush-hour crowding, arguing that price-sensitive riders will shift trips out of peak windows. The proposal\'s success depends on which necessary ASSUMPTION?',
    answer: 'Enough rush-hour riders have flexible schedules to shift to midday',
    distractors: [
      'Midday subway trains currently run completely empty on every branch line',
      'Subway ticket kiosks can print paper passes faster than digital phone apps',
      'No riders who currently walk at midday will switch to taking the subway',
    ],
    rationale: 'Negating this assumption ("almost no rush-hour riders can shift schedules") completely breaks the mechanism by which midday discounts could relieve peak crowding.',
    wrongReasons: [
      'trains need only spare capacity, not zero current midday passengers, to absorb shifted riders.',
      'paper pass printing speed is irrelevant to whether riders shift trip times.',
      'new midday riders walking less would not prevent rush-hour riders from shifting off-peak.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Argument: Archaeologists found traces of cacao residue inside pottery vessels excavated from a coastal village 400 kilometers north of where cacao trees can grow. They conclude the village participated in long-distance trade networks with southern cacao-growing regions. Which finding most strongly STRENGTHENS this conclusion?',
    answer: 'Obsidian tools from the same southern region appear in the same layer',
    distractors: [
      'Modern farmers near the coastal village now grow cacao inside heated greenhouses',
      'Pottery vessels from the coastal village were shaped from local riverbank clay',
      'Several neighboring coastal villages also relied heavily on marine shellfish',
    ],
    rationale: 'Finding additional southern-origin goods (obsidian tools) in the exact same archaeological layer independently corroborates an active north-south trade corridor.',
    wrongReasons: [
      'modern heated greenhouses have no bearing on ancient pre-industrial trade.',
      'local clay shows the pots were made locally, not how distant cacao arrived.',
      'marine shellfish diets in neighboring villages are unrelated to southern cacao trade.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Argument: Because sales of noise-canceling headphones rose sharply in cities experiencing booming apartment construction, an analyst concludes that construction noise drove the surge in headphone purchases. Which discovery would most directly WEAKEN the analyst\'s reasoning?',
    answer: 'Headphone sales rose equally fast in quiet cities with minimal construction',
    distractors: [
      'Apartment developers in booming cities frequently work on weekday mornings',
      'Some headphone buyers also subscribe to streaming classical-music services',
      'Noise-canceling models cost more on average than basic wired earbuds',
    ],
    rationale: 'Showing an identical sales surge in quiet cities without construction breaks the causal link between construction noise and headphone demand (pointing instead to a broader national trend).',
    wrongReasons: [
      'weekday morning work schedules would if anything support noticing construction noise.',
      'music subscriptions do not rule out buying headphones to block construction noise.',
      'higher average prices do not explain why sales rose specifically in booming cities.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Paradox: When a regional airline replaced older twin-engine jets with quieter, larger-cabin aircraft, passenger comfort ratings rose, yet complaints about boarding delays doubled even though average flight load factors stayed constant at 80%. Which explanation best RESOLVES the discrepancy?',
    answer: 'Larger cabins carry more passengers per flight at 80%, slowing single-door boarding',
    distractors: [
      'The new aircraft consume twelve percent less jet fuel during high-altitude cruise',
      'Ticket prices on the regional airline remained unchanged throughout the transition',
      'Pilots required two weeks of simulator training before flying the new aircraft',
    ],
    rationale: 'An 80% load factor on a larger cabin means a higher absolute headcount queuing through the cabin door, reconciling constant percentage occupancy with longer boarding delays.',
    wrongReasons: [
      'cruise fuel efficiency has no effect on gate boarding times.',
      'unchanged ticket prices cannot explain why boarding delays suddenly doubled.',
      'prior simulator training occurred before service and does not cause ongoing boarding queues.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Argument: Every university department that adopted blind grading of midterm exams saw the gap between first-year and senior exam scores narrow by half. Therefore, unconscious bias in favor of seniors must have inflated senior scores before blind grading began. Which option exposes an alternative explanation that WEAKENS the conclusion?',
    answer: 'Departments also switched to standardized rubrics alongside blind grading',
    distractors: [
      'Senior students attended fewer optional evening review sessions than first-years',
      'Faculty reported that blind grading added ten minutes of administrative setup',
      'First-year students generally purchase newer editions of introductory textbooks',
    ],
    rationale: 'Simultaneously adopting standardized rubrics introduces a confounding change that could have clarified expectations for first-year students without senior-bias inflation.',
    wrongReasons: [
      'seniors attending fewer review sessions would not explain why blind grading itself changed scores.',
      'extra administrative setup time does not explain why the score gap narrowed.',
      'buying newer textbooks is unrelated to the sudden shift when blind grading began.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Argument: A seed company claims its drought-tolerant barley outperforms standard barley because trial plots in County M yielded 15% more grain per hectare during last summer\'s dry spell. To evaluate whether farmers across the state should switch seeds, which question is MOST useful to investigate?',
    answer: 'How the drought-tolerant barley performs during normal-rainfall seasons',
    distractors: [
      'Whether County M\'s soil laboratory purchased its rain gauges from a local vendor',
      'How many hectares of ornamental flowers were planted in County M last spring',
      'Whether the seed company\'s founder grew up on a barley farm in County M',
    ],
    rationale: 'If the drought-tolerant variety yields far less than standard barley during typical wet years, switching statewide could reduce multi-year harvests despite excelling in one dry spell.',
    wrongReasons: [
      'rain-gauge vendor origin does not affect multi-season agricultural yield trade-offs.',
      'ornamental flower acreage has no relevance to statewide barley yield performance.',
      'the founder\'s biography provides zero agronomic evidence for seed selection.',
    ],
  },
  {
    unit: 3, topicId: 'V3.4', practiceId: 'GRE3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Argument: Museum attendance fell 15% in the year after the city introduced a modest $5 admission fee, yet annual museum ticket revenue doubled compared with prior voluntary donations. Museum trustees argue the fee improved financial sustainability without seriously harming public access. Which finding most strongly STRENGTHENS the trustees\' assessment of public access?',
    answer: 'Free weekday passes kept visits by low-income and school groups unchanged',
    distractors: [
      'Gift-shop postcard prices were raised by one dollar during the same fiscal year',
      'Several nearby private galleries charged twenty dollars for special exhibitions',
      'The museum repainted its exterior courtyard walls using a private endowment',
    ],
    rationale: 'Showing that low-income and school-group attendance stayed unchanged directly supports the claim that the modest fee preserved broad public access despite the 15% overall dip.',
    wrongReasons: [
      'raising postcard prices does not demonstrate that broad public access remained protected.',
      'private gallery pricing does not show who stopped visiting the public museum.',
      'courtyard painting funded by an endowment is unrelated to visitor accessibility.',
    ],
  },
];

module.exports = { GRE_ITEMS_VERBAL };

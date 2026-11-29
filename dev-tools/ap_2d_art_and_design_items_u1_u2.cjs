#!/usr/bin/env node
'use strict';

// 80 original, text-accessible AP 2-D Art and Design studio decision items:
// Unit 1 (Sustained Investigation — Inquiry, Guiding Questions & Process Documentation, 1.1-1.5): 40 items [8,8,8,8,8]
// Unit 2 (2-D Design Elements & Principles — Composition, Hierarchy & Visual Flow, 2.1-2.5): 40 items [8,8,8,8,8]

const AP2D_ITEMS_U1_U2 = [
  // ===================== UNIT 1: SUSTAINED INVESTIGATION (40 items) =====================
  // Topic 1.1 (8 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A student proposes "Butterflies" as their AP 2-D Sustained Investigation focus. Why should their studio teacher advise revising this into a guiding question before production begins?',
    answer: 'A single noun lacks an open-ended conceptual and 2-D design inquiry',
    distractors: [
      'Natural insects are prohibited subjects in AP Art and Design portfolios',
      'Sustained Investigation works must depict exclusively urban architecture',
      'Students are required to finalize all fifteen images before writing questions',
    ],
    rationale: 'A strong AP 2-D Sustained Investigation is propelled by an open-ended question connecting conceptual ideas with specific 2-D visual strategies (such as pattern, cropping, or color) rather than a bare subject label.',
    wrongReasons: [
      'nature and insects are completely welcome subjects once framed around a genuine visual and conceptual question.',
      'College Board imposes no restriction limiting portfolios to urban architecture.',
      'guiding questions initiate and evolve alongside studio work rather than waiting until fifteen images are finished.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare two proposed inquiry prompts: (A) "Can I make collage posters about climate change?" vs. (B) "How can fragmented newsprint typography and shifting chromatic saturation convey community anxiety around coastal flooding?" Why is Prompt B far stronger for AP 2-D?',
    answer: 'Prompt B is open-ended and names testable 2-D visual tools tied to meaning',
    distractors: [
      'Prompt B avoids mentioning any specific 2-D media or compositional choices',
      'Prompt A is invalid because collage cannot be submitted in AP 2-D portfolios',
      'Prompt B guarantees every single piece will look identical across all slides',
    ],
    rationale: 'Prompt A is a closed yes/no question, whereas Prompt B asks "how" concrete 2-D design levers (fragmented typography, chromatic saturation) express a specific tension (coastal flooding anxiety), inviting genuine experimentation.',
    wrongReasons: [
      'Prompt B explicitly specifies newsprint typography and color saturation rather than omitting visual choices.',
      'collage is a rich, widely used 2-D medium well suited to AP 2-D Art and Design.',
      'an open-ended "how" inquiry encourages progressive visual experimentation rather than identical copies.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Halfway through the school year, a photography student exploring "quiet domestic rituals" discovers that double-exposing kitchen interiors with handwritten recipe cards creates richer visual tension than straight snapshots. How should they treat this mid-year shift?',
    answer: 'Embrace and document the pivot as natural inquiry evolution',
    distractors: [
      'Discard the new experiments because guiding questions cannot evolve',
      'Delete all earlier images so readers never see the studio progression',
      'Switch to an unrelated fantasy theme to avoid connecting early and late work',
    ],
    rationale: 'Sustained Investigation rewards authentic discovery: when studio experimentation reveals a stronger 2-D direction that deepens the core inquiry, documenting that pivot demonstrates genuine practice, experimentation, and revision.',
    wrongReasons: [
      'AP Art and Design explicitly encourages guiding questions to refine and evolve through hands-on inquiry.',
      'erasing earlier visual exploration hides the very studio growth that portfolio evaluators look for.',
      'abandoning the domestic-ritual inquiry altogether would break conceptual continuity across the series.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student loves sculpting freestanding ceramic vases with intricate hollow interiors and wants to enter them in AP 2-D Art and Design. What guidance best aligns with College Board portfolio distinctions?',
    answer: 'Direct freestanding spatial form to AP 3-D unless focused on 2-D surface design',
    distractors: [
      'Submit raw ceramic sculptures to AP 2-D because all portfolios share one focus',
      'Claim the vases are 2-D solely because they are submitted as digital photos',
      'Avoid studying composition because ceramic glazes never involve design principles',
    ],
    rationale: 'AP 2-D Art and Design centers on purposeful decisions across a flat two-dimensional plane (composition, graphic/photographic framing, color, surface pattern), whereas occupied mass and volume in real space belong in AP 3-D.',
    wrongReasons: [
      'the three AP studio portfolios (2-D, 3-D, Drawing) evaluate distinct discipline-specific visual issues.',
      'photographing a 3-D sculpture does not turn sculptural mass/void inquiry into a 2-D surface design investigation.',
      'ceramic surfaces can engage 2-D pattern or photography, yet freestanding volumetric form itself is a 3-D focus.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What percentage of the total AP 2-D Art and Design portfolio score is determined by the Sustained Investigation section?',
    answer: 'Sixty percent of the overall portfolio score',
    distractors: [
      'Twenty percent, with eighty percent coming from a timed written exam',
      'Forty percent, while Selected Works accounts for sixty percent',
      'One hundred percent, because Selected Works is strictly optional',
    ],
    rationale: 'In the current AP 2-D Art and Design portfolio framework, Sustained Investigation accounts for 60% of the total score and Selected Works accounts for the remaining 40%, with no timed multiple-choice exam.',
    wrongReasons: [
      'AP 2-D Art and Design has no timed written or multiple-choice exam; evaluation rests entirely on the portfolio.',
      'the weights are reversed: Sustained Investigation is 60% and Selected Works is 40%.',
      'both Sustained Investigation and Selected Works are required components of a complete AP 2-D portfolio.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An early inquiry asks: "How can minimalist Swiss typographic grids and high-key negative space elevate overlooked everyday public transit announcements?" Which follow-up sub-question best pushes the investigation deeper in Pieces 6–10?',
    answer: 'How does disrupting that rigid grid with kinetic type express sudden transit delays?',
    distractors: [
      'What happens if I switch completely to painting medieval castles in oil?',
      'Which brand of plastic folder keeps classroom handouts neatest?',
      'Can I reuse the exact same poster layout with five slightly different gray borders?',
    ],
    rationale: 'Testing how deliberate grid disruption and kinetic typography register disruption builds organically on the earlier calm Swiss-grid premise, deepening both conceptual nuance and 2-D compositional range.',
    wrongReasons: [
      'jumping to oil-painted medieval castles breaks conceptual and formal continuity with the transit-announcement inquiry.',
      'choosing classroom storage folders addresses supply organization rather than a 2-D visual design question.',
      'repeating one identical layout with tiny border tweaks stagnates into formula instead of advancing the inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is anchoring a Sustained Investigation in a personal observation, local community question, or genuine visual curiosity typically more effective than choosing a trendy cliché?',
    answer: 'Authentic firsthand interest sustains original references and deeper revision',
    distractors: [
      'Portfolio readers award automatic top scores whenever an essay mentions personal sadness',
      'Firsthand topics eliminate the need to apply 2-D elements and principles of design',
      'Personal inquiries prohibit using digital graphic design or studio photography',
    ],
    rationale: 'Genuine curiosity motivates real-world observation, original self-shot photography, and sustained iterative testing across months, avoiding recycled visual clichés seen repeatedly online.',
    wrongReasons: [
      'evaluators assess visible inquiry, revision, and 2-D craft rather than rewarding emotional topics automatically.',
      'every portfolio piece still requires deliberate 2-D visual structure regardless of how personal the idea is.',
      'personal inquiries pair seamlessly with graphic design, photography, printmaking, or mixed media.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'During a planning review, a student notices their guiding question mentions "color symbolism" and "typographic rhythm," yet their first five sketches contain neither color nor text. What is the strongest corrective move?',
    answer: 'Align the sketches and guiding question so visual evidence directly tests the stated inquiry',
    distractors: [
      'Keep the mismatch and hope readers infer invisible color symbolism from gray sketches',
      'Delete the written guiding question entirely before submitting the portfolio',
      'Add random rainbow stickers to finished drawings right before upload',
    ],
    rationale: 'Written guiding questions and visual work must operate as a unified pair: either revise the studio pieces to genuinely explore color and typography, or refine the guiding question to match the true visual inquiry.',
    wrongReasons: [
      'readers judge visible correspondence between stated inquiry and submitted images rather than imagining missing elements.',
      'written evidence identifying the guiding question is a required Sustained Investigation component.',
      'pasting decorative stickers at the last minute produces superficial decoration rather than genuine synthesis.',
    ],
  },

  // Topic 1.2 (8 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Exactly how many digital images are submitted in the Sustained Investigation section of the AP 2-D Art and Design portfolio?',
    answer: 'Fifteen digital images combining finished works and curated process views',
    distractors: [
      'Five physical matted artworks mailed in a cardboard portfolio box',
      'Twenty-four digital images split into twelve breadth and twelve concentration slides',
      'Ten digital images showing two angles of five sculptural objects',
    ],
    rationale: 'The AP 2-D Sustained Investigation requires 15 digital images, which strategically blend resolved 2-D works with process documentation (thumbnails, lighting tests, revisions) and detail shots.',
    wrongReasons: [
      'mailing five physical works applies to AP Drawing Selected Works, not AP 2-D Sustained Investigation.',
      'the old 24-image Breadth/Concentration format was replaced by the 15-image Sustained Investigation structure.',
      'ten images showing two views each of five works describes AP 3-D Selected Works rather than AP 2-D Section 1.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student completed 11 strong finished 2-D pieces and also documented 4 crisp spreads of thumbnail layouts, screenprint registration proofs, and before-and-after color tests. Should they use the remaining 4 slots for process slides or rush 4 weak finished pieces?',
    answer: 'Use the 4 slots for curated process slides that clearly prove experimentation and revision',
    distractors: [
      'Rush four low-craft finished works because process images are strictly banned',
      'Leave four image slots blank to signal minimalist restraint to readers',
      'Upload the same finished poster four times without changing crop or detail',
    ],
    rationale: 'Curated, high-resolution process slides directly supply visual evidence of practice, experimentation, and revision—strengthening the portfolio far more than rushed, under-resolved last-minute works.',
    wrongReasons: [
      'College Board explicitly welcomes process documentation and detail views inside the 15 Sustained Investigation slots.',
      'leaving required slots blank forfeits vital opportunities to show inquiry depth and visual growth.',
      'uploading four identical copies of one finished poster wastes space and suggests a lack of development.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When is including a cropped detail view as one of the 15 Sustained Investigation images most justified?',
    answer: 'When intricate surface craft, halftone grain, or layered texture disappears in the full shot',
    distractors: [
      'When a student wants to hide an unfinished corner of the full composition',
      'When the piece is a simple flat solid rectangle with zero surface nuance',
      'When replacing the full view entirely so readers never see the overall composition',
    ],
    rationale: 'Detail slides shine when zoomed-in framing reveals deliberate 2-D craft—such as hand-stitched collage fibers, delicate ink registration, or fine typographic kerning—paired with the full composition in an adjacent slide.',
    wrongReasons: [
      'using a detail view to conceal sloppy edges undermines integrity and leaves compositional gaps.',
      'zooming into an unmodulated flat color block provides no new technical or conceptual information.',
      'a detail view should complement—not replace—a clear full view showing overall 2-D composition.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which metadata fields must a student enter alongside each digital image uploaded to the AP 2-D Sustained Investigation portal?',
    answer: 'Height, width, materials used, and processes applied',
    distractors: [
      'Retail sale price, gallery dealer address, and shipping insurance value',
      'Exact number of studio hours spent and brand receipts for every tube of paint',
      'A full 1,200-character personal essay repeated separately under each image',
    ],
    rationale: 'Each digital image entry records accurate dimensions (or N/A for purely screen-based digital works) alongside concise, specific descriptions of materials and processes (each capped tightly in characters).',
    wrongReasons: [
      'AP Art and Design portfolios are educational assessments and never ask for commercial pricing or gallery dealers.',
      'receipts and studio hour logs are not portfolio metadata fields.',
      'the 1,200-character written evidence covers the entire 15-image investigation collectively, not 1,200 chars per slide.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How should a student sequence their 15 Sustained Investigation digital images before final submission?',
    answer: 'Arrange them intentionally so inquiry growth, pivots, and resolutions read smoothly',
    distractors: [
      'Upload files in random camera-roll order so readers piece the timeline together',
      'Group all rough process sketches at the very end disconnected from their finished works',
      'Place the weakest early draft as Image 15 to finish on a humble note',
    ],
    rationale: 'Thoughtful sequencing—placing process studies immediately adjacent to the revised work they informed and opening and closing with commanding resolved pieces—helps evaluators follow studio thinking effortlessly.',
    wrongReasons: [
      'arbitrary filename sorting obscures the logical arc of experimentation and revision.',
      'disconnecting process slides from the finished pieces they shaped makes revision links harder to trace.',
      'closing on a strong, fully synthesized piece leaves a decisive final impression of 2-D mastery.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A graphic designer creates a purely digital editorial campaign with no physical print dimensions. How should they document size metadata in the AP digital portfolio?',
    answer: 'Enter N/A for physical height and width while noting digital craft in processes',
    distractors: [
      'Invent fake 40×60-inch museum dimensions so the work appears larger',
      'Leave the artwork out of the portfolio because digital pieces are disallowed',
      'Measure the diagonal screen size of their school laptop monitor instead',
    ],
    rationale: 'Purely digital 2-D works with no physical exhibition output properly use N/A for physical height and width while specifying vector, raster, grid, or photographic processes accurately in the process field.',
    wrongReasons: [
      'fabricating physical print dimensions misrepresents the actual work submitted.',
      'digital graphic design, illustration, and photography are fully supported core AP 2-D media.',
      'laptop monitor size is hardware specification, not the physical dimension of a digital file.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student plans to include a collage-style "process slide" showing 14 tiny overlapping photos crammed onto one canvas with unreadable handwriting. How should they revise this process image?',
    answer: 'Edit down to 2–4 crisp, well-spaced progression frames with clean margins',
    distractors: [
      'Add six more tiny screenshots so every single minute of studio work appears',
      'Apply a dark sepia filter over the cluttered spread to make it look vintage',
      'Remove all process slides completely rather than organizing one cleanly',
    ],
    rationale: 'Process slides are themselves 2-D designs: curating 2–4 sharp, generously spaced side-by-side stages (e.g., thumbnail -> color test -> revised crop) makes visual thinking readable at a glance on screen.',
    wrongReasons: [
      'adding even more tiny frames shrinks each image until evaluators cannot discern any visual details.',
      'heavy sepia filters distort true studio colors and worsen visual clutter.',
      'cleanly editing a process slide preserves valuable revision evidence instead of throwing it away.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'When listing "Materials" for a digital photograph manipulated with layered handmade cyanotype paper scans, which citation is most informative?',
    answer: 'Digital DSLR photography, scanned cyanotype rag paper, Photoshop',
    distractors: [
      'General studio art supplies and standard desktop image software',
      'Assorted mixed media layered broadly across various paper surfaces',
      'Ordinary camera snapshots paired with some store-bought blue paper',
    ],
    rationale: 'Exact, concise naming of tools and substrates ("Digital DSLR photography, scanned cyanotype rag paper, Adobe Photoshop") shows clear craft awareness and supports Materials-Processes-Ideas evaluation.',
    wrongReasons: [
      'vague phrases like "art supplies and computer software" give evaluators zero technical specificity.',
      '"mixed media on various surfaces" hides the deliberate combination of photography and cyanotype.',
      'casual wording like "some blue paper" obscures the authentic cyanotype photographic process.',
    ],
  },

  // Topic 1.3 (8 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What is the maximum combined character limit (including spaces) for the two Sustained Investigation written evidence prompts in AP 2-D Art and Design?',
    answer: '1,200 characters total across both written evidence prompts',
    distractors: [
      '1,200 words per prompt, totaling 2,400 words of art-historical essay',
      '5,000 characters reserved solely for listing museum artists admired',
      '200 characters total, allowing only a single short title phrase',
    ],
    rationale: 'The AP Art and Design digital portfolio caps combined Sustained Investigation written evidence at 1,200 characters (spaces included), rewarding concise, image-linked studio precision over long essays.',
    wrongReasons: [
      'confusing 1,200 characters with 1,200 words causes drastic over-length drafts that get cut off in the portal.',
      'the portal enforces a tight 1,200-character ceiling focused on the student’s own studio decisions, not 5,000 characters.',
      'the budget is 1,200 characters (roughly 175–200 words), ample for clear inquiry and revision explanation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare two draft sentences for Sustained Investigation written evidence: (X) "I tried hard and learned a lot about expressing my feelings through cool colors." vs. (Y) "After Image 4’s symmetrical layout felt static, I shifted Image 5 to an asymmetrical diagonal grid and lowered background saturation to lock focus on the figure." Why does Sentence Y outperform Sentence X?',
    answer: 'Sentence Y cites exact image numbers, concrete 2-D revisions, and visual intent',
    distractors: [
      'Sentence Y uses more dramatic emotional adjectives without naming images',
      'Sentence X is stronger because evaluators prefer general effort statements',
      'Sentence Y avoids mentioning composition or color so readers guess the changes',
    ],
    rationale: 'High-impact portfolio commentary wastes zero characters on generic effort claims; instead, it pairs specific image references ("Image 4 -> Image 5") with exact 2-D visual actions and why they improved meaning.',
    wrongReasons: [
      'Sentence Y relies on concrete formal evidence ("asymmetrical diagonal grid", "lowered background saturation"), not melodrama.',
      'general effort statements like "I tried hard" provide zero verifiable evidence of studio decision-making.',
      'Sentence Y explicitly identifies both compositional grid and color-saturation adjustments.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student’s written evidence draft stands at 1,460 characters (260 over the 1,200-character cap). Which editing cut best preserves scoring value?',
    answer: 'Trim childhood biography and filler adjectives while keeping image-linked revisions',
    distractors: [
      'Delete all references to specific image numbers and material experiments',
      'Remove the guiding question completely and keep only personal backstory',
      'Delete every space between words so the software accepts all 1,460 letters',
    ],
    rationale: 'Tightening redundant phrasing and cutting biographical filler preserves the core scoring signals: the open-ended guiding question and verifiable examples of practice, experimentation, and revision.',
    wrongReasons: [
      'removing image numbers and material tests strips away the exact evidence portfolio readers look for.',
      'identifying the guiding question is a required prompt that backstory cannot replace.',
      'removing spaces renders the written commentary unreadable and unprofessional.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What two core topics are addressed by the Sustained Investigation written evidence prompts?',
    answer: 'The guiding inquiry and how practice, experimentation, and revision shaped the work',
    distractors: [
      'A chronological biography of three Renaissance painters and their patrons',
      'A personal college admissions essay explaining future career salary goals',
      'An inventory of studio supply prices and local museum ticket schedules',
    ],
    rationale: 'Prompt 1 identifies the inquiry/questions that guided the Sustained Investigation, while Prompt 2 explains how the works visually demonstrate practice, experimentation, and revision guided by those questions.',
    wrongReasons: [
      'AP 2-D Art and Design commentary examines the student’s own studio inquiry rather than Renaissance art history essays.',
      'college admissions goals are irrelevant to evaluating 2-D visual inquiry and studio iteration.',
      'supply costs and museum hours provide no evidence of artistic investigation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student’s written evidence claims: "I experimented heavily with printmaking registration and vibrant complementary palettes across Images 7–11." However, Images 7–11 are all unedited black-and-white smartphone snapshots. How will this discrepancy affect portfolio evaluation?',
    answer: 'Written claims unsupported by visible visual evidence carry no credit for experimentation',
    distractors: [
      'Evaluators award full visual-experimentation credit based solely on written claims',
      'Readers assume the missing color printmaking slides were accidentally hidden',
      'Black-and-white photography automatically receives extra credit when mislabeled',
    ],
    rationale: 'Written evidence must illuminate and align with what readers actually see in the 15 uploaded images; claiming techniques or revisions that are absent from the visual record weakens credibility.',
    wrongReasons: [
      'AP Art and Design scoring evaluates visual evidence first, with writing functioning to clarify visible choices.',
      'evaluators can only score the exact digital images submitted, never unsubmitted hypothetical prints.',
      'mislabeled media creates confusion and contradicts authentic documentation standards.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which verb choice makes written commentary about a 2-D layout revision clearest and most concise?',
    answer: '"Cropped", "desaturated", "realigned", and "overlayered" tied to visual effect',
    distractors: [
      '"Sort of tried to maybe kind of play around with" across three sentences',
      '"Made aesthetically pleasing vibes" without identifying a single design change',
      '"Perfected flawlessly" without noting what element changed from the prior draft',
    ],
    rationale: 'Precise studio action verbs ("cropped", "desaturated", "realigned", "overlayered") save valuable characters and prove deliberate command of 2-D design vocabulary.',
    wrongReasons: [
      'hedging filler phrases waste scarce characters inside the 1,200-character cap.',
      'vague praise like "aesthetically pleasing vibes" explains neither technique nor compositional intent.',
      'self-congratulatory labels like "perfected flawlessly" fail to describe actual visual revisions.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why should students draft and revise their Sustained Investigation written evidence periodically throughout the semester rather than writing it in one rush the night before submission?',
    answer: 'Ongoing studio notes capture specific mid-year breakthroughs and revision reasons accurately',
    distractors: [
      'The AP portal locks written fields permanently in October before work begins',
      'Drafting early forbids students from changing their guiding question later',
      'Night-before essays are automatically rejected by the portal’s character counter',
    ],
    rationale: 'Recording short dated notes right after critiques and studio pivots ensures you remember exact technical adjustments (f-stop shifts, ink ratios, grid tests) when condensing into final 1,200-character evidence.',
    wrongReasons: [
      'students can edit written evidence in the digital portal up until final submission deadlines.',
      'early drafts serve as living working notes meant to be updated as the inquiry evolves.',
      'the portal checks character limits rather than authoring date, yet rushed writing typically turns vague and forgetful.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In per-image Process metadata (strictly capped at 100 characters per image), which entry communicates the highest craft specificity for a graphic poster?',
    answer: '12-column Swiss grid, hand-kerned display type, 2-color screenprint on cotton rag',
    distractors: [
      'I worked really hard on this poster for three weeks because transit matters to everyone',
      'Digital art made carefully with colors and letters on a nice sheet of paper',
      'Poster design assignment number four finished on Tuesday afternoon in studio class',
    ],
    rationale: 'Under a 100-character per-image limit, concise technical nouns ("12-column Swiss grid, hand-kerned display type, 2-color screenprint on cotton rag") pack rich 2-D process evidence cleanly.',
    wrongReasons: [
      'narrative effort statements waste characters without describing how the poster was actually constructed.',
      'generic words like "colors and letters" omit the specific grid, typography, and printmaking processes.',
      'classroom assignment numbers and completion days provide zero artistic or technical information.',
    ],
  },

  // Topic 1.4 (8 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What is the primary studio purpose of drawing 6–10 rapid, 2-inch thumbnail sketches before committing to a full-size 2-D artwork?',
    answer: 'Exploring multiple macro layouts, figure-ground shapes, and focal paths rapidly',
    distractors: [
      'Rendering microscopic surface textures and final typography at miniature scale',
      'Proving the artist can draw perfectly straight lines without a ruler',
      'Avoiding any need to test color schemes or lighting later in the project',
    ],
    rationale: 'Thumbnails intentionally keep scale tiny and speed brisk so the designer focuses on large positive/negative masses, balance, and visual flow—testing many ideas cheaply before investing hours at full scale.',
    wrongReasons: [
      'tiny thumbnails should block major shapes and values rather than bogging down in microscopic detail.',
      'thumbnails are exploratory thinking tools, not ruler-free drafting exams.',
      'layout thumbnails complement—rather than replace—subsequent value, color, and lighting studies.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A photography student creates a contact sheet of 24 frames testing high-angle, eye-level, and low-angle viewpoints of a staircase before editing a final print. What studio habit does this contact sheet demonstrate?',
    answer: 'Systematic visual experimentation comparing how framing alters mood and hierarchy',
    distractors: [
      'Random burst shooting hoping one accidental snapshot turns out acceptable',
      'Refusal to make compositional decisions during an on-location photo shoot',
      'Proof that only wide-angle lenses work for architectural photography',
    ],
    rationale: 'Comparing deliberate camera-angle variations side by side on a contact sheet proves disciplined photographic inquiry—evaluating how vantage point reshapes leading lines, scale, and emotional power.',
    wrongReasons: [
      'intentionally testing high, eye-level, and low vantage points is systematic method, not random burst firing.',
      'reviewing structured variations is the core of informed compositional decision-making.',
      'testing angles evaluates framing and perspective rather than restricting lens focal length.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is testing three quick 3-value (black, mid-gray, white) notan studies often more effective than jumping directly into full color paint or digital gradients?',
    answer: 'Simplifying into three tonal masses exposes balance and focal weaknesses immediately',
    distractors: [
      'Three-value studies require discarding color completely in the finished portfolio',
      'Value grouping matters only in black-and-white photography, not graphic design',
      'Gradients automatically fix weak figure-ground structure without planning',
    ],
    rationale: 'Stripping a composition down to three crisp tonal blocks reveals instantly whether large shapes hold clear hierarchy and dynamic balance before complex color hues complicate evaluation.',
    wrongReasons: [
      'value studies lay the structural skeleton for vibrant color work rather than forbidding color.',
      'value contrast governs legibility and hierarchy across graphic design, painting, collage, and photo alike.',
      'decorative gradients cannot rescue a fundamentally cluttered or flat underlying composition.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Before screenprinting onto handmade rag paper, a student prints small ink-dilution and opacity swatches across three paper weights and writes brief margin notes on edge crispness. How does this benefit their AP 2-D portfolio?',
    answer: 'It prevents costly final craft failures and yields authentic process documentation',
    distractors: [
      'It wastes valuable studio ink that should be saved exclusively for final prints',
      'It guarantees that every paper weight behaves identically under water-based ink',
      'It replaces the need to clean screens or align multi-color registration',
    ],
    rationale: 'Material test swatches save time and expensive archival paper by revealing bleeding, opacity, and texture beforehand—and photographing that annotated swatch sheet creates a compelling process slide.',
    wrongReasons: [
      'small controlled material tests prevent far larger waste caused by ruining full-size archival sheets.',
      'papers differ widely in sizing, tooth, and absorbency, which is precisely why testing them matters.',
      'swatch testing complements—rather than replaces—clean screen care and accurate registration.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What turns an ordinary sketchbook page into strong AP 2-D studio research evidence?',
    answer: 'Visual trials paired with brief annotations explaining why choices changed',
    distractors: [
      'Copying long textbook paragraphs verbatim with zero visual sketches',
      'Tearing out every page that contains a crossed-out idea or failed test',
      'Decorating blank borders with stickers while leaving layout options untested',
    ],
    rationale: 'Combining iterative visual tests (thumbnails, swatches, wireframes) with crisp margin notes on what worked or failed shows portfolio readers real studio inquiry in action.',
    wrongReasons: [
      'copying textbook prose without visual ideation demonstrates passive reading rather than 2-D studio thinking.',
      'preserving and analyzing unsuccessful trials provides powerful evidence of experimentation and revision.',
      'decorative stickers add clutter rather than documenting genuine compositional exploration.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A digital illustrator always accepts their very first composition because "it already looks pretty neat," skipping alternative crops and color roughs. What portfolio limitation is most likely to appear by spring?',
    answer: 'Weak evidence of experimentation and missed opportunities for stronger visual tension',
    distractors: [
      'Excessive visual variety making the portfolio impossible to sequence',
      'Automatic disqualification because digital illustrators may not use layers',
      'Superior originality because first instincts always outperform tested layouts',
    ],
    rationale: 'Stopping at the first comfortable idea skips the comparative testing that yields bolder crops, sharper value contrast, and visible experimentation—leaving a thin process record.',
    wrongReasons: [
      'skipping alternatives usually yields safer, more repetitive layouts rather than excessive variety.',
      'digital illustration with layers is a standard AP 2-D medium and faces no ban.',
      'even veteran designers iterate through multiple thumbnails because first hunches are frequently cliché.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In graphic and UI-inspired 2-D poster design, what role do low-fidelity wireframes play during early ideation?',
    answer: 'Testing column alignment, reading order, and whitespace before styling details',
    distractors: [
      'Finalizing subtle color gradients before deciding where headlines sit',
      'Eliminating typographic hierarchy so all copy stays one identical size',
      'Replacing high-resolution print export with tiny screenshot previews',
    ],
    rationale: 'Low-fidelity wireframes strip away distracting colors and textures so the designer can validate grid proportions, visual hierarchy, and breathing room quickly before polished rendering.',
    wrongReasons: [
      'wireframes deliberately defer decorative gradients until structural layout and hierarchy are solved.',
      'establishing clear typographic hierarchy is one of the primary goals of wireframing.',
      'wireframes are early planning blueprints, not substitutes for crisp final export files.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student researching local architectural erosion takes 60 original photographs, collects rubbings of weathered brick, and maps color palettes directly from site photos. Why is this visual research valuable?',
    answer: 'It grounds 2-D color, texture, and form decisions in authentic primary observation',
    distractors: [
      'It forces the student to copy generic architectural stock photos from the web',
      'It prevents the student from abstracting or reinterpreting shapes later',
      'It ensures every final artwork must remain a literal documentary snapshot',
    ],
    rationale: 'Primary visual research (site photography, frottage rubbings, observed palettes) feeds authentic textures, original references, and nuanced color relationships into both representational and abstract 2-D designs.',
    wrongReasons: [
      'gathering firsthand site photos and rubbings eliminates reliance on generic stock imagery.',
      'rich primary observation provides raw material that artists can freely abstract, crop, or layer.',
      'site rubbings and color notes inform collage, printmaking, and graphic abstraction as well as photography.',
    ],
  },

  // Topic 1.5 (8 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A student submits 15 digital portraits of different classmates, each centered head-and-shoulders against a plain blue background using identical soft lighting. What portfolio weakness does this sequence illustrate?',
    answer: 'Repetitive formula with minimal compositional evolution or visual risk-taking',
    distractors: [
      'Excessive conceptual randomness with no shared subject matter',
      'Superior progression because repeating one exact template proves mastery',
      'Violation of AP rules because human portraits cannot appear in AP 2-D',
    ],
    rationale: 'While the portraits share a consistent subject, repeating the exact same centered crop, blue ground, and soft lighting fifteen times signals stagnation rather than an evolving visual investigation.',
    wrongReasons: [
      'the sequence actually suffers from overly rigid sameness rather than conceptual randomness.',
      'AP Sustained Investigation rewards visual growth and experimentation, not duplicating one fixed formula.',
      'portraiture is welcome in AP 2-D when approached through varied, purposeful 2-D design decisions.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How can a student investigating "family heirlooms" maintain unmistakable visual cohesion across 15 slides WITHOUT falling into repetitive formula?',
    answer: 'Keep a unifying color/material thread while evolving crop scale, angle, and layering',
    distractors: [
      'Photograph fifteen objects from the exact same tabletop angle on white paper',
      'Include unrelated landscapes, sports posters, and anime fan art for variety',
      'Remove all unifying motifs so no two images appear related in any way',
    ],
    rationale: 'Holding a consistent conceptual lens and subtle visual DNA (such as muted warm archival palettes or translucent paper overlays) while pushing scale, framing, lighting, and graphic layering achieves dynamic cohesion.',
    wrongReasons: [
      'shooting fifteen objects from one identical tabletop angle creates static catalog repetition.',
      'dropping in unrelated class pieces and fan art fractures conceptual focus and risks plagiarism.',
      'removing every visual and conceptual connection destroys the "sustained" arc of the investigation.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When laying all 15 Sustained Investigation images out side by side as a grid during a late-winter audit, what visual pattern indicates a healthy series arc?',
    answer: 'Shared visual DNA paired with clear leaps in compositional boldness and craft',
    distractors: [
      'Fifteen visually indistinguishable thumbnails differing only in tiny captions',
      'Fifteen clashing styles with zero recurring inquiry thread or tonal logic',
      'Gradual decline in technical resolution from Image 1 down to Image 15',
    ],
    rationale: 'Viewing all 15 images simultaneously as a contact grid immediately reveals whether the portfolio reads as one coherent voice that visibly grows bolder, sharper, and more inventive over time.',
    wrongReasons: [
      'indistinguishable thumbnails reveal formulaic repetition rather than progressive inquiry.',
      'clashing styles with no unifying question suggest a patchwork of unrelated assignments.',
      'a healthy arc demonstrates rising technical and conceptual command, not declining craft.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A graphic poster series exploring endangered native pollinators uses one shared 6-column modular grid and condensed grotesque headline family across five posters, while varying scale contrast, color temperature, and botanical texture per species. What design balance does this strike?',
    answer: 'Systemic typographic unity balanced by expressive per-poster visual variation',
    distractors: [
      'Complete visual chaos caused by changing grid rules on every single poster',
      'Rigid monotony because grid consistency prevents any creative focal shifts',
      'Lack of 2-D design identity due to sticking to one headline font family',
    ],
    rationale: 'Design systems thrive on controlled constraints: locking a modular grid and typographic voice unifies the campaign, freeing scale, color temperature, and imagery to respond expressively to each species.',
    wrongReasons: [
      'preserving a shared 6-column grid and headline family establishes strong unity rather than chaos.',
      'varying scale contrast, temperature, and texture prevents monotony within the structured grid.',
      'a consistent display font family strengthens rather than weakens campaign identity.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student investigating "sleep deprivation" starts with 4 calm blue bedroom photographs, then suddenly submits Image 5 as a bright yellow comic strip about school cafeteria food, then returns to bedrooms in Image 6. What should they do with Image 5?',
    answer: 'Remove Image 5 from Sustained Investigation because it breaks conceptual cohesion',
    distractors: [
      'Keep Image 5 in the middle to prove they can draw humorous cafeteria cartoons',
      'Rename the entire Sustained Investigation "Things That Happen to Teenagers" to fit it',
      'Recolor the cafeteria comic blue without changing its unrelated subject',
    ],
    rationale: 'A stray unrelated piece interrupts the investigative arc and signals weak curation; strong standalone works from outside the inquiry belong in Selected Works only if they are among the student’s top five.',
    wrongReasons: [
      'Sustained Investigation rewards focused depth on one guiding inquiry rather than unrelated novelty.',
      'broadening the title to a vague catch-all ("Things That Happen") dilutes conceptual rigor across all 15 slides.',
      'tinting an unrelated cafeteria cartoon blue leaves the conceptual disconnect unresolved.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Is an AP 2-D Sustained Investigation required to use only one single medium (e.g., only digital photography) across all 15 images?',
    answer: 'No; students may work in one medium deeply or bridge multiple 2-D media purposefully',
    distractors: [
      'Yes; mixing photography with printmaking or collage invalidates the portfolio',
      'Yes; every student must submit at least five different media whether relevant or not',
      'No; students are forbidden from using the same medium twice in a row',
    ],
    rationale: 'College Board permits either deep mastery of a single 2-D medium or intentional cross-media experimentation (e.g., combining photography, screenprint, and graphic typography), provided choices serve the guiding inquiry.',
    wrongReasons: [
      'combining 2-D media such as photography, collage, and printmaking is widely celebrated when conceptually driven.',
      'there is no quota forcing unrelated media swaps when one medium serves the inquiry deeply.',
      'working across consecutive pieces in one medium is standard practice for deepening technical craft.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which studio revision strategy best turns a repetitive 5-piece series into an evolving Sustained Investigation?',
    answer: 'Introduce one deliberate new visual variable—such as scale shift or extreme crop—in Piece 6',
    distractors: [
      'Repeat Piece 5’s exact composition ten more times to reach fifteen slides quickly',
      'Stop conducting critiques so outside perspectives never alter the routine',
      'Shrink the canvas size slightly while keeping every design decision identical',
    ],
    rationale: 'Changing a meaningful compositional or technical variable (extreme close-up cropping, inverted tonal key, or layered translucent collage) tests fresh visual solutions while preserving the series thread.',
    wrongReasons: [
      'duplicating Piece 5 ten times deepens formulaic repetition rather than breaking out of it.',
      'skipping critiques cuts off diagnostic feedback that sparks creative growth.',
      'tiny canvas resizing with identical internal layout does not advance visual investigation.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In an editorial illustration series on "generational kitchens," Pieces 1–4 use overhead flat-lay compositions, Pieces 5–8 shift to tight diagonal macro crops of hands and steam, and Pieces 9–12 integrate family recipe typography over layered monotypes. Why does this trajectory score strongly on inquiry?',
    answer: 'Each phase deepens the same theme through progressively inventive 2-D visual lenses',
    distractors: [
      'The student abandoned kitchens halfway through to focus purely on typography',
      'Switching perspectives proves the artist lacked a consistent theme from the start',
      'Only overhead flat-lays are recognized as valid 2-D compositional viewpoints',
    ],
    rationale: 'The series holds one unmistakable conceptual anchor ("generational kitchens") while escalating spatial intimacy, graphic layering, and material synthesis across three clear developmental phases.',
    wrongReasons: [
      'integrating family recipe text over kitchen monotypes enriches rather than abandons the core theme.',
      'purposeful shifts in viewpoint and process demonstrate mature studio evolution, not inconsistency.',
      'macro diagonals and layered typographic prints are equally valid and dynamic 2-D visual solutions.',
    ],
  },

  // ===================== UNIT 2: 2-D ELEMENTS & PRINCIPLES (40 items) =====================
  // Topic 2.1 (8 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In a black-and-white linocut poster, the uncut white areas between two black trees intentionally form the silhouette of a human profile. What 2-D compositional device is being used?',
    answer: 'Figure-ground reversal turning negative space into a second form',
    distractors: [
      'Atmospheric perspective softening distant mountain horizons',
      'Additive RGB light mixing combining red and green phosphors',
      'Accidental keystone distortion caused by an angled camera lens',
    ],
    rationale: 'Figure-ground reversal occurs when positive shapes (trees) and surrounding negative space (profile) are engineered with equal visual presence so the eye toggles deliberately between two intertwined readings.',
    wrongReasons: [
      'atmospheric perspective relies on fading contrast and cooler tones over distance rather than reversible black-white silhouettes.',
      'additive RGB light mixing describes backlit digital screens, not a black-and-white relief linocut.',
      'keystone distortion is an unwanted camera tilt defect, not an intentional positive-negative design.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In a collage portrait, the tip of a subject’s shoulder barely kisses the vertical edge of a background doorway, creating a confusing flat visual seam. What is this compositional defect called, and how is it best fixed?',
    answer: 'A visual tangent; fix by either clearly overlapping the doorway or separating them cleanly',
    distractors: [
      'Radial symmetry; fix by mirroring the doorway onto both sides of the portrait',
      'Simultaneous contrast; fix by converting the collage to high-saturation neon',
      'Progressive rhythm; fix by repeating identical doorways across the entire frame',
    ],
    rationale: 'An unintentional edge tangent flattens spatial separation by making foreground and background shapes appear fused; decisive overlap or crisp breathing space restores clean figure-ground depth.',
    wrongReasons: [
      'radial symmetry arranges elements around a central hub rather than describing two awkwardly grazing edges.',
      'simultaneous contrast involves adjacent hue interaction, not two edges kissing awkwardly.',
      'repeating doorways everywhere would add clutter without resolving the grazing shoulder edge.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A graphic designer leaves nearly 60% of a concert poster as open matte cream paper around a compact, high-contrast black ink instrument silhouette and crisp title. What effect does this generous negative space produce?',
    answer: 'Quiet elegance, sharp legibility, and immediate focus on the silhouette',
    distractors: [
      'Visual confusion making viewers unsure where the concert title begins',
      'An unfinished draft signaling the designer forgot to draw a background',
      'Claustrophobic visual density imitating chaotic rush-hour traffic',
    ],
    rationale: 'Generous, well-proportioned negative space (active whitespace) removes visual noise, elevates sophistication, and focuses viewer attention immediately on the high-contrast silhouette and title.',
    wrongReasons: [
      'isolating a sharp title inside calm open space maximizes rather than confuses readability.',
      'disciplined minimalist whitespace is an intentional modernist design strategy, not an unfinished error.',
      'open cream ground creates calm spaciousness, the opposite of claustrophobic density.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does cropping a still-life photograph so shapes deliberately extend beyond two or three borders often energize a 2-D composition more than floating every object safely inside the middle?',
    answer: 'Bleeding off edges activates negative shapes and implies a larger world beyond the frame',
    distractors: [
      'Floating tiny objects in the dead center is strictly forbidden in photography',
      'Edge bleeding eliminates figure-ground relationships completely',
      'Cropping across borders lowers the pixel resolution of every printed photograph',
    ],
    rationale: 'Allowing forms to cross frame boundaries breaks the background into dynamic, asymmetrical negative shapes and creates kinetic energy by suggesting visual continuation beyond the rectangle.',
    wrongReasons: [
      'centered placement can work when formal calm or isolation is intended, so it is not forbidden.',
      'bleeding forms off edges actually divides and activates—rather than eliminates—figure-ground space.',
      'intentional framing in-camera or high-res cropping preserves crisp print resolution.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'During critique of an intricate botanical screenprint, peers struggle to distinguish leaves from background branches because both fill the page at identical medium gray density. Which figure-ground adjustment solves the problem fastest?',
    answer: 'Open calm negative pockets and heighten value contrast between foreground leaves and ground',
    distractors: [
      'Add twice as many thin branches until every millimeter of paper is covered',
      'Trace every single leaf and branch with an identical medium-gray outline',
      'Shrink the entire artwork by half and place a thick black rectangle around it',
    ],
    rationale: 'Separating foreground leaves from background ground requires clear value contrast and selective open breathing room so positive silhouettes read immediately without fighting dense background texture.',
    wrongReasons: [
      'adding even more branches worsens overcrowding and erases any remaining figure-ground separation.',
      'uniform medium-gray outlines keep both layers locked at the same value, failing to separate figure from ground.',
      'shrinking the cluttered interior inside a black border leaves the internal figure-ground confusion untouched.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In 2-D visual design vocabulary, what are "trapped negative spaces"?',
    answer: 'Awkward, unintended enclosed voids pinched between poorly spaced elements',
    distractors: [
      'Deliberate wide outer margins framing a minimalist typographic poster',
      'High-key sunlit clouds painted smoothly across an upper landscape third',
      'Clean bleed margins added around a poster before commercial trimming',
    ],
    rationale: 'Trapped negative spaces are accidental, disconnected holes caught inside cluttered layouts that draw unwanted attention and break visual flow, unlike intentional outer margins or purposeful breathing zones.',
    wrongReasons: [
      'deliberate outer margins organize and frame a layout rather than forming awkward pinched holes.',
      'unified sunlit sky forms an intentional open ground rather than a trapped interior gap.',
      'print bleed margins extend outside the cut line to ensure edge-to-edge ink, not interior trapped gaps.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A designer creating a monogram logo wants it to remain instantly legible whether printed huge on a banner or tiny at 0.5 inches on a business card. Which figure-ground principle matters most?',
    answer: 'Bold, uncluttered positive-negative shapes with generous internal counters',
    distractors: [
      'Hairline decorative filigree spaced fractions of a millimeter apart',
      'Subtle pale-yellow gradients over an off-white background field',
      'Six overlapping translucent photographs stacked behind tiny script letters',
    ],
    rationale: 'Strong scalable marks rely on crisp high-contrast silhouettes and open negative counters (spaces inside letters like "O" or "A") that stay sharp instead of plugging up with ink when reduced to small scale.',
    wrongReasons: [
      'ultra-thin closely spaced lines blur or disappear completely when scaled down to half an inch.',
      'low-contrast pale yellow on off-white vanishes at small sizes and in grayscale.',
      'dense photographic layers behind tiny script collapse into unreadable noise at business-card scale.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How does the placement of a solitary small figure surrounded by vast dark negative space shape emotional meaning differently from a tightly cropped full-bleed portrait?',
    answer: 'Vast negative space conveys isolation or quiet scale; tight cropping builds intimacy or tension',
    distractors: [
      'Both crops communicate identical emotional distance regardless of surrounding space',
      'Tight cropping always communicates calm solitude while vast empty space feels crowded',
      'Negative space affects technical printing only and carries zero psychological mood',
    ],
    rationale: 'The ratio of figure to ground directly drives psychological tone: expansive negative space can evoke vulnerability, awe, or solitude, whereas filling the frame tightly pulls the viewer into immediate confrontation or intimacy.',
    wrongReasons: [
      'figure-to-ground ratio dramatically shifts perceived distance, power, and emotional urgency.',
      'the moods are reversed: tight full-bleed framing intensifies proximity, while expansive open space evokes solitude or scale.',
      'negative space is one of the most expressive emotional tools in 2-D visual communication.',
    ],
  },

  // Topic 2.2 (8 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which type of 2-D balance arranges unequal visual shapes across an invisible axis so their overall visual weights feel dynamically equalized?',
    answer: 'Asymmetrical balance',
    distractors: [
      'Bilateral mirror symmetry',
      'Monochromatic value harmony',
      'One-point linear perspective',
    ],
    rationale: 'Asymmetrical balance achieves lively visual equilibrium without mirroring—balancing, for instance, a large soft-valued shape on one side with a smaller dark, vivid, or detailed element on the other.',
    wrongReasons: [
      'bilateral mirror symmetry matches identical or near-identical elements evenly on both sides of an axis.',
      'monochromatic harmony describes a single-hue color scheme rather than spatial weight distribution.',
      'one-point perspective is a spatial depth system converging lines to a single vanishing point.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an editorial collage, a large soft-gray cloud mass occupies the left two-thirds of the rectangle. Which element placed in the lower-right third best achieves asymmetrical balance?',
    answer: 'A compact, high-contrast black geometric form accented with intense vermilion',
    distractors: [
      'A tiny faint light-gray dot barely distinguishable from the white margin',
      'An identical soft-gray cloud copied symmetrically across the right two-thirds',
      'Leaving the right third completely blank while adding darker black ink on the far left',
    ],
    rationale: 'Because dark value, sharp geometric edges, and vivid warm chroma exert strong visual pull, a compact high-contrast accent on the right cleanly counterbalances the much larger pale gray mass on the left.',
    wrongReasons: [
      'a tiny faint pale-gray dot lacks enough visual weight to offset a broad mass occupying two-thirds of the plane.',
      'copying the exact same cloud creates bilateral symmetry rather than asymmetrical balance.',
      'adding even more dark weight to the already full left side tips visual equilibrium further off balance.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When is formal symmetrical balance a conceptually powerful choice rather than a beginner habit?',
    answer: 'When conveying monumentality, ritual stillness, architectural order, or solemnity',
    distractors: [
      'Whenever an artist wants maximum chaotic motion and unpredictable energy',
      'Because symmetry is the only balance system accepted in AP 2-D portfolios',
      'When hiding weak draftsmanship by mirroring one half digitally without thought',
    ],
    rationale: 'Intentional symmetry—such as centered architectural photography or ceremonial poster design—communicates calm authority, dignity, and timeless structure when matched deliberately to the guiding idea.',
    wrongReasons: [
      'chaotic motion and unpredictable energy are typically better served by sharp diagonals and asymmetrical tension.',
      'asymmetrical, symmetrical, and radial balance are all equally valid tools depending on artistic intent.',
      'mindless mirroring to avoid drawing both sides produces mechanical stiffness rather than strong craft.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A circular printmaking design features botanical stems, geometric arcs, and text lines expanding outward evenly from a single central seed pod. Which balance structure governs this piece?',
    answer: 'Radial balance radiating from a central focal axis',
    distractors: [
      'Off-kilter asymmetrical imbalance pulling toward the bottom corner',
      'Horizontal linear band layering with no central point',
      'Random scatter pattern ignoring any organizing anchor',
    ],
    rationale: 'Radial balance organizes visual elements symmetrically or rhythmically around a shared central hub, naturally drawing viewer gaze inward to the core or sweeping it outward in circular energy.',
    wrongReasons: [
      'expanding evenly from a central seed pod is structured around the center rather than pulling to one bottom corner.',
      'elements radiate circularly from a center rather than stacking in flat horizontal bands.',
      'a central organizing axis establishes strong geometric order rather than random scatter.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does a small intricately textured square often feel visually "heavier" than a smooth pastel rectangle three times its physical area?',
    answer: 'Visual density, high detail, and tonal contrast concentrate greater perceptual weight',
    distractors: [
      'Smooth pastel rectangles carry zero area on a two-dimensional plane',
      'Human eyes ignore physical area completely when scanning compositions',
      'Intricate textures always appear lighter and less noticeable than smooth washes',
    ],
    rationale: 'Perceptual visual weight depends on multiple interacting cues—value darkness, chroma intensity, sharp edges, intricate texture, and spatial position—not geometric area alone.',
    wrongReasons: [
      'large pale shapes still carry real spatial presence, just lower visual weight per square inch.',
      'size remains a major weight factor, working in concert with texture, value, and chroma.',
      'dense detail attracts sustained eye attention and reads heavier rather than lighter.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A designer working on an inquiry about "psychological vertigo and precariousness" intentionally loads heavy dark architectural shapes into the top edge over a narrow fragile base. Is intentional visual imbalance defensible here?',
    answer: 'Yes; purposeful top-heavy imbalance directly reinforces the concept of vertigo',
    distractors: [
      'No; every AP 2-D artwork must feel peacefully stabilized at the bottom edge',
      'No; top-heavy layouts violate College Board printing specifications',
      'Yes, provided the artist hides the imbalance behind heavy decorative borders',
    ],
    rationale: 'Design principles serve meaning rather than rigid dogma: deliberately creating top-heavy tension or precarious imbalance physically evokes vertigo and instability when aligned with the guiding inquiry.',
    wrongReasons: [
      'calm stability would contradict an inquiry explicitly exploring vertigo and precariousness.',
      'College Board sets no rule banning conceptually motivated compositional tension.',
      'masking intentional tension behind decorative borders would dilute the very sensation being investigated.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Western left-to-right visual conventions, how does placing a heavy focal shape near the far right or upper edge affect perceived visual weight compared with placing it at the dead center?',
    answer: 'Distance from the central fulcrum increases leverage, making edge elements feel heavier',
    distractors: [
      'Elements placed near outer borders lose all visual weight and fade out',
      'Central objects always exert ten times more rotational pull than edge objects',
      'Position within the rectangle never alters perceived visual balance',
    ],
    rationale: 'Like weights on a physical seesaw, visual elements positioned farther from the compositional center exert greater perceptual leverage—so a small accent near an outer margin can balance a larger mass closer to center.',
    wrongReasons: [
      'elements near outer edges gain leverage and tension rather than losing visual weight.',
      'objects at the center sit directly over the fulcrum and exert minimal rotational tilt.',
      'spatial leverage across the picture plane is a core mechanism of asymmetrical balance.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During studio revision, why do veteran 2-D designers temporarily flip a painting or digital layout upside down or view it in a mirror?',
    answer: 'To disengage subject recognition and perceive pure visual weight and tilt objectively',
    distractors: [
      'To check whether text reads clearly when printed completely inverted',
      'Because AP portfolios must be uploaded upside down for anonymous review',
      'To convert additive RGB screen colors into subtractive CMYK ink automatically',
    ],
    rationale: 'Viewing a composition upside down or mirrored breaks habitual reading patterns, making lopsided weight, awkward gaps, or leaning verticals jump out immediately for clean correction.',
    wrongReasons: [
      'designers flip layouts to audit abstract balance and alignment, not to read inverted body copy.',
      'AP portfolios are always uploaded right-side up in their intended viewing orientation.',
      'mirroring geometry has nothing to do with digital color-space conversion.',
    ],
  },

  // Topic 2.3 (8 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which compositional strategy establishes the clearest primary focal point in a bustling crowd photograph?',
    answer: 'Isolating one figure through sharper focus, warmer light, and converging sightlines',
    distractors: [
      'Making every person in the crowd equally sharp, equally lit, and identically dressed',
      'Placing four glowing neon exit signs brightly in all four frame corners',
      'Cropping out the intended subject’s face while sharpening an empty sidewalk',
    ],
    rationale: 'Combining selective focus, directional light contrast, and converging lines creates unmistakable visual hierarchy so the viewer’s gaze locks immediately onto the intended anchor.',
    wrongReasons: [
      'uniform sharpness, lighting, and attire remove hierarchy so the eye wanders without a focal peak.',
      'bright glowing corners pull viewer attention away from the center toward the outer edges.',
      'cropping out the subject removes the anchor altogether in favor of irrelevant pavement.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an editorial magazine cover, a portrait subject looks intently toward the right edge, where the main article headline sits. How does the subject’s gaze affect visual flow?',
    answer: 'The implied sightline steers the viewer’s eye directly onto the headline',
    distractors: [
      'Human eyelines carry no directional force in two-dimensional design',
      'Looking toward the headline forces readers to ignore the magazine title',
      'Gaze direction only works when paired with thick black arrow graphics',
    ],
    rationale: 'Humans instinctively follow another person’s gaze; pointing a portrait’s eyeline toward key typography or a secondary motif creates an effortless implied line that unifies the composition.',
    wrongReasons: [
      'eyelines are among the strongest natural directional cues in photography and graphic layout.',
      'looking toward the headline reinforces and directs attention to it rather than causing readers to skip it.',
      'subtle natural sightlines guide viewers far more gracefully than heavy literal arrows.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student notices that a bright diagonal railing in their photograph sweeps smoothly down and straight out of the bottom-right corner, carrying the viewer’s eye right off the page. How can they revise the flow?',
    answer: 'Re-crop or add a counter-diagonal or darker lower-right anchor to turn gaze inward',
    distractors: [
      'Brighten the bottom-right corner to pure white so the eye exits even faster',
      'Add a giant exclamation mark outside the frame border',
      'Eliminate every diagonal line from all future portfolio photographs',
    ],
    rationale: 'Placing a visual stop—such as an opposing curve, darker tonal vignette, or counter-angled form near the exit edge—bounces viewer attention back inside the composition to sustain engagement.',
    wrongReasons: [
      'brightening the exit corner acts like a visual magnet pulling gaze off the artwork even harder.',
      'elements cannot exist outside the cropped rectangular frame border.',
      'diagonals create great dynamic energy once anchored so they circulate the eye within the frame.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What are the three classic tiers of visual hierarchy in a clear 2-D graphic poster?',
    answer: 'Primary focal anchor, secondary supporting information, and tertiary fine detail',
    distractors: [
      'Three identical font sizes competing at the exact same bold weight',
      'Red, yellow, and blue stripes repeated evenly across every corner',
      'Header margin, footer margin, and blank back side of the paper',
    ],
    rationale: 'Effective posters separate dominant visual/headline entry (primary), contextual subhead or date/location (secondary), and small credits or captions (tertiary) so information reads effortlessly from afar and up close.',
    wrongReasons: [
      'identical sizes and bold weights flatten hierarchy instead of creating three clear tiers.',
      'repeating primary color stripes describes color/pattern rather than hierarchical reading tiers.',
      'margins and the blank reverse side of paper are not the three content hierarchy tiers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In a poster advertising a community gallery opening, the word "FREE" is set at 180pt neon pink while the exhibition title is 18pt light gray and the date is 14pt white over a bright photo. What hierarchy failure occurred?',
    answer: 'Visual emphasis magnifies a secondary perk while burying essential title and date details',
    distractors: [
      'The poster achieves balanced hierarchy because every detail uses a different color',
      'Light gray and white over bright areas maximize legibility from across the street',
      'Making one word huge always guarantees strong graphic communication regardless of content',
    ],
    rationale: 'Hierarchy must match communicative priority: screaming "FREE" at ten times the title’s scale while leaving title and date at low-contrast small sizes disrupts both readability and conceptual tone.',
    wrongReasons: [
      'random color differences cannot compensate for misordered size and unreadable low contrast.',
      'pale gray and white text over bright imagery fails value contrast and disappears at viewing distance.',
      'scale contrast only works effectively when it elevates the truly primary message or visual hook.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How does "emphasis by isolation" work in a 2-D composition?',
    answer: 'Setting one element apart from a cluster draws immediate focus through open space',
    distractors: [
      'Hiding the focal subject behind ten overlapping dense shapes',
      'Covering every inch of the plane with uniform repeating dots',
      'Matching the subject’s color and value identically to the background',
    ],
    rationale: 'When most elements gather in one zone and a single form stands alone inside open negative space, contrast of placement singles it out instantly as a focal point.',
    wrongReasons: [
      'burying a subject behind dense overlaps conceals rather than isolates it.',
      'uniform edge-to-edge dots create all-over pattern without an isolated anchor.',
      'matching subject and background values camouflages the form instead of emphasizing it.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which compositional path keeps viewers circulating through a rich mixed-media piece longest?',
    answer: 'A circular or S-curve eye path linking primary focal point to secondary discoveries',
    distractors: [
      'A single flat horizontal line cutting straight from left border to right border',
      'A cluttered center surrounded by four identical glaring white corner triangles',
      'An empty gray rectangle containing no tonal contrast or directional cues',
    ],
    rationale: 'Graceful S-curves, triangular anchors, and circular loops guide the eye smoothly from the primary hook through secondary textures and details and back into the composition.',
    wrongReasons: [
      'a stark horizontal slice straight across the frame ushers gaze out the side edge immediately.',
      'glaring white corner triangles distract the viewer outward away from the work.',
      'zero tonal contrast or directional cues give the eye nothing to travel along.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What fast critique check ("three-second test") reliably reveals whether a 2-D design’s hierarchy actually works?',
    answer: 'Have a fresh viewer glance for three seconds and name the first three spots they noticed',
    distractors: [
      'Explain your entire concept for five minutes before letting anyone see the artwork',
      'Inspect a tiny 1-inch corner at 800% zoom while ignoring the full rectangle',
      'Ask friends solely whether they like your favorite color palette',
    ],
    rationale: 'A cold three-second glance captures involuntary visual reading order: if a viewer’s eye hits a stray corner before your intended anchor, you know immediately where contrast needs adjustment.',
    wrongReasons: [
      'pre-explaining biases the viewer so you cannot test how the visual hierarchy operates on its own.',
      'extreme zooming examines micro-pixels rather than whole-composition eye movement.',
      'subjective color preference does not measure whether primary, secondary, and tertiary flow works.',
    ],
  },

  // Topic 2.4 (8 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A graphic series arranges vertical ink bars that gradually widen and darken from left to right across the spread. Which specific type of visual rhythm is demonstrated?',
    answer: 'Progressive rhythm, steadily transforming a motif in sequence',
    distractors: [
      'Random noise with zero recurring structural unit',
      'Static identical repetition showing no change in width or tone',
      'Chaotic figure-ground reversal hiding every bar',
    ],
    rationale: 'Progressive rhythm builds visual momentum by advancing a repeating element step by step in scale, spacing, value, or angle—creating acceleration, crescendo, or depth.',
    wrongReasons: [
      'a steady left-to-right widening and darkening sequence is highly structured, not random noise.',
      'changing both width and darkness deliberately moves beyond identical static repetition.',
      'distinct darkening bars form a clear rhythmic progression rather than ambiguous figure-ground reversal.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does interrupting a neat 5×5 grid of cool slate-blue circles with one slightly tilted bright terracotta square create such strong emphasis?',
    answer: 'Anomaly breaks established pattern expectations, pulling instant viewer attention',
    distractors: [
      'It proves the artist accidentally miscounted the grid columns',
      'Terracotta and slate-blue sit directly adjacent as monochromatic hues',
      'Breaking a pattern automatically eliminates unity across the rest of the grid',
    ],
    rationale: 'Unity sets up a rhythmic expectation (24 calm blue circles), so introducing one deliberate variation in shape, angle, and complementary warm temperature creates magnetic focal emphasis ("unity with variety").',
    wrongReasons: [
      'a single deliberate contrast in shape, tilt, and warm complementary hue is intentional anomaly, not a counting error.',
      'warm terracotta (orange-red) and cool slate-blue are near-complements, not monochromatic hues.',
      'the 24 repeating circles preserve overwhelming visual unity while the lone anomaly supplies needed variety.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare "alternating rhythm" and "flowing rhythm" in 2-D printmaking or textile design.',
    answer: 'Alternating switches between two or more motifs; flowing uses undulating organic curves',
    distractors: [
      'Alternating forbids curves while flowing requires rigid 90-degree squares',
      'Both terms describe purely accidental ink smudges on a print plate',
      'Alternating applies only to typography while flowing applies only to photography',
    ],
    rationale: 'Alternating rhythm establishes an A-B-A-B visual beat (such as tall/short or dark/light motifs), whereas flowing rhythm sweeps gaze along smooth sinuous waves like hair, water currents, or drapery.',
    wrongReasons: [
      'flowing rhythm relies on sinuous organic curves rather than rigid 90-degree squares.',
      'both are deliberate compositional tempo structures, not accidental ink smudges.',
      'both rhythm types operate freely across printmaking, graphic layout, painting, textiles, and photography.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'How does spacing (interval) between repeated vertical lines affect perceived visual tempo across a 2-D surface?',
    answer: 'Tight intervals accelerate fast staccato energy; wide intervals slow calm visual cadence',
    distractors: [
      'Spacing between repeated marks has no effect on perceived speed or mood',
      'Wider empty gaps always feel frantic and noisy compared with cramped lines',
      'Visual tempo exists only in video animation and cannot occur on static 2-D surfaces',
    ],
    rationale: 'Like beats in musical notation, narrow intervals between marks compress visual rhythm into urgent, energetic pulses, while broad even intervals slow the eye into measured stillness.',
    wrongReasons: [
      'interval spacing is the primary mechanism controlling rhythmic speed in static 2-D design.',
      'wide intervals create calm breathing room, whereas tight compressed intervals heighten urgency.',
      'static 2-D compositions strongly convey rhythmic tempo through spacing, repetition, and directional sweep.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student’s digital pattern collage repeats an identical floral motif 64 times with uniform size, spacing, and saturation, and critique peers describe it as "wallpaper-like and flat." Which revision adds dynamic 2-D interest while keeping unity?',
    answer: 'Vary motif scale progressively, break one focal zone with open negative space, and shift value',
    distractors: [
      'Repeat the exact same motif 128 times at half the size with identical brightness',
      'Delete all floral motifs and paste random unrelated geometric clip art',
      'Keep all 64 identical motifs and add a thick neon border around the rectangle',
    ],
    rationale: 'Transforming static all-over wallpaper into an engaging 2-D artwork requires introducing controlled variation—progressive scale shifts, tonal hierarchy, and breathing pockets—while retaining the unifying floral motif.',
    wrongReasons: [
      'doubling identical repetition to 128 copies makes the wallpaper effect even more mechanical.',
      'replacing the motifs with random clip art destroys unity and introduces originality problems.',
      'a neon border frames the flat wallpaper without fixing the lack of internal compositional hierarchy.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In a multi-image editorial layout, echoing a distinctive terracotta accent bar and circular photo crop across all four pages achieves what design principle?',
    answer: 'Rhythmic continuity and visual unity across the entire sequence',
    distractors: [
      'Intentional visual disorientation separating each page into a different campaign',
      'Violation of print registration rules on multi-page spreads',
      'Elimination of negative space by filling every page edge to edge',
    ],
    rationale: 'Repeating a signature visual motif (accent bar + circular crop) across sequential spreads creates cohesive pacing and brand/series unity while allowing content on each page to vary naturally.',
    wrongReasons: [
      'shared recurring cues link pages together seamlessly rather than disorienting readers.',
      'recurring editorial motifs are graphic layout choices unrelated to mechanical print misregistration.',
      'a disciplined accent bar and circular crop can leave generous open whitespace on every page.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In relief printmaking, how can an artist create organic rhythmic variety while printing from just one single carved linoleum block?',
    answer: 'Rotate block orientation, vary ink density/ghost impressions, and shift spacing intervals',
    distractors: [
      'Print every impression at identical pressure in a rigid unvaried checkerboard',
      'Carve completely through the bottom of the block so no ink touches paper',
      'Avoid using any registration marks or planning before stamping randomly',
    ],
    rationale: 'One carved matrix yields extraordinary rhythmic richness through strategic rotation, alternating full-inked and lighter "ghost" prints, overlapping translucent layers, and progressive spacing.',
    wrongReasons: [
      'uniform pressure in a strict checkerboard produces mechanical monotony rather than organic variety.',
      'carving away the entire block surface removes the printable relief matrix altogether.',
      'deliberate rotation and planned ink modulation produce controlled variety rather than sloppy randomness.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What is the essential relationship between unity and variety in strong 2-D Art and Design?',
    answer: 'Unity binds elements into one whole; variety prevents monotony and creates focal peaks',
    distractors: [
      'Unity and variety are opposites that can never coexist in the same artwork',
      'Strong design maximizes variety to 100% while eliminating all visual unity',
      'Unity means using only one single flat gray tone with zero variation',
    ],
    rationale: 'Too much unity without variety slips into boredom; too much variety without unity dissolves into chaos. Skilled 2-D design balances shared structural rules with purposeful visual surprises.',
    wrongReasons: [
      'great compositions thrive specifically on the dynamic partnership of unity and variety together.',
      '100% variety with zero unity yields incoherent visual noise.',
      'unity comes from cohesive palette, grid, or motif relationships, not from stripping out all tonal variety.',
    ],
  },

  // Topic 2.5 (8 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'On a museum exhibition brochure, placing each caption 6 pixels below its photograph and 36 pixels above the next unrelated heading uses which Gestalt principle to prevent reading errors?',
    answer: 'Proximity, grouping tightly spaced elements as one related unit',
    distractors: [
      'Closure, forcing readers to draw missing letters by hand',
      'Simultaneous contrast, shifting black text into bright orange',
      'Radial symmetry, spinning all captions around the page center',
    ],
    rationale: 'Gestalt proximity states that human perception automatically links elements positioned close together and separates elements divided by wider whitespace—making caption-photo ownership effortless without heavy boxes.',
    wrongReasons: [
      'closure describes mentally completing broken visual contours rather than grouping nearby captions.',
      'simultaneous contrast involves adjacent color perception rather than spatial grouping.',
      'radial symmetry arranges forms around a central hub rather than spacing stacked editorial captions.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A minimalist transit map uses thick solid blue lines for express trains and thin dashed gray lines for local buses. Which Gestalt principle allows commuters to separate the two networks at a glance?',
    answer: 'Similarity, visually grouping elements that share color, weight, and line style',
    distractors: [
      'Keystone distortion, tilting map rectangles into trapezoids',
      'High-key tonal flattening, making every route equally pale',
      'Arbitrary scale distortion enlarging bus icons larger than entire cities',
    ],
    rationale: 'Under Gestalt similarity, viewers instantaneously perceive shapes sharing matching attributes (color, stroke weight, solid vs. dashed line) as belonging to the same functional category.',
    wrongReasons: [
      'keystone distortion is a photography alignment defect, not a Gestalt visual grouping rule.',
      'high-key flattening reduces contrast, whereas the map distinguishes routes sharply by weight and color.',
      'the transit map encodes categories through consistent stroke/color similarity rather than exaggerated scale.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an editorial illustration about "human vulnerability before climate storms," the artist renders a towering wave occupying 85% of the vertical frame over a tiny silhouette in the lower-left corner. Which design tool drives the emotional impact?',
    answer: 'Dramatic scale contrast emphasizing overwhelming natural magnitude',
    distractors: [
      'Equal 1:1 proportion making the wave and person identical in height',
      'Symmetrical framing placing the tiny person dead-center on a calm horizon',
      'Elimination of figure-ground contrast so the wave blends invisibly into mist',
    ],
    rationale: 'Exaggerated scale contrast—pitting a monumental mass against a minute human figure—instantly communicates awe, vulnerability, and environmental urgency without needing explanatory text.',
    wrongReasons: [
      'making wave and figure equal height would neutralize the dramatic sense of overwhelming scale.',
      'the silhouette sits asymmetrically in the lower-left corner beneath the towering wave, not centered calmly.',
      'clear figure-ground silhouette contrast is required so viewers immediately perceive the scale disparity.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How should an advanced AP 2-D Art and Design student treat proportional guides like the Rule of Thirds or Golden Ratio?',
    answer: 'As flexible compositional starting tools to apply or break purposefully for meaning',
    distractors: [
      'As rigid mechanical laws that automatically penalize centered compositions',
      'As outdated rules banned from contemporary graphic design and photography',
      'As formulas that guarantee strong artwork regardless of color, value, or concept',
    ],
    rationale: 'Proportional grids like the Rule of Thirds help avoid accidental dead-center placement and organize asymmetrical tension—yet artists freely break them for formal symmetry or extreme edge cropping when conceptually justified.',
    wrongReasons: [
      'centered symmetry can be deeply effective for architectural or ceremonial themes and is never penalized when intentional.',
      'proportional grids remain foundational tools across modern photography, print, and digital layout.',
      'proportion is one piece of 2-D craft and cannot rescue weak value hierarchy, muddy color, or shallow inquiry.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which Gestalt principle describes how the human eye naturally follows a sweeping curved river or aligned row of type across an intersecting object without breaking the path?',
    answer: 'Continuity (good continuation)',
    distractors: [
      'Random disconnection',
      'Color temperature inversion',
      'Subtractive ink absorption',
    ],
    rationale: 'Gestalt continuity explains why eyes prefer smooth, uninterrupted visual paths—allowing designers to thread curves, sightlines, or aligned grids gracefully behind overlapping forms.',
    wrongReasons: [
      'disconnection breaks visual flow, the opposite of smooth continuous tracking.',
      'color temperature inversion refers to warm/cool shifts, not path perception.',
      'subtractive ink absorption belongs to physical print color physics rather than Gestalt grouping.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student’s 4-panel infographic spreads labels floating halfway between each pair of icons, surrounded by thick black boxes around every single sentence. Which revision applies Gestalt principles more cleanly?',
    answer: 'Remove heavy boxes and lock each label tightly beside its matching icon with generous outer gaps',
    distractors: [
      'Make the black boxes twice as thick while keeping labels equidistant between icons',
      'Scatter all labels into a separate list at the bottom corner with no visual links',
      'Shrink the icons until they are smaller than the period at the end of each caption',
    ],
    rationale: 'Strong Gestalt proximity and alignment establish crystal-clear visual grouping through disciplined whitespace alone, eliminating visually noisy boxes that clutter the 2-D surface.',
    wrongReasons: [
      'thicker borders increase visual clutter without resolving ambiguous mid-point label placement.',
      'detaching labels into a distant corner forces awkward back-and-forth eye jumps.',
      'shrinking icons below punctuation size ruins visual hierarchy and legibility.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why do print designers and magazine editors rely on multi-column modular grids (such as 6-column or 12-column grids) across multi-page projects?',
    answer: 'Divisible grids allow flexible asymmetric layouts while locking consistent margins and alignment',
    distractors: [
      'Twelve-column grids force every single page to display twelve narrow strips of text',
      'Grids prohibit photographs from ever spanning across two or more columns',
      'Modular grids automatically write concise 1,200-character commentary for the designer',
    ],
    rationale: 'Because 12 divides cleanly by 2, 3, 4, and 6, a 12-column grid supports wide hero photos, two-column essays, and three-column sidebars simultaneously while preserving crisp shared vertical edges.',
    wrongReasons: [
      'elements span multiple grid columns rather than cramming tiny unreadable text into twelve thin strips.',
      'spanning photos across multiple columns is one of the primary strengths of a modular grid.',
      'grids organize spatial alignment and proportion, not written portfolio authoring.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an architectural poster, three staggered diagonal shapes share the exact same 30-degree upward slant, creating a unified surge across the frame. Which Gestalt principle reinforces this unified directional motion?',
    answer: 'Common fate, grouping elements that appear to move or point in the same shared direction',
    distractors: [
      'Symmetrical stasis, locking elements flat against the bottom horizontal edge',
      'Color desaturation, neutralizing every shape into flat mid-gray',
      'Print keystoning, skewing a flat rectangle during camera documentation',
    ],
    rationale: 'Gestalt common fate states that forms aligned along a shared directional trajectory or slant are perceived as a coordinated visual force moving together.',
    wrongReasons: [
      'staggered upward 30-degree diagonals generate dynamic motion rather than flat horizontal stasis.',
      'common fate concerns directional motion and alignment rather than color saturation.',
      'keystoning is a camera-angle defect during documentation, not an intentional Gestalt principle.',
    ],
  },
];

module.exports = { AP2D_ITEMS_U1_U2 };

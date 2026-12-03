#!/usr/bin/env node
'use strict';

// 100 original, text-accessible AP Drawing Wave 12 deepening items (indices 201-300):
// Exact +4 items per topic across all 25 topics (1.1-5.5), +20 per unit (Units 1-5),
// embedding verified proportion, perspective, foreshortening, value-scale, graphite,
// grid-scaling, compositional armature, mat-budget, and paper-weight/wash studio math.

const DRAWING_ITEMS_WAVE12 = [
  // ===================== UNIT 1: SUSTAINED INVESTIGATION IN DRAWING (+20 ITEMS, 4/TOPIC) =====================
  // Topic 1.1 (4 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student plans an AP Drawing Sustained Investigation around abandoned greenhouse glasshouses. Which studio variable best translates that subject into a testable drawing inquiry across 15 works?',
    answer: 'Contrasting jagged drypoint scratches with soft vine-charcoal condensation haze',
    distractors: [
      'Photographing fifteen public botanical gardens without altering lighting or surfaces',
      'Designing a clean sans-serif visitor map and brochure layout in vector software',
      'Repeating identical unshaded contour outlines of ferns across fifteen white sheets',
    ],
    rationale: 'Pitting incised drypoint line against velvety vine-charcoal atmosphere turns the greenhouse motif into an active drawing investigation of mark density, surface tension, and misty spatial depth.',
    wrongReasons: [
      'Submitting unaltered public botanical photographs omits hands-on drawing mark-making and relies on passive camera capture.',
      'Laying out a clean vector visitor map emphasizes AP 2-D graphic typography rather than expressive drawing craft.',
      'Repeating uniform unshaded fern outlines across fifteen sheets removes experimentation, tonal development, and iterative revision.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'When an AP Drawing student chooses oil sticks and solvent washes on gessoed panels for all 15 Sustained Investigation images, why does the portfolio remain solidly aligned with AP Drawing?',
    answer: 'Every panel centers mark-making, light modeling, tactile surface, and spatial depth',
    distractors: [
      'Oil sticks automatically count as dry graphite once varnished with matte spray',
      'Panels under 18 by 24 inches are automatically routed exclusively to AP Drawing',
      'Solvent washes disqualify artwork from AP 2-D regardless of compositional intent',
    ],
    rationale: 'AP Drawing defines eligibility by drawing issues—expressive mark-making, light and shade, rendering of form, surface manipulation, and illusion of depth—rather than restricting students to pencils.',
    wrongReasons: [
      'Oil sticks are pigment-and-wax paint bars rather than graphite, and varnish never changes their medium classification.',
      'Dimensions under 18 by 24 inches apply to physical Selected Works across both AP 2-D and AP Drawing.',
      'Solvent washes are welcome in AP 2-D too whenever flat graphic principles lead instead of drawing issues.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'At Work 7 of 15, a student investigating nocturnal commuter trains realizes every sheet looks predictably centered and evenly lit. Which inquiry pivot demonstrates authentic AP Drawing growth?',
    answer: 'Shifting to extreme diagonal crops and compressed-charcoal chiaroscuro against glaring cabin windows',
    distractors: [
      'Discarding Works 1 through 6 and restarting an unrelated floral still-life investigation',
      'Keeping the same centered lighting while swapping paper brands from smooth to cold-press',
      'Tracing online rail-photography stock albums to guarantee sharper perspective tracks',
    ],
    rationale: 'Introducing dramatic diagonal framing and stark chiaroscuro preserves the commuter-train inquiry while visibly pushing mark weight, light contrast, and spatial depth into new expressive territory.',
    wrongReasons: [
      'Abandoning the train series for unrelated florals erases continuity instead of evolving the core studio question.',
      'Changing paper brands while repeating identical centered lighting fails to address the underlying compositional stagnation.',
      'Tracing online stock rail albums violates AP originality standards and replaces direct perceptual problem-solving.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How should a student sequence process sketches alongside finished drawings within the 15 digital Sustained Investigation images?',
    answer: 'Weave targeted sketchbook breakthroughs right before the finished works they transformed',
    distractors: [
      'Reserve all fifteen digital slots strictly for varnished final pieces with zero studies',
      'Upload twelve loose unannotated notebook doodles and only three finished studio works',
      'Cluster all fifteen images alphabetically by medium rather than chronological inquiry growth',
    ],
    rationale: 'Pairing concise process pages immediately ahead of resolved works makes cause-and-effect experimentation unmistakable to readers evaluating practice, experimentation, and revision.',
    wrongReasons: [
      'Omitting process evidence hides the iterative trials and dead ends that substantiate high revision scores.',
      'Submitting twelve rough doodles with only three resolved pieces undercuts technical mastery and sustained execution.',
      'Sorting slides alphabetically by medium scrambles the chronological narrative of inquiry discoveries and revisions.',
    ],
  },

  // Topic 1.2 (4 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student plans to enlarge a 4-by-6-inch three-value thumbnail study proportionally onto a 16-by-24-inch rag drawing sheet. What linear scale factor and area multiplier govern that transfer?',
    answer: '4:1 linear enlargement multiplying the drawing surface area by 16 times',
    distractors: [
      '2:1 linear enlargement multiplying the drawing surface area by 8 times',
      '4:1 linear enlargement multiplying the drawing surface area by 4 times',
      '6:1 linear enlargement multiplying the drawing surface area by 24 times',
    ],
    rationale: 'Dividing 16 by 4 and 24 by 6 gives an exact 4:1 linear enlargement ratio, and because both height and width quadruple, total area grows by 4 squared, or 16 times (24 sq in to 384 sq in).',
    wrongReasons: [
      'A 2:1 enlargement would map 4 by 6 inches only to 8 by 12 inches, quadrupling rather than octupling area.',
      'Surface area scales with the square of the linear factor, so quadrupling each edge expands area sixteenfold.',
      'Multiplying by 6 would produce a 24-by-36-inch sheet rather than matching the 16-by-24-inch target format.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'When drafting six rapid 3-value compositional thumbnails on one sketchbook spread, why should an artist ban fine contour details such as eyelashes or brick joints?',
    answer: 'Broad dark, midtone, and light shapes expose weak focal hierarchy before hours are invested',
    distractors: [
      'Small details smear graphite onto facing pages whenever sketchbooks are closed quickly',
      'AP Drawing guidelines prohibit fine linear detail inside any preliminary sketchbook slide',
      'Three-value thumbnails are graded purely on how many square inches stay blank white',
    ],
    rationale: 'Restricting thumbnails to three simplified value masses forces clear silhouette design, balanced dark anchoring, and strong focal contrast before committing to full-scale rendering.',
    wrongReasons: [
      'Smudging is managed with glassine interleaving or fixative rather than avoiding detail for visual hierarchy.',
      'AP Drawing allows any detail level in sketchbooks; simplified masses are a studio diagnostic choice.',
      'Effective thumbnails balance dark, middle, and light zones rather than maximizing untouched white paper.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Before painting a nocturnal staircase on 18-by-24-inch cold-press paper, a student tests four tonal-key thumbnails: high-key daylight, low-key stairwell lamp, backlit silhouette, and flat midtone. What does this spread prove?',
    answer: 'Deliberate lighting experimentation comparing how value structure alters emotional tension',
    distractors: [
      'Indecisive guessing showing the student never settled on a single subject location',
      'Compliance with a mandatory rule requiring four lighting keys inside every drawing',
      'Mastery of smooth photographic blending without altering compositional cropping',
    ],
    rationale: 'Testing four contrasting tonal keys on the same staircase isolates value orchestration as an intentional experimental variable, visually documenting why the chosen lighting mood works best.',
    wrongReasons: [
      'Structured visual comparisons represent disciplined studio inquiry rather than aimless hesitation over subject choice.',
      'AP Drawing sets no quota requiring four separate lighting keys inside individual finished drawings.',
      'Thumbnail lighting studies focus on macro value contrast rather than smooth photographic surface polishing.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'Using a 1-inch grid on a 6-by-8-inch sketchbook study to transfer a complex stairwell onto an 18-by-24-inch final rag sheet, what grid-cell size keeps every square congruent and exact?',
    answer: '3-inch square cells creating 6 columns by 8 rows (48 cells total)',
    distractors: [
      '2-inch square cells creating 9 columns by 12 rows (108 cells total)',
      '4-inch square cells creating 4 columns by 6 rows (24 cells total)',
      '6-inch square cells creating 3 columns by 4 rows (12 cells total)',
    ],
    rationale: 'Enlarging 6-by-8 inches to 18-by-24 inches multiplies linear dimensions by 3, so scaling each 1-inch sketch cell to 3 inches preserves the exact 6-by-8 grid of 48 congruent squares.',
    wrongReasons: [
      '2-inch cells on 18-by-24 inches yield 108 squares, mismatching the 48-square reference grid on the study.',
      '4-inch cells do not divide 18 inches evenly, distorting horizontal proportion across the stairwell transfer.',
      '6-inch cells reduce the grid to 12 squares, skipping intermediate coordinates established in the 6-by-8 study.',
    ],
  },

  // Topic 1.3 (4 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'In the 1,200-character Sustained Investigation written evidence, a student spends 440 characters stating their inquiry question and conceptual arc. How many characters remain to detail studio practice, experimentation, and revision?',
    answer: '760 characters including spaces and punctuation across the remaining response',
    distractors: [
      '1,200 additional characters because the second prompt carries a separate counter',
      '560 characters because portfolio titles automatically deduct 200 characters',
      '360 characters because AP Drawing caps revision commentary at 800 characters',
    ],
    rationale: 'The Sustained Investigation written evidence shares one combined 1,200-character limit (including spaces), so 440 characters for inquiry leaves exactly 760 characters for practice, experimentation, and revision.',
    wrongReasons: [
      'Both Sustained Investigation written responses share one combined 1,200-character ceiling rather than separate budgets.',
      'Image dimensions and titles occupy dedicated metadata fields and never subtract 200 characters from written evidence.',
      'No 800-character combined cap exists; students allocate the full 1,200 characters strategically across both prompts.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which concise sentence best uses AP Drawing written evidence characters to demonstrate synthesis of materials, processes, and ideas?',
    answer: 'In Works 6–9, scraping chalk through wet walnut ink created fractured light echoing memory loss.',
    distractors: [
      'I really loved making art this year because memory loss feels very emotional and deep to me.',
      'My drawings use paper, pencils, erasers, brushes, and water to make pictures look super realistic.',
      'Works 6–9 show my best improvement since ninth grade when I started taking drawing classes seriously.',
    ],
    rationale: 'Citing specific works (Works 6–9), concrete materials (chalk, walnut ink), an active process (scraping), and the conceptual payoff (fractured light echoing memory loss) packs maximal rubric evidence into under 100 characters.',
    wrongReasons: [
      'Emotional autobiography spends precious characters without naming specific works, materials, drawing marks, or revisions.',
      'Listing generic classroom supplies omits intentional craft processes and fails to link media choices to ideas.',
      'Recounting ninth-grade biography offers no insight into how current studio experiments drove portfolio revisions.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A student notices their draft Sustained Investigation statement reads fluently but never mentions any failed studio experiment. Why should they revise before hitting 1,200 characters?',
    answer: 'Naming a visual dead end and the drawing adjustment it sparked proves genuine iterative revision',
    distractors: [
      'Readers deduct points automatically if fewer than five ruined artworks are photographed',
      'Admitting a failure lowers technical scores unless the student apologizes for the mistake',
      'AP Drawing forbids revising written drafts once the first ten artworks are completed',
    ],
    rationale: 'Explaining a concrete studio obstacle—such as overly slick bristol rejecting charcoal layers, prompting a switch to toothy rag paper—gives readers verifiable evidence of experimentation and revision.',
    wrongReasons: [
      'There is no rule mandating five ruined slides; concise explanation of one pivotal pivot suffices cleanly.',
      'Thoughtful analysis of why an early experiment fell short strengthens revision evidence rather than penalizing craft.',
      'Written evidence should be refined continuously right up to submission so it accurately mirrors all 15 final slides.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'When counting against the 1,200-character AP Drawing Sustained Investigation written-evidence ceiling, which characters count toward the total?',
    answer: 'Every letter, digit, punctuation mark, and blank space across both written prompts',
    distractors: [
      'Only alphabetic letters while blank spaces, hyphens, and punctuation are ignored',
      'Only the practice-and-revision prompt because the guiding question is uncounted',
      'Only whole words rather than individual characters, capping responses at 1,200 words',
    ],
    rationale: 'The digital portfolio portal enforces a strict character counter that counts letters, numbers, punctuation marks, and spaces combined across both Sustained Investigation text boxes.',
    wrongReasons: [
      'Spaces and punctuation consume characters in the portal counter and can truncate unedited drafts unexpectedly.',
      'Both the inquiry question and the experimentation commentary share the single 1,200-character combined budget.',
      'The limit is 1,200 characters—roughly 175 to 210 words—not 1,200 full words.',
    ],
  },

  // Topic 1.4 (4 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Across 15 drawings shifting from graphite to reed-pen ink to oil wash, what binds the portfolio into one unmistakable personal visual voice?',
    answer: 'Recurring calligraphic rhythms, lighting temperature, and expressive mark economy across media',
    distractors: [
      'Drawing every object at identical scale centered horizontally on white 9-by-12 paper',
      'Copying the exact signature cross-hatching patterns of one famous Renaissance printmaker',
      'Adding the same decorative border frame and metallic gold signature to every corner',
    ],
    rationale: 'Authentic visual voice emerges from consistent perceptual habits—how an artist weights pressure, carves shadow shapes, and balances hard versus lost edges—even as media evolve.',
    wrongReasons: [
      'Locking every work into centered 9-by-12 monotony produces rigid repetition instead of living artistic voice.',
      'Imitating a single historic master masks the student’s own observational instincts and expressive touch.',
      'Repetitive decorative borders act as superficial packaging rather than organic coherence in drawing craft.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Why can obsessive mechanical smudging with a blending stump across an entire graphite portrait weaken a student’s personal drawing voice?',
    answer: 'Uniform gray smearing erases directional stroke character and flattens crisp tonal planes',
    distractors: [
      'Blending stumps chemically bleach graphite pigment into pale yellow within two weeks',
      'AP Drawing rubrics automatically disqualify any work showing blended tonal transitions',
      'Stumps work exclusively on wet watercolor washes and tear dry heavyweight paper',
    ],
    rationale: 'Over-smudging homogenizes every surface into lifeless metallic fog, wiping out the expressive directional marks, edge variety, and tactile contrast that distinguish personal drawing craft.',
    wrongReasons: [
      'Paper stumps create friction rather than chemical bleaching, leaving graphite gray rather than yellow.',
      'Selective, purposeful blending is welcomed when balanced against crisp strokes and luminous accents.',
      'Paper stumps are designed for dry media like graphite and charcoal rather than wet watercolor washes.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A student draws quiet kitchen bowls from life using broken charcoal contour, warm burnt-sienna washes, and lifted chalk rim-light. How should they push Work 11 without losing visual voice?',
    answer: 'Scale up to a full-table aerial view while retaining the charcoal-and-sienna touch',
    distractors: [
      'Switch to crisp digital airbrush anime portraits to show technical range',
      'Paint a flat hard-edge geometric checkerboard using masking tape and neon acrylic',
      'Repeat the exact same single ceramic mug at identical lighting for a fourth time',
    ],
    rationale: 'Expanding spatial ambition to an aerial table scene tests perspective and rhythm while preserving the signature dry-over-wash mark vocabulary that anchors the student’s visual voice.',
    wrongReasons: [
      'Abruptly switching to digital airbrush anime breaks both thematic inquiry and cohesive tactile voice.',
      'Taped neon checkerboards abandon the observational light and warm organic touch unifying the series.',
      'Repeating an identical single mug study stalls inquiry evolution instead of stretching compositional risk.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How do studio warm-up blind contours and 60-second ink gestures cultivate a stronger visual voice over a school year?',
    answer: 'They break stiff copying habits and reveal natural wrist-and-shoulder stroke rhythms',
    distractors: [
      'They train students to trace projector outlines without looking at the live model',
      'They guarantee every finished portrait matches glossy smartphone filter smoothing',
      'They eliminate the need to study anatomy, proportion, or tonal value contrast',
    ],
    rationale: 'Timed observation warm-ups quiet self-conscious erasing and heighten direct eye-hand responsiveness, letting an artist’s genuine gestural cadence surface naturally in finished works.',
    wrongReasons: [
      'Warm-up gestures train unassisted direct seeing rather than passive projector tracing.',
      'Expressive ink gestures prize vivid personal energy rather than smoothed smartphone filter finishes.',
      'Quick gesture drills complement—and never replace—rigorous study of proportion, volume, and light.',
    ],
  },

  // Topic 1.5 (4 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why does drawing a still life directly from physical observation provide richer spatial cues than copying a single flash-lit smartphone snapshot?',
    answer: 'Binocular vision reveals subtle parallax, layered depth, and nuanced shadow color shifts',
    distractors: [
      'Direct life setups automatically freeze sunlight angles unchanged for six hours',
      'Camera lenses remove all linear perspective convergence from rectangular rooms',
      'Physical objects always appear completely flat with uniform edge sharpness',
    ],
    rationale: 'Two eyes viewing real objects perceive micro-parallax, true ambient bounce light, and gentle depth transitions that harsh camera flash and single-lens compression flatten out.',
    wrongReasons: [
      'Natural daylight shifts continuously across hours, requiring studio lamps or disciplined light-memory timing.',
      'Camera lenses still project perspective—and wide lenses actually exaggerate convergence rather than removing it.',
      'Real three-dimensional objects display varied hard, soft, and lost edges across spatial depth.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student wants to draw a stormy coastal lighthouse for Work 4 but lives inland. Which reference workflow satisfies AP originality and authorship standards?',
    answer: 'Combine personal photos of local towers, cloud studies from life, and original thumbnail sketches',
    distractors: [
      'Grid-copy an award-winning National Geographic lighthouse photo in compressed charcoal',
      'Generate a photorealistic AI lighthouse image and trace its contours onto cold-press paper',
      'Duplicate a famous Edward Hopper watercolor composition while swapping sky colors to purple',
    ],
    rationale: 'Synthesizing original student photographs, live sky observations, and invented compositional sketches ensures complete creative authorship while keeping drawing decisions authentically the student’s own.',
    wrongReasons: [
      'Grid-copying a published magazine photograph violates AP copyright and originality policies even in hand-drawn charcoal.',
      'Tracing AI-generated imagery violates College Board rules forbidding artificial intelligence in portfolio creation.',
      'Replicating a recognizable Hopper composition with minor hue tweaks constitutes derivative copying rather than original authorship.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When shooting original portrait reference photographs of a grandparent in a dimly lit kitchen, what lighting setup best prepares the photo for expressive charcoal rendering?',
    answer: 'Single directional window side-light exposing distinct highlight, halftone, and core shadow zones',
    distractors: [
      'Direct on-camera phone flash flattening frontal shadows into washed-out pale glare',
      'Heavy beauty-app skin smoothing filters erasing wrinkles, pores, and tonal planes',
      'Overexposed ceiling fluorescents eliminating cast shadows beneath the nose and brow',
    ],
    rationale: 'Directional side window light sculpts clear three-dimensional light anatomy across facial planes, giving the student rich dark anchors and delicate reflected light to interpret in charcoal.',
    wrongReasons: [
      'On-camera frontal flash blasts out midtone modeling and creates harsh distracting background halo outlines.',
      'Beauty-app filters destroy authentic anatomical planes and tactile character that make charcoal portraits compelling.',
      'Flat overhead glare washes away clear shadow structure needed to model convincing sculptural form.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'In an investigation of heirloom textiles, a student integrates historic woven patterns from a family quilt owned by their grandmother. How should they document this responsibly?',
    answer: 'Draw directly from the physical family quilt and note its personal provenance in written evidence',
    distractors: [
      'Download a museum catalog scan of an unrelated quilt and claim they photographed it',
      'Avoid mentioning the family quilt so readers assume the student invented the woven motif',
      'Paste glossy magazine clippings of fashion runway fabrics directly over the quilt study',
    ],
    rationale: 'Working directly from an authentic family artifact and transparently citing its personal context respects artistic ethics while deepening the conceptual authenticity of the investigation.',
    wrongReasons: [
      'Misrepresenting a museum catalog scan as a personal photograph breaches academic integrity and originality standards.',
      'Withholding genuine family provenance misses a clear opportunity to ground conceptual meaning honestly.',
      'Gluing copyrighted fashion magazine pages introduces unoriginal commercial imagery rather than direct drawing observation.',
    ],
  },

  // ===================== UNIT 2: MARK-MAKING, LINE QUALITY, GESTURE & TOUCH (+20 ITEMS, 4/TOPIC) =====================
  // Topic 2.1 (4 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does a cross-contour line differ functionally from an outer silhouette contour when rendering a bent wrist or striped gourd?',
    answer: 'It travels across the interior surface topography to trace convex swells and hollows',
    distractors: [
      'It stays strictly along the outermost edge separating the object from the blank background',
      'It divides the paper into rigid vertical and horizontal square transfer-grid boxes',
      'It outlines only cast shadows resting flat across the supporting tabletop surface',
    ],
    rationale: 'Cross-contour lines hug interior sculptural form like topographic bands, bending over ridges and dipping into creases so the viewer reads three-dimensional volume even in pure line.',
    wrongReasons: [
      'Tracking solely the outermost boundary describes an exterior silhouette contour rather than interior cross-contours.',
      'Uniform vertical and horizontal boxes form a proportional transfer grid rather than responsive form-wrapping contours.',
      'Outlining flat tabletop shadows ignores the curved interior volume of the primary object.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a five-minute blind contour drawing of a gnarled driftwood branch, what discipline maximizes observational accuracy and organic line sensitivity?',
    answer: 'Move the pen at the exact slow pace the eye traces crevices without peeking at the paper',
    distractors: [
      'Glance down every two seconds to erase distorted proportions and straighten edges',
      'Sketch rapid feathery tick-marks from memory while staring solely at the page',
      'Use a plastic straightedge to convert irregular bark ridges into crisp geometric facets',
    ],
    rationale: 'Synchronizing steady hand motion to slow visual scanning without looking down synchronizes eye-hand perception, yielding unexpectedly vital, idiosyncratic contours free of generic symbols.',
    wrongReasons: [
      'Checking and erasing every two seconds breaks blind-contour immersion and triggers stiff symbolic habits.',
      'Drawing rapid ticks from memory disconnects the pencil from real observed bark contours.',
      'Straightedge ruling overrides natural organic topography and defeats eye-hand perceptual training.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When wrapping cross-contour bands around a foreshortened cylindrical forearm pointing diagonally toward the viewer, how must the curved arcs behave?',
    answer: 'They curve tightly as stacked overlapping ellipses crowding closer along the recessed turn',
    distractors: [
      'They flatten into straight parallel rulers spaced identically from elbow to knuckles',
      'They curve backward away from the viewer so the cuff opens toward the distant shoulder',
      'They break into disconnected dots that ignore wrist narrowing and forearm taper',
    ],
    rationale: 'Stacked curving ellipses that compress near the turning edge visually measure cylindrical circumference in depth, instantly signaling which end advances toward the viewer.',
    wrongReasons: [
      'Straight evenly spaced rulers flatten the cylindrical arm into a lifeless ribbon lacking depth.',
      'Reversing ellipse curvature flips the spatial reading so the arm appears to recede instead of advance.',
      'Disconnected dots ignoring forearm taper obscure anatomical volume and perspective compression.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why does a modified contour drawing—allowing brief alignment checks while keeping eyes 90% on the model—bridge blind contour practice into finished studio portraiture?',
    answer: 'It preserves tactile contour honesty while anchoring key landmarks into accurate proportion',
    distractors: [
      'It lets artists skip structural landmarks and rely entirely on decorative outlining',
      'It forces uniform wireframe thickness across sunlit forehead planes and deep neck shadows',
      'It eliminates all interior facial planes so portraits read like flat coloring-book stencils',
    ],
    rationale: 'Brief visual check-ins align proportional anchors like eye spacing and chin tilt without surrendering the attentive, non-formulaic contour sensitivity built through blind drawing.',
    wrongReasons: [
      'Modified contour strengthens landmark placement rather than abandoning proportion for decorative outlining.',
      'Expressive contour varies stroke pressure and edge softness rather than applying uniform mechanical weight.',
      'Careful interior plane contours model cheekbones and lids instead of reducing faces to flat stencils.',
    ],
  },

  // Topic 2.2 (4 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When building dark core shadow across a ceramic pitcher with dip-pen cross-hatching, why do master printmakers and draftsmen angle secondary stroke layers at 20 to 45 degrees instead of 90 degrees?',
    answer: 'Oblique diamond intersections wrap curving form smoothly without reading as flat wire mesh',
    distractors: [
      'Right-angle ink strokes dissolve rag sizing and bleed uncontrollably across dry paper',
      'Ninety-degree strokes cannot darken shadows because crossing lines cancel ink opacity',
      'Oblique strokes require half as much pen nib pressure and never need dipping in ink',
    ],
    rationale: 'Layering curved hatching at 20–45° oblique angles generates luminous diamond interstices that follow spherical curvature, whereas rigid 90° plaid grids flatten volume into screen-door texture.',
    wrongReasons: [
      'Ink bleeding stems from unsized paper or excess nib flood rather than stroke intersection angle.',
      'Ninety-degree lines still add ink pigment, but their stiff checkerboard geometry destroys organic volume.',
      'All dip-pen hatching requires periodic ink reloading regardless of whether strokes cross obliquely.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does stippling control smooth tonal gradations across a sunlit pear without smearing ink?',
    answer: 'Varying dot density and micro-spacing clusters marks tightly in shadow and sparsely in light',
    distractors: [
      'Dragging the pen sideways to leave broad smeared ribbons across highlight planes',
      'Using progressively wider carpenter pencils to buff graphite sheen over ink dots',
      'Applying white acrylic gesso over every stippled shadow to soften dark contrasts',
    ],
    rationale: 'Optical mixing fuses densely packed stipple dots into deep shadow tones and widely spaced pinpricks into airy bright transitions while keeping paper grain sparkling clean.',
    wrongReasons: [
      'Dragging sideways creates hatched or dry-brush streaks rather than controlled pointillist stipple marks.',
      'Buffing graphite over ink introduces waxy glare and alters medium purity instead of refining stipple density.',
      'Covering stippled shadows with opaque white gesso muddies ink crispness and ruins tonal graduation.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Which mark-making tactic best differentiates rough woolen drapery from a polished glass decanter in a single black-ink pen drawing?',
    answer: 'Pair broken multi-directional scumbling on the wool with crisp sparse hatching on the glass',
    distractors: [
      'Apply identical dense stippling evenly across both the wool folds and glass reflections',
      'Outline both objects in uniform thick marker lines and leave all interior surfaces blank',
      'Smear wet water over the entire ink drawing so every texture blurs identically',
    ],
    rationale: 'Matching mark vocabulary to material texture—tangled layered scumbling for matte fibrous wool versus razor-clean sparse strokes framing bright paper reflections on glass—conveys tactile truth instantly.',
    wrongReasons: [
      'Uniform stippling everywhere erases the crisp material contrast between soft wool and specular glass.',
      'Blank uniformly outlined silhouettes omit both fibrous surface weave and crisp glassy highlights.',
      'Washing water indiscriminately across soluble ink turns distinct material textures into uniform gray fog.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why does directional mark economy—leaving breathing slivers of untouched paper inside dark cross-hatched shadows—elevate pen-and-ink drawings over solid black marker fills?',
    answer: 'Micro-gaps let white ground shimmer through shadow planes, preserving airy optical depth',
    distractors: [
      'Solid black fills violate paper weight rules and automatically warp heavyweight bristol',
      'Leaving paper slivers reduces total ink drying time from ten hours to five seconds',
      'AP Drawing scorers count individual blank micro-gaps to compute final rubric scores',
    ],
    rationale: 'Tiny untouched paper interstices keep shadowed ink planes vibrating with reflected air and surface direction, preventing dark shadows from collapsing into dead opaque holes.',
    wrongReasons: [
      'Heavyweight bristol handles solid ink cleanly; luminous optical depth—not warping—drives hatched shadow economy.',
      'Standard drawing ink dries in minutes rather than ten hours regardless of microscopic spacing.',
      'Portfolio scoring evaluates holistic visual quality and mark synthesis rather than counting tiny gaps.',
    ],
  },

  // Topic 2.3 (4 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In an unshaded line drawing of overlapping wooden chairs, where should an artist press heaviest for crisp thick-dark line weight to maximize spatial push-pull?',
    answer: 'Along foreground chair legs, shadow undersides, and occlusion creases where joints meet',
    distractors: [
      'Along the farthest rear chair silhouette fading into sunlit background window glare',
      'Evenly around every single rung at identical pressure like a technical blueprint',
      'Exclusively along top edges directly facing bright overhead studio skylight beams',
    ],
    rationale: 'Thick dark lines advance optically and imply gravitational weight and shadow occlusion, whereas pale tapering hairlines push distant and sunlit top edges cleanly backward in space.',
    wrongReasons: [
      'Dark heavy contours on the farthest rear chair pull it forward and collapse foreground-background hierarchy.',
      'Uniform blueprint line weight flattens atmospheric recession and strips tactile responsiveness from the drawing.',
      'Heavy dark lines along brightly lit top edges contradict illumination and make sunlit surfaces look heavy.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What physical grip adjustment allows a draftsman using a sharpened charcoal pencil or bamboo reed pen to pivot seamlessly from razor-thin accents to velvety broad swells?',
    answer: 'Hold the tool overhand at a shallow angle, rolling smoothly between tip and beveled flank',
    distractors: [
      'Pinch the ferrule vertically like a ballpoint pen locked stiffly against the fingertips',
      'Tape two identical pencils together so every stroke prints a fixed double rail',
      'Rest the palm solidly on the charcoal surface and nudge marks using only thumb twitching',
    ],
    rationale: 'An overhand low-angle hold engages the whole arm and exposes both the crisp point and broad side edge, unlocking fluid calligraphic pressure shifts within one continuous stroke.',
    wrongReasons: [
      'A stiff upright tripod grip restricts pressure range and forces cramped wrist-only hatching.',
      'Taping two pencils together creates mechanical parallel tracks instead of responsive calligraphic modulation.',
      'Planting the palm directly on charcoal smears finished values and locks movement to tiny thumb spans.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When drawing a white porcelain teacup resting against bright sunlit linen, why does breaking the contour line into delicate implied gaps along the lit rim feel more lifelike than closing a continuous dark outline?',
    answer: 'Bright light dissolves edge contrast, letting the viewer’s eye complete the luminous rim',
    distractors: [
      'Porcelain glazes reflect zero light and disappear completely in real life',
      'Broken lines save pencil lead whenever drawing smooth elliptical ceramics',
      'Closed outlines are allowed exclusively in architectural two-point perspective studies',
    ],
    rationale: 'Opening a lost-and-found contour where bright cup meets bright linen mirrors optical glare, allowing perceptual closure to preserve sparkling lightness instead of trapping the rim in dark wire.',
    wrongReasons: [
      'Porcelain glazes reflect intense specular highlights, which is precisely why dark outlines contradict their brightness.',
      'Implied contour is an optical light strategy rather than a shortcut to conserve graphite lead.',
      'Both architectural and still-life drawings benefit from modulated line weight instead of rigid closed outlines.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A figure drawing feels oddly weightless even though anatomical proportions are accurate. How can targeted calligraphic line-weight edits anchor the seated model onto the wooden stool?',
    answer: 'Deepen broad charcoal accents beneath thighs, contact heels, and shadowed stool edges',
    distractors: [
      'Trace the entire top of the hair and lit shoulders with thick permanent black marker',
      'Erase all contact shadows beneath the heels so the shoes float cleanly on white paper',
      'Add light vertical hatching lines evenly across the empty background wall behind the stool',
    ],
    rationale: 'Concentrating heavy dark accents at gravity-bearing contact points and shadowed undersides anchors mass downward onto the stool while letting upper lit contours stay buoyant.',
    wrongReasons: [
      'Thick black marker along lit hair and shoulders pulls weight upward and flattens illumination logic.',
      'Removing heel contact shadows detaches the figure from the floor and worsens the floating illusion.',
      'Even background wall hatching adds gray tone without resolving the missing gravitational contact accents.',
    ],
  },

  // Topic 2.4 (4 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In a classic standing contrapposto figure pose with weight resting firmly on the right leg, how do the shoulder line and pelvic hip tilt align dynamically?',
    answer: 'They tilt in opposing counterbalanced diagonals to maintain spinal equilibrium over the weight foot',
    distractors: [
      'Both shoulder and hip axes slant steeply downward toward the exact same side',
      'Both shoulder and hip axes lock strictly horizontal at exact 90-degree angles to the floor',
      'The spine curves entirely behind the non-weight leg while the torso leans backward',
    ],
    rationale: 'When one hip hikes above the load-bearing leg, the ribcage and shoulder axis counter-tilt in the opposite direction, generating the lively S-curve rhythm and poised balance of contrapposto.',
    wrongReasons: [
      'Slanting shoulders and hips steeply to the same side destroys balance and makes the figure topple visually.',
      'Perfectly horizontal parallel axes depict stiff symmetrical attention rather than weight-shifted contrapposto.',
      'Gravity anchors the center of mass over the weight-bearing foot rather than behind the relaxed leg.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a 45-second life gesture drawing of a violinist mid-bow, where should the draftsman invest the opening ten seconds?',
    answer: 'Sweep the single rhythmic line of action through spine, tilted shoulders, and bow arc',
    distractors: [
      'Render crisp violin tuning pegs, chin-rest screws, and fingerboard strings first',
      'Measure exact eyelash spacing and nostril shadow widths before placing the torso',
      'Rule horizontal background floor tiles so the shoes align along a straight baseboard',
    ],
    rationale: 'Capturing the sweeping line of action and counter-tilted bow thrust first establishes kinetic force and unified posture, ensuring every later anatomical mark serves the motion.',
    wrongReasons: [
      'Starting with tiny tuning-peg details consumes the pose timer before the figure’s core energy appears.',
      'Micro-facial measurements belong to sustained portraits rather than 45-second kinetic gesture studies.',
      'Ruling background floor tiles distracts from internal muscular thrust and stiffens expressive flow.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does standing upright at a tilted easel and swinging charcoal strokes from the shoulder joint transform gestural rhythm compared to hunched notebook wrist drawing?',
    answer: 'Full-arm shoulder pivot generates sweeping fluid arcs and effortless distance stepping',
    distractors: [
      'Standing vertically prevents charcoal dust from adhering to cotton paper fibers',
      'Shoulder motion eliminates perspective foreshortening when observing seated models',
      'Easel clamps automatically straighten tilted head and hip axes during fast poses',
    ],
    rationale: 'Unlocking the shoulder and elbow expands arc radius across large sheets while allowing instant steps back to judge whole-figure balance and dynamic thrust.',
    wrongReasons: [
      'Charcoal adheres readily to upright paper tooth; only loose excess dust drops harmlessly downward.',
      'Foreshortening depends on sightline angle to the model rather than whether the artist sits or stands.',
      'Easel clamps hold paper flat but never correct observational posture judgments automatically.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A student’s 3-minute crowd gestures feel lively, yet their 8-hour finished graphite drawing of the same musicians looks frozen like mannequins. Which studio bridge preserves gestural vitality?',
    answer: 'Keep loose sweeping underdrawing arcs visible beneath selective crisp tonal anchors',
    distractors: [
      'Erase every preliminary construction mark completely before applying any shadow tone',
      'Trace stiff individual poses separately and paste them together into one grid',
      'Replace flowing graphite strokes with rigid ruler-drawn contour boundaries everywhere',
    ],
    rationale: 'Allowing subtle gestural search lines and directional rhythmic strokes to breathe beneath focal crispness marries long-pose structural finish with living kinetic momentum.',
    wrongReasons: [
      'Scrubbing away all gestural traces often drains spontaneity and invites timid, hyper-tight polishing.',
      'Assembling separately traced figures severs shared spatial rhythm and locks poses into isolated mannequins.',
      'Ruler-drawn boundaries purge organic energy and reinforce mechanical stiffness across the musicians.',
    ],
  },

  // Topic 2.5 (4 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In subtractive charcoal drawing, how does an artist build bright sculptural planes out of a sheet pre-toned to mid-dark value?',
    answer: 'Sculpt glowing light shapes by lifting charcoal with kneaded and beveled vinyl erasers',
    distractors: [
      'Paint thick layers of glossy house enamel across the entire toned background',
      'Leave the charcoal untouched and draw dark outlines solely with a dry bone folder',
      'Soak the toned sheet in cold tap water until all charcoal washes cleanly off',
    ],
    rationale: 'Subtractive drawing treats kneaded and vinyl erasers as positive light-drawing instruments—lifting broad halftones softly and carving razor-bright highlights directly out of the mid-dark charcoal veil.',
    wrongReasons: [
      'Coating the sheet in glossy enamel adds opaque paint instead of practicing reductive charcoal lifting.',
      'A bone folder indents paper without removing pigment to reveal luminous lifted light planes.',
      'Soaking charcoal sheets in water strips uncontrolled patches and warps fibers instead of modeling form.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which surface technique best creates crisp glowing birch-bark incisions over a dark oil-pastel forest underlayer?',
    answer: 'Sgraffito scratching through dark upper oil pastel with a stylus to expose bright under-color',
    distractors: [
      'Buffing pale vine charcoal gently over dry oil pastel using a cotton tissue',
      'Spraying three coats of transparent glossy acrylic medium over unworked pastel',
      'Diluting soft chalk pastel with distilled water and blotting it with newsprint',
    ],
    rationale: 'Sgraffito carves linear incisions directly through an opaque dark oil-pastel skin, exposing luminous lighter pastel layers underneath with unmistakable tactile relief.',
    wrongReasons: [
      'Dry vine charcoal slides off waxy oil pastel rather than incising crisp glowing bark lines.',
      'Transparent glossy spray seals existing color without carving bright exposed linear markings.',
      'Water-blotted chalk pastel creates soft washes rather than crisp incised oil-pastel sgraffito.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does contrasting thin transparent umber shadow washes with selective impasto ridges in sunlit highlights sharpen spatial presence in painterly drawings?',
    answer: 'Thin darks recede optically while thick light ridges catch real light and advance',
    distractors: [
      'Thin shadow washes dry completely invisible while impasto paint glows in total darkness',
      'Impasto ridges weigh less than washes and keep heavy cotton canvases from sagging',
      'Thick opaque shadows and glossy thin highlights are forbidden by oil chemistry rules',
    ],
    rationale: 'Traditional light-thick, dark-thin surface contrast pairs atmospheric receding shadow veils with physically projecting highlight strokes that catch raking light and pull focal planes forward.',
    wrongReasons: [
      'Transparent dark washes remain richly visible, and standard impasto oil or acrylic paint is not luminescent.',
      'Thick impasto actually adds physical paint weight rather than lightening canvas tension.',
      'Chemistry mandates fat-over-lean drying flexibility rather than banning thick shadows outright.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'After repeatedly erasing and reworking a portrait cheek on heavyweight cotton rag, subtle ghosted charcoal traces remain visible. When does preserving those faint pentimenti strengthen an AP Drawing piece?',
    answer: 'When subtle ghosted contours enrich atmospheric depth and attest to authentic studio searching',
    distractors: [
      'When harsh accidental smudges obscure the focal eye and smear across clean margins',
      'When paper fibers tear completely through into ragged holes across the cheekbone',
      'When bright white correction fluid is dabbed thickly over every charcoal smudge',
    ],
    rationale: 'Restrained pentimenti—faint historical traces of revised searching—lend emotional tremor, time-layered richness, and authentic hand-worked surface character valued in AP Drawing.',
    wrongReasons: [
      'Careless smudges clouding focal eyes or dirtying outer borders signal poor craft control rather than expressive history.',
      'Torn paper holes indicate overworked ground failure rather than purposeful tonal pentimenti.',
      'Opaque correction fluid clashes chalkily with charcoal grain and damages archival surface integrity.',
    ],
  },

  // ===================== UNIT 3: LIGHT, SHADE, FORM MODELING & SPATIAL ILLUSION (+20 ITEMS, 4/TOPIC) =====================
  // Topic 3.1 (4 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'On a standard 10-step value scale (1 = brightest paper white, 10 = deepest charcoal black), how many perceptual value intervals separate step 1 from step 10, and where sits middle gray?',
    answer: '9 equal tonal intervals with middle gray centered at step 5.5 (50% reflectance)',
    distractors: [
      '10 equal tonal intervals with middle gray centered at step 3.0 (30% reflectance)',
      '8 equal tonal intervals with middle gray centered at step 7.5 (75% reflectance)',
      '12 equal tonal intervals with middle gray centered at step 6.0 (60% reflectance)',
    ],
    rationale: 'Ten discrete steps span 10 minus 1 = 9 equal perceptual jumps (~11.1% span each), placing true perceptual midpoint half-way between steps 5 and 6 at 5.5.',
    wrongReasons: [
      'Counting ten steps yields nine intervals between them, and step 3.0 belongs clearly in the light high-key range.',
      'Eight intervals correspond to a 9-step scale, while step 7.5 falls deep inside the dark low-key range.',
      'Twelve intervals require a 13-step scale, and step 6.0 skews slightly darker than true midpoint 5.5.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Which tonal-key orchestration best evokes hushed misty dawn across snow-covered rooftops?',
    answer: 'A high-key range clustering values between steps 1 and 4 with sparse step-6 accents',
    distractors: [
      'Stark tenebrism locking 85% of the sheet into step-9 and step-10 compressed black',
      'Alternating equal stripes of pure white step 1 and solid black step 10 everywhere',
      'Compressing the entire snow scene exclusively between dark steps 7 and 9',
    ],
    rationale: 'A high-key palette anchored in luminous pale values (steps 1–4) punctuated by delicate mid-dark accents captures airy morning mist without crushing snowy delicacy.',
    wrongReasons: [
      'Tenebrism creates dramatic nocturnal spotlight contrast rather than luminous misty morning snow.',
      'High-contrast black-and-white zebra striping destroys gentle atmospheric light across winter roofs.',
      'Dark steps 7 through 9 establish a brooding low-key nocturne contradicting bright snowy dawn.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'In dramatic chiaroscuro candlelight drawing, why does grouping shadow shapes into one unified dark family read stronger than sculpting every fold inside the shadow at full contrast?',
    answer: 'Unified quiet shadows let the illuminated focal planes glow with commanding spatial clarity',
    distractors: [
      'Human eyes cannot perceive any reflected light inside darkened candlelit rooms',
      'Grouping shadows cuts total charcoal use in half so fixative is unnecessary',
      'Full contrast inside shadows is physically impossible using compressed charcoal sticks',
    ],
    rationale: 'Keeping shadow values tightly compressed in dark steps (7–10) prevents competing visual noise, making sunlit highlights and warm halftones pop with monumental Baroque-like luminosity.',
    wrongReasons: [
      'Subtle reflected light still exists inside shadows—it simply stays understated and grouped below halftone brightness.',
      'Unified deep shadows often require generous charcoal layering and still benefit from light fixative or glassine care.',
      'Compressed charcoal easily creates high contrast anywhere, so restraint inside shadows is an intentional optical choice.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'When squinting at a finished charcoal interior from ten feet away, every object merges into uniform medium step-5 gray. Which single intervention restores commanding tonal structure fastest?',
    answer: 'Deepen key shadows to steps 8–10 while lifting clean step 1–2 highlights',
    distractors: [
      'Sharpen tiny wood-grain cracks inside the mid-gray furniture using an H pencil',
      'Sprinkle pale gray stipple dots across the ceiling to match the midtone floor',
      'Outline every mid-gray chair leg with an identical thin 2B line from top to bottom',
    ],
    rationale: 'Expanding compressed midtones into distinct light (1–3) and dark (8–10) value families restores immediate 10-foot silhouette clarity and three-dimensional illumination.',
    wrongReasons: [
      'Adding microscopic wood-grain detail inside monotonous step-5 gray cannot rescue collapsed macro value hierarchy.',
      'Evening out the ceiling into matching mid-gray worsens tonal monotony instead of establishing focal contrast.',
      'Thin uniform outlines flatten midtone shapes into cartoons without creating authentic light-and-shadow modeling.',
    ],
  },

  // Topic 3.2 (4 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'On a matte sphere lit from upper left, the lit halftone registers at value 4 and the core shadow reaches value 9. Which value keeps reflected light along the lower-right shadow rim convincing?',
    answer: 'Value 7—visibly lighter than the value-9 core yet clearly darker than the value-4 halftone',
    distractors: [
      'Value 2—brighter than the lit halftone so the bottom edge sparkles like a spotlight',
      'Value 10—darker than the core shadow so the lower-right turn vanishes into black',
      'Value 4—matching the lit halftone identically so light and shadow merge into one tone',
    ],
    rationale: 'Reflected bounce light must stay strictly darker than the lit halftone (value 7 > value 4 on a 1 = light to 10 = dark scale) while subtly lifting away from the value-9 core so the shadow stays unified.',
    wrongReasons: [
      'Making reflected light value 2 breaks shadow unity and falsely invents a blinding secondary spotlight.',
      'Darkening the rim to value 10 removes bounce light completely and makes the turning sphere look flat.',
      'Matching value 4 erases the light-shadow terminator boundary and destroys convincing spherical roundness.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Where does the darkest ambient occlusion shadow concentrate on a still life of three stoneware apples resting closely on a linen cloth?',
    answer: 'Inside the tight light-starved contact crevices where apples touch the linen and each other',
    distractors: [
      'Along the outermost trailing tip of each apple’s long cast shadow across the tabletop',
      'Across the upward-facing crown directly beneath the bright overhead studio bulb',
      'Uniformly across the softly lit halftone curving between highlight and terminator',
    ],
    rationale: 'Ambient occlusion occurs where adjacent surfaces pinch tightly together, blocking both direct lamp rays and ambient bounce light to produce crisp, anchoring dark accents.',
    wrongReasons: [
      'Trailing cast-shadow tips grow softer and lighter as ambient room light diffuses around distant edges.',
      'The upward crown faces direct illumination, forming the brightest highlight and light-plane zone.',
      'Halftones receive oblique direct rays and register far brighter than pinched occlusion crevices.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'As a cast shadow stretches farther away from the base of a sunlit ceramic vase across a matte oak table, how should both its edge sharpness and internal darkness evolve?',
    answer: 'The edge softens progressively and the interior lightens slightly from ambient bounce light',
    distractors: [
      'The edge turns progressively razor-sharper and the interior deepens to solid step-10 black',
      'Both edge crispness and jet-black darkness remain mechanically constant to the far edge',
      'The cast shadow splits into bright white halos outlining the distant edge of the vase',
    ],
    rationale: 'Optical penumbra diffusion widens with distance from the occluding object, softening cast-shadow boundaries while ambient sky or room bounce subtly lifts far shadow values.',
    wrongReasons: [
      'Cast shadows are sharpest and darkest right at the vase base, never growing sharper or darker at far tips.',
      'Uniform razor-cut cutout shadows look pasted onto the table and destroy natural atmospheric realism.',
      'Real matte shadows darken table values rather than generating bright white halo borders.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why does the core shadow band along a curved plaster cylinder often shift slightly darker right at the terminator boundary before softening toward the reflected edge?',
    answer: 'That narrow plane faces perpendicular to direct rays while receiving minimal bounce light',
    distractors: [
      'Plaster pigment concentrates chemically along the middle vertical axis of every cylinder',
      'Direct light rays bend around behind cylinders and brighten the core exclusively',
      'Core shadows occur only on glossy metallic cylinders and never on matte plaster',
    ],
    rationale: 'Right where turning surface planes fall tangent to the light source, direct illumination drops to zero while floor or wall bounce angles have not yet illuminated the back edge—creating the dark core band.',
    wrongReasons: [
      'Uniform white plaster contains identical pigment everywhere; light geometry alone produces the dark core.',
      'Light travels in straight paths at studio scale, leaving the terminator unlit by direct rays.',
      'Matte plaster displays textbook soft core shadows even more clearly than complex mirror-like metal.',
    ],
  },

  // Topic 3.3 (4 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In linear perspective, a 12-foot streetlamp stands 20 feet from the viewer. When an identical 12-foot lamp stands 60 feet away down the straight avenue, how tall does it appear on the picture plane?',
    answer: 'One-third as tall because apparent linear height scales inversely with viewing distance',
    distractors: [
      'One-half as tall because distance tripled while eye level stayed fixed',
      'One-ninth as tall because apparent vertical height drops with distance squared',
      'Two-thirds as tall because linear perspective compresses only horizontal widths',
    ],
    rationale: 'By similar projection triangles (h′ = h × d1 / d2), tripling distance from 20 ft to 60 ft reduces apparent projected height to exactly 20/60 = 1/3 of the nearer lamp.',
    wrongReasons: [
      'Half height corresponds to doubling distance (40 ft), not tripling distance to 60 ft.',
      'Area scales inversely with distance squared (1/9), whereas one-dimensional height scales inversely with linear distance (1/3).',
      'Linear perspective foreshortens both vertical heights and horizontal widths proportionally toward the vanishing point.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'Drawing receding wooden fenceposts at equal real-world spacing in 1-point perspective, how does a draftsman locate Post 3 geometrically using Posts 1 and 2 without guessing?',
    answer: 'Draw a line from the top of Post 1 through the midpoint of Post 2 to hit the bottom rail',
    distractors: [
      'Measure the pixel gap between Posts 1 and 2 and repeat that identical gap rightward',
      'Connect the top of Post 1 horizontally across to the vanishing point to mark Post 3',
      'Bisect the height of Post 2 and drop a vertical line straight down from the horizon',
    ],
    rationale: 'Projecting a diagonal from the top of Post 1 through the perspective midpoint of Post 2 intersects the receding base rail at the exact harmonic depth of Post 3.',
    wrongReasons: [
      'Repeating identical constant paper gaps violates projective foreshortening and makes distant bays look stretched.',
      'Connecting the top of Post 1 to the vanishing point defines the top rail, not the horizontal position of Post 3.',
      'Dropping a vertical straight from the horizon locates no ground interval along the receding rail.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When drawing a tall stack of cylindrical soup cans sitting vertically on a table, how does the elliptical opening of each rim change as cans rise closer to the viewer’s horizon eye level?',
    answer: 'Each rim ellipse narrows steadily until a rim resting squarely on eye level reads as a flat line',
    distractors: [
      'Each rim ellipse widens into a fuller circle as it climbs closer to the horizon eye level',
      'Every can rim displays the exact same circular degree regardless of height relative to eye level',
      'Rims sitting below eye level show the metal bottom underside while upper rims show the top lid',
    ],
    rationale: 'Ellipse minor-axis openness scales with the sine of viewing tilt away from eye level (sin 0° = 0 on the horizon, opening progressively fuller above or below eye level).',
    wrongReasons: [
      'Ellipses flatten rather than widen as they approach eye level, opening widest far above or below horizon.',
      'Repeating identical ellipse degrees destroys vertical spatial realism across stacked cylindrical forms.',
      'Objects below eye level reveal their tops, whereas undersides become visible only above the horizon line.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'When an architectural drawing shows a skyscraper soaring overhead so vertical corners converge dramatically toward a third zenith vanishing point above the paper, what perspective system is active?',
    answer: 'Three-point worm’s-eye perspective looking sharply upward from a low viewer vantage',
    distractors: [
      'One-point frontal perspective with all wall faces parallel to the picture plane',
      'Isometric axonometric projection where all parallel edges never converge anywhere',
      'Three-point bird’s-eye perspective tilting downward toward a nadir vanishing point below',
    ],
    rationale: 'Tilting the gaze steeply upward tilts vertical edges away from the picture plane, creating a high zenith third vanishing point alongside two horizon vanishing points.',
    wrongReasons: [
      'One-point perspective keeps vertical corners strictly parallel and uses a single central horizon vanishing point.',
      'Isometric projection eliminates vanishing points altogether so receding edges remain strictly parallel.',
      'Bird’s-eye three-point perspective looks downward toward a low nadir vanishing point beneath the horizon.',
    ],
  },

  // Topic 3.4 (4 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A seated model’s 16-inch forearm points sharply toward the artist at a 60-degree angle off the picture plane. Approximately how long does that forearm project visually under foreshortening?',
    answer: '8.0 inches—half its true length because cosine of 60 degrees equals 0.50',
    distractors: [
      '16.0 inches—unchanged because bone length remains fixed regardless of viewing angle',
      '13.9 inches—roughly 87% of true length matching cosine of 30 degrees instead',
      '4.0 inches—one-quarter of true length because foreshortening halves twice',
    ],
    rationale: 'Orthographic projection scales apparent length by L × cos(θ); at θ = 60°, cos 60° = 0.50, compressing a 16-inch forearm cleanly to 8.0 inches on the picture plane.',
    wrongReasons: [
      'True anatomical bone length never shrinks physically, yet its apparent projected length compresses sharply toward the eye.',
      '87% (cos 30° ≈ 0.866) applies to a gentler 30-degree tilt rather than a steep 60-degree angle.',
      'Quartering to 4.0 inches corresponds roughly to a 75.5-degree extreme tilt rather than 60 degrees.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In classical academic figure sighting, a 72-inch heroic standing figure follows the 8-head canon. Where does the vertical midpoint (4 heads from crown) land anatomically?',
    answer: 'At the pubic symphysis, dividing the 9-inch head units equally into upper and lower halves',
    distractors: [
      'At the center of the kneecaps, placing six full head units above the legs',
      'At the base of the ribcage sternum, dividing the torso into two short quarters',
      'At the chin line, reserving seven full head units for shoulders and torso',
    ],
    rationale: 'In the 8-head canon (72 / 8 = 9.0 in per head), 4 heads down from the top of the cranium places the exact halfway landmark at the pubic symphysis, balancing torso and legs.',
    wrongReasons: [
      'Kneecaps fall closer to 6 heads from the crown rather than the exact 4-head vertical midpoint.',
      'The ribcage base aligns roughly 2.5 to 3 heads down near waist/elbow level, well above midpoint.',
      'The chin sits 1 head down from the crown, leaving 7 head units for the entire body below.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Using locked-arm comparative sighting on a frontal portrait head, what standard horizontal proportion anchors eye width and interocular spacing across the cheekbones?',
    answer: 'Five eye-widths across the frontal face with exactly one eye-width spacing between the eyes',
    distractors: [
      'Three eye-widths across the entire head with half an eye-width gap across the nose bridge',
      'Seven eye-widths across the frontal face with two full eye-widths separating the tear ducts',
      'Four eye-widths across the head placing the pupils directly on top of the outer ear rims',
    ],
    rationale: 'Classical cranial sighting divides frontal facial width into 5 equal eye-widths (outer temple margin + left eye + one-eye bridge gap + right eye + outer temple margin), while the eye-line bisects vertical skull height at 1/2.',
    wrongReasons: [
      'Three eye-widths exaggerates eye size into caricature and leaves zero cheek plane space toward the ears.',
      'Seven eye-widths shrinks the eyes unnaturally small and pushes them abnormally far apart.',
      'Four eye-widths crowds facial features off-axis and misplaces pupils onto the outer temporal boundary.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'While sighting a standing figure with elbow locked straight, an artist measures the model’s head as 2.5 cm along their wooden dowel and the torso from chin to hip joint as 7.5 cm. What comparative proportion must appear on paper regardless of final drawing size?',
    answer: 'The torso span must measure exactly 3.0 head units tall on the drawing sheet',
    distractors: [
      'The torso must be drawn literally 7.5 cm tall even on an 18-by-24-inch rag sheet',
      'The torso span must measure 2.0 head units because perspective shrinks vertical torsos',
      'The head must be enlarged to 7.5 cm so both measurements match identically',
    ],
    rationale: 'Comparative measurement transfers ratios rather than literal dowel centimeters: 7.5 cm / 2.5 cm = 3.0 head units scales accurately to any sheet size.',
    wrongReasons: [
      'Copying literal dowel centimeters locks drawings to tiny scale instead of scaling proportionally to 18-by-24 paper.',
      'Dividing 7.5 by 2.5 equals 3.0 rather than 2.0, so 2.0 heads would noticeably squat the torso.',
      'Making head and torso identical at 7.5 cm destroys observed anatomical ratio.',
    ],
  },

  // Topic 3.5 (4 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In a mountain valley landscape drawing, foreground boulders span the full value range from step 1 to step 10 (range = 9). If distant ridge lines compress into steps 4 through 7 (range = 3), by what percentage did tonal contrast drop?',
    answer: '66.7% contrast compression, pushing the distant ridge convincingly deep into hazy air',
    distractors: [
      '33.3% contrast compression, leaving distant boulders almost as stark as foreground rocks',
      '50.0% contrast compression, halving tonal steps from ten down to five exactly',
      '90.0% contrast compression, reducing the distant mountain ridge to one flat tone',
    ],
    rationale: 'Shrinking value span from 9 steps down to 3 steps removes 6 of 9 contrast steps (6 / 9 = 66.7%), enacting textbook atmospheric perspective that pushes distant forms backward cleanly.',
    wrongReasons: [
      '33.3% is the remaining contrast fraction (3/9), not the percentage reduction lost across distance.',
      '50.0% would retain 4.5 contrast steps rather than compressing cleanly to 3 steps (4 through 7).',
      '90.0% compression would leave under one single tonal step rather than three distinct atmospheric values.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How should an artist orchestrate hard, soft, and lost edges across a three-quarter charcoal portrait to steer viewer gaze effortlessly toward the near eye?',
    answer: 'Place crisp high-contrast edges at the near eyelid while letting shadow hair melt into lost edges',
    distractors: [
      'Outline every cheekbone, ear curl, collar seam, and hairline with identical razor-sharp contours',
      'Blur the focal near eye softly while sharpening the shirt collar buttons behind the neck',
      'Eliminate every crisp edge anywhere in the portrait so the entire face looks out of focus',
    ],
    rationale: 'Human vision snaps immediately to crisp high-contrast edges and glides peacefully across soft or lost shadow transitions, building natural focal hierarchy without artificial arrows.',
    wrongReasons: [
      'Equal razor-sharp edges everywhere create competing cutout contours that flatten depth and tire the eye.',
      'Sharpening collar buttons while blurring the near eye hijacks focal priority away from the portrait expression.',
      'Removing all crisp accents leaves the portrait adrift in blurry fog with no visual anchor.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When translating an 18-by-24-inch drawing layout using the rule of thirds, at which four coordinate intersections (width × height) do the primary compositional power points land?',
    answer: '(6, 8), (6, 16), (12, 8), and (12, 16) inches across the format',
    distractors: [
      '(9, 12) exclusively at the exact geometric center of the rectangular paper',
      '(4.5, 6), (4.5, 18), (13.5, 6), and (13.5, 18) inches along quarter lines',
      '(3, 4), (3, 20), (15, 4), and (15, 20) inches hugging the outer paper margins',
    ],
    rationale: 'Dividing 18 inches into thirds places vertical lines at 6 and 12 inches, and dividing 24 inches into thirds places horizontal lines at 8 and 16 inches, creating four asymmetric focal nodes.',
    wrongReasons: [
      '(9, 12) is the exact geometric dead-center point rather than off-center rule-of-thirds intersections.',
      '4.5, 13.5, 6, and 18 inches divide the sheet into fourths rather than thirds.',
      '3, 15, 4, and 20 inches divide the sheet into sixths, pushing subjects awkwardly tight against borders.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'Composing a horizontal 24-inch-wide cityscape using a golden-section primary axis (φ⁻¹ ≈ 0.618), roughly how far from the left border does the primary vertical focal division fall?',
    answer: '14.83 inches from the left edge (leaving 9.17 inches to the right margin)',
    distractors: [
      '12.00 inches from the left edge, bisecting the cityscape into symmetrical halves',
      '18.00 inches from the left edge, placing three-quarters of the scene to the left',
      '20.00 inches from the left edge, crowding the focal tower tightly against the frame',
    ],
    rationale: 'Multiplying 24 inches by φ⁻¹ ≈ 0.618034 yields 14.83 inches from one edge and 9.17 inches from the other, establishing classic harmonic asymmetry (14.83 / 9.17 ≈ 1.618).',
    wrongReasons: [
      '12.00 inches creates a static 50/50 bilateral split rather than dynamic golden-section proportion.',
      '18.00 inches represents a 3:1 quarter division rather than the 1.618 golden ratio.',
      '20.00 inches produces an extreme 5:1 border squeeze rather than golden-section balance.',
    ],
  },

  // ===================== UNIT 4: DRAWING MEDIA, GROUNDS & MATERIAL SYNTHESIS (+20 ITEMS, 4/TOPIC) =====================
  // Topic 4.1 (4 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Along the 20-grade standard European graphite continuum (9H down through H, F, HB, and B through 9B), how many grades softer is a 6B sketching pencil than an HB midpoint pencil?',
    answer: '6 full grades softer, containing higher graphite-to-clay ratio for darker velvety marks',
    distractors: [
      '3 full grades softer because F and H sit between HB and 6B on the dark side',
      '12 full grades softer because each B numeral represents two clay-binder jumps',
      '6 full grades harder, depositing crisp pale silver hairlines for drafting',
    ],
    rationale: 'Stepping sequentially from HB through 1B (B), 2B, 3B, 4B, 5B, to 6B moves exactly 6 grades toward higher graphite content and lower clay binder, yielding deeper dark values.',
    wrongReasons: [
      'F and H lie on the harder side of HB toward 9H rather than between HB and 6B.',
      'Each integer step on the B scale equals exactly one grade increment, not two.',
      'B grades denote blackness and softness, whereas H grades denote clay-rich hardness.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why do studio draftsmen often switch from 8B graphite to compressed charcoal when rendering velvet drapery or nocturnal skies meant to be photographed for AP digital submission?',
    answer: 'Compressed charcoal stays richly matte whereas heavy 8B graphite reflects shiny silver glare',
    distractors: [
      'Compressed charcoal cannot smudge once touched, eliminating any need for protective glassine',
      '8B graphite is water-soluble and vanishes immediately under humid studio lamps',
      'Compressed charcoal contains higher clay content than 4H drafting leads',
    ],
    rationale: 'Dense burnished graphite layers align flat carbon platelets that bounce specular glare into camera lenses, whereas matte compressed charcoal absorbs light for true velvety black reproduction.',
    wrongReasons: [
      'Compressed charcoal still smudges readily and requires careful glassine interleaving or workable fixative.',
      'Standard 8B graphite is hydrophobic rather than water-soluble and stays intact in studio humidity.',
      'Compressed charcoal mixes carbon soot with dark gum/wax binder rather than hard pale drafting clay.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When layering colored pencils on lightly toothy cotton drawing paper, why should an artist build multiple light translucent glazes before burnishing in the final pass?',
    answer: 'Early light layers preserve paper tooth to grip complex mixed hues before wax seals the grain',
    distractors: [
      'Heavy early burnishing dissolves paper cotton fibers into sticky gray pulp',
      'Colored pencil pigments stay invisible until rubbed with dry steel wool pads',
      'Pressing lightly prevents complimentary pigments from mixing optically on the page',
    ],
    rationale: 'Heavy early pressure crushes and waxes over paper tooth prematurely, blocking further pigment adhesion; patient light layering stacks luminous optical color mixes before selective final burnishing.',
    wrongReasons: [
      'Burnishing flattens paper tooth with wax or oil binder rather than dissolving cotton fibers into pulp.',
      'Colored pencils deposit vibrant visible pigment immediately without abrasive steel wool.',
      'Light directional layering actually enhances optical color mixing across open paper grain.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A student combines sanguine (red-brown) conté crayon, compressed black charcoal, and white chalk on warm buff toned paper (trois crayons technique). What tonal role does the untouched buff paper play?',
    answer: 'It supplies ready-made luminous midtones so black carves shadows and white lifts highlights',
    distractors: [
      'It functions strictly as the darkest step-10 core shadow across the entire portrait',
      'It forces the artist to cover 100% of the paper surface in opaque white chalk first',
      'It neutralizes sanguine warmth so the portrait reads as cool monochrome silverpoint',
    ],
    rationale: 'In classical trois crayons drawing, the mid-value toned ground carries the entire halftone family effortlessly, letting sanguine warm skin transitions while black anchors darks and white sparks highlights.',
    wrongReasons: [
      'Buff toned paper occupies middle value (around steps 4–5), far brighter than step-10 compressed black.',
      'Covering the whole sheet in opaque chalk wastes the optical shortcut of working on toned ground.',
      'Warm buff paper harmonizes with—rather than neutralizes—earthy red-brown sanguine chalk.',
    ],
  },

  // Topic 4.2 (4 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Preparing graded sumi ink washes in ceramic saucers, a student mixes 1 part ink with 7 parts water in Cup A and 1 part ink with 3 parts water in Cup B. How do their ink concentrations compare?',
    answer: 'Cup A is 12.5% ink and Cup B is 25% ink—exactly double the pigment strength',
    distractors: [
      'Cup A is 14.3% ink and Cup B is 33.3% ink—ignoring the ink part in total volume',
      'Cup A is 70% ink and Cup B is 30% ink—making Cup A darker than Cup B',
      'Both cups dry to identical value because sumi ink always settles to 50% opacity',
    ],
    rationale: 'Total dilution volume equals ink plus water: Cup A has 1 / (1 + 7) = 1/8 = 12.5% ink, whereas Cup B has 1 / (1 + 3) = 1/4 = 25.0% ink—delivering a clean 2× darker wash step.',
    wrongReasons: [
      'Dividing 1 by 7 or 1 by 3 forgets to add the 1 part of ink into the total mixture denominator.',
      'Higher water ratio dilutes pigment lighter, so 1:7 Cup A is paler—not darker—than 1:3 Cup B.',
      'Controlled dilution ratios produce predictable graded tonal steps from pale mist to deep ink black.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'If an artist plans to lay transparent watercolor glazes directly over intricate architectural linework without smearing the lines gray, which ink chemistry must they select first?',
    answer: 'Waterproof shellac- or acrylic-bound carbon India ink allowed to dry completely before washing',
    distractors: [
      'Water-soluble fountain-pen dye ink brushed immediately while still glossy wet',
      'Diluted walnut-husk water stain applied with a broad squirrel-hair mop brush',
      'Soft water-soluble graphite wash pencils sketched lightly over damp rag paper',
    ],
    rationale: 'Once dry, waterproof carbon India ink forms an insoluble film that stays razor-crisp beneath repeated transparent watercolor glazes without bleeding.',
    wrongReasons: [
      'Water-soluble dye inks re-wet instantly under watercolor brushes, muddying crisp architectural contours.',
      'Walnut-husk wash stays water-reactive and lifts softly into overlying watercolor glazes.',
      'Water-soluble graphite dissolves on contact with wet brushes by design, blurring line edges.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does opaque matte gouache expand drawing options compared to strictly transparent watercolor when working on mid-dark blue-gray toned cotton paper?',
    answer: 'High pigment load and chalky opacity let gouache lay crisp luminous light strokes over dark ground',
    distractors: [
      'Gouache turns permanently waterproof within ten seconds so lower layers never lift',
      'Gouache depends purely on white paper shining through because it contains zero opaque white',
      'Gouache requires turpentine solvent thinning and linseed oil medium to adhere to rag paper',
    ],
    rationale: 'Opaque matte gouache covers dark toned paper cleanly—allowing bright highlights, crisp calligraphic strokes, and painterly revisions directly on top of dark washes.',
    wrongReasons: [
      'Traditional gum-arabic gouache remains re-wettable with water, requiring gentle layering so lower layers stay put.',
      'Unlike transparent watercolor, gouache derives its opacity from dense pigment concentration and inert matte fillers.',
      'Gouache is water-thinned gum-arabic paint, never oil paint thinned with turpentine or linseed oil.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why does hand-carving a bamboo reed pen tip at an oblique chisel bevel produce richer expressive drawing character than a uniform 0.3 mm felt technical fineliner?',
    answer: 'Natural slit flex yields jagged dry-brush skips, bold swells, and hairline flicks in one stroke',
    distractors: [
      'Bamboo reeds store five times more ink inside internal plastic cartridges than fineliners',
      'Reed pens draw exclusively ruler-straight lines of constant 0.3 mm calibrated width',
      'Reed pens work only with dry charcoal powder and never accept liquid sumi ink',
    ],
    rationale: 'A split-nib bamboo reed responds instantaneously to wrist roll, dipping load, and paper tooth—producing living thick-thin strokes and textured dry-brush energy impossible with uniform technical tips.',
    wrongReasons: [
      'Reed pens are dip tools holding small ink reservoirs per dip rather than large plastic cartridges.',
      'Uniform constant calibrated line width characterizes technical fineliners, the exact opposite of expressive reeds.',
      'Bamboo reed pens are classic liquid-ink drawing tools prized in East Asian and Rembrandt-era wash studies.',
    ],
  },

  // Topic 4.3 (4 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In direct oil painting submitted for AP Drawing, why must an artist obey the fat-over-lean rule when building layered brushwork?',
    answer: 'Slower-drying flexible oil-rich upper skins prevent brittle cracking over leaner faster underlayers',
    distractors: [
      'Adding extra turpentine to top layers makes final highlights dry faster and brighter',
      'Lean solvent-heavy top glazes lock softer wet oil underneath permanently without wrinkling',
      'Fat-over-lean applies exclusively to water-based acrylics and never affects drying oils',
    ],
    rationale: 'Oil paint cures by oxidation; painting flexible higher-oil ("fat") passes over faster-curing solvent-thinned ("lean") underpaintings prevents rigid top films from splitting as lower layers shrink.',
    wrongReasons: [
      'Putting solvent-heavy lean paint on top of slow oily paint causes alligator cracking as the base shifts.',
      'Fast-drying lean skins over soft oily bases trap curing shrinkage and cause severe wrinkling or flaking.',
      'Fat-over-lean is specifically an oil-oxidation chemistry law; acrylics cure rapidly by water evaporation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does scumbling in oil or acrylic painting differ optically from transparent glazing across a figure’s shadowed shoulder?',
    answer: 'Scumbling drags thin broken semi-opaque light strokes over darks for cool atmospheric haze',
    distractors: [
      'Scumbling floods glossy transparent dark pigment evenly over bright white gesso grounds',
      'Scumbling scrapes all paint back to bare linen using a heated metal palette knife',
      'Scumbling mixes equal parts sand and PVA glue to build raised relief lettering',
    ],
    rationale: 'Scumbling skims sparse, broken semi-opaque light pigment over dry darker paint, optically scattering cool misty turbidity (the Tyndall effect) while letting underlying texture breathe through.',
    wrongReasons: [
      'Flooding transparent dark color over bright dry layers defines glazing rather than dry-brushed scumbling.',
      'Scraping wet paint down to raw linen is subtractive wiping rather than additive scumbling.',
      'Mixing sand and glue produces heavy aggregate paste rather than delicate optical scumbled veils.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'After finishing an alla prima oil study on paper primed with acrylic gesso, what studio safety protocol must govern the linseed-oil-soaked wiping rags?',
    answer: 'Submerge rags in a water-filled lidded metal safety can to prevent exothermic self-ignition',
    distractors: [
      'Stuff crumpled oily rags tightly inside a warm plastic trash bag under the sink',
      'Dry oil-soaked rags inside a warm classroom clothing dryer on medium heat',
      'Seal damp turpentine rags inside cardboard portfolio folders overnight to reuse tomorrow',
    ],
    rationale: 'Drying oils oxidize exothermically; bunched rags trap heat until spontaneous combustion occurs, so submerging them in a lidded water-filled metal safety can eliminates fire hazard.',
    wrongReasons: [
      'Bunching oily rags in an insulated plastic bin traps oxidation heat and creates a serious spontaneous fire hazard.',
      'Tumble-drying solvent or drying-oil rags accelerates ignition and risks catastrophic dryer fires.',
      'Packing oil-and-solvent rags inside cardboard boxes traps combustible vapors next to paper fuel.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Can an AP Drawing student paint oils onto heavy 300 gsm cotton watercolor paper for a physical Selected Work without risking acid rot or oil halo staining?',
    answer: 'Yes—seal the cotton rag first with two thin coats of acrylic gesso or archival PVA size',
    distractors: [
      'Yes—brush raw linseed oil directly onto unprimed rag so paper fibers absorb pigment deeply',
      'No—oil paint is strictly banned on cotton paper and allowed only on stretched wooden bars',
      'Yes—coat the paper front with ordinary household vegetable oil before applying tube colors',
    ],
    rationale: 'Sealing cotton paper with acrylic gesso or neutral PVA size blocks acidic linseed oil from embrittling cellulose fibers while creating a flat, lightweight surface ideal for mailing physical Selected Works.',
    wrongReasons: [
      'Raw linseed oil bleeds ugly halos and oxidizes unprimed paper fibers into brittle brown dust over time.',
      'Oil on properly primed heavy paper or thin panels is encouraged—especially since thick wooden stretchers are barred from physical Selected Works.',
      'Non-drying household vegetable oil stays permanently greasy, yellows badly, and ruins paint adhesion.',
    ],
  },

  // Topic 4.4 (4 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What physical feature of a hand-scratched copper or plexiglass drypoint plate produces its unmistakable soft, velvety black line quality when printed on damp rag paper?',
    answer: 'The raised ridge of displaced burr curled beside each groove traps extra rich intaglio ink',
    distractors: [
      'Acid bath corrosion widens carved grooves into smooth uniform flat-bottom troughs',
      'A rubber brayer inks solely the flat untouched top surface while grooves print stark white',
      'Thick wooden gouge cuts push embossed ridges outward without holding any black ink',
    ],
    rationale: 'Dragging a steel needle through copper or acrylic throws up a jagged metal or plastic burr along the furrow shoulder; wiping catches lush ink along that burr for drypoint’s velvety hallmark.',
    wrongReasons: [
      'Acid-bitten troughs describe chemical etching rather than mechanical needle-scratched drypoint burr.',
      'Inking flat top faces with a brayer describes relief printing (linocut/woodcut), opposite to intaglio wiping.',
      'Uninked embossed ridges create blind debossing rather than velvety black drypoint linework.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before carving bold handwritten street-sign letters into a linoleum relief block for a neighborhood drawing series, what orientation adjustment must the artist apply on the block?',
    answer: 'Carve every letter mirror-reversed horizontally so the transferred print reads cleanly left to right',
    distractors: [
      'Carve every letter reading normally left to right because relief ink transfers without flipping',
      'Carve letters upside down without horizontal reversal so vertical alignment stays upright',
      'Leave the letters uncarved as flat raised ink blocks while cutting only outer margins',
    ],
    rationale: 'Pressing inked block against paper flips the matrix horizontally like a mirror stamp, so reversing lettering during carving guarantees legible orientation in the finished edition.',
    wrongReasons: [
      'Direct block-to-paper contact always mirror-reverses the image, rendering unreversed text backward.',
      'Rotating upside down without mirroring still leaves text mirrored backward when read right-side up.',
      'Leaving solid rectangular blocks uncarved prints solid ink bars instead of legible letterforms.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does a painterly dark-field monotype pulled from an inked plexiglass plate bridge subtractive charcoal craft and printmaking?',
    answer: 'Wiping bright light shapes from solid rolled ink transfers soft tonal veils as a unique pull',
    distractors: [
      'Carving deep acid grooves into plexiglass allows printing 200 identical crisp editions',
      'Rolling thick concrete paste across plywood produces rigid sculptural relief tiles',
      'Scanning a charcoal sheet onto office copier paper creates an archival signed monotype',
    ],
    rationale: 'In dark-field monotype, rags, cotton swabs, and brushes subtract light from an evenly brayered plate—mirroring reductive charcoal drawing—before pressing a one-of-a-kind luminous impression (plus delicate ghost pull).',
    wrongReasons: [
      'Acid-etched plates yield multi-print intaglio editions rather than unique painterly wiped monotypes.',
      'Poured concrete tiles belong to 3-D sculpture rather than flat inked monotype drawing.',
      'Office laser copies reproduce existing drawings mechanically instead of pulling authentic hand-inked monotypes.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A student pulls a pale second "ghost" impression from a monotype plate and works directly back over it with compressed charcoal, white chalk, and dip-pen hatching. Why can this hybrid piece shine in AP Drawing?',
    answer: 'The soft atmospheric print base unites with responsive hand-drawn marks to heighten surface depth',
    distractors: [
      'Ghost prints are defective waste sheets that AP Drawing rubrics forbid touching with dry media',
      'Mixing charcoal over dry oil-based printing ink automatically violates Selected Works rules',
      'Adding pen hatching converts the unique hybrid print into a commercial graphic advertisement',
    ],
    rationale: 'Working back into a pale monotype ghost print layers delicate printed atmosphere under expressive linear and tonal marks, showcasing creative synthesis of materials, processes, and drawing issues.',
    wrongReasons: [
      'Ghost pulls are celebrated printmaking foundations for hand-worked chine-collé and mixed-media drawings.',
      'Dry charcoal and chalk over cured printmaking ink are completely permitted in AP Drawing portfolios.',
      'Expressive hand-drawn hatching deepens fine-art drawing craft rather than turning artwork into advertising.',
    ],
  },

  // Topic 4.5 (4 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Which metric paper weight matches traditional 140 lb cold-press watercolor cotton paper, and why is it favored for wet ink-and-wash drawing?',
    answer: '300 gsm—substantial enough to absorb wet washes with minimal cockling or tearing',
    distractors: [
      '90 gsm—thin translucent layout bond designed strictly for dry tracing exercises',
      '640 gsm—rigid 300 lb board that bends only when scored deeply with metal blades',
      '150 gsm—lightweight sketchbook cartridge that ripples heavily under heavy ink washes',
    ],
    rationale: 'Standard 140 lb imperial watercolor weight converts directly to 300 grams per square meter (140 × 2.143 ≈ 300 gsm), offering versatile strength and tooth for wash, ink, and dry layering.',
    wrongReasons: [
      '90 gsm is thin lightweight drawing/layout paper that buckles severely under wet ink washes.',
      '640 gsm corresponds to ultra-heavy 300 lb board rather than standard 140 lb cold-press paper.',
      '150 gsm (roughly 70–90 lb) is light sketching weight that cockles readily when wet.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'For an intense wet-on-wet ink-and-watercolor nightscape where the student refuses to stretch paper onto boards with gummed tape, which cotton sheet weight stays flattest natively?',
    answer: '300 lb (640 gsm) 100% cotton cold-press rag resisting buckling even under saturated puddles',
    distractors: [
      '50 lb (75 gsm) wood-pulp newsprint absorbing wet washes evenly without tearing',
      '90 lb (190 gsm) student-grade sulfite paper drying completely flat after soaking',
      '70 lb (105 gsm) hot-press vellum repelling all water smoothly with zero rippling',
    ],
    rationale: 'Heavy 300 lb cotton rag (~640 gsm) packs dense long cotton fibers and internal sizing that absorb heavy wet pools while remaining virtually flat without pre-stretching.',
    wrongReasons: [
      'Acidic 50 lb newsprint disintegrates rapidly when soaked and yellows within weeks.',
      '90 lb (190 gsm) paper ripples noticeably under wet-on-wet pools unless stretched firmly first.',
      'Lightweight 70 lb vellum buckles aggressively under wet watercolors and offers poor wet retention.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist finish detailed crow-quill dip-pen architectural ink work on smooth hot-press bristol rather than heavily textured rough watercolor paper?',
    answer: 'Hot-press smoothness lets the fine steel nib glide crisply without snagging fibers or splattering',
    distractors: [
      'Rough cotton paper repels waterproof ink completely and forces droplets to bead off',
      'Hot-press paper contains built-in acidic lignin that darkens ink lines automatically',
      'Rough paper dissolves steel nib points faster than dry mineral spirits',
    ],
    rationale: 'Pressed between heated cylinders, hot-press surfaces offer minimal tooth so pointed metal nibs trace razor-fine lines cleanly without catching fiber valleys and flicking accidental ink dots.',
    wrongReasons: [
      'Rough paper actually absorbs ink eagerly—the drawback is mechanical nib snagging and broken edge chatter.',
      'Archival hot-press cotton bristol is acid-free and lignin-free to prevent yellowing over decades.',
      'Paper fibers snag and flick ink rather than chemically dissolving hardened steel dip nibs.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'How should a student protect five finished vine-and-compressed charcoal drawings stacked together inside a storage portfolio while awaiting Selected Works shipping?',
    answer: 'Interleave sheets with smooth anti-static acid-free glassine rather than static plastic wrap',
    distractors: [
      'Wrap each charcoal sheet tightly in clingy household polyethylene plastic wrap',
      'Stack bare charcoal drawings face-to-face under heavy textbooks to compress dust flat',
      'Mist each sheet heavily with hairspray indoors until the paper surface turns glossy wet',
    ],
    rationale: 'Anti-static acid-free glassine prevents both electrostatic charcoal lift (caused by plastics) and acidic transfer yellowing, keeping matte velvety darks crisp until mounting.',
    wrongReasons: [
      'Static charge on plastic wrap pulls loose charcoal and soft pastel particles right off the drawing surface.',
      'Stacking bare drawings face-to-face transfers smears across every sheet and ruins bright highlights.',
      'Hairspray yellows, turns tacky, darkens values unevenly, and releases hazardous indoor aerosols.',
    ],
  },

  // ===================== UNIT 5: REVISION, DIAGNOSTICS & SELECTED WORKS CURATION (+20 ITEMS, 4/TOPIC) =====================
  // Topic 5.1 (4 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student mounts a 14-by-20-inch charcoal portrait on cotton rag inside a uniform 2-inch archival window mat on all four sides. Does the mounted piece meet the physical AP Drawing Selected Works size cap?',
    answer: 'Yes—adding 2 inches on every side totals exactly 18 by 24 inches (432 sq in), right at the limit',
    distractors: [
      'No—adding 2 inches to each dimension yields 16 by 22 inches, which is too small to submit',
      'No—the 18-by-24-inch limit measures only the artwork window and excludes outer mats',
      'No—adding 2 inches on all sides yields 20 by 26 inches, exceeding the flat envelope limit',
    ],
    rationale: 'A uniform 2-inch border adds 4 inches total to both height and width: 14 + 4 = 18 in and 20 + 4 = 24 in (18 × 24 = 432 sq in), fitting precisely inside the AP Drawing outer physical ceiling.',
    wrongReasons: [
      'Adding 2 inches on both opposite edges adds 4 inches per axis (18×24), and smaller pieces are completely welcome anyway.',
      'The 18-by-24-inch cap strictly includes all mats, mounting boards, and backing—not merely the image window.',
      '14 + 4 = 18 and 20 + 4 = 24, so the mounted assembly stays cleanly within 18 by 24 inches.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does the diagonal length of a maximum-size 18-by-24-inch AP Drawing Selected Work illustrate a classic right-triangle proportion useful when checking frame squareness?',
    answer: 'Its diagonal measures exactly 30 inches, verifying a square 3:4:5 rectangular corner',
    distractors: [
      'Its diagonal measures exactly 42 inches, matching the sum of height plus width',
      'Its diagonal measures exactly 24 inches, identical to the longer vertical edge',
      'Its diagonal measures exactly 36 inches, doubling the shorter horizontal sheet width',
    ],
    rationale: 'Because 18 = 6 × 3 and 24 = 6 × 4, the hypotenuse satisfies √(18² + 24²) = √(324 + 576) = √900 = 30 in (6 × 5), letting students confirm crisp 90° mat cuts.',
    wrongReasons: [
      '42 inches is the linear sum 18 + 24, which always exceeds the true diagonal hypotenuse of a rectangle.',
      'A rectangle’s diagonal is strictly longer than either side, so it cannot equal 24 inches.',
      '36 inches overestimates the diagonal by 6 inches and would indicate a severely skewed trapezoid.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student’s strongest oil painting measures 28 by 36 inches stretched on 1.5-inch wooden bars, while five other pieces are crisp drawings on paper measuring 16 by 20 inches. How should they place the 28-by-36 oil painting?',
    answer: 'Photograph it cleanly for the digital Sustained Investigation and curate 16-by-20 works for Selected Works',
    distractors: [
      'Fold the stretched 28-by-36 canvas in half so it squeezes into the 18-by-24 mailing sleeve',
      'Ship the rigid 28-by-36 wooden stretcher separately in a wooden crate beside the envelope',
      'Exclude the 28-by-36 oil painting completely from both portfolio sections despite its quality',
    ],
    rationale: 'Digital Sustained Investigation carries no 18-by-24 physical size cap, letting oversized canvases shine digitally while five flat works ≤ 18 × 24 inches ship safely for physical Selected Works.',
    wrongReasons: [
      'Folding stretched oil canvas cracks paint films irreparably and ruins structural presentation.',
      'Physical Selected Works forbid oversized crated stretchers, glass frames, and anything exceeding 18 by 24 inches.',
      'Oversized studio triumphs belong proudly inside the 15 digital Sustained Investigation slides.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Why must all five physical Selected Works in AP Drawing be completely dry, flat, and free of glass or heavy rigid mats before mailing to College Board readers?',
    answer: 'Flat dry mounting protects artworks in shared sleeves and allows direct unframed inspection',
    distractors: [
      'Readers scan every physical work through high-speed office sheet-fed document scanners',
      'Glass frames add extra reflections that automatically raise AP Drawing scores unfairly',
      'Wet oil paint is permitted only if wrapped tightly in dry newspaper pages before sealing',
    ],
    rationale: 'Readers inspect physical drawing surfaces directly under studio lights to evaluate genuine touch, tooth, and mark-making; glass breaks in transit and tacky paint destroys neighboring works.',
    wrongReasons: [
      'AP Drawing readers examine actual physical artworks directly by hand and eye—never via sheet-fed office scanners.',
      'Glass is banned for shattering hazards and glare obstruction, never because it boosts scores.',
      'Wet oil paint smears onto paper sleeves or newsprint and risks rejection or irreversible damage.',
    ],
  },

  // Topic 5.2 (4 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which studio pairing demonstrates authentic synthesis of materials, processes, and ideas for a piece exploring coastal erosion?',
    answer: 'Abrasive walnut ink washes scraped with driftwood splinters across rough cold-press rag',
    distractors: [
      'Glossy digital clip-art waves printed cleanly onto smooth commercial photo paper',
      'Uniform fine-tip ballpoint grid lines drawn mechanically with a plastic T-square',
      'Thick pink pastel clouds airbrushed smoothly with zero reference to shoreline texture',
    ],
    rationale: 'Choosing rough textured rag, organic walnut wash, and raw driftwood scraping lets the physical drawing gesture enact coastal abrasion, uniting medium, process, and concept seamlessly.',
    wrongReasons: [
      'Printed digital clip-art removes tactile hand craft and breaks conceptual alignment with raw coastal erosion.',
      'Mechanical T-square grids contradict turbulent natural weathering and show unaligned process choice.',
      'Smooth pink pastel clouds divorce material sensibility from gritty rocky erosion.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student draws delicate heirloom lace curtains using razor-fine white charcoal over dark toned blue paper, letting edges dissolve softly into room shadow. What makes this synthesis persuasive?',
    answer: 'Translucent pale linear marks on dark ground physically echo daylight filtering through thread',
    distractors: [
      'White charcoal costs more than graphite and signals higher material investment to scorers',
      'Dark blue paper hides anatomical drawing mistakes better than standard white bristol',
      'Heirloom lace automatically earns top complexity marks regardless of tonal control',
    ],
    rationale: 'Working light-over-dark mirrors how window radiance illuminates fine lace threads against a dim room, turning material polarity directly into expressive light illusion.',
    wrongReasons: [
      'AP Drawing scores conceptual and craft synthesis, never retail expense of studio supplies.',
      'Toned paper elevates tonal light orchestration rather than serving to conceal poor draftsmanship.',
      'Intricate subject matter impresses readers only when guided by disciplined edge control and value unity.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'In an AP Drawing Selected Works set of five pieces, why can five visually distinct subjects (a self-portrait, a kitchen sink, a crowded bus, gnarled boots, and an attic lamp) still earn top scores?',
    answer: 'Selected Works requires peak drawing craft and synthesis rather than one shared theme',
    distractors: [
      'Selected Works forbids repeating any subject already explored inside Sustained Investigation',
      'Readers grade Selected Works solely on subject variety across five mandatory genres',
      'Having unrelated subjects automatically waives written commentary on materials and ideas',
    ],
    rationale: 'Unlike the unified 15-image Sustained Investigation, the 5 physical Selected Works showcase peak mastery of drawing issues and material-process-idea synthesis whether drawn from the same series or five distinct subjects.',
    wrongReasons: [
      'Students may freely submit their strongest physical works from Sustained Investigation inside Selected Works too.',
      'There are no five mandatory genres; five works sharing one deep subject can also earn full scores.',
      'Every Selected Work still requires concise <=100-character Materials, Processes, and Ideas commentary.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why does deliberate restraint—leaving 30% of a warm toned paper breathing untouched around a hyper-detailed ink crow—often signal greater drawing mastery than filling every square inch?',
    answer: 'Controlled negative ground magnifies focal mark density and proves intentional compositional editing',
    distractors: [
      'Leaving paper blank proves the student ran out of ink before the classroom deadline',
      'AP Drawing rubrics penalize any drawing covering more than 70% of the sheet area',
      'Untouched paper margins prevent archival charcoal dust from smudging in transit',
    ],
    rationale: 'Purposeful negative space sharpens silhouette impact, balances dense calligraphic mark-making against quiet optical rest, and demonstrates confident editing discipline.',
    wrongReasons: [
      'Well-composed negative space reads as poised visual rhythm rather than unfinished haste.',
      'Full-bleed drawings covering 100% of the sheet also score at the top when value hierarchy holds firm.',
      'Archival glassine—not blank paper space—prevents charcoal smudging during transit.',
    ],
  },

  // Topic 5.3 (4 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Which visual quality most clearly separates an AP Drawing portfolio from an AP 2-D Art and Design portfolio when both students explore urban architecture?',
    answer: 'AP Drawing centers expressive mark-making, light modeling, surface touch, and spatial illusion',
    distractors: [
      'AP Drawing bans architectural photography, color paint, and urban exteriors completely',
      'AP 2-D Art and Design accepts exclusively three-dimensional cardboard scale models',
      'AP Drawing forbids submitting any physical artworks for the Selected Works section',
    ],
    rationale: 'While AP 2-D prioritizes flat surface design principles (typography, photography, pattern, graphic layout), AP Drawing evaluates active mark-making, line quality, light/shade, surface craft, and illusion of depth.',
    wrongReasons: [
      'Color painting and observed urban architecture belong firmly in AP Drawing whenever drawing craft leads.',
      'Cardboard architectural sculptures belong to AP 3-D Art and Design rather than AP 2-D.',
      'Both AP Drawing and AP 2-D submit 5 physical Selected Works (unlike AP 3-D’s digital-only Selected Works).',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student creates 15 crisp vector posters in Adobe Illustrator combining stock icons, bold sans-serif typography, and flat geometric stripes. Which AP portfolio matches this work best?',
    answer: 'AP 2-D Art and Design, because graphic layout and flat visual hierarchy lead over drawing touch',
    distractors: [
      'AP Drawing, because vector anchor points count as hand-drawn calligraphic cross-contour marks',
      'AP 3-D Art and Design, because poster edges fold into rectangular display stands',
      'Neither portfolio, because digital software tools are banned across all AP Art exams',
    ],
    rationale: 'Flat typographic poster composition organized around graphic balance and hierarchy exemplifies AP 2-D Art and Design rather than AP Drawing’s focus on expressive mark-making and light/surface modeling.',
    wrongReasons: [
      'Flat graphic icon posters lack the tactile mark-making, tonal modeling, and surface touch central to AP Drawing.',
      'Flat printed posters occupy two-dimensional picture planes rather than real volumetric three-dimensional space.',
      'Original digital art is permitted across AP Art portfolios when aligned with the right course’s visual issues.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Can an original tablet-drawn digital painting created stroke-by-stroke with custom pressure-sensitive charcoal and bristle brushes belong inside an AP Drawing Sustained Investigation?',
    answer: 'Yes—if original expressive brushwork, tonal modeling, and spatial illusion genuinely lead the piece',
    distractors: [
      'No—digital tablets are strictly disqualified from AP Drawing regardless of mark craft',
      'Yes—even if generated automatically by text-to-image AI prompts with light erasing',
      'Yes—and it may be mailed unprinted as a USB flash drive for physical Selected Works',
    ],
    rationale: 'Original digital drawing that foregrounds expressive pressure-sensitive mark-making, light modeling, and depth fits AP Drawing’s digital Sustained Investigation (and printed archival proofs may enter physical Selected Works).',
    wrongReasons: [
      'Original hand-drawn digital works are permitted in AP Drawing when authentic drawing issues drive every mark.',
      'College Board strictly prohibits AI-generated imagery across all AP Art and Design portfolios.',
      'Physical Selected Works require five tangible physical artworks on paper/substrate—never USB drives.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why do AP Drawing readers examine surface manipulation closely across the five physical Selected Works even though digital companion images were already uploaded?',
    answer: 'Actual paper tooth, drypoint burr, layered glazes, and charcoal velvet reveal craft cameras flatten',
    distractors: [
      'Digital companion uploads are deleted before scoring and never shown to readers',
      'Readers weigh every physical Selected Work on a gram scale to verify 300 gsm cotton',
      'Physical works exist solely to prove the student owns a postal mailing tube',
    ],
    rationale: 'Direct physical inspection exposes tactile nuances—impasto height, lifted chalk sheen, rag fiber grit, and velvety matte blacks—that backlit digital screens compress or glaze over.',
    wrongReasons: [
      'Digital companion images remain paired with written metadata in the portal alongside physical evaluation.',
      'Paper weight is chosen for craft integrity rather than weighed on a scale during portfolio scoring.',
      'Physical works must ship flat (never rolled in mailing tubes) so readers inspect intact flat surfaces.',
    ],
  },

  // Topic 5.4 (4 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'During a mid-project studio critique, why does viewing a portrait upside down or reflected inside a hand mirror immediately expose crooked eyes or leaning symmetry?',
    answer: 'Reversing orientation resets visual fatigue so perceptual biases stop hiding subtle tilts',
    distractors: [
      'Mirrors magnify charcoal smudges by 200% so stray eraser crumbs stand out clearly',
      'Turning paper upside down chemically brightens compressed charcoal values by two steps',
      'Vertical tilts disappear optically whenever portraits are viewed from straight ahead',
    ],
    rationale: 'Hours of upright work habituate the brain to small leaning asymmetries; flipping the image horizontally or inverting it refreshes visual judgment instantaneously.',
    wrongReasons: [
      'Flat mirrors reverse orientation without magnifying microscopic eraser crumbs by 200%.',
      'Rotating a sheet changes viewer perception alone and causes zero chemical change in charcoal darkness.',
      'Tilts actually remain present upright—visual familiarity simply numbs the artist from noticing them.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Converting a color pastel drawing into a temporary grayscale smartphone preview reveals that the bright red barn and surrounding green hillside merge into identical mid-gray. What revision fixes this?',
    answer: 'Darken the hillside foliage or brighten sunlit barn planes so value separates independently of hue',
    distractors: [
      'Switch the red barn to neon orange at the exact same mid-value brightness',
      'Increase digital phone saturation slider before submitting the portfolio upload',
      'Leave the values merged because red and green always separate strongly across a room',
    ],
    rationale: 'Equiluminant complementary colors vibrate restlessly and collapse at distance; separating their underlying light-versus-dark values guarantees crisp architectural readability even in grayscale.',
    wrongReasons: [
      'Swapping to another mid-value hue keeps both planes trapped at identical brightness and still collapses structure.',
      'Artificially cranking digital saturation misrepresents real pigment and cannot fix missing tonal contrast.',
      'Red and green at identical value blur into muddy gray from ten feet away without tonal separation.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which peer critique comment offers the most actionable diagnostic guidance for a student’s charcoal alleyway drawing?',
    answer: 'The distant doorway matches the foreground trash can in darkness, pulling the far alley forward.',
    distractors: [
      'This alleyway feels super cool and moody, so I would not change anything at all.',
      'You should erase the whole alleyway and draw cute puppies instead for happier energy.',
      'Your shadows are kind of messy and do not look professional enough for AP yet.',
    ],
    rationale: 'Pinpointing a specific optical cause-and-effect—excessive dark contrast on a distant doorway breaking atmospheric recession—gives the artist an immediate, concrete tonal revision target.',
    wrongReasons: [
      'Vague blanket praise fails to identify concrete visual issues that could strengthen spatial depth.',
      'Rejecting the student’s core inquiry subject ignores their goals instead of diagnosing drawing craft.',
      'Blunt unfocused criticism labels work "messy" without diagnosing which marks, values, or edges misfire.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Before calling a 15-hour still-life drawing complete, a student steps back twelve feet and squints until details dissolve. What specific weakness is the 12-foot squint check uniquely designed to catch?',
    answer: 'Fragmented spotted values lacking a unified light-dark compositional pathway to the focal point',
    distractors: [
      'Microscopic pencil-tip tooth scratches visible only under a jeweler’s loupe',
      'Whether the cotton rag watermark faces upright in the lower-left sheet margin',
      'Exact character count totals inside the 100-character digital Materials field',
    ],
    rationale: 'Distance plus squinting strips away hypnotic micro-detail, exposing immediately whether large dark and light value shapes interlock cleanly to guide the eye into the center of interest.',
    wrongReasons: [
      'Microscopic surface grain vanishes at twelve feet; squint audits test macro compositional readability.',
      'Watermarks sit invisibly inside paper structure and play zero role in 12-foot visual value audits.',
      'Metadata character lengths are audited in the digital portal rather than across the studio floor.',
    ],
  },

  // Topic 5.5 (4 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What strict per-work character limit applies individually to the Materials, Processes, and Selected Works Ideas text fields in AP Drawing portfolio metadata?',
    answer: '100 characters maximum (including spaces) per individual metadata box',
    distractors: [
      '1,200 characters maximum per individual Materials, Processes, and Ideas box',
      '100 words maximum per box, allowing roughly 600 characters of narrative prose',
      '50 characters combined across all three metadata fields on each artwork',
    ],
    rationale: 'Each individual artwork’s Materials, Processes, and Selected Works Ideas metadata box allows up to 100 characters including spaces, rewarding concise noun-and-verb studio precision.',
    wrongReasons: [
      '1,200 characters is the overall Sustained Investigation written-evidence total, not the per-work metadata cap.',
      'The portal counts individual characters—not full words—capping each box strictly at 100 characters.',
      'Each field receives its own 100-character budget rather than squeezing all three into 50 combined characters.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which pair of entries cleanly distinguishes the Materials box (<=100 chars) from the Processes box (<=100 chars) for a mixed-media portrait?',
    answer: 'Materials: "Vine/compressed charcoal, walnut ink on 300 gsm rag." | Processes: "Toned wash, lifted highlights, hatched core."',
    distractors: [
      'Materials: "I sketched lightly and erased highlights carefully." | Processes: "Charcoal sticks, brush, cotton paper."',
      'Materials: "Art supplies from school closet." | Processes: "Worked really hard for two whole weeks."',
      'Materials: "Portrait about feeling lonely at dusk." | Processes: "Trying to express deep sadness visually."',
    ],
    rationale: 'Materials names concrete physical nouns (charcoal, walnut ink, 300 gsm rag), while Processes names active studio verbs (toned wash, lifted highlights, hatched core)—fitting crisply under 100 characters each.',
    wrongReasons: [
      'Swapping actions into Materials and physical nouns into Processes reverses the two metadata fields.',
      'Vague remarks like "school closet supplies" and "worked hard" omit genuine craft and material specificity.',
      'Emotional summaries belong inside the Ideas field rather than replacing concrete Materials and Processes.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How should a student record the Height × Width dimensions of a portrait-oriented 20-inch-tall, 14-inch-wide charcoal drawing mounted inside an 18-by-24-inch mat for physical Selected Works?',
    answer: 'Enter 24 inches Height by 18 inches Width (total mounted size, vertical orientation first)',
    distractors: [
      'Enter 18 inches Height by 24 inches Width because smaller numbers always go first',
      'Enter 20 inches Height by 14 inches Width and ignore the surrounding mat borders completely',
      'Enter 432 square inches in a single field without separating height and width values',
    ],
    rationale: 'Standard AP art dimensions list Height first, then Width in inches—and for physical Selected Works, recording full mounted height (24 in) by width (18 in) confirms compliance with the 18×24 physical ceiling.',
    wrongReasons: [
      'Height always precedes width regardless of which number is smaller; 18×24 describes a horizontal landscape work.',
      'Omitting mat dimensions conceals the true mounted outer size evaluated against the 18×24 physical limit.',
      'The portal requires distinct Height and Width numeric fields rather than combined square-inch area.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Which concise <=100-character Selected Works Ideas statement best articulates conceptual and visual intent for a chiaroscuro drawing of worn ballet pointe shoes?',
    answer: 'Stark core shadows and abraded satin marks contrast stage grace with unseen physical strain.',
    distractors: [
      'Pointe shoes drawn with 6B charcoal pencil and kneaded eraser on heavyweight toned cotton paper.',
      'I danced ballet since age four and wanted to draw my favorite pair of pink ribbon shoes nicely.',
      'This drawing demonstrates high value contrast, rule of thirds, and clean physical mat mounting.',
    ],
    rationale: 'At 92 characters, linking specific drawing cues (stark core shadows, abraded marks) directly to the underlying thematic tension (grace versus physical strain) nails the Ideas rubric crisply.',
    wrongReasons: [
      'Listing 6B charcoal, erasers, and cotton paper duplicates the Materials field without explaining conceptual ideas.',
      'Brief personal autobiography misses how visual drawing decisions communicate deeper meaning.',
      'Listing checklist terms like rule of thirds and mat mounting describes technical mechanics rather than artistic ideas.',
    ],
  },
];

module.exports = { DRAWING_ITEMS_WAVE12 };

#!/usr/bin/env node
'use strict';

// 80 original, text-accessible AP Drawing items for Units 1 & 2
// (Unit 1: 40 items across Topics 1.1-1.5, 8/topic; Unit 2: 40 items across Topics 2.1-2.5, 8/topic).

const DRAWING_ITEMS_U1_U2 = [
  // ===================== UNIT 1: DRAWING SUSTAINED INVESTIGATION (40 ITEMS) =====================
  // Topic 1.1 (8 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In an AP Drawing portfolio, what weight and how many digital images belong to the Sustained Investigation section?',
    answer: '60% of the score across 15 digital images',
    distractors: [
      '40% of the score across 5 digital images',
      '50% of the score across 10 digital images',
      '75% of the score across 20 digital images',
    ],
    rationale: 'The AP Drawing Sustained Investigation accounts for 60% of the overall portfolio score and consists of 15 digital images documenting sustained drawing inquiry, experimentation, and revision.',
    wrongReasons: [
      '40% across 5 physical works describes the AP Drawing Selected Works section rather than Sustained Investigation.',
      'Sustained Investigation uses 15 digital images weighted at 60%, never 10 images weighted at 50%.',
      'AP Drawing portfolios do not submit 20 Sustained Investigation images or weight that section at 75%.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which guiding question best launches an inquiry-driven AP Drawing Sustained Investigation focused on neighborhood storefronts at dusk?',
    answer: 'How can shifting between dry-brush ink and erased charcoal evoke quiet twilight isolation?',
    distractors: [
      'Can I trace fifteen clear online photographs of famous European cafes using one 2B pencil?',
      'Which street signs have the brightest commercial logos to recreate neatly as flat vectors?',
      'How many brick buildings can I copy identically from one sidewalk corner in plain outline?',
    ],
    rationale: 'Linking an atmospheric personal observation (twilight storefronts) explicitly to manipulable drawing issues (dry-brush ink versus erased charcoal) fuels genuine visual experimentation across 15 works.',
    wrongReasons: [
      'Tracing online cafe photographs violates originality policy and replaces studio inquiry with passive copying.',
      'Recreating commercial logos as flat vector graphics addresses AP 2-D graphic layout rather than AP Drawing issues.',
      'Repeating identical brick outlines from one corner shows uniform habit rather than open-ended drawing revision.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Are oil paintings, acrylic paintings, watercolors, and drypoint prints eligible for an AP Drawing Sustained Investigation?',
    answer: 'Yes, whenever mark-making, light, surface, and spatial illusion lead the work',
    distractors: [
      'No, AP Drawing permits strictly black-and-white graphite and charcoal on white paper',
      'No, paint media are allowed exclusively inside AP 3-D sculpture portfolios',
      'Yes, but only if every painting is converted to grayscale before uploading',
    ],
    rationale: 'AP Drawing evaluates drawing issues—mark-making, line quality, light and shade, surface manipulation, and rendering of form—across dry media, wet inks, paint, printmaking, and hybrid grounds.',
    wrongReasons: [
      'AP Drawing embraces rich color, paint, pastel, wash, and printmaking rather than limiting students to monochrome pencil.',
      'AP 3-D focuses on physical sculptural space, whereas expressive painterly brushwork belongs squarely in AP Drawing.',
      'Full-color oil, watercolor, and pastel drawings should be submitted in authentic color without grayscale stripping.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does a student portfolio containing 15 unrelated class assignments (a shoe contour, a magazine collage, a random portrait, an abstract splatter) score lower in Sustained Investigation?',
    answer: 'It lacks a unifying drawing inquiry showing how experimentation drives iterative growth',
    distractors: [
      'AP Drawing forbids including any still-life shoes or portraits inside portfolios',
      'Mixing graphite and wet ink within one 15-image Sustained Investigation is prohibited',
      'Readers require every single image to depict the exact same model from the same chair',
    ],
    rationale: 'Sustained Investigation requires visible continuity showing how an open inquiry steers successive choices in mark, lighting, surface, and composition across all 15 slots.',
    wrongReasons: [
      'Shoes and portraits can anchor extraordinary portfolios when unified by a deliberate conceptual and drawing inquiry.',
      'Thoughtful progression from graphite to ink, charcoal, or paint strengthens experimentation when guided by inquiry.',
      'Cohesion comes from evolving visual inquiry rather than repeating one rigid chair pose fifteen times.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Midway through an investigation of generational hands at work, a student pivots from graphite on smooth bristol to sanguine conté and white chalk on toned rag paper. When is this pivot most persuasive?',
    answer: 'When visual progression shows the toned ground deepened light modeling and tactile warmth',
    distractors: [
      'When the student deletes all earlier graphite images so no media change appears',
      'When the switch happens randomly only because the studio ran out of white paper',
      'When the student stops drawing hands and submits five unedited smartphone selfies',
    ],
    rationale: 'Purposeful media pivots rooted in visual discoveries—like adopting toned paper to unlock glowing chalk highlights and richer skin warmth—exemplify authentic inquiry-driven revision.',
    wrongReasons: [
      'Erasing earlier graphite images conceals the visual journey showing how experimentation sparked the toned-ground breakthrough.',
      'Arbitrary supply accidents without intentional drawing purpose fail to demonstrate inquiry-guided synthesis.',
      'Switching to unedited smartphone selfies abandons both the guiding inquiry and AP Drawing craft issues.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Can an AP Drawing Sustained Investigation dedicate 2 to 4 of its 15 digital image slots to sketchbook studies, value thumbnails, or media-ground tests?',
    answer: 'Yes; crisp process spreads supply direct visual proof of experimentation and revision',
    distractors: [
      'No; every single slot must contain a finished 18×24 inch exhibition painting',
      'No; sketchbook images are allowed strictly inside AP 3-D Art and Design',
      'Yes; students should fill all 15 slots exclusively with rough two-minute doodles',
    ],
    rationale: 'Pairing 2-4 uncluttered, legible sketchbook/thumbnail process spreads with 11-13 resolved works visually demonstrates how studio inquiry, risk-taking, and revision unfold.',
    wrongReasons: [
      'AP Drawing explicitly welcomes selected process images and detail shots alongside resolved drawings within the 15 slots.',
      'Process documentation is equally valuable in AP Drawing, AP 2-D, and AP 3-D Sustained Investigations.',
      'Filling all 15 slots purely with rough doodles would lack resolved craftsmanship and mature M-P-I synthesis.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Two students investigate insomnia. Artist A draws 15 identical centered eyeballs in smooth graphite; Artist B progresses from anxious gestural vine-charcoal bedrooms to stark chiaroscuro lamp studies with scratched sgraffito glare. Why does Artist B excel?',
    answer: 'Artist B avoids cliché symbols and evolves lighting, space, and mark quality iteratively',
    distractors: [
      'Artist B avoids graphite completely, which is disallowed in AP Drawing portfolios',
      'Artist B draws bedrooms, which always earn higher rubric scores than human eyes',
      'Artist B skips showing any early process sketches to hide experimentation',
    ],
    rationale: 'Artist B translates psychological restlessness directly into original visual storytelling—varying room depth, dramatic lamp light, and urgent mark-making rather than repeating a trite eyeball trope.',
    wrongReasons: [
      'Graphite is a classic eligible AP Drawing medium when pushed beyond repetitive visual clichés.',
      'No subject guarantees higher marks; Artist B excels through creative compositional evolution and drawing craft.',
      'Showing thoughtful progression from gestural studies to chiaroscuro synthesis is precisely what strengthens the series.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'An AP Drawing student wants to explore botanical decay through 15 works. Which progression best balances series unity with bold drawing experimentation?',
    answer: 'Vary scale, lighting key, and dry-to-wet media while keeping expressive cross-contour focus',
    distractors: [
      'Keep identical 9×12 paper, identical center lighting, and identical 2B pencil across all 15',
      'Switch to completely unrelated subjects every two drawings (cars, clouds, sneakers, cats)',
      'Trace the exact same pressed autumn leaf fifteen times in fifteen different marker colors',
    ],
    rationale: 'Maintaining a recognizable drawing focus (organic cross-contour and decay observation) while pushing scale, lighting drama, paper tooth, and dry-to-wet layering yields rich cohesion and growth.',
    wrongReasons: [
      'Locking size, lighting, and pencil grade rigidly across 15 images stalls experimentation and revision.',
      'Jumping randomly across unrelated subjects breaks Sustained Investigation continuity completely.',
      'Tracing one leaf outline repeatedly in different markers demonstrates formulaic variation rather than real drawing inquiry.',
    ],
  },

  // Topic 1.2 (8 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the core compositional function of sketching three to four small 3-value thumbnails before beginning an 18×24 inch charcoal drawing?',
    answer: 'Testing dark-mid-light pattern, asymmetric cropping, and focal path rapidly',
    distractors: [
      'Finishing microscopic texture details like individual hairs before mapping big shapes',
      'Replacing the need for direct life observation or original lighting setups',
      'Proving the artist can draw tiny objects cleanly without using erasers',
    ],
    rationale: 'Reducing a scene to 3 simple values (dark, mid, light) inside 2-inch frames exposes balanced negative space, strong cropping, and clear focal contrast in minutes.',
    wrongReasons: [
      'Thumbnails deliberately suppress micro-detail so large tonal design and compositional flow stay crystal clear.',
      'Thumbnails organize direct observation and original lighting rather than replacing observational study.',
      'Small thumbnails exist for quick compositional decision-making, not miniature neatness without erasers.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student\'s sketchbook spread shows four 2-inch ink thumbnails comparing eye-level vs. high-angle cropping of a kitchen table, annotated with brief arrows noting light direction. How can this spread best serve the portfolio?',
    answer: 'Include it cleanly as one early Sustained Investigation process image ahead of the final work',
    distractors: [
      'Cut each 2-inch thumbnail apart and submit them across four separate portfolio slots',
      'Hide the sketchbook permanently because unfinished arrows look messy to readers',
      'Mail the whole spiral sketchbook physically as one of the five Selected Works',
    ],
    rationale: 'A sharp, well-lit photograph of an annotated thumbnail-and-study spread right before the finished piece proves deliberate compositional experimentation in one efficient image slot.',
    wrongReasons: [
      'Spending four separate slots on tiny 2-inch thumbnails wastes valuable space needed for resolved drawings.',
      'Thoughtful, legible studio notes and directional arrows provide compelling authentic proof of inquiry thinking.',
      'Selected Works requires five individual flat artworks <=18×24 inches, not an entire bulky spiral notebook.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During sketchbook development, a student tries three surface grounds for a nocturnal street study—smooth white bristol, rough watercolor rag, and mid-gray toned paper—recording how each grips charcoal and chalk. What rubric strength does this demonstrate?',
    answer: 'Deliberate material experimentation guiding informed ground selection for subsequent works',
    distractors: [
      'Confusion about basic art supplies indicating lack of portfolio preparation',
      'Unnecessary delay because all drawing papers behave identically under charcoal',
      'Evidence that the student prefers 2-D digital collage over physical drawing',
    ],
    rationale: 'Testing multiple paper teeth and tonal values side by side shows proactive material-process inquiry, directly informing why the chosen ground unlocks the final series.',
    wrongReasons: [
      'Controlled side-by-side ground trials represent sophisticated atelier practice rather than confusion.',
      'Hot-press bristol, rough cotton rag, and toned paper respond radically differently to dry charcoal and chalk.',
      'Physical testing of paper tooth and pigment grip is classic hands-on AP Drawing craft.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why should compositional thumbnails keep the exact same height-to-width aspect ratio (e.g., 3:4 for an 18×24 inch sheet) as the planned final drawing?',
    answer: 'Matched aspect ratios ensure diagonal lines, crops, and negative shapes translate accurately',
    distractors: [
      'Square thumbnails always distort into wide panoramic rectangles automatically when enlarged',
      'College Board software rejects vertical 18×24 drawings unless planned in narrow strips',
      'Aspect ratio has zero impact on where focal points land inside a picture frame',
    ],
    rationale: 'Planning a 3:4 final sheet inside 3:4 miniature boxes ensures balanced edge crops, eye-path diagonals, and breathing room transfer seamlessly without awkward empty margins.',
    wrongReasons: [
      'Enlarging a square thumbnail onto an 18×24 rectangle forces awkward stretching or uncomposed extra strips.',
      'Both vertical and horizontal proportions are completely welcome in AP Drawing portfolios.',
      'Frame proportions govern diagonal energy, tension at borders, and focal placement fundamentally.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A portrait student notices their first three drawings all place the sitter\'s head dead-center looking straight ahead with huge empty margins. Which thumbnail revision breaks this static habit immediately?',
    answer: 'Explore off-center rule-of-thirds placement, dramatic close cropping, and diagonal gaze paths',
    distractors: [
      'Shrink the centered head even smaller so more blank white border surrounds the face',
      'Draw a thick decorative geometric border frame around the exact same centered pose',
      'Switch to copying a front-facing school yearbook photo identically for Works 4-6',
    ],
    rationale: 'Shifting off-center, cropping boldly across the edge of the frame, and activating surrounding environment or directional gaze instantly energizes pictorial space and negative shapes.',
    wrongReasons: [
      'Shrinking a centered head leaves even more dead inactive background void around the figure.',
      'Adding a decorative border does not fix static centered composition or passive negative space.',
      'Copying a standard front-facing yearbook photo reinforces flat static framing and undermines originality.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'When photographing a two-page sketchbook process spread for Sustained Investigation Image 3, which studio setup keeps the slide portfolio-ready?',
    answer: 'Flatten pages evenly, light uniformly at 45° with zero glare, and crop cleanly to the spread',
    distractors: [
      'Shoot at a steep tilted angle with phone shadow falling across the thumbnail drawings',
      'Leave pencils, coffee mugs, and cluttered desk papers framing all four edges',
      'Turn up digital contrast until delicate mid-tone pencil lines vanish into stark black-and-white',
    ],
    rationale: 'Clean, flat, evenly illuminated documentation free of shadows, desk clutter, and harsh filter distortion lets readers appreciate delicate sketchbook drawing craft immediately.',
    wrongReasons: [
      'Steep perspective tilt and cast phone shadows warp proportions and obscure delicate graphite values.',
      'Cluttered desks and coffee mugs distract readers away from visual drawing evidence.',
      'Excessive contrast boosts blow out subtle tonal gradations and destroy genuine drawing subtlety.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How do quick 2-minute compositional "notan" (strict 2-value black-and-white shape) studies help a drawing student improve dramatic chiaroscuro?',
    answer: 'They verify whether light and dark masses interlock strongly before adding subtle halftones',
    distractors: [
      'They eliminate all mid-tone values from every finished charcoal portrait permanently',
      'They replace the need to observe perspective vanishing points in room interiors',
      'They work only for abstract geometric posters and fail on observational still lifes',
    ],
    rationale: 'Japanese notan massing forces clarity at the binary dark-vs-light foundation; if a composition reads powerfully in pure two-value shapes, subtle halftones and details will sing effortlessly on top.',
    wrongReasons: [
      'Notan guides foundational dark-light grouping—artists still build nuanced halftones on top during final rendering.',
      'Two-value massing complements linear perspective rather than replacing geometric sighting.',
      'Master realist still-life and portrait draftsmen use notan constantly to lock luminous chiaroscuro.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What distinguishes a productive iterative revision between Drawing #4 and Drawing #5 in a series?',
    answer: 'Deliberately altering lighting angle, ground tooth, or mark density to test a new visual hypothesis',
    distractors: [
      'Tracing Drawing #4 onto fresh paper unchanged to erase one tiny corner smudge',
      'Abandoning drawing completely to submit a purchased ceramic bowl in slot #5',
      'Repeating the exact same composition, medium, and flat lighting with zero changes',
    ],
    rationale: 'Meaningful revision acts on what earlier pieces revealed—pushing value contrast deeper, changing viewpoint, or testing a rougher paper surface to advance the inquiry.',
    wrongReasons: [
      'Mechanically tracing an earlier drawing merely to clean one smudge shows minimal creative experimentation.',
      'Submitting a store-bought ceramic bowl breaks both AP Drawing focus and student authorship.',
      'Repeating identical lighting, marks, and layout without change demonstrates habit rather than revision.',
    ],
  },

  // Topic 1.3 (8 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the maximum combined character allowance (including spaces) for AP Drawing Sustained Investigation written evidence?',
    answer: '1,200 characters total across the written evidence prompts',
    distractors: [
      '500 characters total across the written evidence prompts',
      '2,500 characters total across the written evidence prompts',
      '100 characters total across the written evidence prompts',
    ],
    rationale: 'Like all AP Art and Design portfolios, AP Drawing caps Sustained Investigation written evidence at 1,200 characters total (including spaces) across inquiry and practice/experimentation/revision.',
    wrongReasons: [
      '500 characters understates the 1,200-character combined allowance by 700 characters.',
      '2,500 characters exceeds the strict 1,200-character submission limit and would truncate badly.',
      '100 characters is the per-work limit for Materials, Processes, and Selected Works Ideas boxes.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student writes 460 characters (including spaces) stating their AP Drawing Sustained Investigation inquiry. How many characters remain under the 1,200-character combined cap to explain practice, experimentation, and revision?',
    answer: '740 characters remaining',
    distractors: [
      '640 characters remaining',
      '760 characters remaining',
      '540 characters remaining',
    ],
    rationale: 'Subtracting 460 from the 1,200-character combined ceiling leaves exactly 1,200 − 460 = 740 characters (including spaces) for concrete numbered evidence of drawing experimentation and revision.',
    wrongReasons: [
      '640 characters leaves 100 characters unused out of the 1,200-character limit (460 + 640 = 1,100).',
      '760 characters exceeds the 1,200-character ceiling by 20 characters (460 + 760 = 1,220).',
      '540 characters mistakenly calculates against a 1,000-character cap instead of 1,200 characters.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which written evidence sentence communicates authentic AP Drawing revision most effectively?',
    answer: 'When Works 1-3 felt stiffly outlined, I switched to subtractive vine charcoal and lost edges in Works 4-8.',
    distractors: [
      'I worked very hard on every single piece and stayed late after school to finish on time.',
      'Art lets humans express invisible emotions through creative imagination across centuries of history.',
      'My drawings use pencils, paper, and erasers that I organized neatly inside my art supply box.',
    ],
    rationale: 'Pinpointing a real visual diagnosis ("stiffly outlined" in Works 1-3) and the concrete drawing revision ("subtractive vine charcoal and lost edges" in Works 4-8) gives readers crisp verifiable proof.',
    wrongReasons: [
      'Reporting after-school hours spent describes effort without explaining any drawing decision or visual shift.',
      'Broad philosophical generalizations about art history tell readers nothing about the 15 submitted images.',
      'Listing supply-box organization wastes precious characters without linking media choices to visual inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why is replacing vague words like "cool shading" or "nice lines" with precise drawing terms (e.g., "cross-contour hatching," "tenebrism," "scumbled pastel") helpful in written evidence?',
    answer: 'Precise studio vocabulary signals intentional control and directs readers to exact craft choices',
    distractors: [
      'Readers award bonus points strictly for counting rare Latin words regardless of visual skill',
      'Technical drawing terms expand the official written evidence limit beyond 1,200 characters',
      'Using craft terms lets students skip submitting process or sketchbook images',
    ],
    rationale: 'Crisp studio vocabulary communicates exact physical actions cleanly in fewer characters, helping readers verify deliberate alignment between concept and execution.',
    wrongReasons: [
      'Jargon never earns empty bonus points without matching visual evidence inside the artworks themselves.',
      'The 1,200-character limit stays strictly enforced regardless of vocabulary choice.',
      'Written terminology complements visual evidence rather than replacing strong portfolio imagery.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Can eloquently written Sustained Investigation commentary compensate for 15 drawings that show zero visible revision or weak drawing craft?',
    answer: 'No; readers evaluate written evidence strictly alongside visible drawing evidence in the images',
    distractors: [
      'Yes; strong persuasive essays automatically override repetitive drawings to score a 5',
      'Yes; written commentary accounts for 70% of the Sustained Investigation score',
      'No; readers never look at written commentary during portfolio scoring sessions',
    ],
    rationale: 'Visual evidence leads scoring; clear written responses illuminate non-obvious inquiry pivots and material intent, yet cannot manufacture experimentation absent from the actual drawings.',
    wrongReasons: [
      'Persuasive prose cannot rescue unrevised, flat, or repetitive visual work on an AP Drawing rubric.',
      'Written evidence supports the visual portfolio holistically rather than carrying an isolated 70% essay weight.',
      'Readers do read written evidence closely alongside the 15 images to verify inquiry alignment.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student\'s draft written evidence sits at 1,380 characters. Which edit brings it cleanly under 1,200 characters while preserving peak rubric strength?',
    answer: 'Cut repeated paper dimensions and biographical intros while keeping numbered mark/light pivots',
    distractors: [
      'Delete all mentions of surface and lighting revisions while keeping childhood art stories',
      'Remove every specific work number so readers have to guess where revisions occurred',
      'Paste the opening sentence twice and delete the entire practice-and-revision explanation',
    ],
    rationale: 'Dimensions already appear inside per-image fields and childhood backstory adds zero scoring value, whereas numbered visual revisions directly support rubric criteria.',
    wrongReasons: [
      'Cutting lighting and surface pivots deletes the exact experimentation evidence readers seek.',
      'Removing work numbers makes concrete revision signposts harder for readers to locate quickly.',
      'Deleting the practice-and-revision prompt answer leaves half of the written evidence task unanswered.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which inquiry statement cleanly integrates conceptual meaning WITH specific drawing issues?',
    answer: 'How can urgent dip-pen hatching and cool washes contrast crowded stations with solitary riders?',
    distractors: [
      'I drew trains and buses because I ride public transit to school every weekday morning.',
      'This portfolio explores how people feel sad or happy during different times of the day.',
      'Testing how many shades of blue paint exist in my teacher\'s acrylic storage cabinet.',
    ],
    rationale: 'Pairing concrete drawing tools (directional dip-pen hatching, receding atmospheric washes) directly with emotional and spatial narrative (bustling transit vs. solitary commuters) anchors strong inquiry.',
    wrongReasons: [
      'Explaining daily commute logistics states a subject trigger without naming any drawing investigation.',
      'Broad moods ("sad or happy") lack specific visual observation and manipulable drawing issues.',
      'Cataloging paint tubes in a cabinet lacks conceptual inquiry and expressive compositional purpose.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist draft their Sustained Investigation written evidence iteratively throughout the year rather than rushing it in twenty minutes on submission night?',
    answer: 'Ongoing reflection sharpens active studio decisions while enough time remains to revise weak works',
    distractors: [
      'College Board locks written evidence boxes in October before any drawings are made',
      'Early drafts guarantee the artist will never have to change their guiding question later',
      'Submission portals automatically penalize edits made during the spring semester',
    ],
    rationale: 'Articulating what your drawings actually investigate mid-year exposes gaps in experimentation early enough to create stronger, more daring final pieces.',
    wrongReasons: [
      'Students refine and finalize written evidence right up until spring portfolio submission—never locked in October.',
      'Guiding inquiries naturally evolve as drawings reveal new discoveries; mid-year reflection helps steer that growth.',
      'Spring revisions and careful final polishing are encouraged and never penalized by the portal.',
    ],
  },

  // Topic 1.4 (8 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What defines an authentic "personal visual voice" across an AP Drawing series?',
    answer: 'A recognizable mark cadence, tonal sensibility, and interpretive eye evolving naturally across works',
    distractors: [
      'Signing a large fancy cursive autograph prominently across the center of every drawing',
      'Copying one famous anime illustrator\'s exact eye and hair template across 15 pages',
      'Refusing ever to test new lighting angles, paper tones, or drawing media all year',
    ],
    rationale: 'Personal voice emerges organically through consistent artistic sensibilities—how pressure, rhythm, light drama, and edge choices speak across varied subjects and growing ambition.',
    wrongReasons: [
      'Oversized cursive signatures distract from pictorial space and never substitute for genuine drawing sensibility.',
      'Imitating a commercial anime template reproduces someone else\'s style rather than cultivating original observation.',
      'Stagnant repetition stifles experimentation; authentic voice stays recognizable even while pushing bold new risks.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why do AP Drawing readers often respond more enthusiastically to lively, visible directional strokes and honest pentimenti than to hyper-blended airbrushed graphite copies?',
    answer: 'Visible purposeful marks reveal confident spatial thinking, expressive touch, and authentic human craft',
    distractors: [
      'Realistic observational rendering is completely discouraged in AP Drawing portfolios',
      'Smoothly rendered skin tones are forbidden whenever working in charcoal or pastel',
      'Leaving accidental coffee stains across paper guarantees a higher visual voice score',
    ],
    rationale: 'Intentional visible mark-making communicates velocity, directional plane shifts, and tactile energy—showing an active artistic hand rather than mechanical photographic smoothing.',
    wrongReasons: [
      'Rigorous observational realism excels in AP Drawing when alive with crisp value planes, edge control, and expressive touch.',
      'Subtle smooth transitions work wonderfully when balanced deliberately against crisp directional marks and varied edges.',
      'Intentional pentimenti (ghosted structural search lines) differ completely from careless coffee spills or grime.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'How can a student keep personal visual voice cohesive while shifting from dry charcoal in Works 1-6 to fluid walnut ink and gouache in Works 7-12?',
    answer: 'Maintain consistent dramatic light, rhythmic strokes, and framing across both media',
    distractors: [
      'Erase all charcoal marks digitally so Works 1-6 look falsely like wet gouache',
      'Switch to bright flat cartoon outlines in Works 7-12 to create maximum visual clash',
      'Abandon the original guiding inquiry entirely the moment walnut ink enters the studio',
    ],
    rationale: 'Visual voice lives deeper than one supply brand—dramatic chiaroscuro rhythm, angular cropping, and bold directional touch bridge charcoal seamlessly into ink and gouache.',
    wrongReasons: [
      'Falsifying digital uploads to disguise charcoal as gouache misrepresents actual studio craft.',
      'Switching abruptly to unrelated cartoon outlines fractures series continuity unnecessarily.',
      'Media expansion should deepen the guiding inquiry rather than discarding it mid-portfolio.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student working on a family-dinner Sustained Investigation notices their drawings look polite and emotionally distant. Which compositional shift often deepens personal intimacy immediately?',
    answer: 'Move viewpoint closer into the table space with foreground overlapping hands and warm raking lamp light',
    distractors: [
      'Step forty feet back across the room so every diner shrinks to half an inch tall',
      'Render the dining chairs from an architectural blueprint top-down view with zero shadows',
      'Trace generic smiling stock-photo families onto clean white typing paper',
    ],
    rationale: 'Pulling the viewer right into the seat at table level—with dramatic foreground overlap and warm directional lamp light—creates immediate emotional presence and visual voice.',
    wrongReasons: [
      'Pulling forty feet away diminishes human gesture and increases emotional distance even further.',
      'Flat shadowless blueprints strip away warm lighting, tactile atmosphere, and lived intimacy.',
      'Tracing stock-photo families erases personal lived authenticity and violates originality ethics.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What are "pentimenti" in drawing and painting, and why do master draftsmen often leave faint structural pentimenti subtly visible?',
    answer: 'Ghosted earlier sighting lines and revised contours conveying living motion',
    distractors: [
      'Hard plastic stencil templates used to draw identical geometric circles cleanly',
      'Toxic chemical mold spots growing on damp unprimed newsprint pads',
      'Thick wooden museum frames mounted around glass-covered charcoal sketches',
    ],
    rationale: 'Visible traces of corrected limb angles or shifted head contours (pentimenti) enrich tactile surface history and give figures kinetic vibrancy rather than frozen traced stiffness.',
    wrongReasons: [
      'Pentimenti are organic visible revisions by the artist\'s hand, the exact opposite of mechanical stencils.',
      'Foxing or mold is archival paper decay, whereas pentimenti are deliberate artist search marks.',
      'Pentimenti exist directly inside the drawn layers on paper or canvas, not on exterior wood frames.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Comparing two charcoal portrait series, Series X varies viewpoint (worm\'s-eye, silhouette, cropped hands, double reflection) while Series Y repeats 15 straight-on passport-style headshots. Why does Series X show stronger visual voice?',
    answer: 'Series X uses inventive framing and light shifts instead of one safe formula',
    distractors: [
      'Series X avoids showing human faces completely in all fifteen drawings',
      'Passport-style headshots are technically illegal to submit in AP Drawing',
      'Series X uses brighter neon colors whereas Series Y stays monochrome',
    ],
    rationale: 'Commanding varied angles, intimate crops, and reflections turns portraiture into compelling spatial and psychological inquiry instead of passive formulaic repetition.',
    wrongReasons: [
      'Inventive portrait series still showcase faces powerfully alongside varied angles, hands, and mirrors.',
      'Front-facing portraits are allowed occasionally; repeating fifteen identical passport crops is what limits visual growth.',
      'Both series use monochrome charcoal—compositional invention and light variety separate Series X cleanly.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How can sequencing the 15 Sustained Investigation digital images reinforce the reader\'s sense of an emerging visual voice?',
    answer: 'Order works so initial observational studies visibly build toward bold, resolved signature pieces',
    distractors: [
      'Shuffle all fifteen images alphabetically by random camera filename numbers',
      'Hide your three strongest signature drawings randomly in the middle and end on a weak sketch',
      'Put identical cropped details back-to-back across slots 1 through 6',
    ],
    rationale: 'A deliberate arc opening with clear inquiry focus, escalating through experimental risk-taking, and culminating in peak synthesis makes personal artistic evolution unmistakable.',
    wrongReasons: [
      'Random camera-filename ordering scrambles cause-and-effect revision and confuses narrative momentum.',
      'Ending on a weak unfinished sketch weakens the closing impression of artistic mastery.',
      'Stacking six repetitive crops upfront slows momentum and wastes early inquiry clarity.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A student admires Käthe Kollwitz\'s urgent dark charcoal strokes and Egon Schiele\'s taut angular contour lines. How should they integrate these influences without losing their own voice?',
    answer: 'Synthesize angular contour and stark tonal urgency onto original personal life observations',
    distractors: [
      'Copy five famous Kollwitz lithographs verbatim and sign them as original class studies',
      'Avoid ever viewing historical museum drawings so zero influence enters the studio',
      'Trace Schiele figures and replace only the hands with original sketched objects',
    ],
    rationale: 'Distilling mark-making principles from contrasting masters and fusing them through original life observation generates a fresh, historically literate personal drawing voice.',
    wrongReasons: [
      'Copying historical prints verbatim is mechanical transcription rather than original Sustained Investigation work.',
      'Studying museum drawings deepens craft fluency enormously when principles are transformed independently.',
      'Tracing another artist\'s figures with minor hand swaps fails originality and suppresses personal voice.',
    ],
  },

  // Topic 1.5 (8 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is drawing directly from life (real objects, rooms, mirrors, live sitters) emphasized so strongly in AP Drawing training?',
    answer: 'Live eyes see binocular depth, subtle bounce light, and scale flat lenses distort',
    distractors: [
      'Student-shot original reference photographs are strictly banned from AP Drawing',
      'Drawing from life takes five times less effort than tracing camera snapshots',
      'Camera lenses always make dark shadows disappear completely from photographs',
    ],
    rationale: 'Direct life observation trains the brain to translate three-dimensional reality onto a two-dimensional plane directly—capturing nuanced shadow transparency and spatial parallax lost in flat camera compression.',
    wrongReasons: [
      'Original student-shot reference photos ARE permitted; life observation simply builds sharper spatial perception alongside them.',
      'Direct life drawing actually demands intense active visual translation rather than effortless passive copying.',
      'Cameras actually tend to crush dark shadows into flat black blobs rather than making shadows disappear.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which reference workflow complies 100% with College Board AP Drawing originality and ethics rules?',
    answer: 'Lighting a friend in your kitchen with a clamp lamp, shooting original photos, and drawing from life plus photos',
    distractors: [
      'Downloading an award-winning portrait from a photography magazine and drawing it pixel-perfect in pastel',
      'Generating a surreal forest scene with an AI tool and faithfully rendering it in ink and watercolor',
      'Copying a copyrighted comic-book cover in colored pencil while changing the hero\'s shirt color',
    ],
    rationale: 'Direct staging, personal lighting control, original student photography, and live observation guarantee 100% authentic authorship across composition, lighting, and drawing craft.',
    wrongReasons: [
      'Transcribing a magazine photographer\'s copyrighted composition verbatim violates AP originality standards.',
      'Using generative AI to design compositions to copy or submit is strictly prohibited under AP Art policy.',
      'Recoloring a copyrighted comic cover reproduces another illustrator\'s intellectual property without transformative originality.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student takes their own candid street photograph with a smartphone but notices harsh flat camera flash washed out facial depth. How should an AP Drawing artist work from their own photo rather than copying lens flaws blindly?',
    answer: 'Interpret light purposefully—strengthening chiaroscuro, softening peripheral edges, and editing clutter',
    distractors: [
      'Copy every harsh flash glare, red-eye reflection, and stray trash can faithfully pixel-by-pixel',
      'Upload the raw smartphone photograph unchanged as Drawing Selected Work #1',
      'Run the phone photo through a "pencil sketch" mobile app filter and print it out',
    ],
    rationale: 'Strong draftsmen treat original reference photos as starting data—not rigid masters—re-composing edges, deepening shadow transparency, and filtering noise to serve drawing truth.',
    wrongReasons: [
      'Blindly copying ugly flash washout and stray background clutter weakens both composition and light modeling.',
      'An unaltered camera photograph belongs in AP 2-D photography (if strong), never in AP Drawing.',
      'Automated app sketch filters lack authentic human mark-making and violate hand-drawn integrity.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is College Board\'s explicit policy regarding AI-generated imagery or AI-assisted compositions in AP Drawing portfolios?',
    answer: 'Strictly prohibited at every stage of ideation, imagery, or written evidence',
    distractors: [
      'Allowed for up to 3 of the 15 Sustained Investigation slides if disclosed politely',
      'Permitted as long as the student prints the AI picture and traces it in charcoal',
      'Encouraged for polishing the 1,200-character Sustained Investigation commentary',
    ],
    rationale: 'AP Art and Design prohibits artificial intelligence tools across visual ideation, image creation, and written evidence—requiring genuine independent student authorship throughout.',
    wrongReasons: [
      'Zero AI-generated images are allowed in any Sustained Investigation or Selected Works slot.',
      'Tracing an AI-generated composition still relies on prohibited AI visual generation.',
      'Student written evidence must also be written independently without AI drafting tools.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student uses a proportional grid strictly over an original photograph they personally staged, lit, and shot of their grandmother baking bread. Does using a grid violate originality?',
    answer: 'No, because the underlying reference photo and artistic transformation are 100% student-authored',
    distractors: [
      'Yes, any measuring grid or plumb line is banned in AP Drawing studios',
      'Yes, family members cannot appear in AP Drawing portfolios for privacy reasons',
      'No, and the same rule allows grid-copying famous movie stills identically',
    ],
    rationale: 'A grid is merely a transfer tool; originality depends on whether the student authored the reference staging/photo and actively transformed it through expressive drawing—though direct sighting often produces livelier proportion.',
    wrongReasons: [
      'Measuring grids, plumb lines, and sight-size tools are traditional drawing aids—not banned when used on original work.',
      'Consenting family portraits are among the richest, most personal AP Drawing subjects.',
      'Grid-copying copyrighted movie stills remains direct plagiarism regardless of the transfer tool used.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When staging your own original portrait reference photographs at home, which lighting setup gives the richest drawing information for chiaroscuro?',
    answer: 'One directional window or clamp lamp angled 45° off-axis, creating clear light-and-shadow planes',
    distractors: [
      'Direct front-facing smartphone flash flattening the entire face into pale white',
      'Dim evenly lit overhead ceiling fluorescent lights eliminating all core shadows',
      'Heavy digital beauty filters smoothing away every bone plane and crease',
    ],
    rationale: 'Strong single-source directional illumination (45-degree window or desk lamp) carves unmistakable highlight, halftone, core shadow, and cast shadow architecture for luminous modeling.',
    wrongReasons: [
      'Direct front flash destroys sculptural light-and-shadow structure, leaving flat washed-out planes.',
      'Flat overhead office fluorescents muddy subtle facial planes and weaken chiaroscuro clarity.',
      'Beauty smoothing filters erase authentic anatomical planes and tactile skin light.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student wants to draw a historical classical bust from a museum visit. When does drawing a museum sculpture satisfy AP Drawing originality?',
    answer: 'When drawn directly from life or student-shot museum photos and transformed into a personal inquiry',
    distractors: [
      'When tracing the museum\'s copyrighted gift-shop postcard identically in graphite',
      'When copying a museum curator\'s official online catalog photo pixel-by-pixel',
      'When submitting the museum brochure photograph itself as a Selected Work',
    ],
    rationale: 'Sketching directly in front of public-domain sculpture from an inventive personal angle—and weaving it into an original conceptual inquiry—honors both atelier study and student authorship.',
    wrongReasons: [
      'Tracing a commercial gift-shop postcard copies the postcard photographer\'s framing and lighting.',
      'Pixel-by-pixel copying of an official catalog photo lacks independent lighting, angle, and transformation.',
      'Submitting a printed museum brochure photo involves zero student drawing craft.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why is combining multiple original sources—such as drawing a live still life on your desk while integrating sketches of trees seen outside your own window—an effective originality strategy?',
    answer: 'Synthesizing separate direct observations forces genuine invention of unified lighting, space, and composition',
    distractors: [
      'Merging two images guarantees readers will ignore perspective errors between them',
      'Combining sources lets students sneak copyrighted celebrity portraits into backgrounds safely',
      'Single-scene direct life observation is weaker than composite scenes by definition',
    ],
    rationale: 'Constructing a unified world from multiple personal sketches demands original spatial staging, coherent shadow direction, and personal pictorial invention—impossible to mistake for passive copying.',
    wrongReasons: [
      'Composite drawings still require unified perspective and consistent light direction to remain believable.',
      'Hiding copyrighted celebrity portraits in a background still violates originality policy.',
      'Single-scene direct life observation can be extraordinarily powerful too; multi-source synthesis is simply another original avenue.',
    ],
  },

  // ===================== UNIT 2: MARK-MAKING, LINE & GESTURE (40 ITEMS) =====================
  // Topic 2.1 (8 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In studio drawing training, what is the primary goal of a "blind contour" drawing exercise?',
    answer: 'Training intense eye-hand observation of subtle edge turns without looking at the paper',
    distractors: [
      'Producing a mathematically perfect photographic portrait on the very first pass',
      'Shading smooth velvety tenebrism shadows using compressed charcoal sticks',
      'Memorizing textbook anatomy labels with eyes shut completely tight',
    ],
    rationale: 'Locking eyes strictly onto the subject\'s slow contour changes breaks reliance on memorized generic symbols ("almond eye," "lollipop tree") and builds razor-sharp observational sensitivity.',
    wrongReasons: [
      'Blind contour intentionally yields quirky, distorted proportions while dramatically upgrading real observational seeing.',
      'Blind contour focuses purely on continuous slow contour observation rather than tonal shading.',
      'Eyes remain wide open tracking every millimeter of the physical subject—only the drawing paper stays out of sight.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does "modified contour" drawing differ from strict "blind contour" drawing?',
    answer: 'Modified contour permits brief glances at the paper strictly to verify proportional placement',
    distractors: [
      'Modified contour replaces ink and pencil with sculpted three-dimensional clay coils',
      'Modified contour requires staring at the paper 95% of the time and guessing the subject',
      'Modified contour prohibits any interior creases or fabric folds from being drawn',
    ],
    rationale: 'Modified contour preserves blind contour\'s slow, attentive observation (spending ~80% of eye time on the subject) while glancing briefly to anchor overlapping features accurately.',
    wrongReasons: [
      'Modified contour is a two-dimensional observational drawing method rather than ceramic sculpture.',
      'Staring mostly at the paper reverts back to memorized symbol drawing rather than keen observation.',
      'Contour drawing actively records interior creases, folds, and structural turns alongside outer edges.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student draws a curved ceramic pitcher in pure ink line, yet the body looks completely flat like a paper cutout. Which line strategy immediately reveals its round cylindrical bulge without adding shading?',
    answer: 'Wrap delicate curved cross-contour ellipses gently across the pitcher\'s interior surface',
    distractors: [
      'Trace the exact same outer silhouette edge four times heavier in solid black marker',
      'Draw rigid horizontal ruler lines straight across the pitcher without any curvature',
      'Fill the entire background behind the pitcher with polka dots',
    ],
    rationale: 'Curved cross-contour lines mimic imaginary rubber bands stretching across three-dimensional topography, immediately informing the viewer\'s eye how the vessel swells outward and curves back.',
    wrongReasons: [
      'Thickening a flat outer outline reinforces a cutout sticker look rather than modeling interior roundness.',
      'Flat straight ruler lines contradict cylindrical curvature and make the pitcher look like a flat box.',
      'Background polka dots add flat decorative pattern without explaining the pitcher\'s curved volume.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When drawing cross-contour rings around a foreshortened forearm pointing slightly upward toward the viewer, which way should the curved cross-contour arcs bow?',
    answer: 'Ellipses curve around the near opening facing the viewer, overlapping progressively backward',
    distractors: [
      'Straight diagonal lines cut flatly from elbow to knuckles with zero arc',
      'Ellipses bow strictly backward as if viewing the arm from behind the model\'s back',
      'Cross-contours disappear whenever a limb tilts away from pure side profile',
    ],
    rationale: 'Aligning curved cross-contour arcs to face the viewer like stacked bracelets immediately communicates spatial direction, cylindrical mass, and steep foreshortening.',
    wrongReasons: [
      'Flat straight lines destroy cylindrical roundness and flatten foreshortened limbs.',
      'Reversing ellipse curvature flips perceived spatial direction backward, contradicting the actual pose.',
      'Foreshortened cylinders actually benefit MOST from subtle cross-contour curvature to clarify depth.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does an "interior contour" line (like the overlap where a thumb pad folds over a palm) differ from an exterior silhouette outline?',
    answer: 'Interior contours cross inside the form to articulate overlapping anatomy, creases, and plane turns',
    distractors: [
      'Interior contours strictly outline the rectangular outer border of the paper sheet',
      'Interior contours are drawn strictly in invisible clear water rather than dark media',
      'Exterior outlines always carry more three-dimensional depth than interior overlapping contours',
    ],
    rationale: 'Interior overlapping contours tell the eye which anatomical mass sits closer in space—turning flat silhouettes into solid layered three-dimensional volumes.',
    wrongReasons: [
      'Paper borders are picture-plane margins, whereas interior contours map overlapping forms inside the subject.',
      'Interior contours are active drawn marks rendered with varied weight in graphite, ink, or charcoal.',
      'Exterior silhouettes alone look like flat shadow cutouts without interior overlapping contours to establish depth.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why does combining continuous contour observation with subtle cross-contour hatching work especially well on crinkled paper bags, draped linen, and wrinkled hands?',
    answer: 'Complex organic folds change plane angles rapidly, letting contour and cross-contour map every ridge cleanly',
    distractors: [
      'Wrinkled fabric contains zero overlapping folds so flat straight lines work equally well',
      'Continuous contour lines automatically erase every shadow crease from draped cloth',
      'Cross-contour strokes work strictly on smooth geometric plastic cylinders',
    ],
    rationale: 'Crinkled surfaces and aged hands feature dramatic ridge-and-valley plane shifts; wrapping directional lines along each fold reveals tactile topology with remarkable clarity and economy.',
    wrongReasons: [
      'Draped linen and crinkled paper abound with rapid overlapping folds that defeat flat straight outlines.',
      'Observational contours articulate structural creases and ridges rather than erasing shadow folds.',
      'Cross-contour mapping applies powerfully to organic drapery, terrain, botanicals, and human anatomy alike.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In contour drawing, why does moving the pencil tip slowly at the exact speed your eyes travel along the subject improve accuracy?',
    answer: 'Synchronized eye-hand pacing catches subtle bumps and turns instead of rushing into memorized shortcuts',
    distractors: [
      'Slow pencil speed prevents graphite lead from making any visible marks on cotton paper',
      'Rushing rapidly always produces more accurate microscopic knuckle anatomy',
      'Eye speed and hand movement have zero relationship during observational drawing',
    ],
    rationale: 'When the hand races ahead of the eye, the brain fills gaps with generic cartoon formulas; synchronizing slow tactile pencil tracking with attentive vision records authentic visual truth.',
    wrongReasons: [
      'Controlled steady pencil pressure leaves crisp, expressive lines across cotton drawing paper.',
      'Rushing blindly skips subtle anatomical undulations and encourages generic habitual formulas.',
      'Tight eye-hand synchronization is the neurological core of accurate observational contour drawing.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Look at a curved topographical terrain map with closely packed contour lines on a steep cliff and widely spaced lines on a gentle meadow. How does that same spacing principle work in cross-contour drawing?',
    answer: 'Tightly spaced cross-contours show rapid turning planes; wider spacing shows broad flatter faces',
    distractors: [
      'Widely spaced lines always signify pitch-black shadows while tight lines signify bright highlights',
      'Uniform identical spacing everywhere makes steep curves look sharper than variable spacing',
      'Spacing between cross-contour marks has no visual impact on perceived plane steepness',
    ],
    rationale: 'Compressing cross-contour lines closer together where a cheek, vase shoulder, or cliff turns sharply away from the viewer naturally darkens tone and describes rapid curvature simultaneously.',
    wrongReasons: [
      'Tighter line packing darkens value and signals rapid surface turn—the opposite of wide pale spacing.',
      'Uniform identical spacing flattens organic curvature into mechanical graph-paper regularity.',
      'Variable interval spacing is one of the clearest visual cues for surface slope and foreshortening.',
    ],
  },

  // Topic 2.2 (8 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How do hatching, cross-hatching, stippling, and scumbling build lighter versus darker values in ink or dry-point drawing without diluting the ink?',
    answer: 'By varying mark density, spacing, overlap, and stroke pressure against bright exposed paper',
    distractors: [
      'By mixing bright white acrylic house paint directly inside technical fountain-pen reservoirs',
      'By smudging dry waterproof India ink smoothly with wet tissue fingers',
      'By printing gray photographic gradients underneath blank outlines',
    ],
    rationale: 'Pure linear and dot marks rely on optical mixing—leaving generous bright paper gaps for highlights while packing denser, layered, or heavier strokes for rich deep shadows.',
    wrongReasons: [
      'Opaque acrylic paint clogs fine fountain-pen feeds instantly and is never how linear hatching modulates value.',
      'Waterproof India ink dries permanent and cannot be finger-smudged into soft tonal gradients.',
      'Hatching and stippling construct value natively through pure hand-made mark economy, not printed gray backdrops.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When layering a second pass of cross-hatching over a first pass to model a curved human cheek in dip pen, which intersection angle creates the most luminous, organic volume?',
    answer: 'Gentle 20-45 degree oblique angles curving subtly along the facial planes',
    distractors: [
      'Rigid 90-degree straight perpendicular bars forming stiff checkerboard squares',
      'Random chaotic jagged scribbles cutting harshly across the eye and nose',
      'Drawing the second pass directly on top of the exact same lines with zero angle shift',
    ],
    rationale: 'Oblique 20-45 degree diamond-like intersections follow natural form curvature and let tiny breathable flecks of paper glow cleanly inside mid-tones, avoiding flat window-screen stiffness.',
    wrongReasons: [
      'Stiff 90-degree perpendicular intersections look mechanical like plaid cloth and flatten organic skin planes.',
      'Wild unguided scribbles obscure subtle facial plane shifts and weaken controlled anatomical modeling.',
      'Retracing identical tracks merely thickens one layer instead of weaving luminous multi-directional cross-hatching.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'What drawing mark technique builds velvety organic tone through overlapping circular, figure-eight, or meandering looping strokes—especially effective for foliage, wool, and atmospheric clouds?',
    answer: 'Scumbling (looping tonal strokes)',
    distractors: [
      'Architectural orthographic T-square ruling',
      'Single-pass blind silhouette tracing',
      'Mechanical 90-degree drafting grid ruling',
    ],
    rationale: 'Dry-media scumbling layers airy multi-directional looping strokes that accumulate soft, cloudy, tactile tonal richness without rigid directional stripes.',
    wrongReasons: [
      'T-square ruling constructs crisp straight architectural geometry rather than soft organic foliage clouds.',
      'Blind silhouette tracing records continuous edge turns rather than layered looping tonal clouds.',
      'Mechanical 90-degree grids create rigid artificial patterns opposite to organic scumbled atmosphere.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In precision ink stippling, what common mistake causes an otherwise careful drawing to look spotty, rushed, and messy?',
    answer: 'Dragging the pen nib quickly so dots stretch into tiny slanted dashes and uneven blotches',
    distractors: [
      'Holding the pen vertically so clean round dots vary steadily in spacing density',
      'Leaving bright untouched white paper inside the brightest specular highlights',
      'Using a finer nib (0.05 mm) in delicate halftones and a slightly fuller nib in deep shadows',
    ],
    rationale: 'Authentic stippling demands vertical pen taps for crisp circular points; hurrying drags tiny comet-tail dashes that ruin optical luminosity and tonal smoothness.',
    wrongReasons: [
      'Vertical pen posture and progressive spacing control are the exact hallmarks of clean professional stippling.',
      'Preserving crisp white paper inside specular highlights maximizes tonal brilliance in ink stippling.',
      'Pairing finer nibs for subtle halftones with slightly bolder nibs for deep shadows is an effective studio strategy.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does "directional mark economy" distinguish a masterful pen-and-ink drawing from an overworked amateur drawing?',
    answer: 'Every stroke simultaneously defines value, plane direction, and surface texture with minimal wasted lines',
    distractors: [
      'The artist covers 100% of the white paper completely black so no highlights show',
      'Every single line in the drawing measures exactly one centimeter long from ruler marks',
      'The artist uses strictly light 4H pencil so shadows remain barely visible',
    ],
    rationale: 'Economical marks work doubly hard—a single curving hatched stroke communicates wood grain, shadow value, and turning form at once, keeping the drawing crisp and luminous.',
    wrongReasons: [
      'Covering 100% of the paper black destroys light-dark hierarchy and eliminates luminous breathing space.',
      'Mechanical uniform 1 cm dashes look robotic rather than responding organically to shifting planes.',
      'Timid pale 4H marks compress the value scale instead of achieving confident expressive mark economy.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student draws a wooden barn wall beside a rolling misty hillside in dip pen. How should mark direction differentiate the two textures clearly?',
    answer: 'Crisp vertical grain-following hatching on weathered boards versus airy horizontal broken strokes on misty hills',
    distractors: [
      'Identical heavy 45-degree diagonal stripes cutting uniformly across both barn boards and distant mist',
      'Dense pitch-black stippling packed heaviest across the far hazy sky and lightest on the dark doorway',
      'Heavy thick outlines around every distant blade of grass and zero texture on the foreground barn',
    ],
    rationale: 'Aligning mark vocabulary to material character—crisp vertical strokes for timber planes, airy sparse horizontal lines for distant mist—amplifies both tactile realism and atmospheric depth.',
    wrongReasons: [
      'Uniform 45-degree stripes across unrelated surfaces flatten texture contrast and spatial separation.',
      'Making far misty skies darker and denser than foreground doorways reverses atmospheric depth completely.',
      'Over-detailing distant grass while leaving foreground boards blank inverts focal hierarchy and visual depth.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why should cross-hatching lines generally remain crisp and individually readable rather than being scribbled over until ink turns solid muddy pools?',
    answer: 'Microscopic white paper gaps between crisp strokes keep shadows luminous and breathable',
    distractors: [
      'Solid ink pools automatically peel off hot-press cotton rag paper in dry rooms',
      'Individual strokes prevent viewers from recognizing dark shadow values',
      'Dip pens can never produce dark values unless layered ten times thickly',
    ],
    rationale: 'Allowing subtle air and paper tooth to shimmer inside hatched shadows gives rich optical transparency—reserving pure solid black strictly for deepest ambient occlusion accents.',
    wrongReasons: [
      'Waterproof ink bonds to cotton paper cleanly; over-flooded pools simply look dead, buckled, and optically flat.',
      'Tightly spaced crisp cross-hatching reads immediately as rich dark shadow while retaining luminous depth.',
      'Two to four directional passes with varied nib pressure achieve deep velvety shadow values cleanly.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When using parallel hatching to model a cylindrical glass jar without cross-hatching, how can the artist deepen the core shadow smoothly?',
    answer: 'Pack parallel strokes tighter and raise nib pressure along the core shadow',
    distractors: [
      'Space strokes twice as far apart right across the darkest core shadow',
      'Switch to pale yellow highlighter along the darkest turning shadow side',
      'Draw a single uniform pale box around the jar with no interior spacing shift',
    ],
    rationale: 'Modulating line spacing (closer = darker) and line thickness (heavier pressure = darker) builds seamless value gradients even inside single-direction parallel hatching.',
    wrongReasons: [
      'Widening stroke spacing lightens tonal value rather than deepening the dark core shadow.',
      'Pale yellow highlighter weakens dark tonal contrast instead of modeling rich core shadow.',
      'Uniform pale boxes flatten cylindrical curvature and omit value gradation altogether.',
    ],
  },

  // Topic 2.3 (8 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In pure line drawing, what optical illusion occurs when an artist uses thicker, darker lines in the foreground and thinner, paler lines in the background?',
    answer: 'Spatial push-pull depth: darker heavy contours advance while fine pale lines recede',
    distractors: [
      'Flattening: every foreground and background object merges onto one decorative plane',
      'Inverted depth: faint hairline marks jump aggressively in front of bold dark strokes',
      'Color harmony: black ink shifts optically into bright warm orange',
    ],
    rationale: 'Human vision associates higher contrast and bold visual weight with nearness, and delicate low-contrast edges with atmospheric distance—giving even unshaded line drawings palpable depth.',
    wrongReasons: [
      'Uniform line weight flattens space, whereas varied foreground-to-background weight opens deep spatial push-pull.',
      'Bold high-contrast marks visually advance toward the eye rather than receding behind faint pale lines.',
      'Modulating black line thickness manipulates spatial depth and weight rather than generating orange hue.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student draws a sunlit white porcelain bowl resting on a wooden table in brush-and-ink line. Where should the line weight be THINNEST (or intentionally broken) and where should it be THICKEST?',
    answer: 'Thin or broken along the sunlit top rim; thick and dark underneath the grounded shadow base',
    distractors: [
      'Thickest and blackest right across the sunlit rim; completely missing under the heavy base',
      'Identical medium 0.5 mm mechanical thickness all the way around every rim and shadow',
      'Broken into faint dots under the grounded base so the bowl appears to hover midair',
    ],
    rationale: 'Breaking or whispering the line along bright sunlit rims preserves radiant illumination, while weighting the dark occlusion seam beneath the base anchors real gravitational weight onto the table.',
    wrongReasons: [
      'Heavy black outlines across bright rims trap light awkwardly, while omitting base contact makes the bowl float.',
      'Monotonous uniform thickness eliminates light cues and gravitational weight from the line drawing.',
      'Weakening the contact shadow beneath the base removes grounding and causes floating weightlessness.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is "calligraphic line" in expressive drawing?',
    answer: 'Fluid single strokes that swell seamlessly from hair-thin to bold width through pressure and tilt',
    distractors: [
      'Strict uniform-width drafting lines drawn exclusively with a plastic ruler and 0.3 mm pen',
      'Typed computer fonts printed cleanly across the bottom margin of a sketch',
      'Short stiff dashed lines spaced identically by a mechanical compass',
    ],
    rationale: 'Pointed sable brushes, flexible crowquill nibs, bamboo reed pens, and angled charcoal sticks let wrist pressure and tool tilt sculpt lyrical thick-to-thin swells within one unbroken stroke.',
    wrongReasons: [
      'Uniform ruled drafting lines lack the responsive pressure-driven thick-to-thin modulation of calligraphic drawing.',
      'Computer typography belongs to digital graphic design rather than expressive hand-drawn calligraphic mark-making.',
      'Rigid compass dashes exhibit mechanical uniformity instead of fluid calligraphic pressure flow.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does "implied line" operate when a sunlit human shoulder contour breaks open cleanly against a bright white paper background?',
    answer: 'The viewer\'s brain connects the interrupted contour naturally while light feels radiantly bright',
    distractors: [
      'Viewers assume the artist accidentally forgot to finish drawing the figure\'s arm',
      'Breaking a sunlit edge makes the shoulder appear heavier and darker in shadow',
      'Implied lines work strictly on straight architectural walls and fail on human figures',
    ],
    rationale: 'Gestalt visual closure bridges brief sunlit breaks seamlessly, conveying dazzling direct light far more convincingly than sealing every bright highlight inside a heavy dark wire.',
    wrongReasons: [
      'Intentional breaks aligned strictly with the primary light direction read unmistakably as luminous glare, not omission.',
      'Opening a sunlit contour lightens perceived illumination rather than weighing down the edge in shadow.',
      'Master figure draftsmen use implied sunlit breaks constantly along shoulders, noses, and drapery highlights.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'At an overlapping T-junction where a foreground tree branch passes right in front of a distant barn wall, how does line-weight modulation clarify which form sits closer?',
    answer: 'Crisp dark continuous contour on the nearer branch; slightly lighter stopping contour on the rear wall',
    distractors: [
      'Draw the distant barn wall line straight through the solid foreground branch transparently',
      'Make the rear barn wall twice as thick and dark as the closer foreground branch',
      'Erase both lines completely at the intersection so neither form touches the other',
    ],
    rationale: 'Giving visual priority (crisper, darker uninterrupted contour) to the overlapping foreground edge while subtly softening the interrupted rear edge snaps depth layers cleanly apart.',
    wrongReasons: [
      'Running the rear wall straight through an opaque branch creates unintentional X-ray transparency confusion.',
      'Weighting the rear wall heavier than the foreground branch pulls the background awkwardly forward.',
      'Leaving wide accidental gaps at both edges weakens crisp spatial overlap cues.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why do experienced ink artists frequently choose a flexible dip nib or pointed #6 round sable brush over a rigid felt-tip technical liner when aiming for expressive AP Drawing line quality?',
    answer: 'Flexible tips translate subtle pressure shifts into dynamic thick-thin accents within one stroke',
    distractors: [
      'Felt-tip technical liners are officially banned from AP Drawing portfolios',
      'Pointed brushes automatically prevent ink from smudging while still wet',
      'Dip pens produce identical monoline thickness no matter how hard the artist presses',
    ],
    rationale: 'Responsive bristles and split metal nibs register micro-changes in hand velocity, angle, and pressure—infusing contours with tactile vitality that rigid monoline tips must work much harder to mimic.',
    wrongReasons: [
      'Technical pens are allowed (and great for stippling or varied-nib work); flexible tips simply offer fluid single-stroke swells.',
      'Wet ink from any pen or brush smudges until dry; pointed brushes shine through pressure expressiveness.',
      'Flexible dip nibs splay wider under pressure specifically to vary stroke width dramatically.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When sharpening a wooden drawing pencil with a utility blade (atelier "long-point" sharpen) instead of a short stubby classroom sharpener, what drawing-line advantage is gained?',
    answer: 'Exposed side graphite shifts fluidly from razor-fine tip lines to broad velvety side-strokes',
    distractors: [
      'A long exposed graphite point never breaks even when dropped straight onto tile floors',
      'Long-point sharpening turns hard 4H graphite chemically into dark charcoal',
      'Exposing more graphite restricts the artist strictly to stiff vertical writing grip',
    ],
    rationale: 'An extended tapered lead paired with an overhand grip lets the artist pivot seamlessly from sharp edge accents to broad directional shading planes without switching pencils.',
    wrongReasons: [
      'Long exposed leads actually require attentive handling because they snap easily if dropped.',
      'Sharpening geometry changes stroke versatility purely physically without altering graphite grade chemistry.',
      'Long-point leads unlock relaxed overhand side-shading rather than restricting grip to cramped vertical writing.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'How can directional line weight communicate emotional mood—for example, contrasting frantic urban anxiety versus serene quiet reflection?',
    answer: 'Jagged, pressurized, high-contrast angular strokes evoke urgency; slow fluid delicate tapers evoke calm',
    distractors: [
      'Line character has no psychological effect once accurate perspective is established',
      'Calm serene moods always require violent scratchy heavy slashes across the sky',
      'Emotional tone can only be conveyed through typed captions pasted underneath drawings',
    ],
    rationale: 'Mark velocity, angularity, pressure, and taper operate like musical tempo in drawing—communicating visceral psychological mood directly through the physical trace of the hand.',
    wrongReasons: [
      'Even inside rigorous perspective, mark quality powerfully shapes emotional temperature and viewer empathy.',
      'Violent jagged slashes convey turbulence and tension rather than serene quiet calm.',
      'Expressive AP Drawing communicates emotion natively through line, light, and surface rather than typed captions.',
    ],
  },

  // Topic 2.4 (8 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the defining focus of a rapid 30-to-60-second figure gesture drawing?',
    answer: 'Capturing sweeping action rhythm, gravitational weight shift, and whole-body unity quickly',
    distractors: [
      'Rendering photorealistic finger creases, shirt buttons, and eyelash highlights',
      'Measuring every joint with a plastic ruler before placing a single charcoal line',
      'Tracing static stiff stick-figure outlines strictly around outer clothing hems',
    ],
    rationale: 'Fast gesture trains the eye to grasp the unified spine thrust, balanced weight over the standing foot, and rhythmic flow before static details lock the figure stiff.',
    wrongReasons: [
      'Micro-detailing eyelashes and buttons in sixty seconds ignores overall posture, balance, and living movement.',
      'Ruler measuring slows rapid gesture observation and prevents fluid whole-body energy capture.',
      'Outer clothing hems alone miss the internal skeletal axis and dynamic torque animating the figure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'In figure drawing, how does "contrapposto" (classical weight shift) organize the tilt of the shoulders relative to the hips?',
    answer: 'Weight shifts onto one leg, lifting that hip while shoulders counter-tilt',
    distractors: [
      'Both hips and both shoulders stay locked perfectly horizontal like a rigid box',
      'Both hip and shoulder axes slant steeply downward on the exact same side',
      'The head shifts completely outside the feet so the figure appears to topple over',
    ],
    rationale: 'Shifting body weight onto one engaged leg elevates that hip while the ribcage counter-tilts the shoulders oppositely—creating the natural S-curve equilibrium of living human stance.',
    wrongReasons: [
      'Horizontal parallel hips and shoulders produce stiff soldier-at-attention symmetry rather than contrapposto.',
      'Slanting hips and shoulders in the same direction without counter-tilt unbalances the torso unnaturally.',
      'In balanced contrapposto, the pit of the neck aligns cleanly along a vertical plumb line over the weight-bearing foot.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Where does a vertical gravitational plumb line dropped straight down from the pit of the neck (suprasternal notch) normally land on a relaxed standing figure bearing full weight on their right leg?',
    answer: 'Directly over or closely aligned with the weight-bearing right foot',
    distractors: [
      'Far outside the non-supporting relaxed left foot in midair',
      'Two head-lengths behind the figure\'s heels',
      'Halfway up the extended outstretched fingertip regardless of posture',
    ],
    rationale: 'Checking the vertical plumb line from the pit of the neck down to the supporting ankle immediately verifies whether a standing figure actually carries gravitational weight convincingly.',
    wrongReasons: [
      'Centering the torso pit far outside the supporting foot makes a static standing figure appear mid-fall.',
      'Dropping two head-lengths behind the heels contradicts human center-of-mass stability on flat ground.',
      'Outstretched fingers are light extremities that do not govern core skeletal balance over the supporting foot.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Why do drawing instructors urge students to stand at an easel and swing strokes from the shoulder and elbow rather than planting the wrist rigidly onto a flat desk?',
    answer: 'Full-arm pivot yields sweeping rhythmic curves and avoids hesitant hairy "chicken-scratch" dashes',
    distractors: [
      'Standing at an easel prevents charcoal dust from sticking to paper tooth',
      'Locking the wrist produces longer uninterrupted 20-inch curves than full-arm movement',
      'Seated desk drawing is strictly forbidden on AP Drawing exam portfolios',
    ],
    rationale: 'A planted wrist limits arc radius to two cramped inches, breeding choppy hesitant strokes; drawing from the shoulder unlocks bold unified sweeps and natural step-back perspective.',
    wrongReasons: [
      'Easel posture enhances visual accuracy and rhythmic stroke flow rather than repelling charcoal dust.',
      'A locked wrist physically restricts arc length to tiny cramped strokes compared to full shoulder rotation.',
      'Students may work seated or standing; full-arm motion simply transforms gestural line confidence.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Can gestural mark-making apply powerfully to non-figurative subjects like wind-swept trees, pouring water, or cluttered still lifes?',
    answer: 'Yes; gesture captures directional flow, tension, and visual rhythm across any subject',
    distractors: [
      'No; gesture drawing applies strictly to nude or clothed human life models',
      'No; still-life objects sit still so they possess zero rhythmic visual flow',
      'Yes, but only when executed strictly in bright neon pastel markers',
    ],
    rationale: 'Every compelling composition has an underlying visual rhythm—the arcing tilt of a pitcher handle, spiraling draped cloth, or storm-bent branches—unlocked immediately by gestural layout.',
    wrongReasons: [
      'Gesture is a universal compositional principle spanning landscapes, botanicals, animals, architecture, and still lifes.',
      'Even stationary tabletop objects generate directional visual paths through alignment, lean, and drapery folds.',
      'Gestural rhythm shines across vine charcoal, sumi ink, graphite, oil brushwork, and drypoint alike.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In an overhand charcoal grip (holding the stick loosely beneath the palm rather than like a ballpoint pen), what immediate control benefit appears during gesture sketching?',
    answer: 'Effortless rotation between crisp edge lines and broad side-of-stick tonal masses',
    distractors: [
      'The overhand grip locks the artist into drawing strictly tiny 1 mm technical dots',
      'Holding charcoal overhand stops marks from showing up on rough cotton rag paper',
      'Overhand grip requires pressing so hard that every stick snaps in half immediately',
    ],
    rationale: 'An overhand palm grip frees the wrist, broadens gesture sweeps, and lets the artist lay rapid broad shadow masses and sharp linear accents with one seamless tilt of the hand.',
    wrongReasons: [
      'Precision tiny dots suit a tripod pen grip, whereas the overhand grip excels at sweeping marks and broad tone.',
      'Side-of-stick overhand strokes actually engage rough paper tooth richly and expressively.',
      'Overhand drawing relies on light sensitive touch rather than heavy snapping fingertip pressure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student completes a technically accurate 12-hour figure drawing, yet critique peers note the dancer looks frozen and wooden like a store mannequin. What studio adjustment prevents woodenness in the next piece?',
    answer: 'Exaggerate the initial line-of-action thrust slightly and preserve lively gestural brushwork in shadows',
    distractors: [
      'Trace a stiffer straight vertical ruler line right down the center of the dancer\'s spine',
      'Smooth every charcoal stroke with paper stumps until zero mark direction remains',
      'Spend twice as long polishing uniform button highlights while ignoring hip-shoulder tilt',
    ],
    rationale: 'Slightly heightening the sweeping line of action early and keeping energetic directional marks alive in final layers breathes living kinetic vitality into refined observational work.',
    wrongReasons: [
      'Forcing a rigid vertical spine axis worsens wooden mannequin stiffness instead of restoring motion.',
      'Over-blending removes tactile stroke velocity and intensifies static plastic stiffness.',
      'Polishing isolated buttons ignores whole-body torque and weight balance where living grace originates.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Why is starting a long-pose 6-hour charcoal drawing with a loose 5-minute mass gesture lay-in safer than starting with detailed rendering of the top corner?',
    answer: 'Early whole-page gesture ensures proportions, balance, and cropping fit the entire sheet cleanly',
    distractors: [
      'Starting at the top corner guarantees the feet will never run off the bottom edge',
      'Five-minute vine gestures permanently seal paper pores against later dark charcoal',
      'Whole-page lay-ins eliminate all need to measure comparative proportions afterward',
    ],
    rationale: 'Establishing whole-page envelope, line of action, and major light/dark masses in erasable vine charcoal prevents running out of room at the bottom edge or discovering major alignment errors hours too late.',
    wrongReasons: [
      'Finishing top details first is the classic cause of accidentally cutting feet or hands off the bottom edge.',
      'Soft vine charcoal erases effortlessly and welcomes compressed charcoal layers smoothly on top.',
      'Loose lay-ins set overall placement, which the artist then refines with careful comparative sighting.',
    ],
  },

  // Topic 2.5 (8 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the defining workflow of a "subtractive" (reductive) charcoal drawing?',
    answer: 'Tone the sheet mid-dark in vine charcoal first, then draw bright light planes by lifting with erasers',
    distractors: [
      'Cut physical holes through the paper with craft knives to create a 3-D lantern',
      'Draw strictly tiny outlines on untouched white paper without ever using an eraser',
      'Pour solvent paint stripper across a finished oil painting until bare wood appears',
    ],
    rationale: 'Starting from an atmospheric mid-dark charcoal tone immediately establishes unified middle value, letting kneaded, chamois, and sharp vinyl erasers carve glowing sculptural light right out of shadow.',
    wrongReasons: [
      'Cutting holes through paper creates physical 3-D relief/paper craft rather than reductive tonal drawing.',
      'Leaving bare white paper without lifting tone describes additive white-ground drawing, not subtractive drawing.',
      'Stripping finished oil paint off wood is paint removal, not reductive charcoal drawing craft.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What tactile surface technique involves scratching fine lines through a dark upper layer of oil pastel, wax crayon, or dried gouache to expose a bright underlying color layer?',
    answer: 'Sgraffito',
    distractors: [
      'Chiaroscuro',
      'Blind contour',
      'Atmospheric perspective',
    ],
    rationale: 'Sgraffito (Italian for "scratched") incises crisp linear light, fine hair, grass blades, or architectural texture cleanly through dark upper layers to reveal luminous undercoats.',
    wrongReasons: [
      'Chiaroscuro models three-dimensional volume through graduated light and shade rather than scratched incision.',
      'Blind contour is an eye-hand observational line exercise rather than a layered surface scratching method.',
      'Atmospheric perspective models receding spatial distance through muted contrast and soft edges.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How do a soft kneaded rubber eraser and a firm beveled white vinyl eraser serve two complementary roles inside a subtractive charcoal drawing?',
    answer: 'Kneaded erasers blot soft hazy halftones; beveled vinyl edges carve razor-sharp bright highlights',
    distractors: [
      'Kneaded erasers tear paper fibers deeply while vinyl erasers cannot lift any charcoal',
      'Both erasers work strictly on waterproof India ink rather than dry charcoal',
      'Vinyl erasers darken charcoal blacks while kneaded erasers spray clear acrylic fixative',
    ],
    rationale: 'Pinching and dabbing a kneaded eraser gently lifts subtle glowing transitions and reflected light, whereas slicing a crisp wedge on a firm vinyl eraser cuts dazzling specular highlights and sharp rim edges.',
    wrongReasons: [
      'Kneaded erasers lift dry pigment gently without abrasion, and firm vinyl erasers lift bright crisp streaks cleanly.',
      'Neither rubber nor vinyl erasers remove dried waterproof India ink—they excel on dry charcoal and graphite.',
      'Erasers remove pigment to reveal lighter ground rather than darkening blacks or spraying fixative.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why do oil and acrylic artists in AP Drawing often pair thin transparent shadow glazes with thick tactile "impasto" strictly in catching light passages?',
    answer: 'Physical impasto ridges catch real room light and advance visually while thin shadows recede quietly',
    distractors: [
      'Thick impasto always looks darkest and farthest away inside shadowy room corners',
      'Thin transparent dark paint cannot adhere to primed linen unless buried under inch-thick paste',
      'Impasto is strictly a dry-graphite pencil technique with zero physical paint thickness',
    ],
    rationale: 'Matching optical thickness to light physics—receding thin translucent shadows versus tactile light-catching highlight ridges—activates genuine surface manipulation and luminous spatial depth.',
    wrongReasons: [
      'Raised physical impasto catches overhead light and visually jumps forward, working best on lit planes rather than deep shadows.',
      'Thin lean paint actually bonds securely to primed canvas as the foundational base of fat-over-lean painting.',
      'Impasto specifically refers to thickly loaded physical paint or modeling paste built up with knives or stiff bristles.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student wants to create rich aged surface history before drawing a portrait of an antique violin in charcoal and conté. Which mixed-ground preparation enhances tactile surface manipulation ethically?',
    answer: 'Tone 300 gsm cotton rag with walnut wash, matte gesso brushwork, and tissue',
    distractors: [
      'Draw on shiny plastic transparency film that rejects every dry charcoal mark',
      'Print a high-resolution internet photo of old wood grain and draw tiny eyes on top',
      'Use flimsy acidic newsprint torn cleanly out of a discount grocery flyer',
    ],
    rationale: 'Hand-building a rich archival ground—combining toned washes, subtle directional matte gesso tooth, and chine-collé tissue—turns the drawing surface itself into an expressive partner in the piece.',
    wrongReasons: [
      'Smooth plastic transparency lacks tooth to grip charcoal or conté reliably.',
      'Printing an internet wood-grain photo substitutes commercial imagery for authentic hand-crafted surface manipulation.',
      'Acidic newsprint yellows rapidly, tears easily under layering, and degrades archival quality.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What is "frottage" in experimental drawing surface craft?',
    answer: 'Rubbing dry media over paper placed on textured bark, stone, or grates',
    distractors: [
      'Heating liquid encaustic wax to 900°C inside a ceramic electric kiln',
      'Drawing strictly with a computer mouse inside a flat vector logo program',
      'Erasing an entire charcoal sheet completely blank to start over clean',
    ],
    rationale: 'Frottage captures authentic physical rubbings from wood grain, masonry, leaves, or woven cloth—supplying organic tactile textures that artists can layer and integrate into drawings.',
    wrongReasons: [
      'Encaustic beeswax melts gently near 70-80°C on a palette rather than in a 900°C ceramic kiln.',
      'Frottage is a tactile physical paper-rubbing method, not computer vector drawing.',
      'Frottage adds transferred surface texture via rubbing rather than wiping a drawing blank.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'During critique of a mixed-media charcoal and pastel interior, peers note the paper feels fragile and "pilled" (fuzzy shredded fibers) in the bright center. What caused this surface damage, and how do you avoid it?',
    answer: 'Over-erasing thin low-weight paper abraded its sizing; switch to sturdy 300 gsm 100% cotton rag',
    distractors: [
      'Using a gentle kneaded eraser once on 300 gsm cotton rag immediately shreds fibers',
      'Toning paper softly with vine charcoal dissolves cotton paper into mud',
      'Pilling occurs exclusively when working with oil paint on stretched linen',
    ],
    rationale: 'Repeated harsh rubbing with abrasive erasers tears weak wood-pulp sketch paper; resilient 100% cotton rag (or sanded pastel board) withstands assertive subtractive lifting and reworking cleanly.',
    wrongReasons: [
      'Heavy 300 gsm 100% cotton rag easily endures repeated kneaded-eraser lifting without fiber pilling.',
      'Dry vine charcoal does not dissolve cotton fibers; aggressive abrasion on thin wood-pulp sheets causes pilling.',
      'Paper fiber pilling is a classic paper-surface breakdown, not an oil-on-linen phenomenon.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'How does combining raw visible ground tooth in quiet peripheral zones with dense layered media at the focal point strengthen a drawing?',
    answer: 'Varied surface density guides viewer attention naturally while keeping the work fresh and unlabored',
    distractors: [
      'Leaving corners raw proves the student ran out of time before the critique bell',
      'Covering every square millimeter identically thickly always maximizes focal clarity',
      'Bare cotton paper ground can never function intentionally inside finished AP Drawing works',
    ],
    rationale: 'Contrasting airy, breathing raw ground in subordinate spaces against rich, layered surface work at the focal area creates sophistication, optical hierarchy, and visual rest.',
    wrongReasons: [
      'Deliberate modulation from sparse airy margins to rich focal density reads as poised artistic control, not haste.',
      'Uniform heavy buildup across every corner competes with the focal center and exhausts viewer eyes.',
      'Allowing luminous toned or white cotton ground to breathe is a hallmark of great master draftsmanship.',
    ],
  },
];

module.exports = { DRAWING_ITEMS_U1_U2 };

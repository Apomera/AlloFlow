#!/usr/bin/env node
'use strict';

// 100 Original Text-Accessible AP 2-D Art and Design Deepening Items (Wave 11: 200 -> 300).
// Exact distribution: +4 items per topic across all 25 topics (1.1-5.5), +20 per unit -> [60, 60, 60, 60, 60]
// and exact 12 items/topic across all 25 topics, including 30 Node-verified 2-D design math/optics concepts.
// Note: build_ap_2d_art_and_design_foundation.cjs prefixes "This option does not fit because " to wrongReasons.

const AP2D_ITEMS_WAVE11 = [
  // ===================== UNIT 1: SUSTAINED INVESTIGATION & INQUIRY (+20 -> 60) =====================
  // Topic 1.1 (+4)
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'A student proposes the Sustained Investigation topic "Pictures of my favorite dogs." Which revision transforms this broad subject into a researchable 2-D design guiding question?',
    answer: 'How can cropped framing and high-contrast value convey kinetic canine energy?',
    distractors: [
      'Can I draw fifteen cute portraits of neighborhood pets using colored pencils?',
      'Which dog breeds are the most popular companions in suburban households today?',
      'How many hours does it take to finish fifteen animal posters before May?',
    ],
    rationale: 'A strong AP 2-D guiding question links a visual problem (cropped framing and high-contrast value) to an expressive concept (kinetic energy), inviting iterative experimentation across 15 works.',
    wrongReasons: [
      'asking a yes-or-no question about cute portraits lacks an open-ended compositional or conceptual inquiry.',
      'surveying breed popularity poses a trivia question rather than a studio-driven 2-D visual investigation.',
      'counting studio hours tracks scheduling logistics rather than guiding artistic experimentation and design choices.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Halfway through a Sustained Investigation on urban transit crowding, a designer realizes layering translucent transit maps over commuter silhouettes reveals a deeper tension than plain street photos. How should the student respond?',
    answer: 'Refine the guiding question to encompass layered mapping and document the pivot',
    distractors: [
      'Discard the first seven images and pretend the entire series began with maps',
      'Abandon the layered map breakthrough to stay locked to the September draft',
      'Submit two completely unrelated inquiries in the same fifteen-image sequence',
    ],
    rationale: 'The AP Art and Design framework rewards organic evolution of inquiry: updating the guiding question and showing process images that trace why the studio pivot occurred demonstrates genuine investigation.',
    wrongReasons: [
      'erasing earlier iterative stages hides authentic inquiry development and wastes valuable process documentation.',
      'refusing a stronger visual discovery treats the initial prompt as rigid dogma rather than living research.',
      'splitting fifteen images into unrelated themes weakens conceptual cohesion across the Sustained Investigation.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which guiding question best integrates BOTH a 2-D structural principle and a conceptual inquiry suitable for graphic design or photography?',
    answer: 'How can asymmetrical grids and typographic scale express generational memory?',
    distractors: [
      'Why did Bauhaus architects move their school from Weimar to Dessau in 1925?',
      'What software subscription costs less for high school graphic design students?',
      'How do I make every poster look visually balanced and neatly centered?',
    ],
    rationale: 'Pairing asymmetrical grids and typographic scale (2-D structural principles) with generational memory (conceptual focus) generates testable visual hypotheses across multiple studio iterations.',
    wrongReasons: [
      'asking about Bauhaus institutional history is an art-history research prompt rather than studio making.',
      'comparing software pricing addresses purchasing budgets rather than visual or conceptual studio inquiry.',
      'centering every poster aims at one static formula rather than open-ended experimentation.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ART2D4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student\'s Sustained Investigation explores food insecurity using monochrome linocuts, cyanotype grocery receipts, and duotone packaging collages. What keeps such varied 2-D media unified?',
    answer: 'A tightly focused guiding question paired with recurring visual motifs and tonal logic',
    distractors: [
      'Using the exact same brand of black ink and identical paper margins on all fifteen works',
      'Writing a two-thousand-word essay explaining why the styles do not visually connect',
      'Replacing every experimental print with plain documentary photographs at the end',
    ],
    rationale: 'Diverse 2-D processes cohere strongly when every medium shift deliberately tests the same guiding question and carries consistent visual threads such as recurring motifs, typography, or tonal contrast.',
    wrongReasons: [
      'forcing identical paper margins alone cannot unify disconnected conceptual ideas across a portfolio.',
      'written evidence is capped at 1,200 characters total and cannot rescue visually incoherent artwork.',
      'deleting meaningful printmaking experiments removes clear evidence of material and process exploration.',
    ],
  },
  // Topic 1.2 (+4)
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In the 15-image Sustained Investigation section, a student allocates 11 slots to finished 2-D works and 4 slots to annotated sketchbook spreads, color tests, and compositional revisions. Why is this allocation effective?',
    answer: 'Process images provide direct visual proof of practice, experimentation, and revision',
    distractors: [
      'College Board strictly mandates exactly four sketchbook pages in every portfolio',
      'Finished pieces count less than unfinished thumbnails in the official scoring rubric',
      'Uploading blank sketchbook grids reduces total digital image file sizes for submission',
    ],
    rationale: 'AP readers look explicitly for visual evidence of practice, experimentation, and revision; strategic process images (such as value thumbnails, failed ink tests, and layout pivots) make studio growth unmistakable.',
    wrongReasons: [
      'no fixed quota dictates exactly four process slides; students decide how best to evidence inquiry across fifteen slots.',
      'finished works and process documentation work together rather than thumbnails outweighing resolved pieces.',
      'image selection prioritizes clear evidence of artistic thinking rather than shrinking megabyte file sizes.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A photographer prepares a digital portfolio image for screen review at a 3:2 landscape aspect ratio with a long-edge dimension of 1,800 pixels. What exact pixel height preserves the 3:2 proportion without distortion?',
    answer: '1,200 pixels (yielding 2.16 megapixels at an exact 3:2 ratio)',
    distractors: [
      '1,350 pixels (which shifts the frame into a 4:3 aspect ratio)',
      '1,012 pixels (which crops the image into a 16:9 widescreen ratio)',
      '1,800 pixels (which squeezes the landscape photo into a 1:1 square)',
    ],
    rationale: 'At a 3:2 width-to-height ratio, height equals width x (2/3): 1,800 x (2/3) = 1,200 pixels, preserving true camera framing without stretching or accidental cropping (1,800 x 1,200 = 2,160,000 pixels).',
    wrongReasons: [
      '1,800 by 1,350 equals a 4:3 proportion rather than preserving the original 3:2 photographic aspect ratio.',
      '1,800 by 1,012 approximates a 16:9 widescreen frame that trims significant top and bottom image area.',
      '1,800 by 1,800 forces a square 1:1 crop that distorts or discards one-third of the horizontal composition.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How should a student sequence the 15 Sustained Investigation images so portfolio readers immediately follow the artistic journey?',
    answer: 'Order slides logically to trace inquiry development, pivotal tests, and resolved synthesis',
    distractors: [
      'Arrange all fifteen images alphabetically by their digital camera file numbers',
      'Place all rough sketches at the end after ten unrelated final posters',
      'Shuffle strong and weak images randomly so readers stay surprised throughout',
    ],
    rationale: 'Intentional sequencing lets readers see how early questions generated experiments, how process tests solved visual problems, and how later works synthesize materials, processes, and ideas at a higher level.',
    wrongReasons: [
      'arbitrary camera filenames rarely reflect deliberate conceptual progression or revision arcs.',
      'hiding process sketches at the very end disconnects them from the specific works they informed.',
      'random shuffling obscures cause-and-effect links between studio experiments and later compositional breakthroughs.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When combining three sequential revision thumbnails onto a single process slide, what layout practice maximizes clarity for portfolio reviewers?',
    answer: 'Align stages cleanly in reading order with legible spacing and brief directional labels',
    distractors: [
      'Overlap twelve tiny uncropped phone snapshots at slanted scrapbook angles',
      'Cover half of each thumbnail with dense decorative borders and cursive commentary',
      'Remove all margins so thumbnails bleed unpredictably into neighboring edges',
    ],
    rationale: 'Clean left-to-right alignment, generous white space, and concise labels let reviewers inspect compositional shifts instantly without visual clutter competing against the student\'s 2-D craft.',
    wrongReasons: [
      'overlapping slanted snapshots obscure exact design changes and demonstrate poor 2-D presentation craft.',
      'heavy borders and dense text distract readers from inspecting the actual visual revisions.',
      'removing separation gutters merges distinct thumbnails together so stage boundaries disappear.',
    ],
  },
  // Topic 1.3 (+4)
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'The Sustained Investigation written evidence allows up to 1,200 characters (including spaces) across two prompts. Which drafting strategy uses this strict character budget most effectively?',
    answer: 'State the guiding question directly and cite concrete slides showing revision and MPI synthesis',
    distractors: [
      'Spend six hundred characters narrating childhood memories of loving art class',
      'Fill both boxes with dictionary definitions of balance, rhythm, and contrast',
      'Repeat the exact same thesis sentence three times to emphasize commitment',
    ],
    rationale: 'Every character counts inside the 1,200-character cap: concise, evidence-anchored prose linking specific image numbers to material, process, and compositional pivots directly supports rubric evaluation.',
    wrongReasons: [
      'general biographical anecdotes consume scarce characters without evidencing 2-D studio experimentation.',
      'generic textbook definitions waste space because readers already know formal design terminology.',
      'repeating identical claims adds zero new evidence about how specific works evolved through revision.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student\'s first draft of Sustained Investigation written evidence totals 1,480 characters (including spaces). By what minimum percentage must the draft be trimmed to meet the 1,200-character limit cleanly?',
    answer: 'About 18.9% (cutting at least 280 characters of filler prose)',
    distractors: [
      'About 12.0% (cutting roughly 175 characters leaves it over budget)',
      'About 5.4% (cutting only 80 characters still exceeds 1,200)',
      'About 35.0% (cutting 518 characters unnecessarily strips key evidence)',
    ],
    rationale: 'Trimming 1,480 down to 1,200 requires removing at least 280 characters: 280 / 1,480 = 18.92%, achievable by replacing wordy filler with crisp slide-specific material and revision verbs.',
    wrongReasons: [
      'cutting 12% leaves about 1,302 characters, which still exceeds the hard 1,200-character submission cap.',
      'cutting 5.4% leaves 1,400 characters and fails to fit inside the digital portal text boxes.',
      'cutting 35% slashes far below 1,000 characters and risks deleting concrete slide citations.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Compare two statements for Prompt 2 (describing practice, experimentation, and revision). Which statement provides stronger portfolio evidence?',
    answer: 'Images 4-6 shifted from centered symmetry to diagonal cropping after tests showed weak eye flow',
    distractors: [
      'I worked very hard every weekend and learned so much about expressing my personal feelings',
      'My portfolio uses many nice colors, interesting textures, and creative photography techniques',
      'All fifteen images turned out great on the first try without needing any revisions',
    ],
    rationale: 'Citing specific slides (4-6), identifying the exact compositional flaw (weak eye flow from centered symmetry), and naming the visual fix (diagonal cropping) delivers verifiable evidence of revision.',
    wrongReasons: [
      'vague remarks about working hard offer no concrete visual or technical proof of studio revision.',
      'generic praise of nice colors and textures fails to link specific process experiments to outcomes.',
      'claiming zero revisions were needed contradicts the core AP expectation of iterative experimentation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ART2D1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should per-image Materials and Processes fields (100 characters each) avoid vague labels like "digital art" or "mixed media"?',
    answer: 'Specific tools, substrates, and techniques show intentional craft aligned to the idea',
    distractors: [
      'Digital submission software automatically rejects the words digital and mixed media',
      'Portfolio reviewers deduct points whenever students combine more than one medium',
      'Listing brand-name prices proves the artwork was expensive enough to score high',
    ],
    rationale: 'Naming exact substrates and processes—such as "risograph two-layer print on 120gsm cotton paper" or "double-exposure 35mm film scanned and duotone-masked"—clarifies how craft advances meaning.',
    wrongReasons: [
      'the submission portal accepts plain text freely; specificity matters for human artistic clarity, not software rules.',
      'thoughtful mixed-media synthesis is welcomed across AP 2-D whenever craft and concept align.',
      'supply costs never factor into scoring; clear material-process transparency is what informs evaluation.',
    ],
  },
  // Topic 1.4 (+4)
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why do experienced 2-D designers draw 8 to 12 small (2-inch) grayscale thumbnail sketches before committing to a full-scale poster or photographic shoot?',
    answer: 'Small thumbnails rapidly test figure-ground structure and value hierarchy at low time cost',
    distractors: [
      'Small thumbnails allow artists to finalize tiny decorative typography before planning layout',
      'Drawing twelve identical thumbnails proves steady hand copying without altering composition',
      'Thumbnails replace the need to photograph lighting tests or color swatches later',
    ],
    rationale: 'Working small suppresses distracting surface detail so the artist can rapidly compare bold shape balance, focal hierarchy, and light-dark distribution before investing hours in final execution.',
    wrongReasons: [
      'microscopic decorative typography belongs in later refinement rather than two-inch structural thumbnails.',
      'effective ideation varies framing, scale, and balance across thumbnails instead of repeating one layout.',
      'thumbnails test compositional structure first and complement—rather than replace—color and lighting tests.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student designs a 12-inch by 18-inch poster and wants to sketch miniature proportional thumbnails at an exact 1:6 linear scale. What are the thumbnail dimensions?',
    answer: '2 inches by 3 inches (preserving the exact 2:3 poster aspect ratio)',
    distractors: [
      '2 inches by 4 inches (distorting the poster into a 1:2 rectangle)',
      '3 inches by 4 inches (shifting proportions to a wider 3:4 format)',
      '4 inches by 6 inches (using a 1:3 scale instead of 1:6)',
    ],
    rationale: 'Dividing both poster dimensions by 6 gives 12/6 = 2 inches wide by 18/6 = 3 inches tall, ensuring compositional margins, grids, and diagonals transfer accurately without distortion.',
    wrongReasons: [
      '2 by 4 inches stretches the height ratio to 1:2, so layouts would crop or distort when scaled up.',
      '3 by 4 inches widens the aspect ratio to 0.75 instead of the poster\'s 0.667 proportion.',
      '4 by 6 inches is a 1:3 linear reduction (four times the area of a 1:6 thumbnail).',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When keeping a visual research sketchbook for an investigation on coastal erosion, which entry best supports AP 2-D studio ideation?',
    answer: 'Annotated shore-line contour studies paired with paper-tearing tests and color value strips',
    distractors: [
      'Five copied encyclopedia paragraphs about ocean tides with no visual experiments',
      'A neat grocery list of acrylic tube prices stapled beside a blank sketchbook page',
      'Downloaded stock photos pasted verbatim with no cropping, notes, or studio response',
    ],
    rationale: 'Combining primary visual observation (contour studies), physical material experiments (paper tearing), and value/color tests turns a sketchbook into an active design laboratory.',
    wrongReasons: [
      'copied textbook prose lacks visual problem-solving and offers little evidence of 2-D studio ideation.',
      'supply receipts do not document artistic decision-making, compositional trials, or visual research.',
      'unedited stock photos pasted without visual analysis or transformation risk unoriginal derivative work.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A graphic designer testing a book-cover concept produces three distinct prototypes: one using stark typographic negative space, one using photocopied collage texture, and one using monochrome macro photography. What stage of inquiry does this represent?',
    answer: 'Divergent visual experimentation testing how different 2-D processes reshape meaning',
    distractors: [
      'Mechanical final production ready for commercial offset printing without critique',
      'Plagiarizing three different published book covers to save studio time',
      'Abandoning the book-cover theme in favor of three unrelated school assignments',
    ],
    rationale: 'Generating parallel prototypes across typography, collage, and photography lets the designer evaluate which material-process combination communicates the conceptual tension most powerfully.',
    wrongReasons: [
      'exploratory prototypes precede critique and refinement rather than representing locked final press files.',
      'authoring three original visual approaches directly demonstrates creative ownership, not plagiarism.',
      'testing multiple solutions to one unified design brief deepens—rather than abandons—the inquiry.',
    ],
  },
  // Topic 1.5 (+4)
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student submits 15 digital illustrations of different fruit slices centered on identical white squares using the exact same flat outline brush. Why might reviewers judge this series formulaic rather than cohesive?',
    answer: 'Visual repetition replaces genuine compositional risk, conceptual evolution, and revision',
    distractors: [
      'Botanical fruit subjects are prohibited in AP 2-D Art and Design portfolios',
      'Digital illustration brushes cannot show line weight or color hierarchy',
      'Square 1:1 formats are forbidden across Sustained Investigation submissions',
    ],
    rationale: 'Cohesion grows from evolving visual questions across a shared thread, whereas plugging fifteen subjects into one locked template ("cookie-cutter formula") halts experimentation and growth.',
    wrongReasons: [
      'everyday subjects like fruit can anchor extraordinary investigations when framing, light, and meaning evolve.',
      'digital tools offer rich control over value, texture, hierarchy, and compositional variety when explored boldly.',
      'square formats are fully permitted; the weakness is static repetitive composition, not the square frame.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'How can a photographer studying abandoned rural theaters maintain strong visual cohesion across 15 images while avoiding monotonous repetition?',
    answer: 'Vary camera distance, lighting mood, and framing grids while keeping architectural decay central',
    distractors: [
      'Shoot every theater from the exact center aisle at the same focal length and exposure',
      'Insert five unrelated beach portraits to break up the architectural sequence',
      'Apply an identical heavy sepia vintage filter over every single photograph',
    ],
    rationale: 'Shifting between wide architectural frames, intimate peeling-velvet macro textures, dramatic raking light, and subtle color grading keeps the viewer engaged while anchoring every slide to the core inquiry.',
    wrongReasons: [
      'repeating one identical center-aisle viewpoint fifteen times turns a rich subject into a predictable formula.',
      'inserting unrelated beach portraits shatters conceptual continuity across the Sustained Investigation.',
      'slapping one heavy preset filter over every photo mimics superficial uniformity without compositional growth.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In an editorial poster series of 8 works, what structural device best balances visual continuity with piece-to-piece surprise?',
    answer: 'A shared modular grid and restrained accent color paired with shifting scale and hierarchy',
    distractors: [
      'Randomly changing fonts, grids, palettes, and paper ratios on every single poster',
      'Locking every headline, image box, and color swatch in identical pixel coordinates',
      'Removing all typography and focal hierarchy so every poster reads as uniform noise',
    ],
    rationale: 'A consistent underlying modular grid and disciplined palette act as the visual anchor, freeing the designer to experiment boldly with dramatic scale jumps, cropping, and asymmetrical flow.',
    wrongReasons: [
      'changing every structural rule simultaneously prevents the eight posters from reading as a unified series.',
      'freezing every element at identical coordinates creates rigid monotony instead of dynamic series growth.',
      'eliminating hierarchy flattens visual communication and destroys readability across editorial posters.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'During a mid-year critique, peers notice that Works 1-6 show strong variety in paper collage, but Works 7-9 suddenly revert to the exact layout of Work 1. What is the best next studio move?',
    answer: 'Synthesize a lesson from Works 2-6 to push Work 10 into a more complex spatial layering',
    distractors: [
      'Copy Work 1 six more times so the entire portfolio matches symmetrically',
      'Delete Works 2-6 so only the safest early template remains visible',
      'Switch abruptly to an unrelated portrait inquiry for Works 10-15',
    ],
    rationale: 'Recognizing regression to an early comfort template lets the artist harvest successful breakthroughs from Works 2-6 and propel later works toward deeper spatial and conceptual synthesis.',
    wrongReasons: [
      'repeating Work 1 six more times amplifies formulaic stagnation rather than showing studio growth.',
      'discarding experimental works removes evidence of risk-taking and iterative problem-solving.',
      'abandoning the inquiry at Work 10 fractures conceptual cohesion across the Sustained Investigation.',
    ],
  },

  // ===================== UNIT 2: 2-D ELEMENTS & COMPOSITION (+20 -> 60) =====================
  // Topic 2.1 (+4)
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In a black-and-white linocut poster, the carved white background forms the recognizable silhouette of a bridge between two dark tree trunks. What 2-D compositional strategy is operating?',
    answer: 'Figure-ground reversal activating negative space as meaningful visual content',
    distractors: [
      'Atmospheric perspective softening distant silhouettes into pale gray mist',
      'Radial symmetry radiating identical spokes from a central medallion',
      'Chromatic vibration pairing saturated red and green edges at equal value',
    ],
    rationale: 'When positive and negative areas trade visual dominance so the surrounding void reads as a purposeful shape (a bridge), figure-ground reversal turns negative space into an active conceptual actor.',
    wrongReasons: [
      'atmospheric perspective mimics deep hazy distance rather than crisp reversible positive-negative silhouettes.',
      'radial symmetry arranges forms around a center point rather than interlocking opposing figure-ground shapes.',
      'chromatic vibration depends on contrasting hues of equal value rather than a black-and-white linocut.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A graphic designer places a bold black headline occupying 36 square inches inside a 144-square-inch poster (12 in x 12 in). What exact percentage of the total picture plane remains open negative space?',
    answer: '75% negative space (108 square inches left open)',
    distractors: [
      '25% negative space (36 square inches left open)',
      '64% negative space (92 square inches left open)',
      '50% negative space (72 square inches left open)',
    ],
    rationale: 'With 36 sq in of positive ink out of 144 sq in total (36 / 144 = 25% positive), the remaining 144 - 36 = 108 sq in represents 108 / 144 = 75% negative space, giving the headline commanding breathing room.',
    wrongReasons: [
      '25% is the positive inked area (36 of 144 square inches), not the remaining open negative space.',
      '64% does not match subtracting 36 square inches from the 144-square-inch square picture plane.',
      '50% would require 72 square inches of positive ink, double the actual 36-square-inch headline.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student notices that the background behind a dark charcoal portrait feels like accidental leftover blank paper rather than an intentional shape. Which revision most effectively activates the negative space?',
    answer: 'Crop closer so the figure touches two frame edges, carving distinct negative shapes',
    distractors: [
      'Shrink the portrait to the dead center surrounded by a huge uniform margin',
      'Draw a thick rectangular box outline two inches inside the paper perimeter',
      'Erase all dark shadows on the figure so figure and ground turn equally pale',
    ],
    rationale: 'Letting the figure intersect frame edges breaks the background into purposeful, asymmetric geometric negative shapes that interlock dynamically with the subject.',
    wrongReasons: [
      'floating a small subject in the dead center creates passive, trapped border space rather than active shapes.',
      'drawing a secondary box border isolates the subject further without engaging the edges of the plane.',
      'erasing shadow values destroys tonal hierarchy and flattens figure-ground separation.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ART2D2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In an abstract collage, overlapping mid-gray cut shapes sit on a mid-gray background with minimal edge contrast. Why does the viewer struggle to read the spatial hierarchy?',
    answer: 'Ambiguous figure-ground contrast leaves edges indistinguishable at similar value',
    distractors: [
      'Collage strips must always contain at least six bright primary hues to function',
      'Abstract 2-D works cannot establish figure-ground clarity without human figures',
      'Overlapping shapes automatically produce radial balance across the center',
    ],
    rationale: 'Clear figure-ground separation depends primarily on value, texture, or edge contrast; placing mid-gray shapes on a matching mid-gray ground merges planes unless deliberate subtle ambiguity is intended.',
    wrongReasons: [
      'monochrome collages achieve crisp spatial depth easily when light, mid, and dark values contrast cleanly.',
      'non-representational shapes establish unmistakable figure-ground hierarchy through value and edge control.',
      'overlapping creates layered spatial depth rather than necessarily arranging elements radially.',
    ],
  },
  // Topic 2.2 (+4)
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'On a poster layout, a single large dark circle sits near the bottom-left corner while three small bright yellow triangles cluster near the upper right. What type of visual balance does this demonstrate?',
    answer: 'Asymmetrical balance equating dissimilar visual weights across the picture plane',
    distractors: [
      'Bilateral symmetrical balance mirroring identical shapes across a vertical axis',
      'Radial balance rotating identical wedges symmetrically around a central hub',
      'Crystallographic all-over balance distributing identical dots uniformly everywhere',
    ],
    rationale: 'Asymmetrical (informal) balance achieves dynamic equilibrium by offsetting one heavy dark mass against smaller high-chroma, high-energy accents positioned farther from the visual fulcrum.',
    wrongReasons: [
      'bilateral symmetry requires mirrored halves across a central line rather than unlike shapes on opposite corners.',
      'radial balance emanates evenly outward from a central anchor point like spokes on a wheel.',
      'all-over crystallographic balance repeats uniform units evenly without distinct weighted focal anchors.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Using the lever analogy of asymmetrical visual balance, if a heavy dark block of visual weight 6 sits 2 inches left of center, how far right of center should a lighter accent of visual weight 2 sit to balance the composition?',
    answer: '6 inches right of center (since 6 x 2 = 2 x 6 = 12 torque units)',
    distractors: [
      '2 inches right of center (matching distance regardless of visual weight)',
      '3 inches right of center (yielding only half the counterbalancing leverage)',
      '12 inches right of center (over-weighting the right edge twice as much)',
    ],
    rationale: 'Visual equilibrium mirrors lever torque (weight x distance from fulcrum): 6 x 2 = 12 on the left is balanced by 2 x 6 = 12 on the right, showing why small accents placed farther out counter large central masses.',
    wrongReasons: [
      'placing weight 2 only 2 inches from center gives torque 4, leaving the composition heavily lopsided left.',
      'placing weight 2 at 3 inches gives torque 6, still only half of the left side\'s visual pull of 12.',
      'placing weight 2 at 12 inches produces torque 24, tipping visual tension excessively to the right.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When does strict bilateral symmetry strengthen—rather than weaken—a 2-D graphic or photographic composition?',
    answer: 'When the concept seeks monumentality, calm ceremony, or stark confrontation',
    distractors: [
      'Whenever the artist wants maximum unpredictable diagonal kinetic movement',
      'Whenever a photo has messy off-center clutter that should stay unplanned',
      'Whenever the designer must fit dense uneven paragraphs of editorial copy',
    ],
    rationale: 'Symmetry is not inherently "boring": chosen intentionally, mirror symmetry communicates solemn authority, ritual stillness, or direct psychological confrontation with the viewer.',
    wrongReasons: [
      'unpredictable diagonal energy is far better served by asymmetrical framing than static mirror symmetry.',
      'unplanned clutter contradicts the disciplined axial precision that makes symmetry compelling.',
      'dense multi-column editorial copy typically requires flexible asymmetrical grids for clean legibility.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A circular vinyl record sleeve radiates concentric typographic arcs and geometric rays outward from the center spindle hole. Which balance principle governs this design?',
    answer: 'Radial balance organizing directional lines around a central focal axis',
    distractors: [
      'Asymmetrical tension pushing all visual weight into one lower edge',
      'Horizontal stratification stacking parallel horizon bands from bottom to top',
      'Random scatter eliminating any recognizable focal center on the sleeve',
    ],
    rationale: 'Radial balance anchors eye movement on a central hub (the spindle hole) while projecting rhythmic arcs and rays symmetrically outward across 360 degrees.',
    wrongReasons: [
      'asymmetrical corner weighting avoids centering elements around a shared rotational hub.',
      'horizontal stratification stacks flat bands vertically rather than radiating circularly from a center.',
      'radiating rays actively guide the viewer straight to the center rather than scattering attention randomly.',
    ],
  },
  // Topic 2.3 (+4)
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'On an event poster, the title, date, venue, and sponsors are all set in 24-point bold Helvetica of identical dark blue. Why does this poster fail as visual communication?',
    answer: 'Flat visual hierarchy forces every text block to compete equally for attention',
    distractors: [
      'Helvetica cannot be printed legibly at twenty-four points on poster stock',
      'Event posters must never include dates or venue addresses in blue ink',
      'Using a single font family automatically ruins typographic consistency',
    ],
    rationale: 'Visual hierarchy directs reading order (primary headline -> secondary date/venue -> tertiary details) through decisive contrasts in scale, weight, placement, and spacing; uniform sizing flattens priority.',
    wrongReasons: [
      'Helvetica is highly legible at 24 points; the error is setting every hierarchy tier at the exact same size.',
      'dates and venues are vital poster content and print cleanly in dark blue when prioritized clearly.',
      'sticking to one versatile font family with varied weights and sizes actually strengthens design cohesion.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A graphic designer builds a typographic hierarchy using a 1.25 (Major Third) modular scale starting from 16-point body copy. Rounding to the nearest whole point, what are the next two ascending heading tiers?',
    answer: '20 pt (subheading) and 25 pt (section heading)',
    distractors: [
      '17 pt (subheading) and 18 pt (section heading)',
      '32 pt (subheading) and 64 pt (section heading)',
      '18 pt (subheading) and 20 pt (section heading)',
    ],
    rationale: 'Multiplying iteratively by 1.25 yields 16 x 1.25 = 20 pt and 20 x 1.25 = 25 pt, establishing harmonious, unmistakable typographic steps across body, subhead, and heading tiers.',
    wrongReasons: [
      'adding only one point per tier (16-17-18) is visually imperceptible and destroys hierarchy clarity.',
      'doubling each tier (16-32-64) uses a 2.0 octave ratio rather than the 1.25 Major Third ratio.',
      '18 pt and 20 pt add a flat 2 pt per step rather than multiplying geometrically by 1.25.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a street photograph, a receding diagonal handrail, overhead power lines, and a pedestrian\'s gaze all converge toward a brightly lit doorway at the upper-right third. What compositional tools establish the focal point?',
    answer: 'Leading lines, implied gaze vectors, and localized luminance contrast working together',
    distractors: [
      'Symmetrical framing centering the doorway directly behind a blurred foreground',
      'Equal-value low-contrast lighting spreading attention evenly across the curb',
      'Random background clutter drawing the viewer out of the bottom frame edge',
    ],
    rationale: 'Converging geometric lines (rail, wires), psychological eye-line direction (gaze), and a bright highlight against darker surroundings reinforce one clear primary focal point.',
    wrongReasons: [
      'the doorway sits off-center at the upper-right third rather than centered symmetrically.',
      'strong localized light contrast—not flat uniform tone—draws the eye decisively to the doorway.',
      'converging lines keep the viewer\'s gaze circulating inside the frame rather than leaking out the edge.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ART2D2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A designer places a bright red circular badge in the extreme bottom-right corner pointing outward toward the frame border. What eye-flow problem does this create?',
    answer: 'Tangential corner pull drags the viewer\'s gaze off the page instead of circulating inward',
    distractors: [
      'Red badges are invisible to viewers when placed near neutral poster margins',
      'Placing an accent near a corner automatically locks the layout into bilateral symmetry',
      'Corner accents reduce print resolution below three hundred pixels per inch',
    ],
    rationale: 'High-contrast shapes wedged against an outer corner act as visual exits that pull the eye off the picture plane; shifting or angling elements slightly inward sustains visual flow.',
    wrongReasons: [
      'saturated red actually attracts strong visual attention—which is why placing it exiting a corner is risky.',
      'weighting a single bottom-right corner creates asymmetry rather than bilateral mirror symmetry.',
      'element placement affects visual flow and framing, not the file\'s pixel density or print DPI.',
    ],
  },
  // Topic 2.4 (+4)
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A screenprinted textile repeats a geometric wave motif across the canvas, gradually widening the wave amplitude and shifting from deep indigo to pale cyan from left to right. Which type of rhythm is created?',
    answer: 'Progressive rhythm (systematic stepwise evolution across repeated units)',
    distractors: [
      'Static regular rhythm (unchanged spacing, size, and color everywhere)',
      'Chaotic non-rhythm (zero repeating shapes or recognizable intervals)',
      'Radial alternation (rotating opposite shapes around a central point)',
    ],
    rationale: 'Progressive rhythm maintains a recognizable recurring motif while steadily transforming a visual variable—such as scale, interval, or value—guiding the eye smoothly along a directional sequence.',
    wrongReasons: [
      'regular rhythm repeats identical units at fixed spacing without widening amplitude or shifting tint.',
      'the recurring geometric wave clearly establishes deliberate rhythmic cadence rather than chaos.',
      'left-to-right linear progression moves horizontally across the plane rather than rotating around a hub.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a printmaking series of repeating architectural windows, the artist breaks the strict 4x4 grid by leaving one window brightly lit in warm ochre while fifteen remain cool slate gray. What principle operates here?',
    answer: 'Controlled variation (breaking pattern deliberately to forge an unmistakable focal point)',
    distractors: [
      'Accidental registration error caused by misaligning the printing block',
      'Uniform all-over pattern eliminating all emphasis across the sixteen panes',
      'Monochromatic value flattening removing color temperature contrast',
    ],
    rationale: 'Establishing a disciplined visual rhythm makes a single intentional anomaly (warm ochre breaking cool slate repetition) immediately commanding, fusing rhythm with focal emphasis.',
    wrongReasons: [
      'deliberately coloring one pane warm ochre is an intentional conceptual break, not a registration slip.',
      'introducing a glowing ochre exception directly creates hierarchy rather than uniform all-over sameness.',
      'pairing warm ochre against cool slate explicitly leverages color temperature contrast.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A photographic diptych alternates wide vertical building columns with narrow sky slivers in an ABABAB cadence. What kind of visual rhythm is established?',
    answer: 'Alternating rhythm pairing contrasting widths and light-dark values in sequence',
    distractors: [
      'Flowing organic rhythm formed exclusively by undulating botanical curves',
      'Random rhythm lacking any predictable interval between vertical shapes',
      'Symmetrical focal isolation showing one solitary tower in empty sky',
    ],
    rationale: 'Alternating rhythm (ABABAB) creates lively visual pulse by cycling systematically between two distinct formal states—here wide dark stone masses and narrow bright sky intervals.',
    wrongReasons: [
      'crisp architectural columns and narrow straight sky slits produce geometric alternation rather than organic curves.',
      'a consistent ABABAB sequence exhibits clear structured intervals rather than random spacing.',
      'repeating alternating columns contrasts directly with isolating a single solitary tower.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ART2D2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why does a collage that varies size, spacing, angle, color, and texture randomly on every single scrap often feel visually exhausting rather than rhythmic?',
    answer: 'Rhythm requires an underlying recurring interval or motif against which variation is measured',
    distractors: [
      'Collage strips must always be cut into identical one-inch squares to work',
      'Viewers cannot perceive rhythm unless exact mathematical symmetry is present',
      'Rhythm applies strictly to music theory and never operates in visual 2-D art',
    ],
    rationale: 'Without a repeating anchor (such as consistent orientation, palette family, or proportional beat), constant unregulated change dissolves into visual noise instead of readable cadence.',
    wrongReasons: [
      'dynamic collages thrive on varied strip sizes as long as some recurring visual thread anchors the eye.',
      'asymmetrical progressive and flowing rhythms thrive without rigid mirror symmetry.',
      'visual rhythm—the paced repetition and variation of elements—is a foundational 2-D design principle.',
    ],
  },
  // Topic 2.5 (+4)
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A minimalist logo shows three black pac-man-like wedges arranged so the viewer clearly perceives a crisp white equilateral triangle floating in the center even though no triangle outline is drawn. Which Gestalt principle explains this?',
    answer: 'Closure (the brain mentally completes implied contours from incomplete edges)',
    distractors: [
      'Proximity (grouping elements solely because they touch one another)',
      'Atmospheric fading (softening contrast to imply distant horizon haze)',
      'Chromatic adaptation (eyes shifting hue perception under warm lamps)',
    ],
    rationale: 'Gestalt closure causes the human visual system to bridge gaps and perceive a complete implied form (here a Kanizsa triangle) when surrounding fragments align convincingly.',
    wrongReasons: [
      'proximity groups nearby items into clusters, whereas perceiving an undrawn central contour is specifically closure.',
      'atmospheric fading alters depth via pale haze rather than creating sharp implied geometric silhouettes.',
      'chromatic adaptation adjusts color balance under changing lighting rather than completing missing edges.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'On a 1,500 px by 900 px landscape canvas, where are the four Rule-of-Thirds focal intersection coordinates (measured as x from left, y from top)?',
    answer: 'x at 500 px or 1,000 px, and y at 300 px or 600 px',
    distractors: [
      'x at 750 px only, and y at 450 px only (the exact geometric center)',
      'x at 375 px or 1,125 px, and y at 225 px or 675 px (quarter divisions)',
      'x at 600 px or 900 px, and y at 400 px or 500 px (arbitrary inner box)',
    ],
    rationale: 'Dividing width (1,500 / 3 = 500 -> 500 and 1,000 px) and height (900 / 3 = 300 -> 300 and 600 px) locates the four classic off-center Rule-of-Thirds power points.',
    wrongReasons: [
      '(750, 450) is the exact midpoint (1/2) rather than the off-center 1/3 and 2/3 grid intersections.',
      '375/1,125 and 225/675 represent 1/4 and 3/4 coordinates rather than Rule-of-Thirds lines.',
      '600/900 and 400/500 do not equal one-third and two-thirds of 1,500 and 900 pixels.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A graphic designer constructs a Golden Rectangle whose shorter height is 10 inches using the Golden Ratio (phi approximately 1.618). What width completes the Golden Rectangle, and what is the ratio of the remaining strip after cutting off a 10 x 10 square?',
    answer: 'Width 16.18 inches; the remaining 6.18 x 10 strip retains the exact same 1.618 ratio',
    distractors: [
      'Width 14.14 inches; the remaining strip forms an exact 2:1 narrow band',
      'Width 15.00 inches; the remaining 5 x 10 strip repeats a 3:2 ratio',
      'Width 20.00 inches; cutting off a square leaves another identical 10 x 10 square',
    ],
    rationale: 'Phi satisfies (1 + sqrt(5))/2 ≈ 1.618034: 10 x 1.618 = 16.18 in, and removing a 10 x 10 square leaves 10 / 6.18034 ≈ 1.618, producing self-similar golden subdivisions.',
    wrongReasons: [
      '14.14 inches (10 x sqrt(2)) produces an ISO DIN A-series sheet rather than a Golden Rectangle.',
      '15.00 inches yields a 3:2 proportion whose leftover 5 x 10 strip is 2:1 rather than self-similar.',
      '20.00 inches forms a double square (2:1) rather than a 1.618 Golden Rectangle.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'International DIN A-series paper sizes (A4, A3, A2) use a height-to-width aspect ratio of sqrt(2) ≈ 1.414. What unique 2-D layout advantage does this exact ratio provide when folding or halving a poster?',
    answer: 'Halving the long edge yields two smaller sheets with the exact same 1.414 aspect ratio',
    distractors: [
      'Halving the long edge turns every rectangular poster into two exact 1:1 squares',
      'Halving the long edge changes the aspect ratio from 1.414 to 1.618 golden ratio',
      'Halving the long edge doubles the print DPI automatically without resampling',
    ],
    rationale: 'Because sqrt(2) / 1 = 1 / (sqrt(2)/2) = sqrt(2), folding A3 in half creates two A4 sheets of identical aspect ratio, letting posters scale across booklet and brochure sizes without re-cropping.',
    wrongReasons: [
      'a 2:1 double-square sheet halves into 1:1 squares, whereas a sqrt(2):1 sheet preserves its 1.414 ratio.',
      'halving a sqrt(2):1 rectangle yields sqrt(2):1 again, never changing into the 1.618 golden ratio.',
      'cutting paper physically changes sheet size without altering the stored pixel resolution of an image file.',
    ],
  },

  // ===================== UNIT 3: COLOR THEORY, LIGHT & VALUE (+20 -> 60) =====================
  // Topic 3.1 (+4)
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In paint mixing, how do a TINT, a TONE, and a SHADE of pure cobalt blue differ from one another?',
    answer: 'Tint adds white, tone adds gray (lower chroma), and shade adds black',
    distractors: [
      'Tint adds black, tone adds yellow, and shade adds pure white pigment',
      'Tint changes hue to green, tone raises saturation, and shade removes pigment',
      'Tint, tone, and shade are interchangeable terms meaning identical brightness',
    ],
    rationale: 'Distinguishing value shifts from saturation shifts gives artists precise control: white creates high-value tints, neutral gray creates muted tones, and black creates low-value shades.',
    wrongReasons: [
      'adding black creates a darker shade rather than a light tint, and adding white creates a tint rather than a shade.',
      'shifting blue toward green changes hue rather than creating a tint, and tone always reduces chroma.',
      'each term specifies a distinct pigment modification along value or saturation axes.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Two swatches—vivid lemon yellow and deep ultramarine blue—are photographed straight out of the tube and converted to grayscale. Why does yellow read much lighter than ultramarine?',
    answer: 'Each pure hue possesses a distinct inherent (local) value even at maximum saturation',
    distractors: [
      'Grayscale cameras accidentally delete all yellow pixels during conversion',
      'Ultramarine blue always has zero saturation compared to lemon yellow',
      'All pure spectral hues share an identical 50% middle-gray luminance value',
    ],
    rationale: 'Hues carry dramatically different natural values at full chroma: yellow sits near the top of the value scale (high luminance) while blue-violet sits near the dark end—crucial when planning grayscale legibility.',
    wrongReasons: [
      'grayscale conversion computes accurate relative luminance rather than erasing yellow pixels.',
      'ultramarine can be intensely saturated (high chroma) while still sitting low on the light-dark value scale.',
      'assuming all saturated colors share equal value causes weak contrast and muddy compositions.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an editorial illustration, the artist lowers the saturation (chroma) of every background building to muted gray-blues while keeping one foreground umbrella at full crimson chroma. What visual effect results?',
    answer: 'Chroma contrast isolates the umbrella as an immediate focal point and pushes buildings back',
    distractors: [
      'Lowering background saturation causes the buildings to leap forward over the umbrella',
      'Muted gray-blues increase visual clutter and erase depth separation',
      'Full crimson saturation makes the umbrella disappear into the background',
    ],
    rationale: 'Saturated hues advance visually and command attention while desaturated colors recede; reserving peak chroma for one focal accent maximizes clarity and spatial depth.',
    wrongReasons: [
      'desaturated cool tones recede spatially rather than leaping ahead of a vivid foreground accent.',
      'quieting background saturation reduces visual noise and clarifies depth planes.',
      'high chroma against muted surroundings makes the crimson umbrella stand out unmistakably.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Using WCAG relative luminance (L = 0.2126R + 0.7152G + 0.0722B for linearized channels), why does pure green (#00FF00, L ≈ 0.715) look dramatically brighter to human vision than pure blue (#0000FF, L ≈ 0.072)?',
    answer: 'Human photopic cone vision is nearly ten times more sensitive to green wavelengths than deep blue',
    distractors: [
      'Digital monitors emit ten times higher electrical wattage to blue pixels than green',
      'Blue light always converts into white before reaching the human retina',
      'Relative luminance weights red, green, and blue identically at 0.333 each',
    ],
    rationale: 'Because human M- and L-cones peak near yellow-green, green contributes 71.52% of perceived white luminance versus just 7.22% for blue—explaining why pure blue text on black is nearly illegible.',
    wrongReasons: [
      'luminance disparity arises from human retinal sensitivity, not tenfold wattage on blue subpixels.',
      'blue wavelengths remain short-wavelength blue light and register at low perceived brightness.',
      'simple RGB averaging (0.333 each) ignores human perceptual luminance and mispredicts design contrast.',
    ],
  },
  // Topic 3.2 (+4)
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'On a standard 360-degree hue wheel (0° red, 120° green, 240° blue), a designer chooses a base hue at 30° (warm orange). What exact hue angle is its direct complement?',
    answer: '210° (cool azure blue, exactly 180° opposite)',
    distractors: [
      '120° (pure green, only 90° away)',
      '150° (spring green, 120° triadic offset)',
      '60° (yellow, 30° analogous neighbor)',
    ],
    rationale: 'Direct complements sit exactly 180° apart across the hue wheel: (30° + 180°) mod 360° = 210°, pairing warm orange with cool azure for maximum hue contrast.',
    wrongReasons: [
      '120° lies only 90° away (a square/tetradic quarter step), not opposite on the color wheel.',
      '150° sits 120° away from 30°, forming part of a triadic harmony rather than a direct complement.',
      '60° sits just 30° away, making it an analogous neighbor of 30° orange.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Starting from a primary poster hue at 210° (azure blue), which two hue angles complete a balanced TRIADIC color harmony?',
    answer: '330° (magenta-rose) and 90° (chartreuse yellow-green), spaced 120° apart',
    distractors: [
      '180° (cyan) and 240° (deep blue), spaced 30° apart',
      '30° (orange) and 120° (green), uneven 90° and 180° gaps',
      '0° (red) and 60° (yellow), clustered inside one warm quadrant',
    ],
    rationale: 'Triadic harmonies divide the 360° hue wheel into three equal 120° intervals: (210° + 120°) = 330° and (210° + 240°) mod 360° = 90°, offering vibrant multi-hue energy when one hue dominates.',
    wrongReasons: [
      '180°, 210°, and 240° sit 30° apart, forming an analogous scheme rather than a triadic triangle.',
      '30° is the direct complement of 210° (180° away), breaking equal 120° triadic spacing.',
      '0° and 60° sit 150° and 210° from 210° rather than forming three equidistant 120° vertices.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A book-cover illustrator wants high contrast against a 0° red focal motif without the harsh vibration of direct 180° cyan-green. Which hue angles form a SPLIT-COMPLEMENTARY harmony with 0°?',
    answer: '150° and 210° (flanking the 180° complement by ±30°)',
    distractors: [
      '30° and 330° (analogous neighbors flanking the 0° base hue)',
      '90° and 270° (perpendicular 90° offsets without opposing tension)',
      '180° alone (repeating the harsh direct complement)',
    ],
    rationale: 'A split-complementary palette replaces the direct 180° opposite with its two ±30° neighbors (180° - 30° = 150° and 180° + 30° = 210°), preserving strong tension while softening edge vibration.',
    wrongReasons: [
      '30° and 330° sit right next to 0°, creating a warm analogous palette rather than split-complementary contrast.',
      '90° and 270° sit halfway around the wheel rather than flanking the opposite complement at 180°.',
      'using 180° alone keeps the exact direct complementary clash the illustrator wants to refine.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When designing a poster with an analogous harmony (e.g., teal 180°, cerulean 210°, indigo 240°), what prevents the composition from feeling muddy or monotonous?',
    answer: 'Strong light-to-dark value range and clear dominance of one hue over supporting hues',
    distractors: [
      'Applying all three analogous hues at identical 33% areas and identical middle value',
      'Adding neon orange, hot pink, and lime green borders around every text block',
      'Avoiding all dark shadows and bright highlights across the entire poster',
    ],
    rationale: 'Analogous palettes naturally feel unified in hue, so crisp readability depends on wide value contrast (deep indigo darks against airy pale teal lights) and unequal proportional dominance (e.g., 60-30-10).',
    wrongReasons: [
      'splitting three closely related hues into equal areas and identical values erases hierarchy and creates monotony.',
      'injecting unrelated neon accents breaks the analogous color strategy rather than refining value structure.',
      'eliminating darks and lights compresses tonal range and makes typography hard to read.',
    ],
  },
  // Topic 3.3 (+4)
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Following Josef Albers\'s color interaction studies, a single identical middle-gray square looks noticeably darker when placed on a bright white ground than when placed on a charcoal black ground. What phenomenon is this?',
    answer: 'Simultaneous value contrast (surrounding ground shifts perceived lightness)',
    distractors: [
      'Subtractive ink drying shift (pigment darkening unevenly after printing)',
      'Chromatic aberration (camera lens fringing along high-contrast edges)',
      'Linear perspective foreshortening (shrinking objects toward a horizon)',
    ],
    rationale: 'Simultaneous contrast occurs in the human eye-brain system whenever adjacent tones push each other visually toward opposites—light grounds make mid-grays look darker, and dark grounds make them glow lighter.',
    wrongReasons: [
      'the exact same physical gray swatch changes appearance instantly on screen or paper without drying shifts.',
      'chromatic aberration is a lens optics artifact producing purple/green halos rather than perceived value shift.',
      'foreshortening compresses spatial length in depth rather than altering perceived brightness of flat gray.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student sets small 11-point body text in vivid pure red directly on a vivid pure cyan-green background of nearly identical medium value. Why do readers complain the text hurts to read?',
    answer: 'Optical vibration (chromostereopsis) at equal-value complementary boundaries destroys edge clarity',
    distractors: [
      'Red and green inks cannot physically be displayed next to each other on screens',
      'Eleven-point text is always too huge to fit cleanly inside poster columns',
      'Complementary hues always produce grayscale contrast above twenty-one to one',
    ],
    rationale: 'Juxtaposing highly saturated complements of equal luminance triggers shimmering optical vibration along letter edges and fails luminance contrast requirements—making small text fatiguing to read.',
    wrongReasons: [
      'screens display red and green side by side effortlessly; the problem is perceptual edge shimmer, not hardware.',
      'eleven-point text is standard small body size rather than oversized display typography.',
      'equal-value complements actually yield very low grayscale luminance contrast rather than 21:1 black-on-white.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an interior portrait photograph lit by warm golden window light on the left and cool north-sky fill light in the shadows on the right, how does color temperature sculpt 2-D form?',
    answer: 'Warm highlights advance visually while cool shadows recede, amplifying perceived depth',
    distractors: [
      'Warm and cool light cancel out into flat neutral white with zero modeling',
      'Cool shadows always appear brighter than warm direct sunlight on skin',
      'Color temperature only affects oil paintings and has no effect in photography',
    ],
    rationale: 'Warm-versus-cool temperature opposition across lit and shadowed planes reinforces value turn, making highlights step forward and shaded planes turn persuasively into depth.',
    wrongReasons: [
      'directional warm key light paired with cool ambient shadow preserves separate temperatures rather than canceling flat.',
      'ambient cool shadows sit lower in luminance than direct sunlit highlights, strengthening contrast.',
      'photographic lighting relies heavily on Kelvin temperature differences between warm sun/tungsten and cool shade.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A neutral warm-gray square placed inside an intense saturated orange field begins to appear noticeably cool bluish-gray. Why does this perceptual shift happen?',
    answer: 'Simultaneous hue contrast induces the psychological complement (blue) into the adjacent neutral',
    distractors: [
      'Orange paper physically bleeds blue dye across the cut collage boundary',
      'Warm gray always shifts toward brighter orange when surrounded by orange',
      'Human eyes cannot perceive gray tones whenever saturated colors appear nearby',
    ],
    rationale: 'Intense orange fatigues warm-sensitive visual pathways, causing the surrounding neutral gray to take on the complementary cool blue tint—a powerful tool for subtle chromatic harmony.',
    wrongReasons: [
      'the hue shift is purely optical and perceptual, occurring even between sealed digital color blocks.',
      'simultaneous contrast pushes adjacent neutrals toward the OPPOSITE hue (blue), not toward the surrounding orange.',
      'eyes perceive gray vividly; context simply tilts its apparent temperature toward the surrounding color\'s complement.',
    ],
  },
  // Topic 3.4 (+4)
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A charcoal and photography series uses mostly deep shadows (values 7-10) with small slivers of crisp highlight (values 1-2) to evoke mystery and quiet tension. What tonal key is this?',
    answer: 'Low-key tonal structure dominated by dark values with selective bright accents',
    distractors: [
      'High-key tonal structure dominated by airy whites and pale pastel tints',
      'Mid-key flat structure compressing every shape into 50% neutral gray',
      'Full-chroma posterization removing all neutral darks and shadows',
    ],
    rationale: 'A low-key value plan concentrates the majority of picture-plane area in dark tones so narrow bright highlights carry dramatic emotional weight and crisp focal emphasis.',
    wrongReasons: [
      'high-key compositions sit predominantly in light pale values (values 1-3) for bright, open moods.',
      'mid-key compositions avoid deep shadows and crisp highlights, hovering around middle grays.',
      'posterization flattens gradients into bright bands rather than using dark-value chiaroscuro atmosphere.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'For accessible UI and poster typography, WCAG AA requires a minimum luminance contrast ratio of 4.5:1 using (L1 + 0.05) / (L2 + 0.05). What exact contrast ratio does dark charcoal text (L2 = 0.05) on an off-white card (L1 = 0.85) achieve?',
    answer: '9.0:1 (comfortably exceeding both WCAG AA 4.5:1 and AAA 7.0:1)',
    distractors: [
      '17.0:1 (forgetting the +0.05 ambient flare offset in numerator and denominator)',
      '4.2:1 (falling short of the 4.5:1 AA accessibility threshold)',
      '21.0:1 (the theoretical maximum reserved exclusively for pure black on pure white)',
    ],
    rationale: 'Computing (0.85 + 0.05) / (0.05 + 0.05) = 0.90 / 0.10 = 9.0:1 confirms exceptional tonal legibility exceeding both 4.5:1 AA and 7.0:1 AAA contrast standards.',
    wrongReasons: [
      'dividing 0.85 by 0.05 omits the mandatory +0.05 ambient-glare constant in the WCAG contrast formula.',
      '9.0:1 is more than double the 4.5:1 minimum rather than falling below accessible contrast.',
      '21.0:1 equals (1.0 + 0.05) / (0.0 + 0.05) and applies strictly to pure #000000 on pure #FFFFFF.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why do 2-D illustrators routinely inspect a colorful work in temporary grayscale mode ("value check") mid-process?',
    answer: 'Stripping hue reveals whether focal hierarchy and spatial planes hold up on value alone',
    distractors: [
      'AP 2-D portfolios require converting all final color artworks into black-and-white',
      'Grayscale mode permanently increases the megapixel resolution of low-res files',
      'Hue choices never influence mood once grayscale values are adjusted',
    ],
    rationale: '"Value does all the work, color gets all the credit": checking grayscale quickly exposes competing mid-tones where vivid hues fooled the eye into overlooking weak structural contrast.',
    wrongReasons: [
      'full-color artworks are warmly welcomed; grayscale checking is purely a diagnostic studio step.',
      'desaturating an image alters color channels without creating new spatial pixels or resolution.',
      'hue temperature and harmony still profoundly shape emotional resonance once value structure is solid.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a layered cut-paper landscape, how does atmospheric (aerial) perspective signal deep spatial recession across four receding mountain ridges?',
    answer: 'Distant ridges progressively decrease in value contrast, edge sharpness, and saturation',
    distractors: [
      'Distant ridges grow darker, sharper, and more intensely saturated than foreground trees',
      'All four ridges share identical stark black silhouettes with razor-sharp contrast',
      'Background ridges are enlarged three times taller than foreground framing rocks',
    ],
    rationale: 'Airborne particles scatter light over distance, softening edges, muting chroma, cooling hues, and compressing dark-light contrast on far planes while keeping foreground planes bold and crisp.',
    wrongReasons: [
      'making far ridges sharper and higher-contrast pulls them visually forward, collapsing spatial depth.',
      'uniform black silhouettes flatten depth into decorative pattern rather than atmospheric recession.',
      'exaggerating background scale contradicts linear perspective diminution across receding space.',
    ],
  },
  // Topic 3.5 (+4)
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student designs a neon-cyan and electric-magenta concert poster in RGB on a backlit tablet, then feels shocked when the offset CMYK proof prints noticeably duller. What explains this shift?',
    answer: 'Subtractive CMYK ink on paper has a smaller color gamut than emissive RGB screen light',
    distractors: [
      'CMYK printers randomly swap cyan and magenta plates during every proof run',
      'RGB files cannot contain magenta or cyan values on digital tablets',
      'Paper absorbs zero light and emits brighter neon wavelengths than LEDs',
    ],
    rationale: 'Backlit RGB screens emit additive light covering intense neons outside the printable CMYK subtractive ink gamut; soft-proofing in CMYK before final export prevents unexpected print dulling.',
    wrongReasons: [
      'calibrated CMYK presses align plates accurately; the dullness comes from physical ink gamut limits.',
      'cyan (G+B) and magenta (R+B) are secondary RGB screen colors that glow vividly on LED displays.',
      'paper reflects ambient light subtractively rather than emitting luminous neon light like a monitor.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In additive RGB display mixing (each channel 0-255), combining full Red (255,0,0) with full Green (0,255,0) produces bright Yellow (255,255,0). What happens when combining full Cyan, Magenta, and Yellow pigments in subtractive print?',
    answer: 'They absorb most light to yield muddy dark brown, requiring K (black ink) for crisp deep darks',
    distractors: [
      'They emit pure glowing white light brighter than the underlying uncoated paper',
      'They produce vivid luminous neon yellow identical to an RGB display',
      'They cancel out chemically and leave the printed page completely blank',
    ],
    rationale: 'Because real-world CMY inks have spectral impurities, overprinting 100% C+M+Y yields murky dark brown and excessive ink saturation, so four-color printing adds Key Black (K) for crisp shadows and text.',
    wrongReasons: [
      'combining full channels yields white only in additive RGB light, never in subtractive CMY ink.',
      'mixing cyan and magenta into yellow absorbs red and green light, darkening rather than brightening yellow.',
      'overprinting inks deposits heavy pigment rather than leaving blank white paper.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student prepares an 8 in x 10 in editorial poster for full-bleed commercial printing with a standard 0.125-inch bleed on all four sides at 300 PPI. What exact pixel dimensions must the print-ready bleed canvas have?',
    answer: '2,475 x 3,075 pixels (8.25 in x 10.25 in at 300 PPI)',
    distractors: [
      '2,400 x 3,000 pixels (omitting the 0.125-inch bleed margins on all sides)',
      '594 x 738 pixels (exporting at 72 PPI web resolution instead of 300 PPI)',
      '2,438 x 3,038 pixels (adding bleed on only two edges instead of all four)',
    ],
    rationale: 'Adding 0.125 in to both left/right and top/bottom yields 8.25 in x 10.25 in; multiplying by 300 PPI gives 8.25 x 300 = 2,475 px wide by 10.25 x 300 = 3,075 px tall so trimming leaves zero white slivers.',
    wrongReasons: [
      '2,400 x 3,000 pixels matches the exact trim size with zero bleed, risking white slivers if the cutter shifts.',
      '594 x 738 pixels at 72 PPI will print severely pixelated and blurry at 8 by 10 inches.',
      'adding 0.125 in only once per axis covers only two sides, leaving the opposite two edges unprotected.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP 2-D digital portfolio image intended for online College Board screen viewing be exported in the sRGB color profile rather than an untagged CMYK press file?',
    answer: 'sRGB ensures consistent color accuracy across web browsers and standard viewing monitors',
    distractors: [
      'sRGB automatically converts photographs into scalable vector line art',
      'Web browsers always display CMYK files at triple the color saturation of sRGB',
      'sRGB deletes alpha transparency by cropping twenty percent off every border',
    ],
    rationale: 'Digital portfolio readers view submissions on calibrated RGB monitors via web browsers; exporting clean sRGB JPEGs prevents browser color-profile misinterpretation and unpredictable neon/muddy shifts.',
    wrongReasons: [
      'sRGB is a raster color space profile and does not convert pixel photographs into mathematical vectors.',
      'browsers often misrender raw CMYK files with inverted or bizarrely distorted hues rather than clean accuracy.',
      'converting a color profile to sRGB never crops the image dimensions or margins.',
    ],
  },

  // ===================== UNIT 4: 2-D MEDIA, PHOTO & DIGITAL CRAFT (+20 -> 60) =====================
  // Topic 4.1 (+4)
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A graphic designer lays out a 1,200-pixel-wide magazine spread on a 12-column grid with 20-pixel gutters between columns and 40-pixel outer margins on both left and right edges. What exact pixel width is each column?',
    answer: '75 pixels per column (900 px across 12 columns + 220 px gutters + 80 px margins)',
    distractors: [
      '100 pixels per column (ignoring both outer margins and all eleven gutters)',
      '80 pixels per column (exceeding the 1,200-pixel spread width by 60 pixels)',
      '60 pixels per column (leaving 180 pixels of unaccounted dead space)',
    ],
    rationale: 'Subtracting two 40 px margins (80 px) and eleven 20 px gutters (220 px) from 1,200 px leaves 900 px; dividing evenly across 12 columns yields 900 / 12 = 75 px per column.',
    wrongReasons: [
      '100 px x 12 = 1,200 px leaves zero pixels for either outer page margins or inter-column gutters.',
      '80 px x 12 + 220 + 80 = 1,260 px, overflowing the 1,200-pixel spread boundary.',
      '60 px x 12 + 220 + 80 = 1,020 px, leaving 180 unused pixels outside the grid.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What is the precise typographic distinction between KERNING, TRACKING, and LEADING when refining an editorial poster?',
    answer: 'Kerning tunes one letter pair, tracking scales whole-word spacing, leading sets vertical line spacing',
    distractors: [
      'Kerning sets vertical line height, tracking bolds headlines, leading swaps serif fonts',
      'Kerning scales image DPI, tracking aligns page margins, leading outlines drop shadows',
      'Kerning, tracking, and leading all adjust only the horizontal width of a single letter',
    ],
    rationale: 'Refined typographic craft relies on all three controls: optical kerning fixes awkward pairs like "AV", tracking adjusts overall letter density, and leading (typically 1.2x-1.45x font size) gives lines clean breathing room.',
    wrongReasons: [
      'vertical line height is leading (from metal lead strips), never kerning, and tracking adjusts spacing, not weight.',
      'all three terms govern typographic spacing rather than raster DPI, page margins, or drop shadows.',
      'horizontal letter distortion (stretching glyph width) is avoided; these three control inter-glyph and inter-line space.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'For 10-point editorial body copy set at a clean 140% leading ratio, what exact leading (baseline-to-baseline distance) should the designer specify?',
    answer: '14 pt leading (often written 10/14 pt for airy readability)',
    distractors: [
      '10 pt leading (solid setting where ascenders and descenders collide)',
      '28 pt leading (excessive spacing making lines read as disconnected strips)',
      '7 pt leading (negative leading causing consecutive lines to overlap)',
    ],
    rationale: 'Multiplying 10 pt type by 1.40 gives 14 pt leading (10/14 pt), providing 4 points of open inter-line air so the eye tracks smoothly from the end of one line to the start of the next.',
    wrongReasons: [
      '10/10 solid leading leaves zero vertical air between ascenders and descenders, crowding body paragraphs.',
      '28 pt leading (280%) splits paragraphs into isolated horizontal stripes that break reading flow.',
      '7 pt leading is smaller than the type size itself, forcing lines of text to crash on top of each other.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When designing a bold logo that must scale cleanly from a 1-inch lapel pin up to a 12-foot exhibition banner, why should the designer build the master mark as vector artwork rather than a 300 PPI raster bitmap?',
    answer: 'Vector Bezier paths recalculate crisp edges mathematically at any physical magnification',
    distractors: [
      'Vector files can store photographic skin pores better than raw camera sensors',
      'Raster bitmaps cannot store black-and-white shapes at three hundred pixels per inch',
      'Vector files automatically convert RGB colors into hand-mixed oil paint',
    ],
    rationale: 'Resolution-independent vector paths (SVG/PDF/AI) remain razor-sharp at billboard scale with tiny file sizes, whereas enlarging a 1-inch 300 PPI raster file to 12 feet stretches pixels into blocky stair-steps.',
    wrongReasons: [
      'continuous-tone photographic detail belongs to high-resolution raster imaging, not geometric vector paths.',
      '300 PPI raster bitmaps reproduce sharp 1-inch graphics fine; they fail only when enlarged drastically.',
      'vector geometry governs edge scalability rather than mixing physical oil pigments.',
    ],
  },
  // Topic 4.2 (+4)
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A photographer achieves a balanced portrait exposure at 1/250 s, f/4, ISO 400, but wants shallower depth of field by opening the aperture two full stops to f/2. To keep the exact same exposure (ISO 400 fixed), what shutter speed is required?',
    answer: '1/1000 s (two stops faster to offset 4x more light entering at f/2)',
    distractors: [
      '1/60 s (two stops slower, which overexposes the frame by four full stops)',
      '1/500 s (only one stop faster, leaving the portrait one stop overexposed)',
      '1/250 s unchanged (ignoring the fourfold increase in lens aperture area)',
    ],
    rationale: 'Opening from f/4 -> f/2.8 -> f/2 increases aperture diameter by 2x and light-gathering area by 4x (+2 EV); reciprocity demands shortening shutter time by 2 stops: 1/250 -> 1/500 -> 1/1000 s.',
    wrongReasons: [
      'slowing to 1/60 s lets in 4x MORE light on top of f/2, blowing out highlights by +4 stops.',
      '1/500 s compensates for only one stop (f/2.8), leaving the f/2 frame one full stop too bright.',
      'keeping 1/250 s unchanged overexposes the photograph by two full stops.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A studio photographer wants to capture crisp rushing waterfall droplets frozen mid-air while keeping both foreground rocks and distant cliffs tack-sharp. Which camera settings combination best achieves BOTH goals in bright daylight?',
    answer: 'Fast shutter (1/1000 s) + small aperture (f/11) + adjusted ISO for balanced exposure',
    distractors: [
      'Slow shutter (1/4 s) + wide aperture (f/1.8) to blur water and background',
      'Slow shutter (2 s) + small aperture (f/16) to turn rushing water into silky mist',
      'Fast shutter (1/2000 s) + wide aperture (f/1.4) isolating only one foreground pebble',
    ],
    rationale: 'Fast shutter speed freezes rapid motion cleanly, while a narrow aperture (high f-number like f/11) expands depth of field so foreground rocks and distant cliffs remain sharp simultaneously.',
    wrongReasons: [
      '1/4 s streaks moving water into motion blur and f/1.8 melts distant cliffs out of focus.',
      'a two-second exposure intentionally creates silky blurred water rather than freezing crisp droplets.',
      'f/1.4 produces paper-thin depth of field that blurs distant cliffs completely out of focus.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When photographing a weathered stone relief for an AP 2-D texture series, why does low-angle side lighting ("raking light") reveal dramatically richer surface relief than flat on-camera flash?',
    answer: 'Oblique side rays cast long micro-shadows across crevices that accentuate tactile 2-D texture',
    distractors: [
      'Side lighting erases all dark shadows so every stone ridge turns uniform flat white',
      'On-camera flash always bends camera lenses into wide-angle fisheye distortion',
      'Raking light works exclusively in complete darkness without any light source',
    ],
    rationale: 'Light skimming almost parallel to a textured plane illuminates raised edges brightly while throwing pits and ridges into crisp cast shadows, whereas front-on flash fills and flattens surface depth.',
    wrongReasons: [
      'flat front-on flash—not raking side light—is what washes out shadow relief and flattens surface texture.',
      'flash position affects shadow direction and contrast, never optical lens focal distortion.',
      'raking light specifically uses a directional light source positioned at a sharp grazing angle.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Two portraits of the same subject frame the face at identical size: Photo A is shot close up with a 24mm wide-angle lens, while Photo B is shot from farther back with an 85mm short-telephoto lens. How do their 2-D spatial proportions differ?',
    answer: 'Photo A exaggerates foreground nose scale and expands background; Photo B compresses planes flatter',
    distractors: [
      'Photo A flattens all depth planes completely; Photo B stretches the nose outward dramatically',
      'Both photographs produce mathematically identical facial proportions and background size',
      'Wide-angle lenses capture only monochrome light while telephoto lenses add warm hue',
    ],
    rationale: 'Perspective distortion depends on camera-to-subject distance: stepping close with 24mm magnifies nearer features relative to ears/background, while stepping back with 85mm compresses front-to-back spatial scale gracefully.',
    wrongReasons: [
      'telephoto distance compresses depth while close wide-angle shooting exaggerates foreground scale, not the reverse.',
      'changing camera distance dramatically alters relative foreground-to-background scale even at matching head height.',
      'focal length governs spatial perspective and field of view rather than color versus monochrome capture.',
    ],
  },
  // Topic 4.3 (+4)
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Compare RELIEF printmaking (linocut/woodcut) with INTAGLIO printmaking (etching/drypoint). Where does the printing ink sit on the matrix right before pulling the print?',
    answer: 'Relief inks the raised uncut surface; intaglio wipes the surface clean so ink stays in incised grooves',
    distractors: [
      'Relief inks only deep carved channels; intaglio rolls ink strictly across raised wood blocks',
      'Both relief and intaglio force ink through woven mesh stencils using rubber squeegees',
      'Neither relief nor intaglio reverses left-to-right orientation when printed onto paper',
    ],
    rationale: 'Understanding matrix mechanics prevents studio surprises: relief prints from raised ridges (like a rubber stamp), whereas intaglio forces damp paper under high press pressure into ink-filled incised lines.',
    wrongReasons: [
      'that reverses the two processes completely: carved channels stay white in relief and hold ink in intaglio.',
      'pushing ink through a mesh stencil with a squeegee describes screenprinting (serigraphy), not relief or intaglio.',
      'both relief and intaglio transfer mirror-reversed images onto paper unless carved/etched backward first.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student pulls a three-color reduction linocut edition of 12 prints (yellow, then terracotta, then deep navy) from a single block. Why must all 12 sheets be printed at Stage 1 before carving for Stage 2?',
    answer: 'Carving away areas for later colors permanently destroys the earlier block state',
    distractors: [
      'Linoleum hardens into impenetrable stone ten minutes after printing yellow ink',
      'Registration tabs can only align paper sheets during the final navy ink pass',
      'Printing light colors after opaque black ink always creates brighter highlights',
    ],
    rationale: 'In a reduction ("suicide") print, progressively carving the same block eliminates prior ink planes forever, so the artist prints the full edition plus spares at every color stage from light to dark.',
    wrongReasons: [
      'linoleum stays carvable across days and weeks; the constraint is irreversible removal of carved material.',
      'consistent pin or T-bar registration is essential from the very first color layer through the final dark layer.',
      'reduction prints move light-to-dark because darker inks cleanly overprint lighter base layers.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In screenprinting (serigraphy), how does printing a translucent yellow layer directly over a dry translucent cyan layer expand a two-screen edition\'s palette?',
    answer: 'Subtractive overprinting creates a rich third green hue wherever the two layers overlap',
    distractors: [
      'Translucent inks erase the dry layer underneath and restore pure white paper',
      'Overprinting yellow on cyan produces pure bright scarlet red on white cotton rag',
      'Screenprinting inks are strictly opaque and can never create optical color mixing',
    ],
    rationale: 'Adding transparent extender base to screenprint inks unlocks optical overprinting (trapping cyan + yellow -> vibrant green), enriching a minimal two-screen print with layered graphic depth.',
    wrongReasons: [
      'transparent inks filter reflected light cumulatively rather than erasing the dried layer underneath.',
      'cyan plus yellow absorbs red and blue light, reflecting green rather than scarlet red.',
      'screenprinting handles both opaque coverage and luminous transparent overprinting deliberately.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When layering translucent Japanese tissue papers over heavy cotton rag in a mixed-media collage, what adhesive choice best preserves archival longevity without yellowing or warping?',
    answer: 'Neutral pH matte acrylic medium or archival PVA applied thinly and weighted flat while drying',
    distractors: [
      'Rubber cement brushed thickly so acidic solvents stain tissue edges brown',
      'Clear household cellophane tape wrapped across the front of the finished collage',
      'Wet school paste dumped unevenly on thin newsprint without flattening',
    ],
    rationale: 'Acid-free matte acrylic medium or archival PVA bonds porous papers cleanly without yellowing, and drying evenly under blotter paper and weight prevents cockling and edge curl.',
    wrongReasons: [
      'rubber cement degrades rapidly, turning brittle and leaving dark brownish stains across delicate paper.',
      'cellophane tape yellows, peels, and introduces glossy plastic glare that disrupts 2-D studio craft.',
      'excess wet acidic paste buckles thin substrates and shortens the archival life of the work.',
    ],
  },
  // Topic 4.4 (+4)
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student applies heavy wet watercolor washes onto lightweight 90 lb (190 gsm) unstretched drawing paper, causing severe rippling and puddles. What substrate adjustment solves this studio craft issue?',
    answer: 'Switch to 140 lb or 300 lb cotton watercolor paper (or pre-stretch paper with gummed tape)',
    distractors: [
      'Switch to thinner 20 lb office copy paper so puddles soak straight through',
      'Coat the paper with motor oil before applying water-based pigments',
      'Stop using water completely and scrape dry watercolor cakes with a metal ruler',
    ],
    rationale: 'Heavyweight 140 lb (300 gsm) or 300 lb (640 gsm) 100% cotton paper—or stretching dampened paper flat onto a board—absorbs wet washes evenly without buckling into uneven pigment pools.',
    wrongReasons: [
      '20 lb copy paper warps and tears even faster under wet media than 90 lb drawing paper.',
      'oil repels water-based watercolor washes entirely and destroys archival paper integrity.',
      'watercolor relies on controlled water flow; matching paper weight to wet technique solves the problem cleanly.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A mixed-media artist wants to combine acrylic underpainting with oil pastel accents on paper. Which layering order adheres to basic archival adhesion rules?',
    answer: 'Water-based acrylic first (allowed to dry completely), followed by wax/oil pastel on top',
    distractors: [
      'Heavy oil pastel first, followed by glossy water-based acrylic washes over the wax',
      'Mix dry oil pastel sticks directly into a cup of plain water before brushing',
      'Spray oil varnish directly onto raw newsprint before applying water-soluble gouache',
    ],
    rationale: 'Water-based acrylic cannot bond permanently over waxy or oily surfaces ("water does not adhere over oil/wax"); laying down matte acrylic first provides stable tooth for oil pastel layers above.',
    wrongReasons: [
      'acrylic paint beads up and flakes off waxy oil pastel layers because water-based polymers cannot grip oil.',
      'oil pastels are insoluble in water and will not dissolve into a brushable aqueous wash.',
      'gouache is water-soluble and will bead or crack if painted over a sealed oily varnish layer.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student scans a 4 in x 5 in cyanotype print at 600 PPI intending to enlarge it into an 8 in x 10 in exhibition inkjet print. What effective print PPI results at the doubled 8 x 10 physical size?',
    answer: '300 PPI (exact exhibition print standard, since 2,400 x 3,000 px spans 8 x 10 in)',
    distractors: [
      '600 PPI (assuming doubling print dimensions preserves original scan density)',
      '1,200 PPI (multiplying resolution by two instead of dividing by two)',
      '75 PPI (losing three-quarters of pixel count along each linear edge)',
    ],
    rationale: 'Scanning 4 x 5 in at 600 PPI captures 2,400 x 3,000 pixels; spreading those exact pixels across 8 x 10 in halves linear density to 2,400 / 8 = 300 PPI—crisp gallery print quality without upsampling.',
    wrongReasons: [
      'spreading fixed pixels over twice the width and height halves linear PPI from 600 down to 300.',
      'enlarging a fixed pixel grid lowers pixels per inch rather than doubling density to 1,200 PPI.',
      '75 PPI would result only from an 8x linear enlargement (32 x 40 in), not a 2x enlargement.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist avoid building permanent Selected Works pieces on cheap acidic newsprint or unprimed cardboard unless impermanence is an explicit conceptual theme?',
    answer: 'Lignin and acid cause rapid yellowing, embrittlement, and fading that undermine studio craft',
    distractors: [
      'Acidic newsprint cannot be photographed clearly with modern digital cameras',
      'College Board strictly prohibits any paper substrate thinner than quarter-inch plywood',
      'Acidic boards permanently increase pigment vibrancy over twenty years',
    ],
    rationale: 'Archival awareness is a core component of technical craft: acid-free cotton rag papers and properly gessoed panels preserve crisp tonal contrast and surface integrity.',
    wrongReasons: [
      'cameras photograph newsprint easily; the concern is physical deterioration and sloppy material choice.',
      'fine rag papers, printmaking sheets, and photo papers are standard AP 2-D supports—plywood is unnecessary.',
      'acidic lignin accelerates fading and brittle browning rather than enhancing pigment vibrancy.',
    ],
  },
  // Topic 4.5 (+4)
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Under College Board AP Art and Design originality policy, a student traces a celebrity magazine photograph into vector shapes and changes the background color from blue to pink. Why is this submission unacceptable?',
    answer: 'Superficial color swapping over a published photo fails to create original transformative work',
    distractors: [
      'Pink backgrounds are discouraged in celebrity portrait design submissions',
      'Vector tracing software is prohibited across all AP 2-D graphic design projects',
      'Magazine photos are acceptable only if copied in graphite pencil instead of vector',
    ],
    rationale: 'Copying another photographer\'s composition and lighting—even in a different medium or color—violates AP plagiarism and copyright standards; original source photography or radical transformation is mandatory.',
    wrongReasons: [
      'color choices are unrestricted; the violation is appropriating another artist\'s copyrighted photograph unchanged.',
      'vector software is fully welcome when students build original compositions from their own references.',
      'copying a copyrighted photo by hand in pencil violates originality rules just as much as digital tracing.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student wants to use AI-generated imagery as the base artwork for three Sustained Investigation slides and paint lightly over them. How does AP Art and Design policy treat AI-generated imagery?',
    answer: 'Students must produce 100% of portfolio artwork themselves; AI-generated art is prohibited',
    distractors: [
      'AI-generated base images are permitted as long as students paint over ten percent',
      'AI-generated artwork is allowed for Sustained Investigation but banned for Selected Works',
      'AI images are accepted whenever the student cites the prompt words in Materials',
    ],
    rationale: 'AP Art and Design evaluates the student\'s own authentic visual authorship, studio making, and decision-making; submitting AI-generated images violates originality policy across the entire portfolio.',
    wrongReasons: [
      'painting lightly over an AI-generated image still submits work not authored by the student.',
      'original student authorship applies strictly to BOTH Sustained Investigation and Selected Works.',
      'citing an AI prompt does not grant authorship credit for machine-generated imagery in AP portfolios.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which studio workflow demonstrates ethical, original reference use when designing a poster series about endangered sea turtles?',
    answer: 'Combine personal aquarium sketches, original anatomical studies, and self-shot water textures',
    distractors: [
      'Download a single copyrighted wildlife photographer\'s close-up and paint it verbatim',
      'Copy a famous conservation nonprofit\'s existing poster layout swapping only the headline',
      'Trace a stock vector turtle silhouette and sell it as original hand-drawn line art',
    ],
    rationale: 'Synthesizing firsthand observation sketches, structural anatomical research from multiple references, and original self-shot photographic textures guarantees unmistakable artistic ownership.',
    wrongReasons: [
      'reproducing one photographer\'s copyrighted shot verbatim constitutes visual plagiarism regardless of paint skill.',
      'copying an existing nonprofit poster layout appropriates another designer\'s original composition.',
      'tracing a stock vector graphic directly fails AP originality and ethical attribution standards.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Under U.S. copyright Fair Use principles, what distinguishes genuine transformative appropriation in collage from infringing copying?',
    answer: 'Adding substantial new meaning, visual context, and commentary rather than substituting for the original',
    distractors: [
      'Flipping a copyrighted photograph horizontally and removing the photographer\'s watermark',
      'Cropping ten pixels off the right edge while keeping the original commercial purpose',
      'Using an image strictly because it appeared freely in an online search engine',
    ],
    rationale: 'Fair use weighs purpose/transformation, nature, amount used, and market impact—transformative work repurposes small source fragments into a genuinely new artistic message rather than merely repackaging the source.',
    wrongReasons: [
      'mirror-flipping a photo and stripping watermarks is deceptive infringement, not transformative authorship.',
      'minor edge cropping leaves the original image and visual purpose essentially unaltered.',
      'public online visibility never waives copyright protection or grants free reuse rights.',
    ],
  },

  // ===================== UNIT 5: REVISION & SELECTED WORKS (+20 -> 60) =====================
  // Topic 5.1 (+4)
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How do the 5 Selected Works (40% of the AP 2-D Art and Design portfolio) relate to the 15 Sustained Investigation images (60%)?',
    answer: 'Selected Works may come from the Sustained Investigation or separate projects, showcasing peak 2-D craft',
    distractors: [
      'Selected Works are strictly forbidden from overlapping with any Sustained Investigation piece',
      'Selected Works must be five unfinished sketchbook pages showing early brainstorming only',
      'Selected Works must all be physically mailed in cardboard crates regardless of digital upload',
    ],
    rationale: 'Students curate their five strongest resolved works—whether pulled from the Sustained Investigation, independent studio projects, or both—to demonstrate pinnacle synthesis of 2-D skills, materials, processes, and ideas.',
    wrongReasons: [
      'overlapping your strongest resolved Sustained Investigation works into Selected Works is explicitly permitted.',
      'Selected Works showcase five resolved, peak-quality works rather than rough preliminary sketches.',
      'AP 2-D Art and Design Selected Works are submitted digitally (not mailed physically) under current portfolio rules.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'For each of the 5 Selected Works, students enter concise written citations (Idea, Materials, Processes — 100 characters each). Which Idea citation is sharpest and most informative?',
    answer: 'Explores commuter isolation using cramped vertical framing and cold fluorescent color cast',
    distractors: [
      'This is my favorite artwork from November because everyone in class liked how cool it looked',
      'A photograph of a subway car taken with a digital camera on a Tuesday afternoon in winter',
      'Shows 2-D design elements and principles such as balance, unity, contrast, and color theory',
    ],
    rationale: 'Within a 100-character budget, linking the exact conceptual focus (commuter isolation) to specific visual choices (cramped vertical framing, cold fluorescent cast) conveys clear MPI synthesis immediately.',
    wrongReasons: [
      'sharing class compliments wastes characters without explaining the work\'s conceptual intent or visual logic.',
      'merely naming subject and calendar day omits the interpretive idea driving the artistic choices.',
      'listing generic vocabulary words fails to articulate what this specific artwork investigates or communicates.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student has 8 strong finished pieces to narrow down to 5 Selected Works. Pieces 1-4 are all high-contrast black-and-white street photos, while Pieces 5-8 include a risograph poster, an editorial spread, a color-theory collage, and a fifth street photo. What curation principle yields the strongest 5-work set?',
    answer: 'Select the five highest-craft works that showcase both technical mastery and purposeful range',
    distractors: [
      'Include one technically weak piece solely to add another medium to the list',
      'Submit five nearly identical street photographs taken on the exact same block',
      'Pick the five largest physical canvases regardless of compositional strength',
    ],
    rationale: 'Selected Works rewards peak quality first: never sacrifice craft just for variety, yet when craft is equally high, pairing top street photos with strong poster/editorial work displays versatile 2-D command.',
    wrongReasons: [
      'inserting a weaker work drags down the overall technical impression of a five-piece showcase.',
      'five near-identical shots miss the chance to highlight broader command of 2-D design principles.',
      'physical size never dictates portfolio scores; compositional strength and craft precision do.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'If a Selected Work is a multi-page graphic design zine or folded brochure, how should the student document it within a single digital image slot?',
    answer: 'Photograph clean flat-lay spreads under even lighting so typography and gridcraft read clearly',
    distractors: [
      'Photograph only the closed plain cover from ten feet away on a cluttered desk',
      'Upload a blurry vertical phone screenshot showing browser tabs around the PDF',
      'Submit an empty white slide explaining in text that the zine looks better in person',
    ],
    rationale: 'A sharp, color-accurate overhead spread layout (or tidy two-view composite) lets reviewers inspect grid alignment, typographic hierarchy, paper craft, and pacing clearly inside one slide.',
    wrongReasons: [
      'shooting a closed cover from far away hides interior gridcraft and clutters the frame with desk distractions.',
      'browser screenshots compress typography and demonstrate poor presentation professionalism.',
      'reviewers evaluate visible 2-D evidence directly and cannot score unseen work described only in text.',
    ],
  },
  // Topic 5.2 (+4)
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What does strong "Synthesis of Materials, Processes, and Ideas (MPI)" look like in an AP 2-D Art and Design work?',
    answer: 'The chosen substrate, technique, and 2-D visual structure actively reinforce the artwork\'s meaning',
    distractors: [
      'The artist uses at least six expensive studio supplies regardless of the theme',
      'The materials remain completely unrelated to the concept so the work feels random',
      'The student writes a long explanation claiming synthesis even when craft is unfinished',
    ],
    rationale: 'True MPI synthesis occurs when medium and process ARE part of the message—for example, sewing torn archival maps with red thread to investigate displacement, where tearing and stitching embody the concept.',
    wrongReasons: [
      'piling on costly supplies without conceptual intent looks gratuitous rather than synthesized.',
      'disconnecting material choices from conceptual purpose weakens rather than strengthens visual meaning.',
      'written claims cannot substitute for visible craft and purposeful alignment inside the artwork itself.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An artist investigating digital burnout prints pixelated screenshots onto delicate handmade translucent abaca paper and embosses scrolling-thumb patterns into the surface. Why is this MPI synthesis compelling?',
    answer: 'Tactile fragility and physical embossing create poignant tension against sterile screen pixels',
    distractors: [
      'Handmade paper automatically guarantees a top score regardless of composition',
      'Pixelation hides weak photography skills so viewers cannot inspect edges',
      'Digital burnout themes can only be explored using physical woodblock carving',
    ],
    rationale: 'Contrasting cold, repetitive screen pixels with fragile handmade fibers and physical thumb-embossing transforms the material surface itself into a sharp metaphor for screen fatigue.',
    wrongReasons: [
      'exotic papers never score well automatically without strong composition, hierarchy, and craft.',
      'intentional pixelation here serves the digital-burnout concept rather than excusing sloppy technique.',
      'countless 2-D media—digital, photographic, print, collage—can address digital burnout effectively when synthesized.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student studying fast-fashion textile waste initially renders garments neatly in smooth digital vector gradients, but peers note the glossy finish feels like a luxury ad rather than critique. What MPI revision strengthens alignment?',
    answer: 'Incorporate scanned fabric scraps, frayed stitching, and gritty halftone overprints',
    distractors: [
      'Make the vector gradients even glossier and add gold foil luxury logos',
      'Change the inquiry topic to luxury automobile advertising instead',
      'Delete all color and submit empty outlines without surface exploration',
    ],
    rationale: 'Aligning gritty material textures (frayed scraps, coarse halftones) with an environmental critique removes the accidental luxury-ad polish so visual form reinforces the conceptual argument.',
    wrongReasons: [
      'polishing gradients further deepens the unintended luxury aesthetic that contradicted the critique.',
      'abandoning an authentic inquiry merely because an early medium felt mismatched misses the value of revision.',
      'stripping surface exploration removes material richness instead of solving the process-idea mismatch.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why might a technically polished digital illustration still score modestly on Synthesis of Materials, Processes, and Ideas?',
    answer: 'Surface slickness detached from conceptual inquiry or inventive 2-D design choices',
    distractors: [
      'Digital illustrations are scored on a lower maximum scale than traditional prints',
      'Portfolio reviewers penalize clean edges and balanced value contrast in digital art',
      'Technical craft has zero influence on Selected Works evaluation criteria',
    ],
    rationale: 'AP 2-D evaluates technical skill IN SERVICE OF inquiry and 2-D design intent; generic slickness detached from genuine conceptual questions or inventive design choices misses full synthesis.',
    wrongReasons: [
      'digital and traditional 2-D media are evaluated on the exact same scoring scale without medium bias.',
      'clean edges and strong value contrast are celebrated strengths whenever they advance conceptual clarity.',
      '2-D design skills and technical craft remain central criteria alongside conceptual synthesis.',
    ],
  },
  // Topic 5.3 (+4)
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'During a peer studio critique, which feedback comment gives the artist the most actionable 2-D design guidance?',
    answer: 'The upper-left headline blends into the sky value; darkening the sky or shifting placement will clarify hierarchy',
    distractors: [
      'I really love your poster because blue is my favorite color and it looks super nice',
      'This piece is confusing and ugly so you should probably start over with a totally new topic',
      'You spent a long time cutting paper so you definitely deserve full credit on this project',
    ],
    rationale: 'Constructive studio critique diagnoses a specific observable 2-D issue (low figure-ground value contrast on the headline) and offers concrete visual levers the artist can test immediately.',
    wrongReasons: [
      'personal praise about favorite colors provides no diagnostic insight for strengthening composition or craft.',
      'harsh vague dismissal offers zero usable technical analysis and discourages iterative problem-solving.',
      'measuring effort hours rather than visual clarity does not help improve the artwork\'s design effectiveness.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'After receiving conflicting peer comments during critique—one suggesting warmer highlights and another suggesting tighter cropping—how should the artist act responsibly?',
    answer: 'Test both hypotheses in quick digital/paper studies and keep only what advances the guiding question',
    distractors: [
      'Apply every peer suggestion blindly at once even when suggestions contradict each other',
      'Ignore all critique feedback permanently because outside eyes never understand intent',
      'Let the loudest classmate rewrite the portfolio\'s guiding question and color palette',
    ],
    rationale: 'Treating critique remarks as testable studio hypotheses—verified against the artist\'s own guiding question—preserves artistic ownership while capturing valuable fresh perspective.',
    wrongReasons: [
      'merging contradictory advice uncritically creates muddled, unfocused design compromises.',
      'dismissing every outside observation misses genuine blind spots in hierarchy, legibility, or clarity.',
      'surrendering conceptual ownership to a classmate undermines authentic personal inquiry.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is keeping a brief revision log (recording "What failed in Version A -> What I changed in Version B -> Why Version B works better") especially valuable before spring submission?',
    answer: 'It supplies concrete visual and verbal proof for process slides and written evidence',
    distractors: [
      'Students must upload their entire handwritten 50-page studio diary as Slide 16',
      'Revision logs replace the need to complete five resolved Selected Works',
      'Recording mistakes lowers portfolio scores by proving early versions were imperfect',
    ],
    rationale: 'Capturing design rationale in real time prevents spring memory gaps, making it effortless to select illuminating process slides and draft razor-sharp, evidence-rich written commentary.',
    wrongReasons: [
      'Sustained Investigation caps strictly at 15 slides rather than uploading a fifty-page diary.',
      'a revision log supports reflection and curation alongside—never replacing—the five Selected Works.',
      'documenting purposeful problem-solving from early imperfections actually strengthens inquiry evidence.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In a critique of a 1-point perspective corridor collage, a student realizes the receding floor tiles shrink too slowly, flattening depth. If a foreground tile spans 4 inches vertically at distance d = 1 unit from the viewer, what projected height should an identical tile have at distance d = 4 units under linear perspective (height ∝ 1/d)?',
    answer: '1 inch (one-fourth the projected height at four times the distance)',
    distractors: [
      '2 inches (shrinking linearly by half instead of inversely by one-fourth)',
      '3 inches (reducing height by only twenty-five percent across fourfold depth)',
      '4 inches (orthographic isometric projection with zero perspective diminution)',
    ],
    rationale: 'Under linear perspective optics, apparent projected height scales inversely with distance (h ∝ 1/d): moving from 1 unit to 4 units reduces a 4-inch tile to 4 / 4 = 1 inch, unlocking persuasive spatial recession.',
    wrongReasons: [
      '2 inches matches distance d = 2 units (half height), making a tile at d = 4 appear far too close.',
      '3 inches barely diminishes scale at all, producing the exact flattened-depth flaw noticed in critique.',
      'keeping height fixed at 4 inches creates parallel orthographic projection rather than 1-point perspective.',
    ],
  },
  // Topic 5.4 (+4)
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Across the AP 2-D Art and Design Sustained Investigation rubric, which three overarching pillars are evaluated together?',
    answer: 'Inquiry-driven evolution, practice/experimentation/revision, and synthesis of MPI with 2-D skills',
    distractors: [
      'Canvas square footage, expensive brand-name paints, and speed of completion',
      'Strict photorealistic copying, museum art-history dates, and essay word count',
      'Matching one teacher-assigned theme, centering every subject, and glossy framing',
    ],
    rationale: 'The public AP 2-D portfolio framework centers on inquiry guiding the investigation, visible evidence of practice/experimentation/revision, and strong integration of materials, processes, ideas, and 2-D design skills.',
    wrongReasons: [
      'canvas size, supply cost, and studio speed are never scoring criteria in AP Art and Design.',
      'AP 2-D celebrates diverse graphic, photographic, abstract, and print media rather than strict photorealism or art-history trivia.',
      'personal student inquiry and varied compositional exploration outperform rigid teacher templates.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student\'s portfolio demonstrates strong 2-D composition and clean print craft, yet all 15 works explore identical layouts with no process slides and no visible revision. Which rubric dimension is most vulnerable?',
    answer: 'Practice, experimentation, and revision evidencing iterative studio growth',
    distractors: [
      'Basic cleanliness of digital file naming and square pixel aspect ratios',
      'Ability to execute a single static 2-D technique neatly on paper',
      'Compliance with physical shipping box dimensions for mailed artwork',
    ],
    rationale: 'Even skilled execution falls short of peak Sustained Investigation performance if the sequence shows zero visual experimentation, risk-taking, or demonstrable revision informed by inquiry.',
    wrongReasons: [
      'file naming is an administrative step rather than a substantive artistic rubric dimension.',
      'the prompt already notes that basic technical neatness is strong; iterative growth is what is missing.',
      'AP 2-D portfolios are submitted digitally rather than shipped in physical boxes.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which combination of evidence confirms mature command of 2-D design skills across an entire portfolio rather than lucky one-off success?',
    answer: 'Consistent control of value, figure-ground, hierarchy, color logic, and craft across diverse compositions',
    distractors: [
      'One standout masterpiece accompanied by fourteen rushed sketches completed the night before',
      'Using an automatic photo-editing filter preset identically on fifteen smartphone snapshots',
      'Copying ten different viral internet graphic styles without connecting ideas',
    ],
    rationale: 'Reviewers look for sustained, repeatable command of 2-D elements and principles across the body of work—showing the artist makes intentional compositional decisions reliably across varied formats.',
    wrongReasons: [
      'one strong work cannot carry fourteen rushed unfinished images across a 15-image Sustained Investigation.',
      'relying on automated one-tap presets fails to demonstrate intentional color, value, and compositional craft.',
      'chasing disconnected viral styles lacks both personal inquiry and consistent design mastery.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why does the AP Art and Design framework treat "Practice, Experimentation, and Revision" as an integrated studio loop rather than a single linear checklist?',
    answer: 'Testing materials reveals unexpected visual discoveries that loop back to sharpen ideas and craft',
    distractors: [
      'Students must always throw away their first ten finished works before starting real art',
      'Revision means erasing every trace of earlier experiments so readers see only perfection',
      'Practice and experimentation are optional steps reserved only for AP Drawing portfolios',
    ],
    rationale: 'Studio thinking is cyclical: practicing a process uncovers new aesthetic possibilities, experimentation pushes boundaries, and revision refines those discoveries into deeper visual communication.',
    wrongReasons: [
      'earlier works serve as vital stepping stones and evidence rather than mandatory trash.',
      'preserving selected process artifacts makes iterative thinking transparent instead of hiding it.',
      'iterative practice, experimentation, and revision are core pillars across 2-D, 3-D, and Drawing alike.',
    ],
  },
  // Topic 5.5 (+4)
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'When photographing flat physical 2-D artworks (collages, linocuts, gouache posters) for digital portfolio upload, which studio lighting setup eliminates glare and uneven falloff?',
    answer: 'Two matched diffused lights placed at 45-degree angles on either side with camera perpendicular to center',
    distractors: [
      'A single bare desk lamp aimed straight at the center causing a bright specular hotspot',
      'Dim yellow overhead bedroom lighting shot handheld at an oblique downward tilt',
      'Direct midday outdoor sunlight casting hard diagonal tree shadows across the paper',
    ],
    rationale: 'Twin diffused lights at 45° ("copy-stand lighting") illuminate the surface evenly while reflecting glare away from the centered, perpendicular tripod-mounted lens, preventing keystoning and hotspots.',
    wrongReasons: [
      'a single front-on bare lamp bounces blinding specular glare straight back into glossy ink or acrylic.',
      'dim yellow bulbs distort color accuracy and tilting the camera turns rectangles into skewed trapezoids.',
      'harsh tree shadows break tonal continuity and obscure the artwork\'s actual value structure.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student photographs a rectangular 16 in x 20 in poster from slightly below center, making the top edge measure narrower than the bottom edge ("keystoning"). What is the cleanest fix before portfolio upload?',
    answer: 'Re-shoot with the camera sensor strictly parallel to the artwork center',
    distractors: [
      'Crop off the entire upper third of the poster to hide the angled top border',
      'Stretch the image horizontally by 140% until the artwork looks widened',
      'Add a thick black drop shadow around the skewed trapezoid to disguise the tilt',
    ],
    rationale: 'Keeping the camera lens axis perpendicular to the artwork\'s exact center prevents perspective distortion so straight margins remain true 90-degree rectangles without sacrificing image area.',
    wrongReasons: [
      'cropping away the top third destroys the artist\'s actual composition and edge relationships.',
      'horizontal stretching distorts circles into ovals and warps every typographic letterform.',
      'adding decorative shadows leaves the artwork visibly tilted and signals sloppy documentation craft.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A digital portfolio file measures 2,000 x 1,500 pixels (4:3 aspect ratio). If a student accidentally exports it at 500 x 375 pixels (one-quarter per side), what fraction of the original pixel information remains?',
    answer: 'Only 1/16 (6.25% — 187,500 pixels vs. 3,000,000 pixels)',
    distractors: [
      'Exactly 1/4 (25% — 750,000 pixels remaining cleanly)',
      'Exactly 1/2 (50% — 1,500,000 pixels remaining cleanly)',
      'Exactly 1/8 (12.5% — 375,000 pixels remaining cleanly)',
    ],
    rationale: 'Pixel area scales with the square of linear dimensions: reducing both width and height to 1/4 leaves (1/4) x (1/4) = 1/16 = 6.25% of original pixels (187,500 vs. 3,000,000), severely degrading fine 2-D craft.',
    wrongReasons: [
      '1/4 applies to each linear dimension separately, forgetting that both width AND height shrank by 4x.',
      '1/2 would correspond to scaling linear dimensions by about 0.707, not by 0.25.',
      '1/8 underestimates the quadratic area loss from quartering both horizontal and vertical pixel counts.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Before final portfolio submission, a student inspects all 20 uploaded images (15 Sustained Investigation + 5 Selected Works) at 100% screen zoom. Which final pre-flight check protects presentation quality best?',
    answer: 'Verify neutral white balance, clean edge crops, orientation, and accurate citations',
    distractors: [
      'Boost saturation by +60% on every file so dull prints glow like neon signs',
      'Leave painter\'s tape and classroom floorboards visible to prove photos are real',
      'Compress every JPEG to 10% quality so all twenty files upload in half a second',
    ],
    rationale: 'Accurate neutral white balance, tidy edge cropping free of studio clutter, proper orientation, and proofread citations ensure reviewers judge the genuine artwork without distracting documentation errors.',
    wrongReasons: [
      'over-boosting saturation misrepresents real physical pigments and clips subtle highlight detail.',
      'visible tape and floorboards distract from 2-D edge framing and show unfinished presentation craft.',
      'extreme 10% JPEG compression introduces blocky artifacts that ruin delicate line work and typography.',
    ],
  },
];

module.exports = { AP2D_ITEMS_WAVE11 };

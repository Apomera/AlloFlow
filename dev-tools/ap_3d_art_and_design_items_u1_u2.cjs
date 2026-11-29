#!/usr/bin/env node
'use strict';

// 80 original, text-accessible AP 3-D Art and Design items for Units 1 & 2
// (Unit 1: 40 items across Topics 1.1-1.5, 8/topic; Unit 2: 40 items across Topics 2.1-2.5, 8/topic).

const ART_3D_ITEMS_U1_U2 = [
  // ===================== UNIT 1: SUSTAINED INVESTIGATION IN 3-D (40 ITEMS) =====================
  // Topic 1.1 (8 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In an AP 3-D Art and Design portfolio, what percentage of the total score and how many digital images make up the Sustained Investigation section?',
    answer: '60% of the score across 15 digital images',
    distractors: [
      '40% of the score across 10 digital images',
      '50% of the score across 12 digital images',
      '75% of the score across 20 digital images',
    ],
    rationale: 'The AP 3-D Art and Design Sustained Investigation accounts for 60% of the total portfolio score and requires 15 digital images demonstrating inquiry-driven practice, experimentation, and revision.',
    wrongReasons: [
      '40% across 10 digital images describes the 3-D Selected Works section rather than the Sustained Investigation.',
      'The official AP 3-D portfolio uses 15 Sustained Investigation images weighted at 60%, not 12 images at 50%.',
      'AP 3-D portfolios never submit 20 Sustained Investigation images or weight that section at 75%.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student wants to explore ceramic vessels for their AP 3-D Sustained Investigation. Which guiding question best promotes open-ended spatial experimentation rather than repetitive copying?',
    answer: 'How can pierced interior voids and asymmetrical silhouettes shift perceived ceramic stability?',
    distractors: [
      'Can I throw fifteen matching cylindrical stoneware mugs with identical cobalt glaze?',
      'Which famous Greek amphora shapes should I reproduce cleanly at museum scale?',
      'What are the standard commercial mug dimensions sold in coffee shops today?',
    ],
    rationale: 'An open-ended guiding question identifies manipulable 3-D spatial variables—pierced voids, asymmetrical silhouettes, and visual stability—so each new ceramic piece investigates fresh structural possibilities.',
    wrongReasons: [
      'Repeating fifteen identical cylindrical mugs demonstrates production uniformity rather than sustained inquiry and creative revision.',
      'Reproducing historical amphora shapes copies existing forms instead of advancing original student-led spatial experimentation.',
      'Listing commercial retail mug dimensions sets a closed factual question that lacks expressive three-dimensional inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student planning a full AP 3-D Art and Design submission budgets 15 digital images for Sustained Investigation plus 2 views each for 5 Selected Works. How many total digital image files will the complete portfolio contain?',
    answer: '25 digital image files in total',
    distractors: [
      '20 digital image files in total',
      '30 digital image files in total',
      '15 digital image files plus 5 mailed sculptures',
    ],
    rationale: 'AP 3-D Art and Design submits 15 Sustained Investigation digital images plus 5 Selected Works × 2 complementary views each = 10 Selected Works images, totaling exactly 25 digital images.',
    wrongReasons: [
      'Counting 20 files assumes only one view per Selected Work instead of the required two complementary views per 3-D piece.',
      'Counting 30 files overstates the portfolio by five slots beyond 15 Sustained Investigation plus 10 Selected Works images.',
      'AP 3-D Selected Works are submitted entirely digitally as 10 images rather than mailed as physical sculptures.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Why does a portfolio built around 15 unrelated classroom sculpture exercises generally earn a lower Sustained Investigation score than a cohesive spatial inquiry?',
    answer: 'It lacks visible continuity showing how one guiding question drives iterative growth',
    distractors: [
      'It violates a rule requiring every sculpture in the portfolio to use one clay body',
      'It prevents the artist from including any architectural or wearable 3-D forms',
      'It forces the student to mail all fifteen physical pieces for studio inspection',
    ],
    rationale: 'Sustained Investigation readers look for visual evidence that an underlying inquiry connects the 15 images through purposeful practice, experimentation, and revision rather than disconnected projects.',
    wrongReasons: [
      'AP 3-D portfolios welcome diverse materials as long as a clear conceptual and spatial inquiry unites the experimentation.',
      'Architectural maquettes and wearable metalwork are explicitly welcome when integrated into a cohesive 3-D investigation.',
      'No Sustained Investigation works are ever mailed physically; all 15 Sustained Investigation entries are digital images.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Midway through a Sustained Investigation on urban shelter, a sculptor shifts from solid cast plaster blocks to tensioned bamboo-and-fabric canopies. When is this material pivot strongest?',
    answer: 'When documented experiments show the inquiry naturally evolved toward lightweight enclosure',
    distractors: [
      'When the student erases all earlier plaster images so the shift looks accidental',
      'When the new material is chosen strictly because plaster ran out in the supply room',
      'When the bamboo canopies switch entirely to flat graphite sketches on paper',
    ],
    rationale: 'Thoughtful evolution of an inquiry—supported by process tests explaining why solid mass gave way to lightweight tensioned shelter—is hallmark evidence of genuine 3-D investigation.',
    wrongReasons: [
      'Hiding earlier plaster explorations removes the visual proof showing how experimentation drove the structural pivot.',
      'Changing materials purely for supply convenience without conceptual or spatial intent weakens inquiry coherence.',
      'Abandoning three-dimensional construction for flat graphite drawings shifts out of AP 3-D Art and Design criteria.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Which combination of inquiry focus and 3-D studio strategy best demonstrates a strong AP 3-D Sustained Investigation around wearable design?',
    answer: 'Investigating posture and protective space through articulated copper and felt body forms',
    distractors: [
      'Photographing store-bought sneakers beside hand-lettered fashion posters on cardboard',
      'Drawing fifteen flat watercolor costume silhouettes without fabricating physical structures',
      'Assembling identical store-bought beaded bracelets using pre-manufactured metal clasps',
    ],
    rationale: 'Articulated copper-and-felt wearable forms investigating posture and personal space directly activate 3-D ergonomics, kinetic movement, material synthesis, and conceptual inquiry.',
    wrongReasons: [
      'Staging commercial sneakers with flat posters neither fabricates original 3-D structures nor meets originality standards.',
      'Flat watercolor costume plates address 2-D illustration or Drawing issues rather than physical three-dimensional form.',
      'Stringing uniform commercial beads onto store-bought clasps lacks spatial transformation and iterative revision.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'In an AP 3-D Sustained Investigation, must every single one of the 15 digital images depict a completely separate finished sculpture?',
    answer: 'No; select slots may show process tests, maquettes, or illuminating detail views',
    distractors: [
      'Yes; showing any detail view or maquette automatically disqualifies the slot',
      'Yes; all 15 slots must be standalone sculptures exceeding 24 inches in height',
      'No; up to 10 slots should contain only typed paragraphs describing studio plans',
    ],
    rationale: 'Strategic process images (maquettes, material stress tests, glaze tiles) and focused detail views are explicitly encouraged within the 15 slots when they clarify 3-D experimentation and craftsmanship.',
    wrongReasons: [
      'Process documentation and detail views strengthen Sustained Investigation evidence rather than causing disqualification.',
      'AP 3-D imposes no minimum 24-inch height requirement; intimate jewelry and small maquettes are fully eligible.',
      'Image slots must showcase visual artwork or studio process evidence, never slides filled solely with typed paragraphs.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Two sculptors explore coastal erosion. Artist A carves 15 nearly identical sandstone spheres; Artist B progresses from carved plaster cores to porous wire-and-clay shells testing fragility and voids. Why does Artist B align better with AP 3-D inquiry criteria?',
    answer: 'Artist B visibly tests structural, material, and void variables across successive works',
    distractors: [
      'Artist B uses heavier stone equipment that guarantees a higher craftsmanship score',
      'Artist B avoids smooth geometric forms, which are banned in AP 3-D portfolios',
      'Artist B submits fewer than 15 images so readers spend longer on each shell',
    ],
    rationale: 'Artist B translates erosion into active 3-D structural experiments—hollowing mass, opening voids, and pairing brittle clay with wire—providing clear visual evidence of inquiry and revision.',
    wrongReasons: [
      'Portfolio scoring never rewards heavier or more expensive tools over thoughtful spatial experimentation and craft.',
      'Smooth geometric forms are completely valid in AP 3-D when explored through meaningful spatial variation and synthesis.',
      'Leaving Sustained Investigation image slots blank reduces evidence rather than helping readers evaluate depth.',
    ],
  },

  // Topic 1.2 (8 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the primary studio purpose of building a quick cardboard or clay maquette before fabricating a large bent-wood sculpture?',
    answer: 'To test proportion, voids, balance, and shadow angles rapidly at low cost',
    distractors: [
      'To fulfill a mandatory requirement that every AP 3-D work include cardboard',
      'To replace full-scale structural joinery calculations with guesswork',
      'To create a flat 2-D reference template for tracing silhouettes onto paper',
    ],
    rationale: 'Maquettes allow sculptors to evaluate 360-degree silhouette, center of gravity, interior voids, and directional shadow cast inexpensively before committing timber, clay, or welded steel.',
    wrongReasons: [
      'No AP 3-D requirement mandates cardboard inside finished pieces; maquettes are an optional high-value prototyping tool.',
      'Maquettes supplement rather than replace real load, joinery, and square-cube scaling checks during full-scale fabrication.',
      'Maquettes investigate three-dimensional volume and space rather than merely producing flat two-dimensional tracings.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A ceramicist testing glazes for a geological inquiry fires six labeled stoneware test tiles varying iron-oxide thickness and carving depth. How should these test tiles be used in the Sustained Investigation?',
    answer: 'Grouped into one crisp process image documenting deliberate material experimentation',
    distractors: [
      'Submitted across six separate image slots to reduce the number of sculptures needed',
      'Discarded completely because kiln tests never count as authentic studio work',
      'Glued onto a flat painted canvas to create an unrelated 2-D mosaic entry',
    ],
    rationale: 'Combining labeled glaze test tiles with a brief scale/process shot in one clean process image proves methodical material experimentation while conserving remaining slots for resolved 3-D pieces.',
    wrongReasons: [
      'Spending six of fifteen slots on individual small test tiles wastes valuable portfolio space needed for resolved 3-D works.',
      'Documented material tests provide strong visual evidence of experimentation when paired with resulting sculptural revisions.',
      'Gluing ceramic test tiles flat onto canvas shifts away from three-dimensional sculptural inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During prototyping, a sculptor\'s first cantilevered basswood model tips forward immediately when released. How does keeping a photo of that failed test strengthen the Sustained Investigation?',
    answer: 'Paired with a counterweighted revision, it proves authentic structural problem-solving',
    distractors: [
      'It proves the student avoided revising the piece so the error stayed pure',
      'It demonstrates that asymmetrical balance cannot work in wooden sculpture',
      'It lowers the reader\'s expectations so later works seem effortlessly balanced',
    ],
    rationale: 'Showing a concrete structural failure alongside the engineered counterweight or truss revision visually proves authentic practice, experimentation, and revision guided by 3-D physics.',
    wrongReasons: [
      'Leaving an unstable failure unresolved shows lack of craft rather than productive iterative revision.',
      'Asymmetrical wooden cantilevers work reliably when center of gravity and counterweight torque are engineered properly.',
      'Readers evaluate documented growth and technical resolution, never lowering standards because of an early failure.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Which sketchbook artifact most effectively supports a three-dimensional Sustained Investigation?',
    answer: 'Annotated orthographic elevations, cross-sections, and joinery callouts beside maquette notes',
    distractors: [
      'Copied glossary definitions of art elements transcribed neatly from a textbook',
      'Unlabeled thumbnail doodles showing only flat front facades without depth notes',
      'Magazine clippings pasted randomly across a spread without personal structural analysis',
    ],
    rationale: 'Orthographic views (top, front, side), cross-sectional interior plans, and joinery annotations directly solve three-dimensional engineering, interior void, and proportion challenges.',
    wrongReasons: [
      'Copying textbook art definitions demonstrates zero original spatial planning or studio experimentation.',
      'Flat front-only doodles ignore side profiles, rear volume, and structural load paths essential to 3-D forms.',
      'Unannotated magazine clippings fail to document student-generated sculptural research or iterative design decisions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'An architectural-design student builds three 1:24 foam-core roof studies—flat slab, folded pleated shell, and curved timber ribs—under a directional lamp before cutting basswood. What studio practice does this illustrate?',
    answer: 'Controlled variable testing of structural plane geometry and interior daylighting',
    distractors: [
      'Indecisive topic switching that weakens the thematic focus of the portfolio',
      'Unnecessary repetition because foam-core roofs cannot predict shadow geometry',
      'Purely 2-D graphic layout testing unrelated to spatial architectural design',
    ],
    rationale: 'Holding site footprint constant while systematically testing three roof geometries under directional light demonstrates rigorous architectural prototyping of spatial enclosure and daylighting.',
    wrongReasons: [
      'Comparing three structural solutions to the exact same spatial problem strengthens inquiry focus rather than scattering it.',
      'Accurate 1:24 opaque foam-core maquettes model directional light angles and interior shadow patterns reliably.',
      'Evaluating ceiling volume, enclosure, and daylight shadow cast is core three-dimensional architectural design.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A jewelry student designing an articulated brass bracelet cuts flexible heavy cardstock strips to wrap around their wrist before sawing sheet metal. Why is this step valuable?',
    answer: 'It verifies ergonomic curvature, hinge clearance, and proportion before wasting metal',
    distractors: [
      'It permanently replaces the need to anneal or file sharp brass edges later',
      'It ensures the finished bracelet can be submitted as a paper sculpture instead',
      'It eliminates all weight differences between heavy cast brass and light paper',
    ],
    rationale: 'Paper and cardstock mock-ups rapidly confirm wrist curvature, clasp alignment, and movement clearance so expensive sheet brass is cut and hinged accurately on the first fabrication pass.',
    wrongReasons: [
      'Cardstock fit testing does not eliminate metallurgical steps like annealing work-hardened brass or filing skin-contact edges.',
      'The mock-up informs final metal fabrication rather than forcing the artist to abandon metalwork for paper.',
      'Paper tests geometry and clearance, whereas final metal weight distribution must still be checked with brass stock.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When assembling a multi-panel process slide for Image 4 of a Sustained Investigation, which layout communicates studio experimentation most clearly?',
    answer: 'Three uncluttered high-contrast panels: orthographic sketch, maquette test, and revised joint',
    distractors: [
      'Twelve overlapping phone snapshots rotated diagonally with decorative neon stickers',
      'One full-page handwritten essay photographed dimly without any maquette visuals',
      'Six nearly identical dark photos taken two minutes apart with no visible changes',
    ],
    rationale: 'A clean 2-to-3 panel grid keeps every detail readable at screen resolution and lets readers trace the direct progression from drawing to physical test to improved 3-D fabrication.',
    wrongReasons: [
      'Overcrowded twelve-photo collages with decorative borders shrink each image until craft and joinery become illegible.',
      'Text-only slides duplicate written evidence poorly and waste a visual slot that should display physical 3-D progress.',
      'Six near-identical dimly lit shots fail to reveal meaningful experimentation or structural revision.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does iterative revision differ from simply making a second unrelated artwork in a 3-D studio?',
    answer: 'Revision directly modifies a spatial, structural, or material choice based on prior findings',
    distractors: [
      'Revision always requires destroying the earlier sculpture with a hammer first',
      'Revision means switching to an entirely new guiding question after every work',
      'Revision applies only to polishing surface gloss without altering 3-D form',
    ],
    rationale: 'Iterative revision uses visual and physical discoveries from earlier pieces—such as wall weight, shadow play, or joinery stress—to make deliberate structural or surface upgrades in subsequent works.',
    wrongReasons: [
      'Artists keep or photograph earlier pieces to document growth rather than destroying prior iterations.',
      'Abandoning the guiding question after every piece breaks investigation continuity instead of deepening it.',
      'Effective 3-D revision frequently alters volume, voids, scale, joinery, and balance—not merely surface polish.',
    ],
  },

  // Topic 1.3 (8 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the maximum combined character count (including spaces) allowed for the AP 3-D Sustained Investigation written evidence responses?',
    answer: '1,200 characters total across the written evidence prompts',
    distractors: [
      '600 characters total across the written evidence prompts',
      '3,000 characters total across the written evidence prompts',
      '100 characters total across the written evidence prompts',
    ],
    rationale: 'AP Art and Design allows a maximum of 1,200 characters (including spaces) across the two Sustained Investigation written evidence prompts (inquiry statement plus practice, experimentation, and revision).',
    wrongReasons: [
      '600 characters represents roughly half the combined 1,200-character Sustained Investigation budget (one prompt share).',
      '3,000 characters far exceeds the strict 1,200-character portal ceiling and would truncate over half the text.',
      '100 characters is the per-field limit for individual image Materials, Processes, and Selected Works Ideas boxes.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A sculptor uses exactly 485 characters (including spaces) to articulate their Sustained Investigation guiding inquiry. How many characters remain under the 1,200-character combined budget for describing practice, experimentation, and revision?',
    answer: '715 characters remaining',
    distractors: [
      '615 characters remaining',
      '725 characters remaining',
      '515 characters remaining',
    ],
    rationale: 'Subtracting 485 characters from the 1,200-character combined ceiling leaves exactly 1,200 - 485 = 715 characters (including spaces) for concrete evidence of practice, experimentation, and revision.',
    wrongReasons: [
      '615 characters undercounts the remaining allowance by 100 characters (485 + 615 = 1,100, not 1,200).',
      '725 characters exceeds the 1,200-character cap by 10 characters (485 + 725 = 1,210), causing portal truncation.',
      '515 characters assumes a 1,000-character total cap rather than the official 1,200-character limit.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which excerpt best uses limited Sustained Investigation written evidence space for an AP 3-D portfolio?',
    answer: 'After solid plaster fractured in Work 3, I cast hollow wire-reinforced shells (Works 4-7) to open interior light.',
    distractors: [
      'I have always loved making cool sculptures since fourth grade because working with my hands feels relaxing and fun.',
      'Three-dimensional art involves height, width, and depth, which are important principles every sculpture student studies.',
      'My fifteen works are very meaningful to me personally and show many creative ideas I worked hard on all semester.',
    ],
    rationale: 'Naming exact numbered works, a real material failure (fractured solid plaster), and a concrete structural pivot (hollow wire-reinforced shells opening interior light) maximizes reader clarity per character.',
    wrongReasons: [
      'Childhood biographical narratives spend precious characters without explaining any 3-D decisions visible in the portfolio.',
      'Reciting generic textbook definitions of 3-D dimensions gives readers zero insight into the student\'s unique inquiry.',
      'Vague self-praise ("very meaningful," "worked hard") provides no verifiable link between materials, processes, and ideas.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'What are the two core questions addressed by the Sustained Investigation written evidence section?',
    answer: 'What guided the investigation, and how the work shows practice, experimentation, and revision',
    distractors: [
      'How much each material cost to buy, and which museum artists the student dislikes',
      'Exact shipping weights for all 15 works, and a biography of the student\'s art teacher',
      'Full step-by-step safety manuals for every power tool located inside the school studio',
    ],
    rationale: 'The Sustained Investigation written evidence asks students to (1) identify the question(s) or inquiry that guided the investigation and (2) describe how the work demonstrates practice, experimentation, and revision.',
    wrongReasons: [
      'Material receipts and personal dislikes of museum artists are completely irrelevant to AP 3-D scoring criteria.',
      'Sustained Investigation works are not shipped physically, and teacher biographies are excluded from student portfolios.',
      'While safe studio practice matters during fabrication, written evidence focuses on inquiry and iterative artistic growth.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student writes in their Sustained Investigation text that they "extensively revised scale, balance, and surface patina," yet all 15 photographs show identical unglazed clay cups. How will readers evaluate this discrepancy?',
    answer: 'Scoring relies primarily on visual evidence in the images, so unsupported claims do not raise scores',
    distractors: [
      'Written claims automatically override the photographs whenever wording sounds technical',
      'Readers assume the camera failed to capture patina and award full experimentation credit',
      'Written evidence is never read at all, so contradictions between text and images never matter',
    ],
    rationale: 'Written evidence clarifies and deepens what readers see, but it cannot substitute for missing visual evidence; practice, experimentation, and revision must be visibly demonstrated in the 15 images.',
    wrongReasons: [
      'Technical vocabulary in text never overrides repetitive visuals lacking authentic structural or surface change.',
      'Readers score the visual evidence actually submitted rather than speculating about invisible unphotographed revisions.',
      'Readers do review written evidence closely alongside the images to verify inquiry alignment and deliberate studio intent.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A sculptor wants to trim a bloated 1,450-character draft down under 1,200 characters without losing rubric impact. Which edit preserves the strongest evidence?',
    answer: 'Cut repeated dimension lists and personal backstory while keeping numbered structural pivots',
    distractors: [
      'Delete all references to material experiments while keeping a long introduction on art history',
      'Remove every image number reference and replace craft verbs with broad adjectives',
      'Abbreviate technical terms into unreadable text-message slang to keep biographical anecdotes',
    ],
    rationale: 'Dimensions already appear in dedicated per-image fields and backstory adds no visual clarity, whereas numbered material/structural pivots directly support rubric scoring.',
    wrongReasons: [
      'Deleting material experiments strips out the exact evidence of practice and revision that readers look for.',
      'Replacing specific craft verbs and image numbers with vague adjectives makes the statement generic and unverifiable.',
      'Informal slang undermines clarity while preserving low-value biographical filler that wastes characters.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Why is referencing specific work numbers (e.g., "Works 2-4" or "Image 9") an effective technique inside the Sustained Investigation written evidence?',
    answer: 'It directs readers straight to visual proof of key experiments and turning points',
    distractors: [
      'It increases the official character limit from 1,200 to 1,500 characters automatically',
      'It allows the artist to skip filling out Materials and Processes fields for those images',
      'It replaces the need for clear studio photography on complex 3-D works',
    ],
    rationale: 'Pointing to exact image numbers acts like crisp signposting, helping readers immediately spot the maquette, joinery failure, or material shift that catalyzed the investigation\'s growth.',
    wrongReasons: [
      'The 1,200-character limit stays strictly fixed regardless of whether image numbers are cited.',
      'Every individual portfolio image still requires complete Dimensions, Materials, and Processes metadata.',
      'Clear multi-angle studio photography remains indispensable even when written signposts are concise.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Which closing sentence best connects material choice, process, and conceptual idea inside an architectural Sustained Investigation statement?',
    answer: 'Scoring recycled corrugated kraft board into curved ribs (Works 8-12) turned disposable packaging into load-bearing communal shelter.',
    distractors: [
      'Using cardboard was very affordable and helped me finish my last five models quickly before the deadline.',
      'Works 8-12 are larger than my earlier pieces and took many afternoon studio hours to glue together carefully.',
      'I hope viewers enjoy looking at my curved buildings and appreciate how hard architectural modeling can be.',
    ],
    rationale: 'This sentence synthesizes material (recycled corrugated kraft board), process (scoring into curved load-bearing ribs), and idea (transforming disposable waste into communal shelter) in 132 dense characters.',
    wrongReasons: [
      'Emphasizing cheap cost and deadline speed frames material choice as convenience rather than conceptual synthesis.',
      'Noting only larger size and hours spent omits why scoring ribs matters structurally or conceptually.',
      'Appealing vaguely to viewer enjoyment fails to explain how fabrication decisions embody the guiding question.',
    ],
  },

  // Topic 1.4 (8 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why does sequencing the 15 Sustained Investigation images chronologically or conceptually from early studies to mature synthesis help portfolio readers?',
    answer: 'It makes cause-and-effect experimentation, problem-solving, and spatial growth immediately legible',
    distractors: [
      'College Board software rejects portfolios unless filenames contain sequential calendar dates',
      'It hides early technical flaws at the very end so readers forget weaker opening slides',
      'It guarantees all fifteen works appear identical in silhouette and material palette',
    ],
    rationale: 'An intentional visual narrative lets readers follow how questions raised by early maquettes and prototypes evolved into increasingly sophisticated structural and conceptual 3-D works.',
    wrongReasons: [
      'The submission portal accepts custom ordering and does not reject portfolios based on calendar dates in filenames.',
      'Placing weakest works last creates a disappointing finish; opening with clear inquiry and culminating in peak synthesis is far stronger.',
      'A strong arc showcases growth and variation rather than forcing fifteen identical silhouettes.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A freestanding welded steel sculpture features sweeping curved planes in front and an intricate riveted tension web visible mainly from the left rear. How should the student document it within the Sustained Investigation?',
    answer: 'Pair a clean front-three-quarter full shot with a targeted rear-left detail view',
    distractors: [
      'Photograph only the flat front facade and describe the hidden rear web in text alone',
      'Stand 20 feet back so both sculpture and entire metal shop fill the camera frame',
      'Use heavy blur filters around the outer silhouette to simplify the background clutter',
    ],
    rationale: 'Pairing an overall three-quarter view with a focused detail or alternate-angle image proves 360-degree sculptural resolution and showcases hidden structural craftsmanship.',
    wrongReasons: [
      'Relying on text to describe invisible rear craftsmanship provides zero visual proof of 360-degree resolution.',
      'Shooting from twenty feet away shrinks the sculpture into visual noise surrounded by distracting shop equipment.',
      'Artificial blur filters obscure crisp steel edges and cannot substitute for a clean seamless studio sweep.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A wearable sculptural collar stands 14 inches tall and wraps around the shoulders. Why can photographing it on a plain neutral dress form or understated wearer against a clean sweep outperform laying it flat on a table?',
    answer: 'It demonstrates true 3-D ergonomic drape, human scale, and bodily spatial interaction',
    distractors: [
      'Flat tabletop photographs are banned under AP 3-D digital image rules',
      'Using a dress form lets the student omit height, width, and depth measurements',
      'Bright patterned clothing behind the collar makes subtle metal patina easier to see',
    ],
    rationale: 'Wearable sculptures are designed around moving human anatomy; documenting a collar upright on a neutral mannequin or plain black-clad wearer proves scale, contour fit, and kinetic posture.',
    wrongReasons: [
      'Tabletop shots are allowed for many objects, yet laying a wearable collar flat collapses its intended bodily curve and scale.',
      'Accurate H×W×D inches remain mandatory metadata even when a dress form or model illustrates human scale.',
      'Busy patterned clothing competes visually with metalwork; plain neutral matte garments keep attention on the piece.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the main drawback of photographing a deep ceramic vessel strictly straight-on at dead-center eye level?',
    answer: 'It conceals interior volume, wall thickness, and rim geometry behind a flat profile',
    distractors: [
      'It exaggerates interior depth so dramatically that the vessel appears broken',
      'It automatically doubles the file size beyond digital upload thresholds',
      'It prevents readers from seeing whether the piece sits on a neutral tabletop',
    ],
    rationale: 'A slightly elevated three-quarter camera angle reveals both exterior curvature and interior cavity depth, wall thickness, and glaze transitions that a flat straight-on side profile hides.',
    wrongReasons: [
      'Straight-on eye-level shots flatten rather than exaggerate interior ceramic cavity depth.',
      'Camera elevation changes spatial legibility rather than arbitrarily doubling digital JPEG file size.',
      'A tabletop remains visible from straight-on angles; the real loss is interior three-dimensional volume.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'An artist installs a translucent thread-and-wire sculpture inside a sunlit stairwell so cast shadows double its perceived volume. Which photographic strategy best documents the work?',
    answer: 'Capture both the crisp spatial relationship to stairwell architecture and a close detail of thread tension',
    distractors: [
      'Remove the piece from the stairwell and coil it inside a small white tabletop lightbox',
      'Overexpose the photo until the sunlit wall turns pure white and erases all cast shadows',
      'Crop so tightly onto two threads that readers cannot tell where the installation sits',
    ],
    rationale: 'For site-responsive light-and-shadow installations, an environmental shot showing architectural scale plus a focused joinery detail communicates both site integration and physical craft.',
    wrongReasons: [
      'Detaching a site-specific stairwell piece and cramming it into a tiny lightbox destroys its spatial scale and shadow concept.',
      'Blowing out highlights erases the cast shadows that form half the sculpture\'s visual volume.',
      'Showing only an extreme macro crop hides architectural context, tension anchoring, and overall spatial form.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A kinetic aluminum mobile shifts silhouettes continuously in light air currents. How can static digital portfolio images convey its kinetic inquiry cleanly?',
    answer: 'Show two crisp views capturing shifted arm positions and include pivot bearing detail',
    distractors: [
      'Use a long blurry slow-shutter smear where no aluminum plane stays in focus',
      'Glue every movable joint rigidly shut so the piece stops rotating permanently',
      'Draw cartoon motion lines over the photograph in a photo-editing program',
    ],
    rationale: 'Sharp images showing altered spatial alignment across views plus a clear detail of balanced swivel pivots prove genuine kinetic engineering without sacrificing photographic clarity.',
    wrongReasons: [
      'Heavy motion blur hides material craft, clean edges, and joinery precision behind an illegible smear.',
      'Gluing kinetic pivots shut destroys the very fourth-dimensional movement central to the investigation.',
      'Drawing digital cartoon motion arrows onto a sculpture photo looks unprofessional and distorts visual evidence.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why should an architectural model photographed for Image 10 include an eye-level exterior perspective rather than solely a top-down bird\'s-eye floor plan?',
    answer: 'Eye-level angles let viewers experience spatial threshold, ceiling height, and human scale',
    distractors: [
      'Top-down views are strictly prohibited inside AP 3-D architectural portfolios',
      'Eye-level angles hide crooked roof edges and messy glue seams automatically',
      'Bird\'s-eye views make interior room partitions invisible under studio lights',
    ],
    rationale: 'While an overhead plan clarifies layout, dropping the camera to miniature eye level beside a scale figure reveals experiential spatial depth, daylighting, and human-scale enclosure.',
    wrongReasons: [
      'Overhead plan views are welcome as complementary shots, but alone they read almost like flat 2-D diagrams.',
      'Low eye-level shots actually expose crooked joints and sloppy glue clearly, rewarding crisp craft.',
      'Roof-off bird\'s-eye views do show room partitions, yet they miss experiential vertical scale and threshold.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Looking across their 15 draft Sustained Investigation images, a student notices Images 1-5 are strong, Images 6-9 repeat the exact same wire cage from four nearly identical angles, and Images 10-15 show exciting ceramic-wire hybrids. What is the best curation fix?',
    answer: 'Condense the wire cage to 1-2 distinct views and fill freed slots with process tests and new revisions',
    distractors: [
      'Keep all four near-identical cage shots so readers memorize the early wire gauge',
      'Delete the exciting ceramic-wire hybrids so every slide stays strictly monochrome wire',
      'Leave slots 7, 8, and 9 blank to signal a dramatic pause before the hybrid phase',
    ],
    rationale: 'Eliminating redundant camera angles frees precious portfolio slots to show the genuine transitional maquettes, joinery experiments, and structural revisions bridging wire cages to ceramic hybrids.',
    wrongReasons: [
      'Four nearly identical views of one piece waste 27% of the Sustained Investigation without adding new spatial evidence.',
      'Cutting the strongest material synthesis phase would flatten the inquiry and eliminate visible evolution.',
      'Submitting blank slots forfeits valuable visual evidence in a 15-image Sustained Investigation.',
    ],
  },

  // Topic 1.5 (8 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'A sculptor studies Japanese nail-free mortise joinery in historic temple eaves and adapts that interlocking principle into an original asymmetrical cedar lamp. How does this align with AP 3-D visual research?',
    answer: 'It respectfully studies structural craft principles and transforms them into original form',
    distractors: [
      'It constitutes direct plagiarism because mortise joinery already exists historically',
      'It violates AP 3-D rules because lamps are functional rather than gallery statues',
      'It fails originality unless the student invents an untested adhesive from scratch',
    ],
    rationale: 'Analyzing enduring structural joinery principles and synthesizing them into an original functional three-dimensional form exemplifies ethical, transformative studio research.',
    wrongReasons: [
      'Historical joinery techniques belong to shared craft engineering; applying a technique to an original design is not plagiarism.',
      'Functional lighting, furniture maquettes, ceramics, and industrial design are fully welcomed AP 3-D disciplines.',
      'Originality arises from transformed spatial design and inquiry, not from refusing established woodworking joints.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which student scenario clearly violates AP 3-D Art and Design originality expectations?',
    answer: 'Casting a commercial hobby-store superhero bust mold in plaster and painting it bronze',
    distractors: [
      'Measuring a local suspension bridge to inspire an original tensioned steel-and-oak arch',
      'Collecting fallen tree bark in a sketchbook to develop original carved stoneware textures',
      'Interviewing grandparents about weaving tools to design an original wooden loom sculpture',
    ],
    rationale: 'Casting from a commercial hobby mold reproduces someone else\'s copyrighted 3-D form directly; merely painting the surface bronze does not transform the underlying sculpture into original student work.',
    wrongReasons: [
      'Translating direct bridge-truss observations into an original sculpture exemplifies primary spatial research.',
      'Observing natural bark textures directly to inspire original carved ceramic surfaces is classic studio observation.',
      'Drawing on family craft heritage to build an original sculptural form demonstrates personal voice and cultural context.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student fascinated by coral skeletons wants to develop a porous ceramic Sustained Investigation. What is the strongest primary visual research method?',
    answer: 'Sketching real coral specimens from multiple angles and testing pierced clay maquettes',
    distractors: [
      'Copying a contemporary ceramicist\'s viral Instagram coral vase silhouette faithfully',
      'Asking an AI image tool to invent fifteen ceramic sculptures to replicate verbatim',
      'Tracing one flat textbook diagram of a reef without handling physical clay tests',
    ],
    rationale: 'Direct multi-angle observation of natural geometry paired with hands-on clay perforation trials generates authentic personal form vocabulary without mimicking another artist\'s signature piece.',
    wrongReasons: [
      'Replicating another living artist\'s signature Instagram ceramic vase constitutes unacceptable visual copying.',
      'Using generative AI to design sculptures to copy directly violates AP Art and Design authorship policies.',
      'Tracing a single flat textbook diagram misses the three-dimensional internal chambers needed for ceramic innovation.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student wants to incorporate traditional West African bronze casting inspiration into a Sustained Investigation on ancestral memory. Which approach upholds cultural respect and studio integrity?',
    answer: 'Research historical context, attribute influence, and sculpt original personal forms via lost-wax',
    distractors: [
      'Copy a sacred royal ceremonial mask verbatim and market it as an invented fantasy prop',
      'Claim no historical tradition influenced the work to appear completely self-taught',
      'Purchase a tourist souvenir bronze carving and mount it onto a new wooden base',
    ],
    rationale: 'Honoring cultural lineage means studying the historical meaning behind craft traditions, citing inspiration transparently in process notes, and applying technical processes to original personal imagery.',
    wrongReasons: [
      'Replicating sacred ceremonial objects out of context as generic fantasy props is both culturally disrespectful and unoriginal.',
      'Concealing real craft influences misrepresents visual research; transparent attribution strengthens artistic maturity.',
      'Mounting a purchased souvenir carving onto a wood base submits another maker\'s craftsmanship as student work.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is observing real three-dimensional objects from life (architecture, bones, shells, tools) superior to working solely from flat internet photos when designing sculptures?',
    answer: 'Life observation lets artists rotate forms, gauge true depth, and inspect underside joinery',
    distractors: [
      'Internet photos cannot be viewed on studio computers during AP class sessions',
      'Direct observation eliminates the need to photograph finished sculptures later',
      'Working from life guarantees every clay wall will fire without shrinking',
    ],
    rationale: 'Handling or walking around physical references teaches how planes turn in space, how structural ribs carry weight, and how shadows shift across 360 degrees—information flat photos compress.',
    wrongReasons: [
      'Students may access digital research resources; the issue is that single flat photos hide 3-D volume and structure.',
      'Digital photography of finished 3-D works remains required regardless of how reference research was conducted.',
      'Clay shrinkage is a physical ceramic property unaffected by whether inspiration came from life or photographs.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How can studying two contrasting sculptors—such as one known for carved stone voids and another known for suspended wire cages—benefit a student\'s own 3-D voice?',
    answer: 'Synthesizing opposing spatial principles (heavy void vs. airy line) sparks an original hybrid',
    distractors: [
      'Copying half of each sculptor\'s famous masterpiece guarantees a higher originality score',
      'Comparing two artists confuses readers unless the student imitates only one mentor closely',
      'Studying established sculptors is discouraged because AP portfolios forbid art-historical awareness',
    ],
    rationale: 'Cross-pollinating structural ideas from contrasting traditions—like pairing dense carved concavity with delicate linear tension—helps students invent distinctive hybrid forms uniquely their own.',
    wrongReasons: [
      'Stitching direct copies of two famous sculptures together remains unoriginal derivative imitation.',
      'Imitating a single mentor closely produces derivative work, whereas synthesizing principles nurtures personal voice.',
      'Informed art-historical and engineering awareness enriches studio inquiry when transformed through original making.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student incorporates salvaged vintage brass clock gears into an original kinetic sculpture about generational time. When does this found-object use satisfy originality policy?',
    answer: 'When the student re-engineers and integrates the gears into a transformed original 3-D structure',
    distractors: [
      'When the student leaves an intact antique clock unchanged on a gallery pedestal',
      'When the gears make up 100% of the form with zero original cutting, soldering, or framing',
      'When the student hides the fact that salvaged clock parts were used in the Materials field',
    ],
    rationale: 'Found-object assemblage meets AP 3-D originality standards when pre-existing industrial parts are meaningfully altered, re-engineered, and unified into an original spatial composition with honest metadata.',
    wrongReasons: [
      'Placing an unaltered commercial antique clock on a pedestal exhibits zero original three-dimensional fabrication.',
      'Without original structural framing, re-engineering, or spatial transformation, unmodified hardware lacks student authorship.',
      'Concealing actual materials violates accurate portfolio documentation; honest Materials entries build credibility.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Which inquiry journal entry demonstrates mature studio research rather than surface-level imitation?',
    answer: 'Measuring honeybee comb hex angles led me to score interlocking 120° aluminum cells that resist compression.',
    distractors: [
      'I searched "cool geometric sculptures" online and rebuilt the top image using the exact same brass rods.',
      'Bees are interesting insects so I painted black-and-yellow stripes onto a store-bought Styrofoam cone.',
      'I picked hexagons because they looked trendy on social media and matched my studio desk mat.',
    ],
    rationale: 'Extracting a real structural principle (120-degree hexagonal load cells resisting compression) and engineering it in scored aluminum turns biological observation into genuine 3-D design.',
    wrongReasons: [
      'Rebuilding a top search result verbatim copies another sculptor\'s work instead of investigating a spatial question.',
      'Painting stripes on a commercial Styrofoam cone applies 2-D surface decoration without 3-D structural invention.',
      'Choosing geometry purely because it trends online lacks conceptual depth and structural investigation.',
    ],
  },

  // ===================== UNIT 2: 3-D DESIGN PRINCIPLES & SPACE (40 ITEMS) =====================
  // Topic 2.1 (8 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does "volume" differ from "mass" in three-dimensional sculpture design?',
    answer: 'Volume measures enclosed 3-D spatial extent, whereas mass conveys dense physical weight',
    distractors: [
      'Volume applies only to ceramic vessels holding liquid, while mass applies strictly to wood',
      'Mass describes unoccupied negative openings, while volume describes solid heavy stone blocks',
      'Volume and mass are identical synonyms whenever a sculpture stands taller than 12 inches',
    ],
    rationale: 'A thin wire or bent-reed sphere can enclose huge three-dimensional volume while possessing minimal physical mass, whereas a compact solid cast-iron block exhibits heavy mass in modest volume.',
    wrongReasons: [
      'Every 3-D material—wire, fiber, wood, metal, clay, or stone—engages both volume and mass relationships.',
      'Unoccupied openings are negative voids, whereas solid dense stone exemplifies high physical mass.',
      'Hollow thin-walled sculptures prove that expansive spatial volume and heavy material mass remain completely distinct at any height.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A carved plaster monolith feels visually stagnant and overly heavy. How does carving a sweeping diagonal void completely through its core transform the sculpture?',
    answer: 'It activates unoccupied space, channels sightlines through the mass, and lightens visual gravity',
    distractors: [
      'It converts the freestanding 3-D sculpture into a flat bas-relief wall plaque',
      'It increases the solid physical weight of the plaster monolith substantially',
      'It eliminates every interaction between directional gallery light and interior planes',
    ],
    rationale: 'Piercing a solid block with an intentional negative void turns empty air into an active sculptural element, drawing light and viewer sightlines dynamically through the interior.',
    wrongReasons: [
      'Piercing a freestanding monolith deepens its 360-degree sculptural interest rather than flattening it into wall relief.',
      'Subtracting plaster from the interior reduces physical mass rather than increasing material weight.',
      'An open tunnel actually introduces rich interior shadow transitions and illuminated concave planes.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A solid rectangular gallery plinth measures 20 cm wide, 20 cm deep, and 45 cm tall. What is the occupied spatial volume of the plinth in cubic centimeters?',
    answer: '18,000 cm³',
    distractors: [
      '9,000 cm³',
      '3,600 cm³',
      '850 cm³',
    ],
    rationale: 'Rectangular prism volume equals width × depth × height: 20 cm × 20 cm × 45 cm = 400 × 45 = 18,000 cm³ of solid plinth material.',
    wrongReasons: [
      '9,000 cm³ incorrectly halves the rectangular prism volume as if calculating a triangular wedge.',
      '3,600 cm³ computes the lateral surface area of four sides (4 × 20 × 45) rather than enclosed 3-D volume.',
      '850 cm³ confuses linear perimeter addition with three-dimensional cubic multiplication.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A ceramicist throws a hollow cylindrical vessel with outer radius R = 6 cm, inner radius r = 5 cm, and height h = 20 cm (ignoring the bottom base). Approximately what volume of clay forms the cylindrical wall?',
    answer: 'About 691 cm³',
    distractors: [
      'About 2,262 cm³',
      'About 1,571 cm³',
      'About 126 cm³',
    ],
    rationale: 'Hollow cylinder wall volume equals π(R² − r²)h = π(36 − 25)(20) = 220π ≈ 691.15 cm³—roughly 31% of a solid cylinder, saving huge mass and drying safely.',
    wrongReasons: [
      '2,262 cm³ equals the full solid cylinder volume π(6²)(20) without subtracting the hollow interior void.',
      '1,571 cm³ equals the unoccupied interior air volume π(5²)(20) rather than the surrounding clay wall.',
      '126 cm³ computes π(6 − 5)²(20) × 2 instead of squaring radii individually before subtracting (R² − r²).',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In three-dimensional composition, what is meant by "occupied space" versus "unoccupied space"?',
    answer: 'Occupied space is the physical material form; unoccupied space is the surrounding and interior void',
    distractors: [
      'Occupied space means studio storage shelves; unoccupied space means empty kiln racks',
      'Occupied space exists only inside hollow bowls; unoccupied space exists only in outdoor parks',
      'Occupied space refers to painted surface pigment; unoccupied space refers to unpainted raw clay',
    ],
    rationale: 'Occupied space (positive form) and unoccupied space (negative voids piercing, cradling, or bordering the sculpture) work in constant dialogue across every viewing angle.',
    wrongReasons: [
      'Occupied and unoccupied space are sculptural design concepts describing positive form and negative void, not room storage.',
      'Every freestanding, relief, wearable, or architectural form orchestrates occupied mass and unoccupied surrounding space.',
      'Surface color or glaze status does not define physical spatial occupancy in three dimensions.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Why does a sculpture composed of open overlapping willow hoops often feel more expansive than a solid carved block of the exact same outer height and width?',
    answer: 'Its transparent ribs enclose broad interior volume while letting light and sight pass through',
    distractors: [
      'Willow wood always has greater material density than carved marble or granite',
      'Transparent hoops occupy zero physical depth along the horizontal axis',
      'Open willow frames eliminate all negative space around their perimeter',
    ],
    rationale: 'Open linear ribs activate a wide three-dimensional envelope without dense visual heaviness, inviting the viewer\'s eye to measure shifting interior voids across layers.',
    wrongReasons: [
      'Willow is lightweight organic timber with far lower physical density than solid marble or granite.',
      'Overlapping curved hoops explicitly span height, width, and depth to define true three-dimensional volume.',
      'Open ribbed construction multiplies and frames negative voids rather than eliminating them.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A sculptor places two curved vertical basalt slabs just 6 cm apart facing each other on a shared stone plinth. How does that narrow gap function artistically?',
    answer: 'As an activated negative void creating palpable spatial tension between the two masses',
    distractors: [
      'As an accidental measurement error that readers always ignore during critique',
      'As an additive joining seam requiring liquid mortar to fuse the slabs shut',
      'As proof that the two slabs are unrelated pieces accidentally photographed together',
    ],
    rationale: 'A deliberate narrow channel between opposing masses charges the empty air with intense visual magnetism and frames a razor-sharp slice of light.',
    wrongReasons: [
      'Intentional spatial intervals between paired forms are among the most powerful tools in minimalist and modern sculpture.',
      'Filling the narrow channel with mortar would erase the very spatial tension and luminous void the sculptor designed.',
      'Sharing a plinth and curved profile clearly unites the paired slabs into one spatial composition.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Which written critique best analyzes mass-and-void dynamics in a pierced ceramic torso?',
    answer: 'The sweeping shoulder void lightens the dense stoneware base and pulls sightlines smoothly around the back.',
    distractors: [
      'The brown stoneware clay was wedged thoroughly and fired safely inside the studio electric kiln.',
      'The sculpture stands sixteen inches high on a square wooden tabletop inside the critique room.',
      'The hollow opening looks nice because round holes are pleasant shapes to photograph in class.',
    ],
    rationale: 'Connecting a specific unoccupied void directly to perceived mass balance and 360-degree viewer sightlines demonstrates sharp three-dimensional formal analysis.',
    wrongReasons: [
      'Describing wedging and kiln firing notes technical prep without analyzing mass, volume, or spatial void.',
      'Stating height and tabletop placement reports basic logistics rather than evaluating spatial composition.',
      'Calling holes "nice" and "pleasant" relies on vague opinion instead of analyzing visual weight and movement.',
    ],
  },

  // Topic 2.2 (8 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Which four categories represent the primary sculptural form-making processes in 3-D Art and Design?',
    answer: 'Additive, subtractive, replacement (casting), and assemblage',
    distractors: [
      'Hatching, stippling, glazing, and drypoint etching',
      'Monochrome, complementary, analogous, and triadic harmony',
      'Lithography, serigraphy, woodcut, and intaglio printing',
    ],
    rationale: 'Three-dimensional forms are built primarily through additive construction, subtractive carving, replacement casting via molds, and assemblage of distinct fabricated or found components.',
    wrongReasons: [
      'Hatching, stippling, glazing, and drypoint are two-dimensional drawing, painting, and printmaking techniques.',
      'Monochrome, complementary, analogous, and triadic systems classify color harmonies rather than sculptural processes.',
      'Lithography, serigraphy, woodcut, and intaglio are flat printmaking processes rather than 3-D form methods.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A sculptor chisels away outer layers from a solid seasoned block of basswood using gouges and mallets until an organic spiraling rib emerges. Which sculptural process is this?',
    answer: 'Subtractive carving',
    distractors: [
      'Additive coil construction',
      'Replacement lost-wax casting',
      'Found-object assemblage',
    ],
    rationale: 'Removing material progressively from a larger solid block (wood, stone, soapstone, plaster, or foam) to reveal an inner form defines the subtractive sculptural process.',
    wrongReasons: [
      'Additive construction builds form outward by joining new layers, coils, or rods rather than chiseling away a solid block.',
      'Replacement casting translates a model into a mold and pours liquid or molten material rather than direct chiseling.',
      'Assemblage combines multiple separate pre-existing or fabricated components rather than carving one solid timber block.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why does subtractive carving in alabaster or hardwood demand far greater advance spatial planning than additive wax or clay modeling?',
    answer: 'Material removed by mistake cannot easily be replaced onto the original solid block',
    distractors: [
      'Carving tools cannot cut curved concave surfaces inside any natural stone or timber',
      'Subtractive sculpture can only be viewed from one flat front elevation',
      'Wood and stone blocks weigh less than hollow wax models of equal volume',
    ],
    rationale: 'In additive modeling, a sculptor can press fresh clay or wax back on at any point, whereas chiseling too deeply into stone or timber permanently alters the remaining block geometry.',
    wrongReasons: [
      'Curved gouges, rasps, and rifflers carve deep concave hollows cleanly in both stone and hardwood.',
      'Subtractive stone and wood carvings are classic freestanding 360-degree in-the-round sculptures.',
      'Solid stone and hardwood blocks have substantially greater mass than hollow wax shells of matching size.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Which studio workflow is classified as the "replacement" (casting) sculptural process?',
    answer: 'Sculpting a clay original, building a silicone-and-plaster mold, and pouring hydrocal',
    distractors: [
      'Welding salvaged steel pipe segments directly into a freestanding garden arch',
      'Pinching and coiling stoneware walls upward from a circular slab base',
      'Carving deep recessed flutes directly out of a solid block of cast plaster',
    ],
    rationale: 'Replacement converts an original sculpted positive into a negative mold cavity and replaces the temporary medium with a poured durable medium such as hydrocal, resin, slip, or bronze.',
    wrongReasons: [
      'Welding steel segments together directly is additive fabrication and assemblage rather than mold replacement.',
      'Coiling stoneware walls upward is an additive ceramic hand-building process.',
      'Carving directly out of a solid plaster block is a subtractive process rather than mold casting.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student laminates 24 thin bent-ash strips over a wooden jig using clamps and wood glue, then carves crisp bevels along the outer edge. Which combination of processes did the student integrate?',
    answer: 'Additive bent lamination followed by subtractive edge carving',
    distractors: [
      'Lost-wax metal replacement followed by ceramic slip-casting',
      'Purely subtractive stone carving with zero laminated joints',
      'Found-object soft assemblage using unstiffened sewn fabric',
    ],
    rationale: 'Building form by gluing stacked bent veneer strips is additive lamination, and refining crisp faceted bevels with planes or chisels afterward adds subtractive precision.',
    wrongReasons: [
      'Bent-ash woodworking involves neither lost-wax bronze foundry work nor liquid ceramic slip-casting.',
      'Gluing twenty-four thin veneer strips together over a jig is clearly additive rather than purely subtractive.',
      'Clamped laminated hardwood is a rigid architectural timber construction, not soft sewn fabric.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A sculptor wants to produce an edition of five identical, delicate branching porcelain coral modules to suspend in a repeating installation. Which process is most practical?',
    answer: 'Replacement slip-casting inside a precision multi-part plaster mold',
    distractors: [
      'Subtractive direct carving of five identical solid marble blocks by hand',
      'Welding solid steel bars and painting them white to imitate thin porcelain',
      'Hand-pinching five completely different asymmetrical bowls without measuring',
    ],
    rationale: 'Slip-casting liquid porcelain inside a multi-part plaster mold reproduces identical thin-walled, delicate forms consistently across a modular installation.',
    wrongReasons: [
      'Hand-carving five identical delicate marble branches is vastly slower, far heavier, and uses stone rather than porcelain.',
      'Painted steel bars neither achieve translucent ceramic craft nor fulfill a porcelain suspension concept.',
      'Freehand pinching produces asymmetrical one-offs rather than matched repeatable ceramic modules.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does assemblage differ from traditional single-medium additive clay modeling?',
    answer: 'Assemblage unites multiple distinct fabricated or repurposed materials into one 3-D composition',
    distractors: [
      'Assemblage forbids any mechanical fasteners like rivets, wire, or wooden dowels',
      'Assemblage must always remain completely flat against a rectangular gallery wall',
      'Assemblage requires firing every incorporated object together inside a Cone 6 kiln',
    ],
    rationale: 'Assemblage constructs three-dimensional form by combining heterogeneous parts—wood, metal hardware, fiber, found artifacts, or ceramic fragments—through deliberate joinery and formal cohesion.',
    wrongReasons: [
      'Clean mechanical fasteners such as rivets, bolts, bindings, and dowels are hallmarks of high-craft assemblage.',
      'Assemblage frequently stands completely freestanding in the round or suspends kinetically in architectural space.',
      'Mixed-media assemblage elements like wood, brass, and fiber would burn or melt in a ceramic kiln.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'An artist builds a hollow stoneware vessel via additive coils, lets it reach leather-hard, then carves deep geometric windows completely through the walls. Why is this hybrid workflow structurally effective?',
    answer: 'Coiling builds thin volume while leather-hard piercing cuts crisp voids',
    distractors: [
      'Carving windows while clay is bone-dry prevents any dust or edge chipping',
      'Coiling over solid steel pipe ensures the carved windows never warp during firing',
      'Adding wet coils onto already bisque-fired clay bonds seamlessly without cracks',
    ],
    rationale: 'Combining additive hollow coiling with leather-hard subtractive piercing gives clean structural geometry, controlled uniform wall thickness, and crisp void edges without heavy solid carving.',
    wrongReasons: [
      'Bone-dry greenware is brittle, chips easily, and releases hazardous silica dust when carved compared to leather-hard clay.',
      'Rigid steel pipes left inside clay expand during firing and crack shrinking ceramic walls.',
      'Wet clay cannot bond permanently to already bisque-fired ceramic because differential shrinkage tears seams apart.',
    ],
  },

  // Topic 2.3 (8 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How do linear sculptural elements (such as bent steel wire or tensioned linen cord) activate three-dimensional space differently from solid planes?',
    answer: 'Lines trace open directional trajectories and transparent boundaries through air',
    distractors: [
      'Lines completely block light from entering the interior of a sculpture',
      'Lines exist strictly in two-dimensional graphite sketches and never in 3-D sculpture',
      'Lines always generate heavier physical mass than solid poured concrete slabs',
    ],
    rationale: 'Linear elements draw directly in physical space—directing eye movement, defining airy silhouettes, and creating layered transparent moire depth as viewers walk around the work.',
    wrongReasons: [
      'Unlike opaque solid planes, open linear elements allow light and background space to pass freely through the form.',
      'Wire, rod, reed, neon, and tensioned fiber are classic three-dimensional linear sculptural media.',
      'Linear wire or cord constructions typically weigh a tiny fraction of solid poured concrete slabs.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A sculptor folds thin sheet brass along crisp geometric score lines so adjacent facets meet at 60-degree angles. What visual effect do these intersecting planes produce under directional light?',
    answer: 'Sharp tonal contrast between illuminated facets and shadowed planes emphasizing 3-D geometry',
    distractors: [
      'Uniform flat grey tonality erasing every crease along the metal surface',
      'Soft atmospheric blur eliminating distinct edges between neighboring facets',
      'Complete structural collapse because folded sheet metal is weaker than flat sheet',
    ],
    rationale: 'Crisp folded planes catch directional light at markedly different angles, creating vivid value jumps across ridges while simultaneously stiffening the thin sheet metal structurally.',
    wrongReasons: [
      'Angled metallic facets produce strong light-to-shadow shifts rather than uniform flat gray value.',
      'Crisp folded ridges generate sharp hard-edge boundaries, not soft atmospheric blur.',
      'Folding or corrugating thin sheet metal dramatically increases structural rigidity against bending.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What distinguishes a freestanding in-the-round sculpture from a wall-mounted relief sculpture?',
    answer: 'In-the-round works stand free in space to be viewed across 360 degrees',
    distractors: [
      'In-the-round works must always be circular spheres with zero flat planes',
      'Relief works are always cast in bronze while in-the-round works use only clay',
      'Relief works cannot cast shadows whereas in-the-round works always rotate',
    ],
    rationale: 'Freestanding in-the-round sculptures invite full 360-degree walk-around inspection with resolved silhouettes from every side, whereas relief sculpture projects from a backing plane viewed primarily from the front.',
    wrongReasons: [
      'The phrase "in-the-round" describes 360-degree viewing freedom, not a requirement that shapes be spherical.',
      'Both relief and freestanding sculptures can be made in clay, wood, bronze, plaster, paper, or mixed media.',
      'High reliefs cast deep dramatic shadows, and most freestanding sculptures are static rather than rotating.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which wall-mounted artwork best exemplifies sunken relief (intaglio relief) rather than bas-relief or high relief?',
    answer: 'A thick limestone panel whose sculpted contours are carved recessed below the flat front face',
    distractors: [
      'A ceramic plaque whose sculpted figures project 75% free from the backing with deep undercuts',
      'A bronze medallion whose portrait rises 2 mm slightly above the circular rim',
      'A freestanding carved oak column placed in the center of a sunlit courtyard',
    ],
    rationale: 'In sunken relief, the surrounding background plane remains the highest surface and sculpted forms are incised below that plane, catching sharp raking shadow lines along recessed edges.',
    wrongReasons: [
      'Figures projecting over half their depth with deep undercuts define high relief (haut-relief), not sunken relief.',
      'A shallow 2 mm projection above a flat coin or medallion face defines low relief (bas-relief).',
      'A freestanding central courtyard column is an in-the-round sculpture rather than wall relief.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student aligns 20 curved wooden ribs along a central spine, rotating each rib 9 degrees farther than the previous one. Which 3-D design principle drives this progressive twist?',
    answer: 'Progressive visual rhythm and dynamic directional movement',
    distractors: [
      'Static bilateral symmetry locking every plane into identical orientation',
      'Random chaotic assemblage without measurable geometric relationships',
      'Flat two-dimensional pattern printing with zero volumetric depth',
    ],
    rationale: 'Incremental angular rotation (9° per rib = 180° half-twist across 20 ribs) establishes compelling rhythmic progression that pulls viewer gaze smoothly along a helical three-dimensional path.',
    wrongReasons: [
      'A progressive helical twist breaks static mirror symmetry in favor of dynamic rotational flow.',
      'Uniform 9-degree increments reflect disciplined geometric order rather than random chaos.',
      'Twisting twenty spaced wooden ribs activates deep sculptural planes, shadow intervals, and 360-degree volume.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'During critique, peers remark that a freestanding coiled stoneware figure looks dramatic from the front yet "stops working" from behind because the rear wall is a flat unworked slab. What revision best resolves this?',
    answer: 'Wrap sweeping carved ridges and an asymmetrical rear void around all 360 degrees',
    distractors: [
      'Push the sculpture permanently against a wall so nobody ever inspects the back',
      'Paint bright stripes onto the flat rear slab without altering its planar profile',
      'Submit strictly one front-facing photograph in Selected Works to conceal the slab',
    ],
    rationale: 'Extending sculptural planes, rhythmic ridges, and interior voids continuously around the rear transforms a single-sided facade into a cohesive 360-degree freestanding sculpture.',
    wrongReasons: [
      'Hiding an unresolved rear face against a wall avoids fixing the core 3-D spatial flaw.',
      'Surface stripes cannot substitute for genuine volumetric continuity and sculptural modeling across the rear.',
      'AP 3-D Selected Works require two complementary views per work, exposing an unfinished back immediately.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why does corrugating or scoring accordion pleats into lightweight 300 gsm watercolor paper allow it to span a 40 cm freestanding architectural arch without sagging?',
    answer: 'Folded planes increase structural depth and resist bending stress along the arch',
    distractors: [
      'Scoring removes 90% of the paper\'s mass so gravity no longer pulls downward',
      'Accordion pleats glue themselves chemically into solid waterproof ceramic',
      'Flat horizontal paper always carries heavier vertical loads than pleated arches',
    ],
    rationale: 'Folding planar pleats distributes material farther from the neutral bending axis—acting like miniature structural I-beams so thin paper achieves remarkable self-supporting architectural stiffness.',
    wrongReasons: [
      'Scoring reorganizes existing paper geometry without removing 90% of its weight or neutralizing gravity.',
      'Folding alters mechanical structural geometry purely physically, not through chemical ceramic transformation.',
      'Flat unsupported paper sags immediately under minimal load, whereas folded pleated planes stiffen spans dramatically.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A student submits a shallow paper collage made of three glued magazine layers (< 1 mm thick) for AP 3-D Art and Design. Why will readers flag this as a poor 3-D relief fit?',
    answer: 'It lacks genuine physical projection, spatial planes, undercuts, and sculptural shadow depth',
    distractors: [
      'Paper is strictly excluded from the approved materials list for AP 3-D portfolios',
      'All AP 3-D wall reliefs must weigh at least ten pounds to earn scoring credit',
      'Three overlapping shapes violate a rule requiring at least twenty glued layers',
    ],
    rationale: 'Valid 3-D paper reliefs build unmistakable physical projection, folded planar volume, and cast shadows, whereas <1 mm flat magazine collage addresses 2-D surface design instead.',
    wrongReasons: [
      'Paper, museum board, and handmade cast paper are prized AP 3-D media when folded, layered, or molded into true depth.',
      'AP 3-D never imposes a ten-pound weight floor; lightweight architectural paper reliefs score highly when deeply spatial.',
      'Quality depends on genuine three-dimensional spatial activation rather than hitting an arbitrary layer quota.',
    ],
  },

  // Topic 2.4 (8 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A kinetic sculptor suspends a horizontal brass mobile beam from a central pivot. A 3 kg sculptural fin hangs 40 cm to the right of the pivot. What counterweight mass hung 15 cm to the left achieves exact rotational equilibrium?',
    answer: '8 kg counterweight',
    distractors: [
      '3 kg counterweight',
      '6 kg counterweight',
      '12 kg counterweight',
    ],
    rationale: 'Rotational torque balance requires F₁ × d₁ = F₂ × d₂: (3 kg)(40 cm) = (m)(15 cm) -> 120 = 15m -> m = 8 kg placed 15 cm left of the fulcrum.',
    wrongReasons: [
      'A 3 kg counterweight at 15 cm generates only 45 kg·cm of torque, far short of the 120 kg·cm right-side load.',
      'A 6 kg counterweight at 15 cm produces 90 kg·cm, leaving the 40 cm arm pitching downward.',
      'A 12 kg counterweight at 15 cm creates 180 kg·cm, overbalancing the left end downward.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How do physical balance and visual balance work together in an asymmetrical freestanding sculpture?',
    answer: 'Physical balance keeps the center of gravity anchored, while visual balance equilibrates perceived weight',
    distractors: [
      'Physical balance requires identical left and right halves, preventing all asymmetrical design',
      'Visual balance matters only in 2-D paintings and never affects three-dimensional sculptures',
      'Asymmetrical sculptures ignore physical gravity as long as surface colors feel balanced',
    ],
    rationale: 'Successful asymmetrical sculpture satisfies physics (anchoring net center of mass inside the base footprint) while balancing visual energy—such as offsetting compact dark bronze with an airy pale wood cantilever.',
    wrongReasons: [
      'Asymmetrical forms achieve rock-solid physical stability through calculated counterweights, dense bases, or internal trusses.',
      'Visual weight—driven by color value, texture density, and silhouette spread—shapes equilibrium powerfully in 3-D art.',
      'Color balance cannot defy gravity; top-heavy asymmetrical forms tip unless physically engineered.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A tall vertical bronze-and-wood column stands 120 cm high on a weighted 40 cm × 40 cm square base. What is its height-to-base width ratio, and why does keeping heavy ballast low improve stability?',
    answer: '3:1 ratio; lowering the center of gravity resists tipping forces safely',
    distractors: [
      '1:3 ratio; raising the center of gravity to the top cap stops lateral wobble',
      '4:1 ratio; hollowing out the base while loading steel at the summit improves stability',
      '2:1 ratio; weight distribution height has zero effect on freestanding stability',
    ],
    rationale: '120 cm / 40 cm = 3:1 height-to-base ratio; concentrating dense ballast low inside the 40 cm base lowers the overall center of gravity so accidental bumps return upright instead of toppling.',
    wrongReasons: [
      '120:40 simplifies to 3:1 (not 1:3), and raising center of gravity to the top makes a tall column dangerously unstable.',
      '120 divided by 40 equals 3 (not 4), and placing heavy steel at the top maximizes tipping risk.',
      '120/40 is 3:1 rather than 2:1, and vertical center-of-gravity height directly governs tipping stability.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What fourth design dimension does kinetic sculpture actively introduce beyond height, width, and depth?',
    answer: 'Real physical motion evolving across time',
    distractors: [
      'Two-dimensional linear perspective painted onto backdrops',
      'Permanent immobility welded rigidly to concrete floors',
      'Printed gallery wall text explaining historical biographies',
    ],
    rationale: 'Kinetic works incorporate actual physical movement powered by air currents, balanced pendulums, motors, or viewer interaction, continuously reshaping spatial intervals over time.',
    wrongReasons: [
      'Painted linear perspective creates illusionistic depth on 2-D surfaces rather than kinetic 3-D time.',
      'Rigidly welded immobility describes static sculpture rather than articulated kinetic motion.',
      'Wall biography plaques supply verbal context rather than introducing physical four-dimensional motion.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student weaves translucent recycled fishing line from a school atrium skylight down to stair railings so commuters walk directly beneath shifting sunbeams. Why is this a strong site-specific installation?',
    answer: 'Its geometry, light, and meaning respond directly to that atrium\'s architecture',
    distractors: [
      'It is too large to fit inside a normal backpack after the school day ends',
      'It uses fishing line, which automatically qualifies any sculpture as site-specific',
      'It prevents students from using the staircase, forcing permanent building closure',
    ],
    rationale: 'True site-specificity dialogues directly with architectural structure, daily solar angles, and human movement pathways, turning the stairwell itself into an essential partner in the sculpture.',
    wrongReasons: [
      'Large physical size alone does not create site-specificity without deliberate architectural and experiential dialogue.',
      'Material choice alone never defines site-specificity; context and spatial integration do.',
      'Responsible architectural installations respect safe egress and circulation rather than obstructing emergency stairways.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which structural configuration demonstrates radial balance in three-dimensional art?',
    answer: 'Twelve carved cedar spokes radiating evenly outward from a central turned bronze hub',
    distractors: [
      'Two unequal stone towers connected by one tilted asymmetrical steel bridge',
      'A long straight wooden bench positioned flush along one side of a hallway',
      'A single jagged basalt shard leaning sharply 35 degrees to the left',
    ],
    rationale: 'Radial balance distributes matching 3-D elements symmetrically around a central axis or core point, generating outward-expanding rotational unity from every angle.',
    wrongReasons: [
      'Unequal towers linked by an off-center tilted bridge exemplify dynamic asymmetrical balance.',
      'A straight linear bench follows bilateral axial symmetry rather than radiating from a central hub.',
      'A single sharply tilted shard creates asymmetrical directional tension rather than radial equilibrium.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A suspended multi-tier aluminum mobile keeps tangling whenever gentle hallway drafts blow past. What engineering revision solves tangling while preserving graceful kinetic motion?',
    answer: 'Stagger vertical tier drops and check sweep radii so lower arms clear upper rods completely',
    distractors: [
      'Solder every wire pivot joint rigidly solid so the arms can never rotate in air',
      'Hang identical heavy bricks at every tip so no breeze can move the mobile',
      'Replace smooth wire swivel loops with stiff knotted twine that binds under friction',
    ],
    rationale: 'Mapping each arm\'s full 360-degree sweep circle and staggering vertical drop lengths guarantees smooth, collision-free kinetic choreography across shifting air currents.',
    wrongReasons: [
      'Soldering swivel pivots shut destroys kinetic motion completely, converting the mobile into a static chandelier.',
      'Adding heavy bricks overwhelms air-current sensitivity and strains ceiling suspension hardware unnecessarily.',
      'High-friction knotted twine stalls fluid rotational motion instead of solving geometric sweep interference.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why might a sculptor deliberately choose dynamic asymmetrical balance over calm bilateral symmetry for a Sustained Investigation about urban resilience after storms?',
    answer: 'Asymmetrical tension visually embodies shifting forces and active structural recovery',
    distractors: [
      'Bilateral symmetry is structurally weaker under vertical gravity loads than cantilevers',
      'AP 3-D portfolios prohibit symmetrical ceramics or architectural designs',
      'Asymmetrical balance eliminates the need to anchor tall bases against tipping',
    ],
    rationale: 'Form-concept alignment matters deeply in AP 3-D: cantilevered asymmetrical equilibrium conveys energy, strain, and adaptive recovery far more expressively than placid mirror symmetry.',
    wrongReasons: [
      'Bilateral symmetry typically carries vertical loads very efficiently; asymmetry is chosen for conceptual dynamism.',
      'Symmetrical vessels and architecture are fully acceptable whenever they reinforce the artist\'s guiding inquiry.',
      'Asymmetrical overhangs actually demand MORE careful base anchoring and torque analysis, not less.',
    ],
  },

  // Topic 2.5 (8 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An architectural design student builds a 1:24 scale basswood maquette of a public community pavilion whose full-scale roof rises 18 feet high. How tall should the pavilion roof stand in the 1:24 model?',
    answer: '9 inches tall',
    distractors: [
      '18 inches tall',
      '6 inches tall',
      '12 inches tall',
    ],
    rationale: 'Convert 18 feet into inches first: 18 ft × 12 in/ft = 216 inches. Dividing by the 1:24 scale factor gives 216 / 24 = 9.0 inches (equivalently 1/2 inch per foot × 18 feet = 9 inches).',
    wrongReasons: [
      '18 inches corresponds to 1:12 scale (1 inch per foot) rather than 1:24 scale (1/2 inch per foot).',
      '6 inches corresponds to a 12-foot pavilion at 1:24 scale or an 18-foot pavilion at 1:36 scale.',
      '12 inches corresponds to a 24-foot full-scale structure at 1:24 scale rather than an 18-foot height.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A landscape-architecture maquette built at 1:50 scale depicts a 25-meter-long civic plaza. How many centimeters long is the plaza inside the 1:50 scale model?',
    answer: '50 cm long',
    distractors: [
      '25 cm long',
      '125 cm long',
      '5 cm long',
    ],
    rationale: 'Convert 25 meters to centimeters: 25 m × 100 cm/m = 2,500 cm. Dividing by 50 yields 2,500 / 50 = 50 cm cleanly.',
    wrongReasons: [
      '25 cm represents 1:100 scale rather than 1:50 scale for a 25-meter civic plaza.',
      '125 cm represents 1:20 scale, overstating the 1:50 model length by 2.5 times.',
      '5 cm drops a factor of ten by dividing 250 instead of 2,500 cm by 50.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student builds an interior doorway model at 1:12 scale (1 inch = 1 foot) for an 8-foot-tall doorway. How tall is the doorway opening in the studio model?',
    answer: '8 inches tall',
    distractors: [
      '4 inches tall',
      '12 inches tall',
      '16 inches tall',
    ],
    rationale: 'At 1:12 scale, 1 foot (12 inches) scales to exactly 1 inch (8 × 12 / 12 = 8 inches), making 1:12 an intuitive scale for detailed interior and furniture maquettes.',
    wrongReasons: [
      '4 inches corresponds to 1:24 scale (1/2 inch per foot) rather than 1:12 scale.',
      '12 inches would represent a full 12-foot-tall monumental entry at 1:12 scale.',
      '16 inches corresponds to 1:6 scale (2 inches per foot), doubling the intended 1:12 doorway height.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An industrial design student models a 180 cm park bench at 1:10 scale and an adjacent 360 cm stairway rise at 1:20 scale. What are the two studio model measurements?',
    answer: '18 cm for the bench and 18 cm for the stairway rise',
    distractors: [
      '18 cm for the bench and 36 cm for the stairway rise',
      '9 cm for the bench and 18 cm for the stairway rise',
      '36 cm for the bench and 18 cm for the stairway rise',
    ],
    rationale: 'Dividing 180 cm by 10 gives 18 cm, and dividing 360 cm by 20 also gives 18 cm—illustrating why mixing different scales inside one model misleads spatial comparison.',
    wrongReasons: [
      '36 cm applies 1:10 scale to the 360 cm stairway instead of the stated 1:20 scale.',
      '9 cm divides the 180 cm bench by 20 instead of its stated 1:10 scale.',
      '36 cm divides 180 cm by 5 rather than 10, doubling the intended 1:10 bench length.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A sculptor triples every linear dimension (height, width, and depth × 3) when scaling up a small carved plaster maquette. By what factor does the outer surface area needing patina or sealant increase?',
    answer: '9 times the original surface area (3²)',
    distractors: [
      '3 times the original surface area',
      '27 times the original surface area (3³)',
      '6 times the original surface area',
    ],
    rationale: 'Surface area scales with the square of the linear scale factor (s² = 3² = 9), whereas enclosed volume scales with the cube (3³ = 27)—vital when estimating glaze, wax, or patina quantities.',
    wrongReasons: [
      '3× describes only the linear height increase rather than two-dimensional outer surface coverage.',
      '27× (3³) describes the increase in solid interior volume and material weight, not outer surface area.',
      '6× incorrectly doubles the linear factor (2 × 3) instead of squaring it (3² = 9).',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does "scale" differ from "proportion" when critiquing a figurative sculpture?',
    answer: 'Scale compares overall size to the human viewer; proportion compares internal body part ratios',
    distractors: [
      'Scale applies only to clay weight on a kitchen balance; proportion applies only to glaze mix',
      'Proportion measures gallery ceiling height; scale measures finger-to-palm length ratios',
      'Scale and proportion are interchangeable words whenever a sculpture is cast in bronze',
    ],
    rationale: 'A 15 cm palm-sized bronze figure and a 4-meter monumental statue can share identical anatomical proportions while creating radically different intimate versus monumental scale experiences.',
    wrongReasons: [
      'While "scale" can mean a weighing device in daily speech, in 3-D art it defines size relative to human and architectural norms.',
      'This reverses the two terms: gallery/viewer size context is scale, whereas finger-to-palm ratios are internal proportion.',
      'Even within bronze casting, intimate handheld scale and elongated Mannerist proportion remain distinct design levers.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does enlarging a miniature everyday object—such as a wooden clothespin—to monumental 3-meter outdoor scale dramatically alter viewer response?',
    answer: 'Monumental scale shifts a familiar handheld tool into an architectural landmark commanding physical walk-around',
    distractors: [
      'Monumental enlargement hides every surface joint so structural engineering becomes optional',
      'Large outdoor scale automatically converts everyday objects into flat 2-D billboards',
      'Scaling up an object preserves the exact same intimate tactile relationship as holding it',
    ],
    rationale: 'Dramatically overturning expected human scale turns mundane objects into surprising spatial architecture, inviting viewers to navigate beneath and around forms normally held between two fingers.',
    wrongReasons: [
      'Monumental outdoor works actually require rigorous wind-load, foundation, and structural engineering—not less.',
      'A three-meter freestanding sculpture engages full 360-degree three-dimensional space rather than acting as a flat billboard.',
      'Monumental scale transforms intimacy into bodily immersion and architectural awe rather than preserving handheld familiarity.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does raking side light across a finely fluted white marble relief improve spatial legibility compared to direct frontal lighting?',
    answer: 'Oblique raking light casts crisp parallel shadows across every ridge and hollow',
    distractors: [
      'Raking light removes all highlights so the white marble turns flat medium gray',
      'Direct frontal light casts longer relief shadows than angled side illumination',
      'Raking light works only on dark blackened bronze and fails on white marble',
    ],
    rationale: 'Angled raking illumination skims across subtle carved undulations, separating bright crests from shadowed troughs so even delicate low-relief topography reads vividly.',
    wrongReasons: [
      'Raking light intensifies bright highlight crests beside rich shadows rather than collapsing marble into flat gray.',
      'Direct frontal light fills in recessed hollows and minimizes cast shadows, flattening relief depth.',
      'White marble and unglazed porcelain actually benefit MOST from raking light because they lack surface color contrast.',
    ],
  },
];

module.exports = { ART_3D_ITEMS_U1_U2 };

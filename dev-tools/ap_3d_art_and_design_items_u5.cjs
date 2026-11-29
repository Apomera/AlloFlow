#!/usr/bin/env node
'use strict';

// 40 original, text-accessible AP 3-D Art and Design items for Unit 5
// (Topics 5.1-5.5, 8 items/topic = 40 items).

const ART_3D_ITEMS_U5 = [
  // ===================== UNIT 5: REVISION & 3-D SELECTED WORKS (40 ITEMS) =====================
  // Topic 5.1 (8 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How are the five AP 3-D Art and Design Selected Works submitted, and what percentage of the total portfolio score do they carry?',
    answer: '10 digital images (5 works × 2 views each), accounting for 40% of the score',
    distractors: [
      '5 mailed physical sculptures shipped in crates, accounting for 40% of the score',
      '5 single digital frontal photos, accounting for 60% of the score',
      '15 digital process images, accounting for 50% of the score',
    ],
    rationale: 'Unlike AP 2-D and Drawing (which mail 5 physical works), AP 3-D Selected Works are submitted strictly digitally: 2 complementary views of each of 5 distinct works = 10 digital images worth 40% of the score.',
    wrongReasons: [
      'AP 3-D never mails physical sculptures; all 5 Selected Works are evaluated through 10 digital images.',
      'Each 3-D Selected Work requires two views (10 images total) and Selected Works accounts for 40%, not 60%.',
      '15 digital images defines the Sustained Investigation section (60%), not Selected Works (10 images, 40%).',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Must the five works submitted in AP 3-D Selected Works come from the student\'s Sustained Investigation?',
    answer: 'No; they may come from Sustained Investigation, standalone studio works, or a mix of both',
    distractors: [
      'Yes; every Selected Work must be an exact duplicate of Images 1-5 from Sustained Investigation',
      'No; any piece shown in Sustained Investigation is strictly banned from Selected Works',
      'Yes; all five Selected Works must share identical dimensions and identical clay glaze',
    ],
    rationale: 'Students curate Selected Works purely for peak 3-D craftsmanship and synthesis of materials, processes, and ideas—whether drawn from Sustained Investigation, independent pieces, or both.',
    wrongReasons: [
      'Students are free to include exceptional independent 3-D works alongside or instead of Sustained Investigation pieces.',
      'Standout Sustained Investigation works ARE explicitly permitted to appear in Selected Works as well.',
      'Selected Works may span varied materials, disciplines, and sizes rather than matching identical dimensions or glaze.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'For Selected Work #2 (a freestanding twisted cedar and brass sculpture), View 1 shows a crisp front-left three-quarter silhouette. Which image makes the strongest View 2?',
    answer: 'An opposite rear-right elevation or focused oblique view revealing hidden joinery and interior voids',
    distractors: [
      'The exact same front-left photo cropped 3% tighter around the outer edges',
      'A dimly lit hallway selfie holding the sculpture beside classmates',
      'A typed text slide explaining the artist\'s biography without showing the sculpture',
    ],
    rationale: 'The second view exists specifically to prove 360-degree three-dimensional resolution—displaying alternate planes, back silhouettes, interior spaces, or precision joinery unseen in View 1.',
    wrongReasons: [
      'A barely altered crop of View 1 wastes the second slot without offering any new three-dimensional evidence.',
      'A cluttered hallway selfie undermines professional documentation and obscures sculptural detail.',
      'Selected Works image slots must display clear photographs of the artwork itself, never text-only biography slides.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student has four extraordinary 3-D works plus two candidates for the fifth Selected Work: Candidate X matches the Sustained Investigation theme but has cracked sloppy seams; Candidate Y is an independent forged-copper vessel with impeccable craftsmanship and spatial poise. Which should be Selected Work #5?',
    answer: 'Candidate Y, because Selected Works rewards peak 3-D quality and M-P-I synthesis over theme uniformity',
    distractors: [
      'Candidate X, because readers penalize Selected Works that introduce a new material',
      'Neither; submit only four Selected Works (8 images) to avoid picking a different theme',
      'Candidate X, because cracked seams prove high risk-taking in Selected Works',
    ],
    rationale: 'Selected Works does not require thematic unity with Sustained Investigation; choosing the impeccably crafted copper vessel elevates overall 3-D quality and material synthesis dramatically.',
    wrongReasons: [
      'Material diversity across Selected Works is welcomed and never penalized when craftsmanship and synthesis are strong.',
      'Leaving the fifth Selected Work blank forfeits 20% of the Selected Works section unnecessarily.',
      'Unresolved sloppy seams lower craftsmanship scores in Selected Works, which showcases resolved excellence.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How should a student pair View 1 and View 2 for a Selected Work that is a 1:24 architectural library maquette with an intricate cantilevered skylight roof?',
    answer: 'View 1: low eye-level three-quarter exterior with scale figure; View 2: roof-off or oblique interior daylighting view',
    distractors: [
      'View 1: extreme macro of a blank wall corner; View 2: blurry photo of unopened basswood packages',
      'View 1: flat overhead view from 10 feet away; View 2: the exact same overhead photo rotated 180 degrees',
      'View 1: exterior front photo; View 2: photograph of the artist\'s favorite real city library',
    ],
    rationale: 'Pairing an eye-level exterior spatial perspective (with scale figure) and an interior daylighting/circulation view gives readers complete architectural command of exterior massing and interior space.',
    wrongReasons: [
      'Unopened lumber packages and blank corners fail to document the completed architectural design.',
      'Rotating the exact same distant overhead shot 180 degrees adds zero new vertical or spatial insight.',
      'Every Selected Works photograph must depict the student\'s own physical work, never an unrelated real building.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why is submitting a multi-panel process collage generally better suited for Sustained Investigation than for a Selected Works image slot?',
    answer: 'Selected Works showcases resolved peak craftsmanship cleanly across two unobstructed full-frame views per piece',
    distractors: [
      'Process collages are completely forbidden in both Sustained Investigation and Selected Works',
      'Selected Works allows twenty digital views per artwork so collages are redundant',
      'Readers do not inspect craftsmanship inside Selected Works photographs',
    ],
    rationale: 'Sustained Investigation evaluates documented process and revision (making select crisp process composites useful), whereas Selected Works dedicates 2 clean unobstructed views per work strictly to peak finished quality.',
    wrongReasons: [
      'Clean 2-to-3 panel process composites are helpful in Sustained Investigation, just poorly matched to finished Selected Works slots.',
      'Selected Works provides exactly two views per work (10 total across 5 works), not twenty.',
      'Craftsmanship and synthesis of materials, processes, and ideas are central scoring pillars in Selected Works.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A wearable sculptural neckpiece is selected as Work #4 in AP 3-D Selected Works. What pairing of View 1 and View 2 best proves both spatial body interaction and fine metalsmithing?',
    answer: 'View 1: worn on a plain neutral bust/model showing ergonomic drape; View 2: crisp close-up of hinged clasp and patina',
    distractors: [
      'View 1: tossed casually onto a patterned bedroom quilt; View 2: dark silhouette in shadow',
      'View 1: flat side profile lying on a ruler; View 2: exact same tabletop shot from slightly left',
      'View 1: distant full-body hallway snapshot; View 2: rough pencil doodle of the necklace idea',
    ],
    rationale: 'Showing anatomical scale and posture on a plain neutral form (View 1) alongside a razor-sharp close-up of articulated hinges, filed edges, and patina (View 2) proves complete wearable mastery.',
    wrongReasons: [
      'Patterned quilts and dark obscured silhouettes hide metalwork craft and distract from sculptural contour.',
      'Flat tabletop views collapse wearable ergonomics, and near-duplicate angles waste the second view.',
      'Distant full-body hallway photos make fine jewelry illegible, and rough doodles belong in Sustained Investigation process.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How many distinct 3-D artworks are showcased across the 10 digital images of AP 3-D Selected Works?',
    answer: 'Exactly 5 distinct 3-D artworks',
    distractors: [
      'Exactly 10 completely separate 3-D artworks',
      'Exactly 3 large sculptures plus 4 flat sketches',
      'Up to 15 unrelated classroom studies',
    ],
    rationale: 'Each of the 5 Selected Works receives 2 dedicated digital image slots (View 1 and View 2), totaling 5 × 2 = 10 digital images.',
    wrongReasons: [
      'Submitting 10 separate artworks would give only one view each, violating the mandatory two-views-per-work 3-D format.',
      'Selected Works requires 5 distinct 3-D works across 10 views, never 3 sculptures padded with flat sketches.',
      '15 images describes the Sustained Investigation section rather than the 5-work Selected Works curation.',
    ],
  },

  // Topic 5.2 (8 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In AP 3-D Art and Design, what does "synthesis of materials, processes, and ideas" (M-P-I synthesis) mean?',
    answer: 'Physical media, fabrication techniques, and conceptual intent mutually reinforce one unified statement',
    distractors: [
      'Using at least ten different craft materials glued onto every sculpture regardless of theme',
      'Matching sculpture dimensions strictly to the size of standard classroom kiln shelves',
      'Writing a long conceptual manifesto unrelated to the actual materials visible in the piece',
    ],
    rationale: 'Peak M-P-I synthesis happens when material behavior and craft methods actively embody the concept—such as translucent beeswaxed mulberry paper over delicate willow ribs conveying fragile botanical architecture.',
    wrongReasons: [
      'Piling on ten unrelated materials frequently weakens unity; single-material works achieve extraordinary synthesis when craft serves concept.',
      'Kiln-shelf logistics are practical constraints rather than conceptual synthesis of materials, processes, and ideas.',
      'A written manifesto disconnected from physical material decisions reveals poor rather than strong synthesis.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student explores themes of ancestral memory and fragile endurance. Which sculptural combination shows the tightest materials-processes-ideas synthesis?',
    answer: 'Thin hand-coiled porcelain shells mended along deliberate fracture lines with gold-dusted lacquer',
    distractors: [
      'Bright neon-green molded plastic traffic cones stacked unmodified on a gym floor',
      'Styrofoam packing blocks hot-glued hurriedly and painted with shiny silver glitter',
      'Unworked store-bought terracotta flowerpots lined up identically along a windowsill',
    ],
    rationale: 'Delicate translucent porcelain paired with meticulous gilded fracture-mending craft directly embodies vulnerability, repair, and honored endurance through every tactile millimeter.',
    wrongReasons: [
      'Unmodified neon plastic traffic cones clash starkly with quiet themes of fragility and ancestral memory.',
      'Hurried hot-glued Styrofoam with glitter lacks both technical craft depth and conceptual material alignment.',
      'Unaltered commercial flowerpots lack original fabrication process and personal conceptual transformation.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why can choosing a deliberately restrained material palette (such as raw charred cedar and blackened brass wire) often yield stronger synthesis than mixing seven bright unrelated supplies?',
    answer: 'Restrained material pairings heighten tactile contrast and keep conceptual focus razor sharp',
    distractors: [
      'AP 3-D rubric rules forbid using more than two materials in any sculpture',
      'Charred wood and brass wire automatically guarantee a top portfolio score regardless of craft',
      'Bright colors are prohibited in contemporary three-dimensional sculpture',
    ],
    rationale: 'Disciplined material restraint lets viewers savor subtle interplay between organic matte charred grain and crisp metallic line without visual chatter diluting the core spatial idea.',
    wrongReasons: [
      'Mixed-media works with multiple supplies can excel too when formally unified; restraint simply prevents accidental clutter.',
      'No material automatically earns high scores without refined spatial design, joinery craft, and inquiry synthesis.',
      'Intentional color—through glazes, dyes, patinas, or pigments—thrives in AP 3-D whenever it serves the concept.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A sculptor investigating urban noise and stillness builds two paired cast-plaster acoustic chambers—one jagged with sharp exterior wedges, one hollowed into a smooth parabolic interior cradle. How does process reinforce idea here?',
    answer: 'Contrasting abrasive carved wedges with smooth cast concavities translates sound tension into physical form',
    distractors: [
      'Plaster automatically plays recorded city music whenever viewers touch its outer surface',
      'Using identical flat smooth cubes would communicate noise-versus-stillness tension more vividly',
      'Casting plaster eliminates all visual contrast between interior and exterior surfaces',
    ],
    rationale: 'Translating auditory tension into opposing sculptural craft—jagged subtractive exteriors versus calm cast interior shelter—demonstrates vivid conceptual-to-physical synthesis.',
    wrongReasons: [
      'Sculpted plaster communicates acoustic contrast through spatial form and tactile rhythm rather than electronic playback.',
      'Identical flat cubes would erase the formal contrast between chaotic agitation and quiet sheltered calm.',
      'Pairing direct exterior carving with smooth interior mold casting actively maximizes tactile and optical contrast.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Compare two ceramic sculptures about drought. Work A is a smooth glossy sky-blue vase with the word "DROUGHT" painted on the front; Work B is an unglazed, parched iron-rich slab vessel intentionally cracked along stressed dried seams. Why does Work B show far stronger synthesis?',
    answer: 'Work B embodies aridity directly through raw clay physics and tactile craft instead of literal text labels',
    distractors: [
      'Work B avoids blue glaze, which is banned in AP 3-D ceramic portfolios',
      'Work A uses lettering, and ceramic vessels can never incorporate carved text ethically',
      'Work B was left unfired in fragile mud state so it crumbles immediately on touch',
    ],
    rationale: 'Allowing clay chemistry, parched raw surface, and controlled tension cracking to speak physically creates far deeper three-dimensional resonance than painting a literal English word onto a glossy vase.',
    wrongReasons: [
      'Blue glaze is completely valid when it serves the concept—here glossy sky-blue undermines the parched drought theme.',
      'Subtle integrated text can work in art, yet relying on a painted label to explain an unrelated glossy vase is weak synthesis.',
      'Controlled surface cracking on fired grogged stoneware stays structurally durable while expressing aridity.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is technical craftsmanship (clean seams, resolved bases, smooth edges, stable joinery) inseparable from conceptual success in AP 3-D Art and Design?',
    answer: 'Sloppy adhesives and unstable seams distract viewers and break immersion in the spatial idea',
    distractors: [
      'Craftsmanship is the ONLY criterion scored, while conceptual inquiry carries zero weight',
      'Sloppy craft is ignored whenever the artist writes an emotional title',
      'Clean joinery matters only on metal sculptures and never on fiber or cardboard works',
    ],
    rationale: 'In three-dimensional art, physical execution IS how ideas reach viewers; disciplined craftsmanship lets spatial tension, voids, and material meaning command full attention without visual interference.',
    wrongReasons: [
      'AP 3-D evaluates inquiry, revision, visual relationships, AND synthesis alongside craftsmanship—not neatness alone.',
      'An emotional title cannot conceal visible glue smears, wobbling bases, or ragged torn edges in studio photos.',
      'Every medium—paper, cardboard, fiber, clay, wood, or steel—shows clear craft standards through crisp edges and seams.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student investigating kinetic marine kelp forests weaves translucent monofilament and hand-dyed silk strips onto flexible spring-steel ribs. How does material elasticity serve the inquiry?',
    answer: 'Spring-steel flexibility and translucent silk naturally replicate underwater sway and filtered light',
    distractors: [
      'Spring steel is permanently immovable like solid cast concrete piers',
      'Opaque cast iron chains would capture translucent floating kelp light more effectively',
      'Silk strips are forbidden in kinetic sculptures because they react to air currents',
    ],
    rationale: 'Selecting elastic spring steel and sheer dyed silk makes natural air currents and light refraction perform the exact fluid behavior of submerged kelp.',
    wrongReasons: [
      'Spring steel is engineered specifically for elastic resilience and sway rather than rigid concrete immobility.',
      'Heavy opaque iron chains would contradict the translucent buoyant weightlessness of marine kelp.',
      'Responsiveness to gentle air currents is precisely what makes lightweight silk shine in kinetic sculpture.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'During final review before submission, an artist notices their stoneware sculpture sits on an unfinished splintered scrap plywood square with visible marker scribbles. How should they resolve the presentation?',
    answer: 'Refine the base cleanly—either finish an integrated mitered plinth or photograph directly on a clean sweep',
    distractors: [
      'Leave the scribbled plywood scrap because readers never notice sculptural bases',
      'Crop out the entire bottom third of the sculpture so the base disappears',
      'Cover the scribbled plywood loosely with crinkled aluminum foil right before shooting',
    ],
    rationale: 'A sculpture\'s transition to the ground plane is an integral part of 3-D composition; either craft a refined unobtrusive plinth or let the finished ceramic foot rest cleanly on a neutral sweep.',
    wrongReasons: [
      'Readers notice cluttered, scribbled, or splintered bases immediately as unfinished presentation craft.',
      'Cropping off the bottom third destroys overall sculptural proportion and hides how the piece meets ground.',
      'Crinkled aluminum foil introduces distracting bright glare that competes with the ceramic glaze and form.',
    ],
  },

  // Topic 5.3 (8 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What core visual boundary distinguishes an AP 3-D Art and Design portfolio from an AP 2-D Art and Design portfolio?',
    answer: 'AP 3-D engages actual physical depth, volume, voids, planes, and multi-angle spatial structure',
    distractors: [
      'AP 3-D prohibits all color whereas AP 2-D prohibits black-and-white imagery',
      'AP 3-D evaluates strictly digital 3-D video games whereas AP 2-D evaluates strictly clay pots',
      'AP 3-D requires mailing five physical works whereas AP 2-D submits purely digital files',
    ],
    rationale: 'AP 3-D centers on real spatial relationships in physical three-dimensional form (occupied/unoccupied space, mass, volume, structural balance, depth), whereas AP 2-D organizes visual elements across flat picture planes.',
    wrongReasons: [
      'Both AP 3-D and AP 2-D welcome full color or monochrome palettes whenever aligned with artistic intent.',
      'Clay vessels are classic AP 3-D sculptural forms, while flat graphic design and photography belong to AP 2-D.',
      'This reverses submission formats: AP 3-D submits 10 digital Selected Works images, whereas AP 2-D submits 5 physical works.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student buys five plain prefabricated wooden cigar boxes, paints detailed acrylic portraits on their flat lids, and submits them for AP 3-D Art and Design. Why will this struggle on the AP 3-D rubric?',
    answer: 'The design lives strictly on flat 2-D painted lids without 3-D form',
    distractors: [
      'Acrylic paint is banned from ever touching wooden sculptural objects',
      'Five works is too many pieces to submit inside AP 3-D Selected Works',
      'Wooden boxes cannot be photographed clearly against neutral seamless sweeps',
    ],
    rationale: 'Using a store-bought box merely as a thick rectangular canvas addresses AP Drawing or 2-D Design issues; AP 3-D requires actively sculpting, constructing, or transforming three-dimensional space itself.',
    wrongReasons: [
      'Acrylic pigment can be used on original sculpted wood when integrated with true 3-D planar depth and form.',
      'Five works is the exact required number of AP 3-D Selected Works (across 10 digital images).',
      'The rubric weakness is lack of original 3-D spatial design, not photographic difficulty.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'What primary criteria do AP 3-D readers look for across the Sustained Investigation rubric rows?',
    answer: 'Clear inquiry-guided focus, visible practice/experimentation/revision, M-P-I synthesis, and 3-D design skills',
    distractors: [
      'Expensive studio materials, gallery exhibition history, and lengthy typed essays',
      'Uniform identical dimensions across all 15 images and strictly traditional stone carving',
      'Perfectly polished first-try results with zero documented trials or revisions',
    ],
    rationale: 'Holistic AP 3-D scoring rewards visible inquiry continuity, authentic experimentation and revision across works, cohesive materials-processes-ideas synthesis, and strong three-dimensional craft.',
    wrongReasons: [
      'Expensive materials and exhibition credentials carry zero rubric weight; humble cardboard or clay can score top marks.',
      'Creative variation in scale and contemporary media (fiber, architectural models, wearables) is warmly supported.',
      'Visible experimentation and thoughtful revision are core rubric criteria rather than flaws to hide.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which studio project fits AP 3-D Art and Design cleanly rather than belonging strictly in AP 2-D or AP Drawing?',
    answer: 'Deeply cut multi-layered corrugated museum-board topographic relief casting 8 cm spatial shadows',
    distractors: [
      'A high-contrast black-and-white street photograph printed flat on 8×10 inch glossy photo paper',
      'A charcoal figure drawing shaded cleanly on toned gray paper with white chalk highlights',
      'A vector typography poster designed in graphic software for a community music festival',
    ],
    rationale: 'An 8 cm deep carved layered topographic relief engages physical planar recession, actual depth, and directional raking cast shadows—genuine three-dimensional spatial issues.',
    wrongReasons: [
      'Flat photographic prints evaluate 2-D framing, contrast, and composition inside AP 2-D Art and Design.',
      'Charcoal-and-chalk mark-making and light illusion on flat paper belong directly to AP Drawing.',
      'Flat vector typography posters address graphic hierarchy and layout within AP 2-D Art and Design.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A student submits a technically flawless wheel-thrown stoneware cylinder set, yet all 15 Sustained Investigation images show nearly identical cylinder profiles with only minor glaze-color swaps. Which rubric dimension is most limited?',
    answer: 'Practice, experimentation, and revision guided by an evolving spatial inquiry',
    distractors: [
      'Basic wheel-centering craftsmanship on cylindrical clay walls',
      'Compliance with submitting 15 digital image files in the portal',
      'Eligibility of stoneware ceramic clay as an AP 3-D medium',
    ],
    rationale: 'Repeating one mastered cylinder shape with surface color swaps demonstrates narrow production comfort rather than courageous 3-D spatial experimentation and iterative structural revision.',
    wrongReasons: [
      'The prompt explicitly notes technically flawless wheel craftsmanship—the gap is conceptual and spatial evolution.',
      'Submitting 15 images satisfies the numerical slot count while still lacking inquiry growth across those slots.',
      'Stoneware ceramics is a flagship AP 3-D medium when pushed through varied form, void, scale, and synthesis.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Why does holistic AP 3-D evaluation view strong 3-D skills (space, mass, plane, light, craft) together with conceptual inquiry rather than grading technique in isolation?',
    answer: 'Technical skill achieves full artistic impact only when harnessed to deliberate spatial ideas and meaning',
    distractors: [
      'Conceptual inquiry matters so little that readers skip viewing the images after reading titles',
      'Holistic scoring prohibits teachers from discussing basic ceramic or wood joinery skills',
      'Ideas and physical materials never influence each other inside three-dimensional artworks',
    ],
    rationale: 'AP Art and Design assesses the whole studio artist—how technical command of three-dimensional structure and surface actively generates conceptual depth and visual inquiry.',
    wrongReasons: [
      'Visual evidence inside the submitted images is always central to holistic portfolio evaluation.',
      'Strong technical studio instruction in joinery, clay physics, and safety directly empowers higher conceptual risk-taking.',
      'Material properties and physical craft constantly shape how viewers experience conceptual ideas.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student creates a virtual architectural pavilion strictly inside 3-D computer rendering software without fabricating any physical object, OR builds a physical 1:24 basswood maquette photographed under real raking light. Which provides stronger physical 3-D portfolio evidence?',
    answer: 'The physical 1:24 basswood maquette demonstrates tangible material craft, real structural joinery, and physical light',
    distractors: [
      'Pure software renders always outscore physical models because pixels cannot warp or sag',
      'Basswood architectural models are rejected in AP 3-D unless built at full 1:1 building scale',
      'Software renders prove superior hand-tool woodworking and adhesive craftsmanship automatically',
    ],
    rationale: 'While original digital CAD design can assist fabrication, constructing physical maquettes or 3-D fabricated objects proves tangible material synthesis, structural gravity negotiation, and real light-shadow craft.',
    wrongReasons: [
      'Negotiating real gravity, joinery tolerances, and physical material craft is central to 3-D Art and Design.',
      'Architectural scale models (1:12, 1:24, 1:50) are standard, celebrated AP 3-D portfolio submissions.',
      'Purely screen-based renders involve zero physical hand-tool fabrication or tactile material craft.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is an independent practice pack like this pilot explicitly marked "unscored" for its studio portfolio workshops and "non-official" for exam prediction?',
    answer: 'Official AP 3-D scores are awarded solely by trained College Board readers reviewing real submitted portfolios',
    distractors: [
      'Automated multiple-choice quizzes can calculate an official College Board 1-to-5 AP 3-D score',
      'Practice workshops have zero educational value unless graded numerically by software',
      'AP 3-D Art and Design uses a timed 3-hour written multiple-choice exam instead of a portfolio',
    ],
    rationale: 'AP 3-D Art and Design has no multiple-choice exam—only a portfolio scored holistically by trained human readers; study tools build studio fluency, craft judgment, and curation discipline cleanly without faking scores.',
    wrongReasons: [
      'No automated software or practice bank can generate an official College Board AP 3-D portfolio score.',
      'Unscored studio planning, critique, and curation workshops build vital habits that directly strengthen real studio work.',
      'AP 3-D Art and Design is evaluated 100% via portfolio submission (15 SI + 10 SW digital images), not a seated MCQ exam.',
    ],
  },

  // Topic 5.4 (8 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What three structured stages make a classroom 3-D studio critique genuinely productive for revising an in-progress sculpture?',
    answer: 'Objective 360-degree description, material-concept analysis, and specific actionable revision proposals',
    distractors: [
      'Immediate emotional judgment ("cool" or "bad"), fast voting, and discarding lower-voted pieces',
      'Silent inspection without speaking, followed by grading strictly on physical weight',
      'Listing every unrelated sculpture the reviewer wishes the artist had made instead',
    ],
    rationale: 'Grounding critique first in what is visibly happening across all angles, then testing alignment with the artist\'s guiding question, yields focused, constructive revisions the artist can execute immediately.',
    wrongReasons: [
      'Snap popularity votes and vague labels give the sculptor zero diagnostic insight into spatial or craft improvements.',
      'Silent weighing provides no constructive dialogue on balance, voids, surface patina, or conceptual alignment.',
      'Imposing an unrelated vision ignores the student\'s guiding inquiry instead of strengthening their own voice.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During mid-project critique, classmates walk around a tall wire-and-paper lantern and note that from the left side, an awkward vertical seam splits the graceful spiral rhythm. What is the strongest revision response?',
    answer: 'Re-engineer the paper overlap along a structural rib so the seam integrates invisibly into the spiral',
    distractors: [
      'Insist classmates stand strictly on the right side whenever viewing the sculpture',
      'Abandon the entire Sustained Investigation immediately and switch to ceramic mugs',
      'Wrap wide black duct tape vertically down the seam to draw extra attention to the mistake',
    ],
    rationale: 'Aligning necessary construction seams with structural ribs turns a distracting craft interruption into seamless 360-degree rhythmic continuity.',
    wrongReasons: [
      'Freestanding 3-D works must resolve all 360 degrees rather than forbidding viewers from walking to the left side.',
      'Throwing away a promising inquiry over one fixable seam misses the exact purpose of iterative revision.',
      'Slapping black duct tape over delicate lantern paper degrades craftsmanship instead of solving seam integration.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why should studio critiques of 3-D works happen BEFORE bisque firing clay, pouring final bronze, or gluing hardwood mortises permanently?',
    answer: 'Early dry-fit critiques permit major revisions while still reversible',
    distractors: [
      'Finished fired ceramic sculptures can be softened back into wet clay with tap water',
      'Hardwood mortises glued with waterproof epoxy unscrew effortlessly by hand later',
      'Critiquing after final casting always requires fewer studio hours than dry-fit review',
    ],
    rationale: 'Dry-fitting wood joints with clamps or reviewing clay at leather-hard stage lets artists adjust silhouettes, open deeper voids, and fix balance cleanly before irreversible firing or gluing.',
    wrongReasons: [
      'Bisque firing permanently transforms clay chemically into rigid ceramic that can never be rewetted into plastic clay.',
      'Cured epoxy and wood-glued mortises cannot be unscrewed or disassembled without cutting or damaging timber.',
      'Fixing structural flaws after irreversible casting or firing requires remaking pieces from scratch.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which peer comment exemplifies high-value descriptive feedback during an AP 3-D portfolio critique?',
    answer: 'The dark base anchors well, yet thinning the upper rim adds lightness.',
    distractors: [
      'Your ceramic sculpture is super awesome and I really love the earthy vibe you created!',
      'I never liked ceramics much because clay gets messy under my fingernails.',
      'You should probably paint polka dots on it so it looks happier on the table.',
    ],
    rationale: 'Naming what works structurally (dense dark base anchoring) paired with one concrete spatial adjustment (thinning the upper rim for upward lightness) equips the sculptor for immediate revision.',
    wrongReasons: [
      'Enthusiastic praise alone feels nice yet offers zero spatial or material guidance for pushing the work further.',
      'Personal dislike of messy clay has nothing to do with evaluating the peer\'s three-dimensional craft or inquiry.',
      'Suggesting arbitrary polka dots ignores the artist\'s guiding concept and swaps 3-D refinement for random decoration.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student takes an intentional creative risk by pushing a cantilevered stoneware arch thinner than ever before, and one corner slumps slightly during drying. How can the student turn this setback into portfolio gold?',
    answer: 'Document the slumped test, analyze wall-thickness stress, and fabricate a stronger ribbed arch for the next work',
    distractors: [
      'Throw away all evidence of the slumped arch and retreat to thick safe solid blocks forever',
      'Fire the severely cracked slumped arch unchanged and blame the kiln in written evidence',
      'Hide the slumped corner behind potted classroom plants when taking portfolio photos',
    ],
    rationale: 'Documenting an honest studio risk, diagnosing why thin unribbed wet clay slumped, and engineering a structural rib upgrade in the follow-up piece showcases authentic experimentation and revision.',
    wrongReasons: [
      'Retreating permanently to timid thick blocks halts artistic growth and hides real engineering insight.',
      'Blaming equipment for a drying-stage structural slump avoids taking responsibility for material-led revision.',
      'Hiding unresolved flaws behind studio plants degrades both documentation honesty and craftsmanship.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'How can rotating an in-progress sculpture slowly on a banding wheel (turntable) at eye level aid self-critique?',
    answer: 'Continuous 360-degree turning exposes flat dead zones and uneven balance',
    distractors: [
      'Spinning a wooden sculpture rapidly on a turntable automatically sands rough seams smooth',
      'Eye-level rotation hides awkward rear angles so the sculptor never has to carve them',
      'Banding wheels are strictly for glazing ceramic plates and never help non-ceramic sculptors',
    ],
    rationale: 'Viewing every silhouette transition smoothly at eye level reveals flat spots, asymmetrical lean, and negative-space gaps that stationary bench work misses.',
    wrongReasons: [
      'A manual turntable aids visual inspection and access—it does not mechanically sand wood seams smooth.',
      'Full 360-degree rotation actively exposes unfinished rear angles so the artist resolves them.',
      'Wood carvers, assemblage artists, wax modelers, and maquette builders all benefit hugely from rotating inspection stands.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'After critiquing their own Sustained Investigation wall of 12 printed thumbnails, a sculptor notices every piece stands 8-10 inches tall on an identical square foot. What revision adds the richest spatial vitality to Works 13-15?',
    answer: 'Push scale ambitiously via suspended or cantilevered forms within the inquiry',
    distractors: [
      'Keep making identical 9-inch pieces on square feet so the silhouette stays predictable',
      'Switch to an unrelated inquiry about cartoon food to create sudden random variety',
      'Rephotograph three existing 9-inch works in sepia tone to pad Works 13-15',
    ],
    rationale: 'Breaking out of a safe tabletop comfort zone—by altering scale, suspension, or ground contact while staying anchored in the guiding question—infuses late-portfolio momentum and sophistication.',
    wrongReasons: [
      'Repeating identical 9-inch proportions misses a vital opportunity to push scale and spatial presence.',
      'Abandoning the guiding question for unrelated cartoon food fractures Sustained Investigation cohesion.',
      'Padding final slots with sepia re-edits of earlier works adds zero new physical studio experimentation.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is photographing a work-in-progress sculpture on a clean phone screen helpful even during mid-stage self-critique?',
    answer: 'Flattening onto a small screen exposes weak silhouettes and low contrast',
    distractors: [
      'Phone screens automatically fix structural cracks inside physical clay sculptures',
      'Mid-stage phone photos replace the need to take sharp final tripod documentation',
      'Small screens make cluttered messy backgrounds disappear invisibly',
    ],
    rationale: 'Stepping back via a quick test photo gives fresh eyes—revealing whether negative voids read clearly, whether focal hierarchy works, and how the piece will actually communicate to digital portfolio readers.',
    wrongReasons: [
      'Digital test snaps diagnose visual weaknesses for physical revision rather than fixing clay automatically.',
      'Quick phone check-ins guide studio work, whereas final submission deserves sharp seamless tripod photography.',
      'Test photos actually highlight distracting background clutter clearly so you fix your sweep early.',
    ],
  },

  // Topic 5.5 (8 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What three physical dimensions must be reported in inches for each finished three-dimensional artwork in an AP 3-D portfolio?',
    answer: 'Height × Width × Depth (H × W × D)',
    distractors: [
      'Height × Width only, omitting depth completely',
      'Total mass in kilograms × glaze temperature in Fahrenheit',
      'Digital pixel width × camera lens focal length in millimeters',
    ],
    rationale: 'Because digital images cannot reveal absolute physical size alone, reporting all three spatial axes (Height × Width × Depth in inches) tells readers instantly whether a piece is an intimate 4-inch jewel or a 48-inch floor sculpture.',
    wrongReasons: [
      'Omitting depth leaves out the defining third physical dimension of a 3-D artwork.',
      'Weight and kiln Fahrenheit are not standard portfolio dimension fields; physical inches along H×W×D are.',
      'Pixel resolution and lens focal length describe camera settings rather than the physical object\'s size.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the maximum character limit for each individual Materials, Processes, and Selected Works Ideas field in the AP 3-D digital portfolio?',
    answer: '100 characters per field (including spaces)',
    distractors: [
      '1,200 characters per field (including spaces)',
      '25 characters per field (excluding spaces)',
      'Unlimited multi-page essay attachments per field',
    ],
    rationale: 'Each per-work metadata box (Materials, Processes, and Selected Works Ideas) allows up to 100 characters including spaces, rewarding ultra-concise technical craft vocabulary.',
    wrongReasons: [
      '1,200 characters is the combined budget for Sustained Investigation written evidence, not per-image metadata boxes.',
      '25 characters is far shorter than the official 100-character limit per Materials/Processes/Ideas box.',
      'AP Art and Design metadata boxes enforce strict 100-character caps rather than unlimited attachments.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which Materials entry best uses the 100-character limit for a hand-built ceramic and brass architectural sculpture?',
    answer: 'Grogged stoneware, iron oxide wash, oxidized brass rod, reclaimed walnut plinth (79 chars)',
    distractors: [
      'Mixed media and found studio supplies (37 chars)',
      'Clay, metal, and wood stuff I used in art class (47 chars)',
      'Various sculptural materials chosen carefully to represent architecture and nature over several months of studio work (117 chars)',
    ],
    rationale: 'Naming exact clay body (grogged stoneware), colorant (iron oxide wash), alloy finish (oxidized brass rod), and plinth timber (reclaimed walnut) packs rich studio literacy cleanly inside 79 characters.',
    wrongReasons: [
      'Generic "mixed media" hides specific physical media and wastes a chance to communicate material intent.',
      'Informal vague wording ("wood stuff") undermines technical credibility compared with naming walnut and brass.',
      'At 117 characters this entry exceeds the 100-character box cap while still failing to name one actual material.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which Selected Works Ideas entry (<=100 characters) communicates conceptual intent most sharply for a cantilevered bent-ash and wire pavilion model?',
    answer: 'Tensioned wire and bent ash ribs explore shelter balanced precariously between load and lightness. (98 chars)',
    distractors: [
      'This sculpture is a cool wooden pavilion that I built carefully during fourth-period studio. (92 chars)',
      'Architecture is everywhere around us and buildings help keep people dry when it rains outside. (94 chars)',
      'Expressing my deep personal feelings about life, nature, and modern human society today. (88 chars)',
    ],
    rationale: 'In 98 characters, this statement directly fuses named physical structures (tensioned wire, bent ash ribs) with a sharp spatial concept (shelter poised between gravitational load and lightness).',
    wrongReasons: [
      'Describing class period logistics and calling the work "cool" communicates zero conceptual or spatial idea.',
      'Stating obvious platitudes about buildings keeping off rain fails to articulate the student\'s specific inquiry.',
      'Abstract sweeping clichés ("feelings about life and society") could apply to any artwork and reveal no 3-D focus.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student submits a process image in Sustained Investigation showing three sketchbook elevations and two small cardboard maquettes. How should they handle the Dimensions (H × W × D) field?',
    answer: 'Enter "N/A" (or the maquette range if single model) per portal process-slide conventions cleanly',
    distractors: [
      'Invent fake monumental dimensions like 120 × 120 × 120 inches to sound impressive',
      'Enter the dimensions of the student\'s laptop screen in centimeters',
      'Delete the process slide because process studies are not allowed to lack fixed dimensions',
    ],
    rationale: 'For multi-part process slides combining sketches and multiple maquettes, entering "N/A" (as permitted for process documentation) keeps scale reporting transparent and honest.',
    wrongReasons: [
      'Fabricating fake monumental measurements misleads readers and violates honest portfolio documentation.',
      'Laptop screen dimensions bear zero relation to physical studio maquette size.',
      'Process documentation slides are strongly welcomed in Sustained Investigation and handle N/A dimensions cleanly.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which Processes entry (<=100 characters) gives AP 3-D readers the clearest picture of how a cast-bronze and forged-copper kinetic piece was fabricated?',
    answer: 'Lost-wax bronze cast, hand-forged annealed copper fins, cold-riveted swivels, liver-of-sulfur patina (100 chars)',
    distractors: [
      'Melted metal, hammered carefully, attached moving parts together, and colored dark brown (88 chars)',
      'Sculpted metal using several advanced professional foundry and classroom bench tools (84 chars)',
      'Made from scratch in the metalworking studio over six weeks of experimentation and revision (91 chars)',
    ],
    rationale: 'Exact craft verbs—lost-wax cast, hand-forged annealed, cold-riveted swivels, liver-of-sulfur patina—convey deep studio command in exactly 100 characters.',
    wrongReasons: [
      'Vague phrasing ("attached moving parts," "colored dark brown") conceals actual technical methods like riveting and patination.',
      'Boasting about "advanced tools" without naming a single actual fabrication process gives readers no concrete craft data.',
      'Reporting six weeks of calendar time describes schedule rather than metalworking processes.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why is avoiding duplicate wording between the Materials field and the Processes field smart editing inside the tight 100-character boxes?',
    answer: 'Separating nouns (Materials) from craft verbs (Processes) doubles the concrete studio detail readers see',
    distractors: [
      'The submission portal crashes automatically if any word repeats across two boxes',
      'Materials must list only verbs while Processes must list only brand names',
      'Readers ignore the Processes field whenever the Materials box exceeds fifty characters',
    ],
    rationale: 'Using Materials strictly for exact media nouns ("White oak, beeswax, brass") and Processes strictly for fabrication verbs ("Steam-bent, mortised, hand-planed, oil-rubbed") maximizes signal inside every character.',
    wrongReasons: [
      'The portal does not crash on repeated words, yet redundancy wastes precious characters out of the 100-char limit.',
      'Materials name physical media (nouns), whereas Processes name studio actions and techniques (verbs)—not the reverse.',
      'Readers examine both Materials and Processes together to verify complete M-P-I synthesis.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Before clicking final submit on an AP 3-D portfolio, which metadata and visual quality checklist catches the highest-impact avoidable errors?',
    answer: 'Verify 15 SI + 10 SW images, H×W×D inches, non-truncated text, and zero AI',
    distractors: [
      'Confirm every sculpture is photographed outdoors in bright grass and rename all pieces identically',
      'Check that written evidence exceeds 1,500 characters and remove all second views from Selected Works',
      'Verify that all five Selected Works are boxed cleanly for postal shipping to College Board',
    ],
    rationale: 'A disciplined pre-flight audit catches truncated text fields, sideways uploads, missing depth measurements, duplicate angles, and originality issues before portfolios lock permanently.',
    wrongReasons: [
      'Outdoor grass distracts behind most studio sculptures, and identical titles reduce clarity across works.',
      'Exceeding 1,200 characters truncates text, and removing second views breaks the mandatory 5×2 AP 3-D Selected Works format.',
      'AP 3-D Selected Works are submitted strictly digitally—never boxed or mailed physically.',
    ],
  },
];

module.exports = { ART_3D_ITEMS_U5 };

#!/usr/bin/env node
'use strict';

// Wave 12 Finale deepening: 60 original text-accessible AP 3-D Art and Design items
// Unit 1 (3-D Sustained Investigation):  +20 items [1.1..1.5: +4 each] -> 60 total (12/topic)
// Unit 2 (3-D Design Principles & Space): +20 items [2.1..2.5: +4 each] -> 60 total (12/topic)
// Unit 3 (3-D Materials & Fabrication):   +20 items [3.1..3.5: +4 each] -> 60 total (12/topic)

const ART_3D_ITEMS_WAVE12_A = [
  // ===================== UNIT 1 (+20 items: 4 per topic 1.1-1.5) =====================
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'A 3-D student shifts their guiding question from "How do I sculpt animals?" to "How can interlocking bent-plywood ribs create hollow animal forms that change silhouette as viewers walk 360 degrees?" Why is the revised inquiry stronger?',
    answer: 'Connects a specific structural process to spatial viewer movement in the round',
    distractors: [
      'Limits the entire portfolio to one static clay figurine photographed once',
      'Removes all mention of physical materials so any random object fits',
      'Guarantees readers will award full credit without examining craftsmanship',
    ],
    rationale: 'An effective AP 3-D Sustained Investigation question links concrete sculptural materials and fabrication methods (bent-plywood ribs, hollow volume) to an open-ended spatial concept explored across 15 images.',
    wrongReasons: [
      'A strong 3-D inquiry invites multi-piece spatial exploration around a form rather than a single static clay figure.',
      'Naming bent-plywood ribs sharpens material investigation instead of removing material specificity from the portfolio.',
      'Written questions guide studio experimentation, while actual visual craft and revision remain essential across submitted works.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Within the 15 digital images of a 3-D Sustained Investigation, how can a sculptor best demonstrate genuine spatial depth across a complex kinetic mobile?',
    answer: 'Pair an overall installation view with detail and alternate-angle process slides',
    distractors: [
      'Submit fifteen nearly identical front snapshots taken from one tripod spot',
      'Photograph only flat pencil thumbnails without building any physical sculpture',
      'Replace physical construction slides with unedited stock photos of museum rooms',
    ],
    rationale: 'Because 3-D forms occupy physical space from multiple vantage points, pairing full-form views with detail shots of joints and alternate angles lets readers evaluate balance, craft, and spatial evolution.',
    wrongReasons: [
      'Repeating one static frontal angle hides rear contours, joint engineering, and three-dimensional spatial depth.',
      'AP 3-D portfolios require realized three-dimensional forms and material trials rather than flat sketches alone.',
      'All portfolio imagery must document the student\'s own authentic sculptural work rather than stock photography.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A ceramics student notices that Image 8 of their Sustained Investigation shifts abruptly from perforated architectural vessels to an unrelated painted skateboard deck. What portfolio risk does this create?',
    answer: 'Breaks conceptual and sculptural continuity across the 15-image investigation',
    distractors: [
      'Automatically satisfies the 3-D rubric because variety outweighs inquiry focus',
      'Strengthens ceramic craftsmanship by avoiding kiln-fired stoneware vessels',
      'Satisfies Selected Works requirements without submitting separate images',
    ],
    rationale: 'Sustained Investigation requires visual and conceptual continuity driven by the guiding question; inserting an unrelated 2-D-painted object disrupts inquiry coherence unless conceptually bridged through 3-D revision.',
    wrongReasons: [
      'AP 3-D rewards coherent investigation driven by a guiding question, not disconnected novelty for its own sake.',
      'Switching to painted graphic surfaces abandons sculptural ceramic exploration instead of deepening clay craft.',
      'Sustained Investigation and Selected Works serve distinct portfolio roles and cannot substitute arbitrarily for one another.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why does an effective 3-D Sustained Investigation frame its central inquiry as an open question rather than a closed yes-or-no statement?',
    answer: 'Invites iterative material tests, structural surprises, and multi-work evolution',
    distractors: [
      'Prevents the sculptor from changing scale, joinery, or surface mid-year',
      'Eliminates the need to label height, width, and depth dimensions accurately',
      'Forces every sculpture in the portfolio to copy one identical cast mold',
    ],
    rationale: 'Open-ended questions ("How can tensioned wire and cast plaster evoke architectural collapse?") encourage productive risk-taking, material testing, and documented revision rather than repetitive execution.',
    wrongReasons: [
      'Open inquiry actively welcomes responsive shifts in scale, joinery, and finish as studio discoveries unfold.',
      'Every AP 3-D image still requires accurate H × W × D physical dimensions alongside written inquiry notes.',
      'Reproducing one fixed mold without experimentation undercuts the rubric\'s emphasis on practice and revision.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Before fabricating a 180 cm welded steel ribbon sculpture, a student builds three 18 cm cardboard-and-wire maquettes at 1:10 scale. What primary studio advantage do these maquettes provide?',
    answer: 'Test silhouette, center of gravity, and negative space rapidly at low cost',
    distractors: [
      'Guarantee the full-scale steel welds will require zero structural bracing',
      'Replace the finished metal sculpture as the sole portfolio submission',
      'Prove that cardboard bends under load identically to heavy steel plate',
    ],
    rationale: 'Small-scale 1:10 maquettes let 3-D artists rapidly test sightlines, spatial rhythm, and tipping balance from every angle before committing expensive metal stock and welding hours.',
    wrongReasons: [
      'Square-cube mass growth means full-scale steel requires stronger welds and bracing than a tiny cardboard model.',
      'While maquettes provide strong process evidence, realized finished sculptures remain essential to demonstrate craft.',
      'Cardboard and welded steel behave very differently mechanically, so maquettes inform form while full scale demands engineering.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student includes a process slide showing a slumped unfired clay arch beside a redesigned ribbed version with an internal buttress. How does this pair strengthen the Sustained Investigation?',
    answer: 'Makes structural problem-solving and deliberate revision visually undeniable',
    distractors: [
      'Penalizes the portfolio because failed material tests must always be hidden',
      'Shows the student lacked basic interest in testing structural clay limits',
      'Confuses readers by displaying two unrelated ceramic genres side by side',
    ],
    rationale: 'AP 3-D scoring explicitly values visible evidence of practice, experimentation, and revision; showing a structural failure directly beside the engineered buttress solution proves authentic iterative inquiry.',
    wrongReasons: [
      'Documented setbacks paired with informed structural solutions earn high credit for experimentation and revision.',
      'Building a ribbed buttress directly demonstrates disciplined troubleshooting rather than lack of studio commitment.',
      'Placing the failed arch beside the reinforced revision clarifies direct cause-and-effect progression within one inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In a 3-D sculptural sketchbook, which annotation best supports later fabrication of a laminated wood vessel?',
    answer: 'Cross-sectional wall-thickness diagrams, grain direction arrows, and joint tolerances',
    distractors: [
      'A single contour doodle with no scale bar, material note, or joinery plan',
      'Copied encyclopedia biographies of famous Renaissance marble carvers',
      'Color swatches intended strictly for digital screen backgrounds without form',
    ],
    rationale: 'Three-dimensional ideation notes must address internal structure—wall thickness, wood grain orientation to prevent splitting, glue-joint tolerances, and scale—rather than flat outlines alone.',
    wrongReasons: [
      'An unmeasured contour doodle omits the structural tolerances and wall depths needed to build a sound vessel.',
      'Historical artist biographies do not supply actionable fabrication tolerances for a student\'s original wood lamination.',
      'Flat screen-color swatches ignore volume, grain mechanics, and physical lamination geometry.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student working in cast plaster tests three water-to-plaster ratios (100:60, 100:70, and 100:85) on small textured relief tiles and logs crispness and fracture strength. Why is this studio log valuable in the Sustained Investigation?',
    answer: 'Demonstrates systematic material experimentation tied directly to sculptural craft',
    distractors: [
      'Replaces the need to sculpt any freestanding three-dimensional objects',
      'Shows that adding excess water always makes cast plaster stronger',
      'Violates AP guidelines by including technical measurements in process work',
    ],
    rationale: 'Controlled material trials—testing how plaster-to-water ratios govern detail fidelity and density—provide crisp, authentic evidence of practice and experimentation guiding later large casts.',
    wrongReasons: [
      'Material test tiles support and inform major sculptural pieces rather than replacing realized 3-D works.',
      'Excess water (e.g., 100:85) produces a porous, chalky, weaker plaster cast compared to balanced ratios.',
      'Technical studio logs of material tests are encouraged as concrete evidence of iterative 3-D craftsmanship.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A student has used 485 characters of the 1,200-character AP Sustained Investigation written-evidence total to state their guiding spatial question. How many characters remain to explain practice, experimentation, and revision?',
    answer: '715 characters for concise, evidence-linked explanation of studio iteration',
    distractors: [
      '1,200 characters because the guiding question does not count toward the limit',
      '215 characters because 3-D portfolios allow only 700 characters total',
      '1,515 characters because sculptural dimensions earn extra written space',
    ],
    rationale: 'With a 1,200-character combined budget across the two Sustained Investigation prompts (1,200 − 485 = 715), writers must replace vague praise with crisp verbs naming materials, structural revisions, and spatial shifts.',
    wrongReasons: [
      'Both Sustained Investigation written prompts together share the 1,200-character combined limit.',
      'The AP Sustained Investigation written-evidence budget is 1,200 characters combined, not 700.',
      'Physical dimensions are entered in separate work-metadata fields and do not expand the 1,200-character limit.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Which 3-D written-evidence revision best improves clarity and alignment with visual evidence?',
    answer: 'Cite material and structural shifts, e.g., switching to grogged stoneware to support 18 cm fins',
    distractors: [
      'Replace concrete kiln temperatures with "My sculptures express deep personal feelings"',
      'Delete all references to armatures so the text reads like abstract poetry',
      'List every tool in the classroom without explaining how any work changed',
    ],
    rationale: 'Strong AP 3-D commentary pairs specific material choices (grogged stoneware) with concrete spatial and structural outcomes (18 cm cantilevered fins resisting slump) that readers can verify immediately in the images.',
    wrongReasons: [
      'Vague emotional clichés without material or structural specifics fail to explain how studio revision drove the inquiry.',
      'Omitting structural armatures hides the very 3-D engineering decisions readers look for in written evidence.',
      'An unanalyzed inventory of studio tools wastes precious characters without linking processes to artistic ideas.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When describing materials and processes in per-image metadata (100 characters each) for a 3-D sculpture, which entry communicates craft most effectively?',
    answer: 'Materials: "Stoneware, iron oxide slip, steel rod" · Processes: "Coil-built, hollowed, Cone 6 oxidation"',
    distractors: [
      'Materials: "Various mixed media stuff" · Processes: "Sculpted carefully by hand over several weeks"',
      'Materials: "Inspired by ocean waves" · Processes: "Represents movement and human resilience"',
      'Materials: "Height 42 inches" · Processes: "Photographed on a gray pedestal with lamps"',
    ],
    rationale: 'Concise technical naming of exact clay body, slip, armature, building method, and firing cone gives readers rich craft context inside the tight 100-character per-image metadata fields.',
    wrongReasons: [
      'Generic phrases like "mixed media stuff" and "sculpted carefully" fail to specify actual media or fabrication methods.',
      'Conceptual inspirations belong in ideas commentary rather than replacing physical materials and processes.',
      'Dimensions have their own dedicated fields, and lighting setup describes photography rather than sculptural fabrication.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why should a 3-D portfolio writer avoid repeating their guiding question word-for-word inside every individual image\'s process field?',
    answer: 'Wastes limited metadata space that should document specific material and structural shifts',
    distractors: [
      'Readers ignore the main Sustained Investigation written-evidence box completely',
      'Repeating identical text automatically improves coherence scores on the rubric',
      'College Board software rejects portfolios that mention the same material twice',
    ],
    rationale: 'Because the main written evidence already states the guiding question, each image\'s 100-character material and process fields work hardest when specifying what changed—such as a new joint, glaze, or casting method.',
    wrongReasons: [
      'Readers read the Sustained Investigation written evidence alongside the 15 images rather than ignoring it.',
      'Copy-pasted boilerplate reduces informative density and misses chances to spotlight technical experimentation.',
      'Mentioning recurring materials across works is completely normal; only redundant boilerplate wastes character space.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'When sequencing 15 images in a 3-D Sustained Investigation, what makes a detail view genuinely earn its own image slot?',
    answer: 'Reveals intricate joinery, interior void, or surface patina invisible in the overall view',
    distractors: [
      'Crops randomly into a blurry corner showing the same smooth surface already seen',
      'Shows an empty studio table before any sculptural materials were purchased',
      'Repeats the identical full-sculpture view with an artificial neon color filter',
    ],
    rationale: 'Every slot in a 15-image 3-D portfolio is precious; a close-up earns its place when it uncovers structural mortises, interior cavities, carved textures, or tactile surface craft lost at full-piece distance.',
    wrongReasons: [
      'A blurry redundant crop adds zero new visual information about form, joinery, or surface craftsmanship.',
      'An empty worktable provides no evidence of sculptural inquiry, material experimentation, or form development.',
      'Artificial color filters distort true surface finish and conceal authentic craftsmanship from portfolio readers.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student constructs a wearable sculptural shoulder piece out of woven cane and copper wire. Which sequence of two images best communicates both ergonomic scale and 3-D form?',
    answer: 'One view worn on a neutral-dressed model plus one angled sculptural detail of the weave',
    distractors: [
      'Two flat overhead photos of the garment squashed onto a patterned bedroom rug',
      'Two heavily backlit silhouettes hiding all woven cane intersections and wire joints',
      'One photo of loose raw cane strips and one photo of a retail clothing rack',
    ],
    rationale: 'Wearable 3-D design lives in relation to human posture and movement; showing it on a neutrally dressed body establishes ergonomic scale, while an angled close-up highlights structural weaving craft.',
    wrongReasons: [
      'Flattening a wearable sculpture onto a busy patterned rug destroys spatial volume and visual clarity.',
      'Pure silhouettes obscure the surface craft, copper bindings, and structural tension of the woven cane.',
      'Unworked raw strips and retail racks fail to document the finished three-dimensional wearable design.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'How does sequencing a 3-D portfolio from early closed solid carvings to later pierced architectural forms benefit the reader?',
    answer: 'Charts a clear visual arc of increasing spatial risk-taking and structural mastery',
    distractors: [
      'Hides early technical growth by placing the weakest rough sketch last',
      'Requires the student to destroy all earlier maquettes before photographing them',
      'Suggests that closed monolithic sculpture is inherently inferior to open wire',
    ],
    rationale: 'Intentional sequencing lets readers track how initial questions sparked bolder spatial risks—such as opening interior voids or testing lighter cantilevered structures—creating an unmistakable trajectory of growth.',
    wrongReasons: [
      'Ending on the weakest sketch would weaken the arc; logical progression builds toward mature, resolved forms.',
      'Keeping and photographing early maquettes provides crucial evidence of iterative spatial development.',
      'Closed and pierced forms are equally valid sculptural strategies; sequencing simply clarifies the student\'s evolving inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'When documenting a site-specific outdoor installation made of biodegradable reeds along a creek bank, what documentation step is most critical?',
    answer: 'Capture multiple angles showing site relationship, human-scale cue, and temporal change',
    distractors: [
      'Crop so tightly that viewers cannot tell whether the piece sits indoors or outdoors',
      'Wait until the reeds decay completely before taking the very first photograph',
      'Use heavy photo-compositing to paste the sculpture onto famous museum steps',
    ],
    rationale: 'Site-specific and ephemeral 3-D installations depend on dialogue with their physical environment; clear wide views, scale cues, and staged time-lapse or detail shots convey spatial intent accurately.',
    wrongReasons: [
      'Tight cropping that erases the creek bank removes the site-specific relationship central to the sculpture\'s meaning.',
      'Waiting until total decay eliminates visual evidence of the built structure and fabrication craftsmanship.',
      'Digitally faking a museum setting misrepresents actual site-specific scale and violates documentation integrity.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'A student inspired by traditional Japanese joinery studies mortise-and-tenon joints and invents an abstract cantilevered bookshelf-sculpture out of reclaimed oak. Why is this strong transformative research?',
    answer: 'Applies historical structural principles to create an original contemporary 3-D form',
    distractors: [
      'Replicates a museum antique line-for-line without altering function or form',
      'Claims the student single-handedly invented wood joinery with no precedent',
      'Avoids studying any cultural carpentry traditions to remain uninformed',
    ],
    rationale: 'Ethical visual research studies underlying mechanical and cultural principles (like friction-fit joinery), credits the tradition thoughtfully, and transforms those principles into original spatial expression.',
    wrongReasons: [
      'Direct line-for-line replication lacks transformative originality, whereas inventing a cantilevered sculpture reinterprets the craft.',
      'Honest research acknowledges historical carpentry influences rather than falsely claiming sole invention.',
      'Studying cross-cultural craft traditions deepens engineering rigor rather than compromising originality.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'How can studying contemporary sculptors like Martin Puryear, Ruth Asawa, or Doris Salcedo productively inform a student\'s own 3-D Sustained Investigation?',
    answer: 'Illuminates how joinery, continuous wire loops, or material metaphor carry meaning',
    distractors: [
      'Encourages copying their exact finished forms verbatim for Selected Works',
      'Requires students to use identical gallery budgets and industrial foundries',
      'Replaces personal spatial inquiry with memorized museum wall labels',
    ],
    rationale: 'Analyzing master sculptors reveals how material language—laminated wood craft (Puryear), looped wire transparency (Asawa), or architectural memory (Salcedo)—can inspire original material-concept synthesis.',
    wrongReasons: [
      'Copying recognized artists\' signature forms directly violates AP originality expectations.',
      'Students adapt sculptural strategies to accessible classroom media rather than needing industrial foundry budgets.',
      'Visual research fuels original physical making rather than substituting memorized biographical text for sculpture.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student incorporates salvaged fishing nets from their coastal hometown into suspended biomorphic pods exploring marine debris. What makes this material choice conceptually potent?',
    answer: 'The medium\'s real-world origin reinforces the sculpture\'s ecological narrative directly',
    distractors: [
      'Found materials automatically eliminate the need for neat knots or secure rigging',
      'Using local debris forbids combining the nets with structural wire armatures',
      'Readers award points only for expensive cast bronze and imported Carrara marble',
    ],
    rationale: 'In contemporary 3-D practice, material provenance carries associative weight; pairing authentic salvaged nets with disciplined structural craft creates seamless unity between materials, processes, and ideas.',
    wrongReasons: [
      'Assemblage and fiber works still demand intentional craft, secure structural rigging, and resolved form.',
      'Combining salvaged nets with wire or cane armatures is an effective mixed-media strategy to hold tensioned volume.',
      'AP 3-D evaluates material-idea synthesis and craft across all media, never privileging costly materials over humble ones.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'When a student adapts a cultural vessel form from outside their own heritage, what studio practice demonstrates respectful, thoughtful contextual engagement?',
    answer: 'Research its historical function, avoid sacred motifs, and synthesize original contemporary forms',
    distractors: [
      'Borrow sacred ceremonial symbols purely as trendy surface decoration without context',
      'Reproduce a copyrighted living ceramicist\'s signature vessel and sign it as original',
      'Omit any reflection on cultural origins while selling identical souvenir replicas',
    ],
    rationale: 'Ethical 3-D inquiry distinguishes respectful study of universal forming techniques (coiling, throwing, slip trailing) from appropriating sacred imagery or copying living artists\' proprietary designs.',
    wrongReasons: [
      'Stripping sacred ceremonial motifs from their cultural meaning for casual decoration shows shallow appropriation.',
      'Reproducing a living ceramicist\'s signature vessel violates copyright and AP originality policies.',
      'Mass-producing unreflective souvenir replicas contradicts both ethical attribution and creative investigation.',
    ],
  },

  // ===================== UNIT 2 (+20 items: 4 per topic 2.1-2.5) =====================
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does "mass" differ fundamentally from "volume" in three-dimensional sculptural analysis?',
    answer: 'Mass implies dense, solid physical bulk; volume measures enclosed or implied 3-D space',
    distractors: [
      'Mass applies only to hollow wire frames; volume applies only to flat drawings',
      'Mass and volume are identical synonyms describing two-dimensional surface pigment',
      'Mass exists strictly outdoors while volume exists strictly inside museum vitrines',
    ],
    rationale: 'A carved basalt monolith emphasizes dense, heavy mass, whereas an open wire-mesh sphere encloses substantial three-dimensional volume with minimal physical mass—a core distinction in 3-D design.',
    wrongReasons: [
      'Hollow wire frames emphasize lightweight enclosed volume rather than dense physical mass.',
      'Both mass and volume are spatial 3-D qualities distinct from flat two-dimensional surface pigment.',
      'Both sculptural qualities operate equally indoors and outdoors regardless of exhibition setting.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Henry Moore\'s and Barbara Hepworth\'s pierced sculptures, how do carved apertures (voids) transform the viewer\'s experience of occupied space?',
    answer: 'Turn empty air into active interior shapes that pull light and sightlines through the mass',
    distractors: [
      'Serve strictly to weaken the sculpture so it fractures during gallery transit',
      'Erase all contrast between exterior convex contours and interior concave hollows',
      'Convert three-dimensional stone carvings into flat silhouetted wall posters',
    ],
    rationale: 'Pierced voids activate negative space as a sculptural element equal to solid stone or wood, inviting light to pass through the body of the form and rewarding viewers who walk around the work.',
    wrongReasons: [
      'Sculptors calculate stone grain and wall bridges carefully so pierced voids remain structurally sound.',
      'Pierced openings actually heighten dramatic interplay between convex outer mass and concave interior shadow.',
      'Seeing through a sculpture into the room beyond intensifies three-dimensional depth rather than flattening it.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A sculptor scales a solid plaster maquette (volume 1,200 cm³) up by a linear factor of 2.5× in height, width, and depth. By what factor do the solid volume and required plaster weight multiply?',
    answer: '15.625× (since volume scales as the cube of linear scale: 2.5³ = 15.625)',
    distractors: [
      '2.5× (since solid volume increases in direct linear proportion to height)',
      '6.25× (since volume scales strictly as the square of linear scale: 2.5²)',
      '7.5× (since volume multiplies linear scale by the three spatial axes)',
    ],
    rationale: 'By the square-cube law, scaling every linear dimension by 2.5 multiplies surface area by 2.5² = 6.25× and solid volume/mass by 2.5³ = 15.625× (18,750 cm³), requiring hollowing or a lighter core.',
    wrongReasons: [
      'Linear scaling by 2.5 applies to length alone, dramatically underestimating three-dimensional volume growth.',
      'Squaring the scale factor (2.5² = 6.25) gives surface area growth, not three-dimensional solid volume.',
      'Multiplying 2.5 by 3 (7.5) confuses addition of dimensions with cubic multiplication (2.5 × 2.5 × 2.5).',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why does a 10 cm hollow ceramic cube have a higher surface-area-to-volume ratio (0.6 cm⁻¹) than a 30 cm cube (0.2 cm⁻¹), and how does that affect studio drying?',
    answer: 'Smaller forms expose more surface per unit volume, so they lose moisture faster than large blocks',
    distractors: [
      'Larger blocks expose more surface per unit volume and therefore dry three times faster',
      'Surface-area-to-volume ratio remains fixed at 1.0 regardless of sculpture size',
      'Small sculptures never shrink during drying because their ratio stays below 0.2',
    ],
    rationale: 'For a cube of side s, surface-area-to-volume equals 6/s (6/10 = 0.6 vs. 6/30 = 0.2); thicker, larger forms hold interior water much longer, creating drying-rate cracks unless hollowed and slowed under plastic.',
    wrongReasons: [
      'Increasing side length from 10 cm to 30 cm cuts surface-to-volume ratio to one-third, slowing interior drying.',
      'Because area grows as s² while volume grows as s³, the ratio 6/s decreases steadily as scale grows.',
      'Small clay pieces still shrink at the clay body\'s shrinkage rate; they simply reach bone-dry faster.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A student models a clay bust, makes a two-piece plaster waste mold around it, pours liquid bronze into a ceramic shell copy, and finishes the metal. Which overarching form-making strategy is this?',
    answer: 'Replacement (casting), transferring modeled form into a durable new medium',
    distractors: [
      'Pure subtractive carving, removing chips directly from solid cast bronze',
      'Found-object assemblage, bolting salvaged scrap metal together without molds',
      'Kinetic weaving, suspending flexible reed strips directly from ceiling hooks',
    ],
    rationale: 'Replacement (casting) translates a temporary positive (clay or wax) via a mold into a permanent material like plaster, resin, concrete, or bronze—one of the four classic 3-D fabrication modes.',
    wrongReasons: [
      'Subtractive carving chisels directly into solid stone or wood without molding and pouring molten metal.',
      'Assemblage joins preexisting disparate objects directly rather than casting liquid material in a mold.',
      'Kinetic weaving builds directly with linear fibers rather than replacing a molded positive form.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does the psychological and procedural discipline of direct subtractive stone carving differ most sharply from additive clay modeling?',
    answer: 'Material removed cannot be pressed back on, demanding careful three-dimensional planning first',
    distractors: [
      'Subtractive carvers freely reattach chiseled marble dust whenever a proportion errs',
      'Additive clay sculptors can never adjust silhouettes once the first coil is laid',
      'Direct carving eliminates all concern for tool safety, eye protection, or dust',
    ],
    rationale: 'Because stone or wood carving steadily removes mass inward toward the core, carvers block out major planes from all sides first (often referencing a maquette) to avoid irreversible over-cutting.',
    wrongReasons: [
      'Chiseled stone cannot be kneaded back onto the block the way plastic clay can be added and blended.',
      'Additive clay modeling permits continual building up, scraping back, and reworking while the clay stays plastic.',
      'Stone and wood carving generate flying chips and hazardous silica or wood dust requiring goggles and respirators.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A sculptor combines carved cedar blocks (subtractive), hand-built stoneware inserts (additive), and salvaged brass hinges (assemblage) into one reliquary form. What design priority ensures visual cohesion?',
    answer: 'Unify transitions through deliberate proportional alignment, joint craft, and surface contrast',
    distractors: [
      'Glue mismatched scraps randomly so no edge aligns with adjacent wood planes',
      'Coat the entire piece in opaque house paint to conceal every material change',
      'Avoid testing how the heavy ceramic inserts bear weight on the wooden frame',
    ],
    rationale: 'Hybrid mixed-media 3-D works succeed when contrasting media interlock with precision—respecting wood expansion, ceramic weight, and crisp joints so every material difference feels intentional.',
    wrongReasons: [
      'Careless alignment makes mixed-media sculpture look accidental rather than purposefully engineered.',
      'Thick uniform paint erases the expressive tactile dialogue among carved cedar, stoneware, and brass.',
      'Ignoring ceramic load on wooden joints invites warping, cracked glue lines, or structural failure.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why did twentieth-century sculptors such as Louise Nevelson and Joseph Cornell elevate found-object assemblage into a major 3-D vocabulary?',
    answer: 'Transformed everyday castoffs into unified spatial architectures rich with cultural memory',
    distractors: [
      'Proved that formal rhythm, depth, and shadow play no role in modern sculpture',
      'Replaced all traditional woodworking and ceramic craft with flat paper collages',
      'Insisted that sculptural boxes should remain completely invisible from front angles',
    ],
    rationale: 'Nevelson\'s monochromatic wooden walls and Cornell\'s poetic shadow boxes demonstrated that curated found objects, arranged with strict rhythmic depth and unified lighting, create powerful sculptural space.',
    wrongReasons: [
      'Nevelson\'s modular compartments rely intensely on deep shadow, rhythmic repetition, and architectural balance.',
      'Assemblage expanded the 3-D vocabulary alongside carving, modeling, and casting rather than replacing them.',
      'Both artists engineered front-facing spatial compartments specifically to draw viewers into layered depth.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does "high relief" (alto-rilievo) differ from "low relief" (bas-relief) and sculpture "in the round"?',
    answer: 'High relief projects deeply off a backing plane, unlike shallow bas-relief or freestanding work',
    distractors: [
      'High relief hangs freely from a ceiling wire with zero supporting background plane',
      'Low relief projects completely off the wall so viewers walk 360 degrees behind it',
      'Sculpture in the round must stay attached to a flat architectural frieze panel',
    ],
    rationale: 'Relief sculpture stays anchored to a background plane: low relief projects shallowly (like a coin), high relief projects boldly with deep undercuts and shadows, while sculpture in the round stands freestanding.',
    wrongReasons: [
      'A ceiling-suspended work viewable from all sides is freestanding or kinetic sculpture, not a wall-backed relief.',
      'Walking 360 degrees behind a piece defines freestanding sculpture in the round rather than shallow bas-relief.',
      'Sculpture in the round is detached from any backing plane so every side participates in the spatial design.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student folds flat sheets of anodized aluminum into crisp faceted planes that spiral upward. How do planar shifts activate visual movement in 3-D space?',
    answer: 'Each angled facet catches light differently, guiding the viewer\'s eye continuously around the spiral',
    distractors: [
      'Flat metal planes absorb all directional light equally from every viewing angle',
      'Folding sheet metal destroys structural rigidity compared to a flat unbent sheet',
      'Planar facets eliminate any transition between highlights, midtones, and cast shadows',
    ],
    rationale: 'Folding planar sheets both stiffens thin metal structurally (like origami ribs) and creates crisp value breaks where adjacent facets reflect light at contrasting angles, propelling the eye around the volume.',
    wrongReasons: [
      'Angled metallic facets reflect directional light differently depending on orientation, generating dynamic contrast.',
      'Strategic creases and folds dramatically increase bending stiffness in thin sheet metal or cardstock.',
      'Crisp folded ridges sharpen value transitions between lit planes and shaded recessed planes.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Alexander Calder\'s wire portraits and linear sculptures, how does wire function as a three-dimensional element rather than a flat contour line?',
    answer: 'Draws volumes in actual air whose overlapping profiles shift continuously as viewers move',
    distractors: [
      'Hides interior space behind dense solid bronze walls blocking all background light',
      'Fixes every contour onto a rigid opaque canvas panel viewed from one angle',
      'Eliminates negative space by packing wire tightly into a solid cube',
    ],
    rationale: 'Linear 3-D sculpture uses slender rods, wire, or reed to define implied volume and parallax in open air; walking around the work causes foreground and background lines to cross and reconfigure dynamically.',
    wrongReasons: [
      'Open wire structures celebrate transparency and ambient space rather than solid opaque bronze walls.',
      'Free-standing or suspended wire works occupy real 3-D depth rather than sitting glued to flat canvas.',
      'Linear sculpture depends on generous negative space between lines to read clearly in three dimensions.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student builds a wall-mounted ceramic tile installation whose relief projection increases gradually from 0.5 cm on the left to 8 cm on the right. What compositional principle does this graduation produce?',
    answer: 'Directional rhythmic progression that draws raking light and shadow across the wall',
    distractors: [
      'Uniform static symmetry where left and right edges cast identical shadow widths',
      'Complete flattening of spatial depth so the piece reads like printed wallpaper',
      'Random chaotic placement lacking any measurable spatial transition',
    ],
    rationale: 'Graduating relief depth from shallow bas-relief (0.5 cm) to bold high relief (8 cm) creates progressive rhythm and lengthening cast shadows under oblique gallery light, energizing the architectural wall.',
    wrongReasons: [
      'Gradual projection from 0.5 cm to 8 cm creates progressive asymmetry rather than identical mirrored shadows.',
      'Deepening physical projection increases real three-dimensional shadow relief instead of flattening the wall.',
      'A steady progression from 0.5 cm to 8 cm establishes disciplined rhythmic order rather than random chaos.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How can a freestanding sculpture achieve strong "asymmetrical balance" both visually and physically?',
    answer: 'Counterweight a bold cantilevered wooden mass with a denser, compact stone anchor near the fulcrum',
    distractors: [
      'Make both left and right halves identical mirror copies down to every millimeter',
      'Leave the center of gravity outside the base footprint without anchoring',
      'Eliminate all weight differences by floating the piece strictly in digital renders',
    ],
    rationale: 'Asymmetrical balance pairs dissimilar masses—such as a long lightweight wooden projection balanced by a dense, compact stone or steel counterweight—achieving both gravitational stability and dynamic visual tension.',
    wrongReasons: [
      'Exact mirror-image halves produce symmetrical balance rather than dynamic asymmetrical equilibrium.',
      'When the center of gravity falls outside an unanchored base footprint, the sculpture physically tips over.',
      'Real 3-D equilibrium must work under physical gravity in the studio, not merely inside virtual software.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In designing a balanced hanging kinetic mobile, what happens if a student shifts a 200 g brass fin from 15 cm out to 30 cm out along a crossbar without adjusting the opposite side?',
    answer: 'Its rotational torque doubles (from 3,000 to 6,000 g·cm), tipping the crossbar downward',
    distractors: [
      'Its torque drops in half because distance reduces gravitational pull on brass',
      'The crossbar stays level because torque depends only on weight, never lever distance',
      'The brass fin floats upward because doubling distance reverses gravity',
    ],
    rationale: 'Torque equals mass × lever arm (200 g × 15 cm = 3,000 g·cm vs. 200 g × 30 cm = 6,000 g·cm); doubling the lever distance doubles turning force, requiring either a heavier counterweight or shifting the pivot point.',
    wrongReasons: [
      'Increasing lever-arm distance multiplies rotational torque upward rather than cutting it in half.',
      'Balance on a mobile crossbar depends directly on both weight and distance from the pivot point.',
      'Increasing downward torque on the extended arm pulls that end down rather than lifting it upward.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When planning a site-specific corridor installation made of suspended translucent fabric panels, which spatial factor must the artist evaluate first?',
    answer: 'Pedestrian sightlines, headroom clearance, airflow movement, and overhead anchoring safety',
    distractors: [
      'Blocking emergency exit doors completely to trap visitors inside the artwork',
      'Assuming hallway ceiling tiles can hold unlimited heavy concrete slabs without studs',
      'Ignoring how ambient corridor windows alter light transmission through the fabric',
    ],
    rationale: 'Site-specific installation design integrates artistic experience with architectural reality: safe ceiling anchoring into structural framing, accessible circulation clearance, airflow dynamics, and ambient lighting.',
    wrongReasons: [
      'Fire codes and ethical public installation design strictly forbid obstructing emergency exits or accessible pathways.',
      'Acoustic drop-ceiling tiles support almost no load; suspended works must anchor safely into structural framing.',
      'Ambient window light is a primary active partner in translucent fabric installations rather than an irrelevant detail.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why does a kinetic wind sculpture need sealed low-friction bearings and stop-limits at its pivot joints?',
    answer: 'Ensures smooth motion in light breezes while preventing metal fatigue or collision in gusts',
    distractors: [
      'Welds every joint rigid so wind can never rotate any moving element',
      'Encourages raw steel edges to grind together until the pivot snaps',
      'Eliminates all visual rhythm by hiding moving parts inside an opaque crate',
    ],
    rationale: 'Thoughtful kinetic craft engineers both sensitivity and durability: low-friction bearings respond gracefully to gentle air currents, while mechanical stops and weather sealing prevent destructive banging in strong winds.',
    wrongReasons: [
      'Welding pivots rigid eliminates the kinetic motion that defines the sculpture\'s spatial concept.',
      'Unlubricated metal-on-metal grinding accelerates wear, noise, and premature structural failure.',
      'Enclosing moving parts inside an opaque crate conceals the kinetic choreography from viewers.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A student builds an architectural courtyard maquette at 1:25 scale for a proposed 500 cm (5 m) tall memorial arch. How tall should the arch measure on the maquette?',
    answer: '20 cm (500 cm ÷ 25 = 20 cm)',
    distractors: [
      '12.5 cm (dividing 500 cm by an unrelated 1:40 site ratio)',
      '50 cm (using a 1:10 scale ratio instead of 1:25)',
      '25 cm (confusing the scale denominator with the finished height)',
    ],
    rationale: 'At 1:25 linear scale, every 25 cm in real space equals 1 cm on the maquette: 500 cm ÷ 25 = 20 cm, allowing a realistic 1:25 human scale figure (~7 cm tall) to clarify monumental presence immediately.',
    wrongReasons: [
      '12.5 cm corresponds to 1:40 scale (500 ÷ 40), which makes the arch appear far smaller than intended at 1:25.',
      '50 cm represents 1:10 scale (500 ÷ 10), two and a half times larger than a 1:25 model.',
      '25 cm confuses the scale ratio number (25) with the quotient 500 ÷ 25 = 20 cm.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does deliberately enlarging an everyday clothespin or teacup to monumental 3-meter public scale (as in Claes Oldenburg\'s sculptures) alter viewer perception?',
    answer: 'Turns an overlooked domestic object into an architectural landmark reframing human scale',
    distractors: [
      'Makes the object completely unrecognizable as a utilitarian household form',
      'Eliminates all structural wind-load and foundation engineering requirements',
      'Shrinks viewer awareness of how their own body relates to surrounding plazas',
    ],
    rationale: 'Monumental scale shifts transform familiar hand-held objects into architectural presences, creating playful irony while sharpening viewers\' bodily awareness of proportion, plaza space, and public memory.',
    wrongReasons: [
      'Pop monumentalism relies specifically on keeping the everyday object instantly recognizable despite giant scale.',
      'Monumental outdoor works actually require rigorous wind-load, steel armature, and concrete footing engineering.',
      'Towering over pedestrians heightens bodily scale comparison with the surrounding plaza rather than shrinking it.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why does directional raking light (placed roughly 30°–45° off-axis) reveal sculptural proportion and surface undulation far better than flat frontal camera flash?',
    answer: 'Creates core shadows, reflected highlights, and relief modeling across 3-D contours',
    distractors: [
      'Erases all surface texture so carved stone appears as flat digital paper',
      'Turns the entire sculpture into a pitch-black shadow devoid of detail',
      'Changes the physical dimensions of the sculpture inside studio metadata',
    ],
    rationale: 'Because human perception reads 3-D form primarily through light-to-shadow gradients, raking key light paired with soft fill models curves, undercuts, and surface textures vividly without flattening volume.',
    wrongReasons: [
      'Flat frontal flash washes out surface relief, whereas angled raking light brings carved undulations to life.',
      'Balanced 30°–45° lighting with gentle fill preserves shadow detail rather than blacking out the sculpture.',
      'Lighting reveals true spatial form accurately without altering physical height, width, or depth measurements.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'When designing a handheld ergonomic ceramic mug intended for daily use, why do proportion, handle placement, and wall thickness matter as much as sculptural silhouette?',
    answer: 'Determine comfortable finger grip, balanced center of mass when full, and heat retention',
    distractors: [
      'Functional 3-D craft ignores physical comfort as long as glaze colors are bright',
      'Placing a tiny handle far below the rim eliminates wrist torque when lifting hot liquid',
      'Making walls 2.5 cm thick guarantees lightweight comfort and crisp pouring',
    ],
    rationale: 'In functional 3-D design (ceramics, furniture, wearables), human ergonomics—balanced handle torque, comfortable lip profile, and even wall weight—directly embodies high craftsmanship and design intelligence.',
    wrongReasons: [
      'Functional design unites tactile ergonomics with visual form; uncomfortable handling undermines functional craft.',
      'A tiny poorly placed handle increases awkward wrist strain when lifting a hot, liquid-filled mug.',
      'Overly thick 2.5 cm walls create a clumsy, overly heavy mug prone to kiln drying cracks and awkward drinking.',
    ],
  },

  // ===================== UNIT 3 (+20 items: 4 per topic 3.1-3.5) =====================
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A ceramicist wants a stoneware lantern to measure exactly 22.0 cm tall after firing with a clay body rated at 12% total linear shrinkage. How tall must the wet clay cylinder be built?',
    answer: '25.0 cm wet (since 22.0 ÷ 0.88 = 25.0 cm)',
    distractors: [
      '24.64 cm wet (adding 12% of the fired target rather than dividing by 0.88)',
      '19.36 cm wet (subtracting 12% from the desired finished height)',
      '28.0 cm wet (assuming clay shrinks by nearly 22% during bisque firing)',
    ],
    rationale: 'If fired height = wet height × (1 − 0.12) = 0.88 × wet, then wet height = 22.0 ÷ 0.88 = 25.0 cm; checking 25.0 × 0.88 = 22.0 cm verifies accurate ceramic dimensional planning.',
    wrongReasons: [
      'Multiplying 22.0 by 1.12 gives 24.64 cm, which shrinks by 12% down to 21.68 cm—falling short of 22.0 cm.',
      'Subtracting 12% produces a wet vessel already smaller than the finished fired target.',
      'A 28.0 cm wet cylinder at 12% shrinkage fires to 24.64 cm, overshooting the 22.0 cm specification.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why must ceramic artists attach two slab walls at matching "leather-hard" moisture rather than joining a wet coil directly to a bone-dry slab?',
    answer: 'Matched moisture lets both pieces shrink together cleanly without cracking at the seam',
    distractors: [
      'Bone-dry clay absorbs slip evenly and stretches plastically around fresh wet coils',
      'Wet clay never shrinks during air drying once attached to an older slab',
      'Leather-hard clay has already vitrified to glass inside the kiln before joining',
    ],
    rationale: 'Because wet clay shrinks 5%–7% as it dries to bone-dry while bone-dry clay has already finished drying shrinkage, joining mismatched stages creates severe differential tension that splits seams apart.',
    wrongReasons: [
      'Bone-dry clay is brittle and non-plastic; wetting it locally causes slaking and severe cracking rather than flexible stretching.',
      'Wet clay always undergoes substantial drying shrinkage as water evaporates from between clay platelets.',
      'Leather-hard clay is unfired greenware firm enough to hold shape yet still damp enough to score, slip, and bond.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What causes "crazing" (a fine network of hairline cracks across a fired ceramic glaze) after a stoneware bowl cools from Cone 6 (~1,222°C)?',
    answer: 'The glaze shrinks more than the clay body during cooling, placing the glass under tension',
    distractors: [
      'The kiln never exceeded room temperature during the glaze firing cycle',
      'The clay body contracted far more than the glaze, crushing the glass in compression',
      'The potter scored and slipped the foot ring too securely before bisque firing',
    ],
    rationale: 'Glaze fit depends on matched thermal expansion: when a glaze has a higher coefficient of thermal expansion than the clay body, it shrinks faster on cooling and stretches until it fractures into crazing lines.',
    wrongReasons: [
      'Glaze crazing develops specifically as molten glass cools after high-temperature firing (e.g., Cone 6).',
      'When the clay body shrinks more than the glaze, the glaze goes under compression and flakes off ("shivering"), not crazing.',
      'Scoring and slipping greenware joints affects structural seams rather than glaze thermal expansion mismatch.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'How does the Orton pyrometric cone numbering scale distinguish low-fire bisque cones from high-fire stoneware cones?',
    answer: 'Leading-zero cones (Cone 06 ≈ 999°C) fire much cooler than Cone 6 (1,222°C) or Cone 10',
    distractors: [
      'Cone 06 fires hotter than Cone 6 because adding a zero multiplies kiln heat by ten',
      'All Orton cones bend at one fixed temperature regardless of heating rate or heatwork',
      'Cone 10 is used exclusively for drying wet plaster molds below 100°C',
    ],
    rationale: 'On the Orton scale, leading zeros behave like negative numbers (022 coldest up to 01), then climb from Cone 1 through Cone 10+ (Cone 10 ≈ 1,305°C), measuring combined time-and-temperature "heatwork."',
    wrongReasons: [
      'Leading-zero cones (06, 04) fire at lower earthenware/bisque temperatures, hundreds of degrees cooler than Cone 6.',
      'Pyrometric cones measure cumulative heatwork (both temperature and ramp rate), bending at distinct calibrated targets.',
      'Cone 10 (~1,305°C) is high-fire porcelain/stoneware temperature, far above plaster drying limits (plaster calcines above ~50°C).',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why does a mortise-and-tenon wood joint resist twisting and racking far better than a simple butt joint held only by wood glue?',
    answer: 'Interlocking wood faces create mechanical shoulder resistance and strong long-grain glue area',
    distractors: [
      'End-grain butt joints form the strongest structural bond known in woodworking',
      'Mortise-and-tenon joints eliminate all contact between the two wooden beams',
      'Butt joints automatically lock beams together without glue or fasteners',
    ],
    rationale: 'End-grain butt joints absorb glue weakly and snap under shear; cutting a projecting tenon into a matching mortise engages tight mechanical shoulders plus generous side-grain-to-side-grain bonding surfaces.',
    wrongReasons: [
      'End-grain-to-long-grain butt joints are notoriously weak under shear and lever stress compared to interlocking joinery.',
      'A tight mortise-and-tenon maximizes snug mechanical surface contact between the mating wood members.',
      'Simple butt joints have zero interlocking geometry and fall apart immediately without external fasteners or bracing.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When building an internal aluminum wire armature for a 45 cm oil-clay figure sculpture, why must the sculptor twist double-stranded wire and anchor it firmly to a weighted wooden base?',
    answer: 'Prevents the clay weight from sagging, twisting, or snapping the armature during modeling',
    distractors: [
      'Allows the finished oil-clay figure to be fired to Cone 10 inside a ceramic kiln',
      'Makes the armature dissolve chemically inside oil clay within twenty minutes',
      'Eliminates any need to plan proportions or limb angles before adding clay',
    ],
    rationale: 'Twisting double-stranded aluminum wire dramatically increases torsional stiffness while remaining bendable, and bolting the back-iron/armature to a solid base prevents the heavy plastiline figure from tipping.',
    wrongReasons: [
      'Oil-based plastiline clay and aluminum wire are strictly for modeling and mold-making; neither can be kiln-fired.',
      'Aluminum armature wire stays inert inside oil clay so the sculptor can rework the pose indefinitely.',
      'Setting accurate skeletal proportions in the wire armature first is critical because clay wraps directly over it.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should a woodcarver always read wood grain direction and carve "downhill" with the fibers rather than driving a gouge steeply against rising grain?',
    answer: 'Cutting with the grain produces crisp clean shavings instead of ragged tear-out splits',
    distractors: [
      'Carving against rising grain automatically sharpens dull steel chisels',
      'Wood grain direction only affects metal welding and never influences carving',
      'Tear-out splits strengthen delicate thin sculptural edges against breakage',
    ],
    rationale: 'Driving a chisel into rising fibers wedges them apart ahead of the bevel, causing uncontrollable splits ("tear-out"); slicing smoothly along the downward grain direction yields crisp, controlled facets.',
    wrongReasons: [
      'Chisels must be honed on sharpening stones; prying against grain actually risks chipping fine tool edges.',
      'Wood is an anisotropic fibrous material whose grain direction governs every carving cut and glue joint.',
      'Ragged tear-out damages crisp contours and weakens slender carved wood projections.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In fabricated steel sculpture, why do welders apply short "tack welds" around a multi-plane assembly before running continuous structural beads?',
    answer: 'Locks geometry in place and minimizes thermal warping distortion from uneven heat',
    distractors: [
      'Cools the steel below freezing so molten filler wire turns solid instantly',
      'Eliminates the need for an auto-darkening welding helmet and leather gloves',
      'Replaces full-penetration welds permanently on heavy load-bearing joints',
    ],
    rationale: 'Welding concentrates intense localized heat that pulls steel plates out of alignment as they cool; alternating small tack welds lets the sculptor verify squareness and counter thermal warpage before final welds.',
    wrongReasons: [
      'Tack welds fuse steel with high arc heat rather than cooling the metal below freezing.',
      'Even brief tack welds emit intense UV arc flash and sparks requiring full welding helmet, gloves, and ventilation.',
      'Structural load-bearing joints require complete final weld beads once tacked alignment is confirmed.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why must a rigid two-piece plaster mold be planned around a carefully positioned "parting line" free of trapped undercuts?',
    answer: 'Allows both rigid mold halves to pull cleanly off the sculpture without locking or snapping',
    distractors: [
      'Prevents liquid plaster from hardening when mixed with clean studio water',
      'Ensures the mold breaks permanently into dust on the very first casting pull',
      'Allows deep overhangs to stretch elastically out of solid cured plaster',
    ],
    rationale: 'Unlike flexible silicone rubber, cured plaster is completely rigid; placing clay shims along the widest equator (the parting line) eliminates undercuts so each mold half pulls straight away cleanly.',
    wrongReasons: [
      'Plaster sets via exothermic hydration with water regardless of where mold parting lines are placed.',
      'A multi-part plaster mold is engineered specifically to reopen cleanly for multiple casts rather than breaking.',
      'Solid plaster has zero elasticity; trapped undercuts will lock the cast inside or fracture delicate projections.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A sculptor mixes a 2:1 (Part A : Part B by weight) casting resin batch totaling 450 g to pour a translucent geometric block. How many grams of Part A and Part B are required?',
    answer: '300 g of Part A and 150 g of Part B (exact 2:1 weight ratio)',
    distractors: [
      '225 g of Part A and 225 g of Part B (using an incorrect 1:1 split)',
      '350 g of Part A and 100 g of Part B (leaving uncured sticky resin)',
      '400 g of Part A and 50 g of Part B (using an 8:1 catalyst ratio)',
    ],
    rationale: 'A 2:1 ratio divides the 450 g total into 3 equal parts of 150 g each: 2 parts = 300 g Part A and 1 part = 150 g Part B; precise gravimetric measurement prevents soft uncured resin or overheating.',
    wrongReasons: [
      'A 225 g / 225 g split is a 1:1 ratio, which upsets stoichiometry on a 2:1 resin and prevents proper cross-linking.',
      '350 g to 100 g is a 3.5:1 ratio, leaving excess unreacted Part A that stays permanently tacky.',
      '400 g to 50 g is an 8:1 ratio, severely under-catalyzing a 2:1 resin formulation.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In lost-wax metal casting, what crucial engineering purpose do wax "sprues" and "air vents" serve when attached to the wax sculpture before ceramic-shell investment?',
    answer: 'Channel molten metal smoothly into the cavity while letting trapped hot air escape',
    distractors: [
      'Trap air pockets inside thin fingertips to create intentional hollow holes',
      'Glue the finished bronze permanently inside the refractory plaster investment',
      'Cool molten bronze before it reaches the bottom half of the sculpture',
    ],
    rationale: 'Once the wax melts out during burnout, sprues form feeding channels delivering molten bronze evenly into the mold while thin vents bleed displaced gases out, preventing incomplete "misrun" casts.',
    wrongReasons: [
      'Air vents are positioned specifically to prevent trapped gas pockets from ruining fine cast details.',
      'After casting cools, the ceramic shell or investment is chipped off and metal sprues are chased away cleanly.',
      'Sprues are sized to keep molten bronze flowing rapidly until the entire mold cavity fills completely.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'When casting a fine-detailed sculpture with deep undercuts using flexible silicone rubber inside a rigid plaster "mother mold," what role do carved registration keys (dimples) play?',
    answer: 'Lock the soft rubber skin accurately into the rigid shell so the cast does not warp',
    distractors: [
      'Prevent silicone rubber from flexing over deep undercut textures during demolding',
      'Eliminate the need to apply mold release between plaster mother-mold halves',
      'Make the final cast weigh twice as much as solid poured concrete',
    ],
    rationale: 'Flexible silicone pulls cleanly off complex undercuts but sags under liquid casting weight unless supported by a rigid mother mold; registration keys seat the silicone precisely without dimensional distortion.',
    wrongReasons: [
      'Silicone keys interlock with the outer rigid shell; the flexible interior still peels smoothly off deep undercuts.',
      'Plaster-on-plaster seams on the rigid mother mold still require soap or petroleum release to separate cleanly.',
      'Registration keys preserve dimensional accuracy on the mold seam without altering the density of the cast material.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How did Claes Oldenburg\'s sewn vinyl soft sculptures and Sheila Hicks\'s wrapped textile masses challenge traditional expectations of 3-D sculpture?',
    answer: 'Replaced rigid permanence with gravity-responsive pliancy, tactile warmth, and draped form',
    distractors: [
      'Restricted fiber art exclusively to flat two-dimensional embroidered wall samplers',
      'Required every textile piece to be cast in solid rigid granite before display',
      'Eliminated gravity as a visual factor by gluing all fabrics flat onto glass',
    ],
    rationale: 'Soft and fiber sculptures harness slump, drape, tension, knotting, and tactile warmth as active sculptural forces, expanding 3-D language far beyond rigid carved stone or cast metal.',
    wrongReasons: [
      'Both artists built volumetric, space-occupying soft forms rather than flat embroidered wall pieces.',
      'Their innovation lay precisely in keeping supple textiles and vinyl physically yielding rather than rigid stone.',
      'Gravity actively shapes the slump, fold, and drape of soft sculpture in physical space.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student weaves a freestanding 90 cm basketry vessel from soaked rattan reed. Why is soaking reed briefly in water before weaving essential to sculptural craft?',
    answer: 'Temporarily softens cellulose fibers so tight curves bend smoothly without splintering',
    distractors: [
      'Permanently dissolves natural reed into liquid pulp for slip casting',
      'Hardens the reed instantly so it resists every curved turn around spokes',
      'Prevents the woven vessel from ever drying to hold its rigid form',
    ],
    rationale: 'Brief soaking makes dry rattan pliable enough to wrap tight structural ribs cleanly; once air-dried, the fibers lock into tensioned three-dimensional geometry with crisp craft.',
    wrongReasons: [
      'Soaking softens reed fibers temporarily for bending rather than dissolving them into liquid casting pulp.',
      'Dry reed is stiff and snaps when bent sharply; water increases pliability rather than hardening it.',
      'As soaked reed dries in place, it firms up and locks the woven form rigidly into shape.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When constructing an upcycled sculpture out of corrugated cardboard and reclaimed plastic bottles, what fabrication step prevents the finished piece from reading as unfinished classroom trash?',
    answer: 'Refine edges, reinforce hidden joints, and establish intentional rhythm and surface finish',
    distractors: [
      'Leave torn masking tape and frayed glue strings visible across every seam',
      'Stack unwashed bottles loosely without mechanical fasteners or spatial structure',
      'Avoid altering any commercial brand labels even when unrelated to the inquiry',
    ],
    rationale: 'Sustainable and salvaged media earn high AP 3-D craft marks when transformed with disciplined cutting, hidden structural reinforcement, cohesive rhythm, and purposeful surface treatment.',
    wrongReasons: [
      'Sloppy tape and glue strings undermine craftsmanship and distract readers from the sculptural idea.',
      'Unsecured loose stacks lack structural integrity and collapse instead of holding intentional spatial form.',
      'Leaving distracting commercial branding unaltered weakens conceptual control unless brand critique is central to the inquiry.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student builds a suspended biodegradable mycelium-and-hemp sculptural screen that gradually shifts texture over two months. How should they address longevity and process in their AP 3-D portfolio?',
    answer: 'Document stages of growth, structural drying, and deliberate ephemeral intent in images and text',
    distractors: [
      'Hide the organic living material by claiming the screen was carved from solid marble',
      'Avoid photographing the screen until after it crumbles completely away',
      'Discard the inquiry because sustainable biomaterials are barred from AP 3-D portfolios',
    ],
    rationale: 'AP 3-D welcomes innovative biomaterials and ecological craft; clearly documenting cultivation, drying stabilization, tactile detail, and conceptual impermanence turns material experimentation into a standout investigation.',
    wrongReasons: [
      'Misrepresenting organic mycelium as marble violates honest documentation of materials and processes.',
      'Capturing crisp photographs across growth and stabilized stages is essential for readers to evaluate form and craft.',
      'Innovative sustainable materials like mycelium, bioplastics, and natural fibers are enthusiastically welcomed in AP 3-D.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'An architectural-model student designs a public pavilion with a 300 cm floor-to-ceiling height at 1:20 scale. What height should the model columns measure, and why include a 1:20 scale figure?',
    answer: '15 cm columns; a ~8.5 cm human figure immediately conveys real spatial proportion',
    distractors: [
      '30 cm columns; omitting human figures hides whether the model is tiny or huge',
      '60 cm columns; scale figures violate architectural maquette conventions',
      '6 cm columns; human figures are only used in two-dimensional fashion sketches',
    ],
    rationale: '300 cm ÷ 20 = 15 cm model height; placing a simple neutral 1:20 scale figure (~170 cm ÷ 20 = 8.5 cm) inside the maquette lets viewers instantly sense ceiling drama, doorway scale, and human circulation.',
    wrongReasons: [
      '30 cm corresponds to 1:10 scale (300 ÷ 10), and omitting scale cues leaves architectural proportion ambiguous.',
      '60 cm corresponds to 1:5 scale, and neutral scale figures are a standard architectural-model communication tool.',
      '6 cm corresponds to 1:50 scale (300 ÷ 50), far too small for a 1:20 architectural study.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In contemporary art jewelry, how do clasp engineering, weight distribution, and edge filing directly affect artistic success?',
    answer: 'Unite wearable comfort and secure attachment with crisp three-dimensional metalwork craft',
    distractors: [
      'Sharp unfiled metal burrs enhance comfort and prove authentic studio craftsmanship',
      'Jewelry relies strictly on flat front silhouette and ignores how it rests on the body',
      'Clasp mechanics belong strictly to factories and never appear in AP 3-D portfolios',
    ],
    rationale: 'Metalsmithing and jewelry occupy intimate bodily space; smoothly filed edges, balanced pendant weight, and hand-fabricated clasps demonstrate refined 3-D technical mastery and ergonomic empathy.',
    wrongReasons: [
      'Unfiled sharp burrs injure wearers and signal unfinished metalwork rather than refined studio craft.',
      'Wearable 3-D design must interact smoothly with the collar, wrist, or hand from every three-dimensional angle.',
      'Hand-engineered hinges, bezels, and clasps are prized examples of sculptural metalwork in AP 3-D portfolios.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When prototyping an adaptive ergonomic grip for a kitchen utensil in industrial/product design, what makes iterative physical mock-ups superior to CAD rendering alone?',
    answer: 'Hands-on foam or clay prototypes reveal real pinch comfort, balance, and slip resistance',
    distractors: [
      'Screen renderings automatically measure real hand fatigue and wet-grip friction',
      'Physical mock-ups prevent designers from ever revising handle curvature',
      'Industrial design is excluded from AP 3-D because it involves human ergonomics',
    ],
    rationale: 'Testing physical clay, foam, or 3-D-printed ergonomic models directly in diverse hands uncovers pressure points, wrist angle, and balance issues that visual CAD renders alone cannot feel.',
    wrongReasons: [
      'Digital renders show visual geometry well but cannot physically test tactile grip comfort or wet slip resistance.',
      'Quick foam and clay mock-ups actually accelerate rapid ergonomic carving and handle revision.',
      'Product, industrial, furniture, and architectural design are explicitly recognized domains of AP 3-D Art and Design.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In an architectural maquette exploring natural daylighting through a louvered concrete roof, how can the student prove the spatial lighting concept effectively in portfolio images?',
    answer: 'Photograph interior sightlines under angled studio light simulating morning and noon sun',
    distractors: [
      'Shoot only a closed roof exterior under flat diffuse lighting so interior shadows vanish',
      'Paint fake yellow stripes onto the floor instead of carving real roof louvers',
      'Leave the roof unbuilt so no shadows ever fall across the interior floor plane',
    ],
    rationale: 'Lighting an open-sided architectural model at calibrated solar angles demonstrates directly how real physical louvers sculpt interior shadow bands across floor and wall planes throughout the day.',
    wrongReasons: [
      'Photographing only a sealed exterior hides the interior daylighting behavior that drives the architectural inquiry.',
      'Painting fake stripes simulates light in 2-D rather than solving actual 3-D louver geometry and shadow projection.',
      'Omitting the louvered roof eliminates the very architectural mechanism the maquette was designed to test.',
    ],
  },
];

module.exports = { ART_3D_ITEMS_WAVE12_A };

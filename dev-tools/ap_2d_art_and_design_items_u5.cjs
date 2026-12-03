#!/usr/bin/env node
'use strict';

// 40 original, text-accessible AP 2-D Art and Design studio decision items:
// Unit 5 (Practice, Experimentation, Revision & Selected Works Curation, 5.1-5.5): 40 items [8,8,8,8,8]

const AP2D_ITEMS_U5 = [
  // ===================== UNIT 5: PRACTICE, REVISION & SELECTED WORKS (40 items) =====================
  // Topic 5.1 (8 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'How many works are submitted in the Selected Works section of the AP 2-D Art and Design portfolio, and how are they submitted?',
    answer: 'Five resolved works submitted digitally (one clear image per work) accounting for 40% of the score',
    distractors: [
      'Five physical matted works mailed in a shipping box accounting for 60% of the score',
      'Fifteen digital process snapshots accounting for 20% of the score',
      'Ten digital images showing two angles each of five sculptures',
    ],
    rationale: 'AP 2-D Art and Design Selected Works (40%) submits 5 digital images representing the student’s highest achievement in 2-D design skills and Materials-Processes-Ideas synthesis—unlike AP Drawing’s mailed physical works.',
    wrongReasons: [
      'mailing five physical works applies to AP Drawing Selected Works, and Selected Works is weighted 40% rather than 60%.',
      'fifteen digital images with process views belong to Sustained Investigation (60%), not Selected Works.',
      'ten images (two views each of five works) is the AP 3-D Art and Design Selected Works requirement.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student’s three strongest, most technically resolved 2-D works happen to come directly from their Sustained Investigation. May they include those three pieces inside their 5 Selected Works?',
    answer: 'Yes; Selected Works may include top Sustained Investigation works or independent pieces',
    distractors: [
      'No; any overlap between Section 1 and Section 2 triggers automatic disqualification',
      'Only if the student completely alters the colors so readers fail to recognize them',
      'No; Selected Works must consist exclusively of ninth-grade introductory class exercises',
    ],
    rationale: 'College Board permits Selected Works to come from Sustained Investigation, independent studio work, or a mix of both—prioritizing the student’s five absolute strongest demonstrations of 2-D craft and MPI synthesis.',
    wrongReasons: [
      'overlap between Sustained Investigation and Selected Works is explicitly permitted under current AP Art and Design guidelines.',
      'there is no requirement to disguise overlapping works; readers evaluate Selected Works specifically for peak synthesis and craft.',
      'older introductory exercises rarely match senior-year technical fluency and should not replace stronger current pieces.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When narrowing 9 finished candidate pieces down to 5 Selected Works, a student loves Piece 7 sentimentally because it depicts their childhood dog, yet Piece 7 has warped thin paper and muddy mid-tone contrast compared with five sharper pieces. What is the best curatorial call?',
    answer: 'Cut Piece 7 in favor of the five works demonstrating peak 2-D design skills and craft',
    distractors: [
      'Include Piece 7 anyway because sentimental family subjects outscore technical craft',
      'Submit all nine pieces inside the five slots by stitching two images per upload',
      'Keep Piece 7 and drop a crisp, well-synthesized poster to keep the dog included',
    ],
    rationale: 'Disciplined curation judges every Selected Work objectively against visual synthesis, figure-ground clarity, value control, and execution quality rather than personal nostalgia.',
    wrongReasons: [
      'Selected Works readers assess visible 2-D craft and MPI synthesis rather than personal sentimental attachment.',
      'combining multiple unrelated artworks into one Selected Works upload violates the one-work-per-slot format.',
      'sacrificing a technically decisive poster for a muddy, warped piece lowers the overall Selected Works quality.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Besides uploading the image and dimensions for each Selected Work, what three short written citation fields accompany every piece in Selected Works?',
    answer: 'Idea(s) visually evident, Materials used, and Processes used',
    distractors: [
      'Artist’s favorite museum, art history era, and sale price',
      'Number of hours spent, brand store receipt, and teacher grade',
      'Full 1,200-character biography repeated five separate times',
    ],
    rationale: 'Each Selected Work includes concise fields (strictly limited to ~100 characters each) specifying the visually evident idea(s), exact materials, and exact processes so evaluators see intentional MPI synthesis immediately.',
    wrongReasons: [
      'favorite museums, historical eras, and commercial prices are not Selected Works metadata fields.',
      'time logs, receipts, and classroom grades are omitted from AP portfolio citations.',
      'Selected Works uses short per-work 100-character fields rather than five 1,200-character biographies.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Does the 5-work Selected Works section require all five pieces to share one single theme or one single 2-D medium?',
    answer: 'No; works may share a theme or stand independently across varied 2-D media if craft is peak',
    distractors: [
      'Yes; every Selected Work must repeat the exact same guiding question and palette',
      'Yes; submitting both a photograph and a graphic poster in Selected Works is banned',
      'No, yet all five pieces must be unfinished sketchbook roughs rather than finished art',
    ],
    rationale: 'Unlike Sustained Investigation’s unified 15-image arc, Selected Works evaluates each of the 5 works on its own peak quality—allowing either a cohesive quintet or diverse standalone strengths across photography, print, collage, and graphic design.',
    wrongReasons: [
      'shared theme cohesion is required in Sustained Investigation, whereas Selected Works permits independent concepts.',
      'mixing photography, graphic design, printmaking, and collage across the five works is fully welcome.',
      'Selected Works specifically calls for resolved, polished 2-D works rather than unfinished roughs.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Compare two Selected Works "Idea(s)" citations (100-character limit): (1) "I wanted to show nature is pretty and important to save." vs. (2) "Asymmetrical cropping and muted ink washes contrast fragile native moss against encroaching concrete." Why is Citation 2 far more effective?',
    answer: 'Citation 2 connects concrete 2-D visual choices directly to a nuanced conceptual tension',
    distractors: [
      'Citation 2 hides what the artwork depicts behind vague general adjectives',
      'Citation 1 is stronger because broad slogans need no reference to visual elements',
      'Citation 2 exceeds the 100-character limit by writing a multi-paragraph essay',
    ],
    rationale: 'Citation 2 wastes zero characters on clichés, naming both formal 2-D means (asymmetrical cropping, muted ink washes) and conceptual contrast (native moss vs. concrete) concisely within 100 characters.',
    wrongReasons: [
      'Citation 2 is highly concrete and specific ("native moss", "encroaching concrete"), not vague.',
      'broad slogans like "nature is pretty" fail to show how 2-D visual design communicates meaning.',
      'Citation 2 is a single crisp sentence well suited to the tight 100-character Selected Works citation field.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student submits a physical 16×20-inch screenprint on cotton rag as Selected Work #3, but accidentally types "N/A" for height and width instead of 20 inches × 16 inches. Why should they correct this before finalizing?',
    answer: 'Physical works require accurate height and width dimensions; N/A applies only to purely digital works',
    distractors: [
      'Typing exact inches automatically adds extra physical shipping requirements for AP 2-D',
      'Physical dimensions are required only when artwork exceeds six feet tall',
      'N/A tells readers that the artwork was never completed in studio',
    ],
    rationale: 'Accurate physical scale helps evaluators understand craft density, brush/carving precision, and typographic proportion—reserving N/A strictly for works with no physical exhibition dimensions.',
    wrongReasons: [
      'AP 2-D Selected Works are submitted digitally regardless of physical print dimensions.',
      'every physical 2-D work—small or large—should report true height and width accurately.',
      'N/A designates non-physical digital screen works rather than unfinished studio assignments.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is including process thumbnails or unfinished work-in-progress snapshots generally discouraged inside the 5 Selected Works slots?',
    answer: 'Selected Works showcases 5 resolved works; process slides belong in Section 1',
    distractors: [
      'Process thumbnails are prohibited everywhere in the entire AP 2-D portfolio',
      'Selected Works allows fifteen slides so rough sketches can fill extra slots',
      'Thumbnails cannot be saved as standard sRGB JPEG files',
    ],
    rationale: 'Each portfolio section has a distinct role: Sustained Investigation (15 slides) showcases inquiry evolution and documented process, whereas Selected Works (5 slides) showcases your highest resolved 2-D artistry.',
    wrongReasons: [
      'curated process slides are strongly encouraged inside the 15-image Sustained Investigation section.',
      'Selected Works contains strictly 5 work slots, not 15.',
      'thumbnails digitize easily into sRGB JPEGs—they simply belong in Section 1 rather than Section 2.',
    ],
  },

  // Topic 5.2 (8 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'When portfolio readers evaluate a 2-D surface design or photographic series, what proves genuine integration of media, studio technique, and visual concept?',
    answer: 'Materials and technical processes work seamlessly together to embody and intensify the concept',
    distractors: [
      'Using at least ten different expensive art supplies on every sheet regardless of subject',
      'Writing a long conceptual essay unrelated to the visible materials on the page',
      'Choosing materials purely by whatever leftover paper sits closest to the sink',
    ],
    rationale: 'True MPI synthesis fuses form and content: the chosen substrate, color medium, and execution process physically enact the artwork’s meaning rather than feeling interchangeable or arbitrary.',
    wrongReasons: [
      'piling on ten expensive supplies without conceptual unity produces clutter rather than synthesis.',
      'synthesis must be visibly evident in the artwork itself rather than existing only in disconnected prose.',
      'arbitrary leftover substrates miss the opportunity for material specificity to amplify meaning.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An artist investigating "the fragile impermanence of family recipes passed across generations" prints original photographs of flour-dusted hands onto delicate translucent wax-treated tissue layered over handwritten ink script. Why is this strong MPI synthesis?',
    answer: 'Translucent kitchen-like paper and layered script physically embody delicacy and memory',
    distractors: [
      'Waxed tissue prevents viewers from noticing any photographic imagery at all',
      'Using transparent layers avoids applying any 2-D design principles like hierarchy',
      'Only oil paint on stretched canvas can express family history authentically',
    ],
    rationale: 'The material (delicate translucent kitchen-like tissue), process (photo transfer layered over handwriting), and idea (fragile culinary heritage) reinforce one another intuitively at first glance.',
    wrongReasons: [
      'translucent layering lets underlying imagery glow softly through while adding tactile depth.',
      'translucent mixed media still relies heavily on hierarchy, value contrast, and balance.',
      'photography, printmaking, and translucent collage express personal heritage just as powerfully as oil paint.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student exploring "urban noise pollution" creates a digital graphic poster using jarring overlapping condensed sans-serif sound-wave bars in vibrating split-complementary neon orange and deep indigo on a fractured grid. How does this achieve MPI synthesis digitally?',
    answer: 'Digital vector precision, grid fracture, and chromatic vibration visually enact acoustic clamor',
    distractors: [
      'Purely digital works cannot achieve MPI synthesis because they lack wet glue',
      'Fractured overlapping type automatically communicates quiet pastoral silence',
      'MPI synthesis applies solely to traditional printmaking and never to graphic design',
    ],
    rationale: 'Digital tools achieve powerful MPI synthesis whenever software processes (vector precision, modular grid fracture, typographic density, simultaneous contrast) intentionally mirror the conceptual energy of the inquiry.',
    wrongReasons: [
      'digital photography and graphic design achieve full MPI synthesis through deliberate digital craft and visual decisions.',
      'jarring overlapping bars and vibrating hues physically enact urban clamor rather than pastoral calm.',
      'MPI synthesis is evaluated equally across graphic design, photography, digital illustration, printmaking, and collage.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'During critique, a student explains their portrait is "about industrial pollution choking coastal wetlands," yet the artwork is a cheerful bright pink marker portrait of a smiling friend surrounded by decorative hearts on plain white notebook paper. What is the core problem?',
    answer: 'Severe disconnect between stated idea and visible materials, processes, and 2-D imagery',
    distractors: [
      'Markers are banned from AP 2-D Art and Design portfolios',
      'The artist simply needs to add fifty more characters to the written statement',
      'Coastal wetlands cannot be explored through human portraiture',
    ],
    rationale: 'No written explanation can manufacture MPI synthesis when the visible subject, cheerful pink palette, decorative hearts, and thin notebook paper actively contradict the claimed theme of industrial pollution.',
    wrongReasons: [
      'markers are valid 2-D media when paired thoughtfully with archival paper and conceptual alignment.',
      'extra words cannot rescue a visual composition that contradicts its own stated concept.',
      'portraiture can powerfully explore environmental themes when lighting, materials, and visual metaphors align.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why can a restrained black-and-white silver-gelatin (or monochrome digital) photograph achieve just as high MPI synthesis as a complex five-medium collage?',
    answer: 'Focused control of lighting, exposure, grain, framing, and tonal key embodies the idea',
    distractors: [
      'Black-and-white photos automatically earn higher scores than color works',
      'Monochrome photography requires zero compositional planning or revision',
      'Complex collages are penalized for using more than two materials',
    ],
    rationale: 'MPI synthesis measures depth of intentional alignment—not material count; choosing stark monochrome grain, slow shutter blur, or low-key shadow specifically to serve the inquiry yields seamless fusion.',
    wrongReasons: [
      'neither monochrome nor color receives automatic preference; alignment with intent determines strength.',
      'strong monochrome photography demands rigorous control of value key, framing, lighting, and exposure.',
      'rich mixed-media collages also thrive whenever every added layer serves the visual idea.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A designer making a series on "disposable fast-fashion waste" screenprints bold clothing care-label typography directly onto salvaged denim scraps and recycled shipping tags. How does the substrate strengthen the work?',
    answer: 'Repurposed garment materials embed the critique of textile waste physically into the artwork',
    distractors: [
      'Salvaged fabric eliminates the need for clean registration or legible typography',
      'Shipping tags hide the conceptual connection to consumer clothing culture',
      'Printing on fabric turns a 2-D surface design into a computer program',
    ],
    rationale: 'Choosing actual textile offcuts and care-tag formats makes the substrate itself carry conceptual weight, turning every edge and weave into visible evidence of the anti-waste inquiry.',
    wrongReasons: [
      'crisp screenprint registration and clear typographic hierarchy remain essential on repurposed substrates.',
      'care labels and salvaged denim make the garment-industry connection unmistakably immediate.',
      'screenprinting on flat denim scraps remains hands-on 2-D tactile graphic art.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What is the "silent room test" for evaluating MPI synthesis before finalizing a Selected Work?',
    answer: 'Hide written text and verify whether peers sense mood and tension from sight alone',
    distractors: [
      'Turn off all gallery lights so nobody can view the work’s color or value',
      'Ask peers to read only your written essay without ever looking at the artwork',
      'Refuse to accept verbal suggestions during studio pin-ups',
    ],
    rationale: 'Because visual communication comes first in AP 2-D Art and Design, testing whether viewers grasp emotional tone, focal focus, and material resonance before reading a single word confirms genuine visual synthesis.',
    wrongReasons: [
      'turning off lights prevents evaluating composition, color, and material craft altogether.',
      'reading text without viewing the artwork tests essay writing rather than visual MPI synthesis.',
      'the silent look precedes open discussion so the artist gathers unfiltered visual reactions first.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In an AP 2-D portfolio, what is the proper relationship between the visual artwork and the brief written commentary?',
    answer: 'Visual craft carries primary meaning while concise text clarifies inquiry, process, and pivots',
    distractors: [
      'Written commentary carries 90% of the score while images serve as small illustrations',
      'Written commentary should repeat obvious object names ("there is a blue tree") without intent',
      'Images and written text should discuss completely separate unrelated subjects',
    ],
    rationale: 'AP Art and Design is fundamentally a visual portfolio assessment: strong 2-D work speaks clearly on sight, and crisp commentary deepens reader insight into the guiding question, material choices, and revisions.',
    wrongReasons: [
      'visual evidence drives portfolio evaluation; writing complements rather than outweighs the artwork.',
      'stating obvious inventory wastes tight character limits without explaining inquiry or revision.',
      'contradicting or disconnecting text from images undermines synthesis credibility.',
    ],
  },

  // Topic 5.3 (8 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What are the four classic ordered stages of a structured, constructive studio art critique?',
    answer: 'Describe, Analyze, Interpret, Recommend',
    distractors: [
      'Praise, Ignore, Copy, and Discard',
      'Price, Frame, Auction, and Ship',
      'Trace, Filter, Saturate, and Print',
    ],
    rationale: 'Moving systematically from neutral visual inventory (Describe) -> how 2-D principles operate (Analyze) -> emerging meaning (Interpret) -> actionable next steps (Recommend) keeps critiques objective, respectful, and productive.',
    wrongReasons: [
      'empty praise, ignoring issues, copying, or discarding work gives zero diagnostic guidance.',
      'commercial pricing and auctioning belong to gallery sales, not educational studio critique.',
      'tracing and applying filters are technical actions (and risk plagiarism) rather than critique stages.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a class pin-up, Peer A says: "Your collage looks super awesome, I love the aesthetic!" Peer B says: "The bright red stamp in the upper left competes with the portrait’s eyes; muting the stamp’s chroma will restore clear focal hierarchy." Why is Peer B’s feedback far more valuable?',
    answer: 'Peer B diagnoses a specific 2-D hierarchy issue and offers a concrete, testable revision',
    distractors: [
      'Peer B insults the artist’s personal taste without mentioning design elements',
      'Peer A’s vague praise tells the artist exactly which values need adjustment',
      'Peer B suggests starting over from scratch on a brand-new unrelated topic',
    ],
    rationale: 'Actionable critique ties a visible observation (competing red upper-left stamp) to a 2-D principle (focal hierarchy) and suggests a targeted adjustment (muting chroma) that the artist can test right away.',
    wrongReasons: [
      'Peer B speaks objectively about color chroma and hierarchy rather than making personal insults.',
      'general praise like "super awesome" feels kind yet gives zero diagnostic direction for revision.',
      'muting one competing stamp refines the artist’s existing concept rather than discarding it.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist begin the "Describe" phase of a studio critique using strictly neutral, observable language before jumping straight to "Recommend"?',
    answer: 'Careful visual observation prevents snap judgments and reveals overlooked compositional details',
    distractors: [
      'Neutral description wastes time so critiques finish without any revision ideas',
      'Describing visible shapes forbids reviewers from analyzing color or hierarchy later',
      'Artists prefer immediate blunt verdicts before anyone looks closely at their work',
    ],
    rationale: 'Slowing down to inventory actual lines, value patterns, edges, and placements anchors subsequent analysis in real visual evidence rather than hasty personal taste.',
    wrongReasons: [
      'accurate observation actually makes the final recommendations sharper and more relevant.',
      'description directly feeds the next stages of formal analysis, interpretation, and recommendation.',
      'rushing to blunt personal opinions before looking closely triggers defensiveness and misses nuances.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'After receiving conflicting suggestions from two classmates during a critique, how should the artist decide which revision to pursue?',
    answer: 'Test small thumbnails or digital copies against the inquiry and keep what serves it best',
    distractors: [
      'Blindly obey every contradictory comment simultaneously until the work turns chaotic',
      'Ignore all critique feedback permanently to prove artistic stubbornness',
      'Let the loudest classmate repaint the work on the artist’s behalf',
    ],
    rationale: 'The artist retains creative authorship: rapid comparative trials (digital layer versions or quick thumbnails) objectively test which critique suggestion sharpens the guiding inquiry most effectively.',
    wrongReasons: [
      'mashing contradictory fixes together without judgment destroys compositional unity.',
      'dismissing all feedback forfeits fresh eyes that spot blind spots like tangents or value flattening.',
      'letting another student execute the artwork compromises original authorship.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How can keeping a brief 3-line "Critique-to-Revision Log" after every pin-up directly elevate a student’s final AP 2-D submission?',
    answer: 'It records exact before-and-after decisions ready for process slides and commentary',
    distractors: [
      'It replaces the requirement to upload fifteen digital images in May',
      'It lets students blame classmates if a finished composition stays weak',
      'It guarantees zero revisions will ever be needed on future projects',
    ],
    rationale: 'Logging (1) critique diagnosis, (2) studio test/revision tried, and (3) resulting visual improvement builds a ready-made roadmap for both process slides and crisp <= 1,200-character written evidence.',
    wrongReasons: [
      'a revision log informs and strengthens—never replaces—the 15 submitted digital images.',
      'studio logs track constructive artist-led decision-making rather than shifting blame.',
      'iteration and revision continue across the entire year as an inquiry deepens.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student revises a poster solely by shifting a tiny footer date two millimeters left, leaving a glaring mid-value title legibility flaw untouched, and calls this "major revision." Why does this fall short of AP revision standards?',
    answer: 'Micro-tweaks ignore structural flaws; true revision visibly strengthens hierarchy or concept',
    distractors: [
      'Moving text dates is prohibited once a rough draft is printed once',
      'Revision in AP Art and Design requires destroying every previous layer completely',
      'Title legibility does not matter in graphic posters once footer dates align',
    ],
    rationale: 'Portfolio evaluators look for substantive, courageous revisions—such as re-cropping composition, overhauling tonal contrast, or testing a more resonant substrate—that visibly elevate visual communication.',
    wrongReasons: [
      'minor polish is fine at the very end, yet it cannot stand alone as substantive revision when major flaws persist.',
      'purposeful revision builds thoughtfully on what works while transforming what weakens the piece.',
      'primary title legibility is foundational to graphic hierarchy and far outranks a tiny footer nudge.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a self-critique of a finished digital illustration, viewing the canvas zoomed out to 15% thumbnail size is most effective for diagnosing which issue?',
    answer: 'Macro figure-ground silhouette clarity, balance, and focal hierarchy',
    distractors: [
      'Single-pixel edge sharpening on an eyelash highlight',
      'Exact spelling of tiny 6-point archival copyright metadata',
      'Whether CMYK ink dries properly on matte rag cotton board',
    ],
    rationale: 'Zooming way out mimics how a viewer perceives the whole composition in the first two seconds—exposing weak value grouping, lopsided weight, or competing focal points that hide during zoomed-in rendering.',
    wrongReasons: [
      'single-pixel micro-detail requires 100% zoom rather than a 15% macro thumbnail check.',
      'tiny 6-point text cannot be proofread at 15% zoom.',
      'physical ink drying on cotton board requires an actual print proof rather than screen zooming.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In an AP studio classroom, why is photographing an "in-progress" state RIGHT BEFORE executing a bold compositional revision considered smart portfolio practice?',
    answer: 'It preserves clean before-and-after visual proof showing how revision strengthened the finished work',
    distractors: [
      'It prevents the artist from changing anything on the actual canvas afterward',
      'It lets the student submit the weak unfinished version as a Selected Work instead',
      'It automatically checks character counts inside the College Board portal',
    ],
    rationale: 'Because physical revisions paint over or cut away earlier states, capturing a clean perpendicular photo beforehand creates undeniable side-by-side process evidence for your Sustained Investigation.',
    wrongReasons: [
      'photographing an earlier stage frees you to revise boldly without losing the record of where you started.',
      'Selected Works should feature the strong resolved revision, while the earlier state serves as Section 1 process proof.',
      'camera photos do not count characters in the digital portal’s text boxes.',
    ],
  },

  // Topic 5.4 (8 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What are the core conceptual and technical dimensions evaluated across the AP 2-D Art and Design Sustained Investigation?',
    answer: 'Inquiry guidance, Practice/Experimentation/Revision, MPI synthesis, and 2-D Skills',
    distractors: [
      'Memorized art-history dates, timed multiple-choice speed, and museum trivia',
      'Canvas square footage, retail frame cost, and social-media follower count',
      'Strict adherence to photorealistic oil painting in all fifteen images',
    ],
    rationale: 'Sustained Investigation assessment focuses holistically on whether visual and written evidence show an inquiry-driven series marked by practice, experimentation, revision, MPI synthesis, and resolved 2-D design skills.',
    wrongReasons: [
      'historical memorization and timed multiple-choice testing belong to AP Art History, not AP 2-D studio portfolios.',
      'canvas cost, physical framing, and social-media popularity play zero role in AP portfolio scoring.',
      'AP 2-D welcomes diverse representational, graphic, photographic, print, and abstract approaches equally.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student has dazzling technical Photoshop mastery, yet all 15 Sustained Investigation images repeat one polished commercial sneaker ad layout with no inquiry growth or experimental risk. How does this profile align with portfolio criteria?',
    answer: 'Strong 2-D craft alone cannot substitute for genuine inquiry, experimentation, and visible revision',
    distractors: [
      'Slick technical polish automatically maximizes every portfolio evaluation dimension',
      'Commercial-style repetition is preferred over exploratory visual investigation',
      'Experimentation and revision are evaluated only in AP 3-D and not AP 2-D',
    ],
    rationale: 'Because Sustained Investigation explicitly weighs inquiry development and practice/experimentation/revision alongside 2-D skills, repeating one slick formula leaves major portfolio criteria under-demonstrated.',
    wrongReasons: [
      'each rubric dimension is assessed independently; polished craft cannot hide absent inquiry evolution.',
      'AP Sustained Investigation specifically values authentic visual questioning and iterative discovery over formula.',
      'practice, experimentation, and revision are central pillars across all three AP Art and Design portfolios.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Conversely, a second student documents fascinating, adventurous studio experiments and heartfelt inquiry notes, yet leaves rough edges messy, typography illegible, and values flat across finished pieces. Which pillar needs strengthening before May?',
    answer: '2-D Art and Design skills and technical resolution in the finished works',
    distractors: [
      'Deleting all process documentation so the portfolio shows zero experimentation',
      'Abandoning their authentic guiding question in favor of copying stock photos',
      'Exceeding the 1,200-character written evidence limit by two thousand characters',
    ],
    rationale: 'Experimentation opens exciting possibilities, yet strong portfolios must also land resolved 2-D design craft—crisp hierarchy, value clarity, clean execution, and intentional surface finish—especially in late pieces and Selected Works.',
    wrongReasons: [
      'keeping strong process slides preserves experimentation credit while elevating the craft of finished works.',
      'abandoning original inquiry for stock copying sacrifices both inquiry and originality.',
      'the digital portal enforces a strict 1,200-character limit and writing cannot replace resolved 2-D craft.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which combination of visual traits most clearly signals advanced "2-D Art and Design skills" across photography, graphic design, or mixed media?',
    answer: 'Purposeful figure-ground control, clear hierarchy, deliberate color/value unity, and clean craft',
    distractors: [
      'Filling every square inch with unrelated textures and six clashing novelty fonts',
      'Accidental edge tangents, muddy mid-value grays, and tilted keystone photos',
      'Exact reproduction of famous textbook paintings without original composition',
    ],
    rationale: 'Advanced 2-D skills manifest visually through effortless command of spatial balance, active negative space, directional flow, chromatic/tonal control, and medium-appropriate craftsmanship.',
    wrongReasons: [
      'overcrowded textures and clashing fonts signal weak graphic hierarchy rather than advanced skills.',
      'edge tangents, muddy mid-tones, and keystoning are classic remediable craft flaws.',
      'reproducing textbook paintings violates originality and demonstrates copying rather than 2-D design invention.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do the evaluation priorities of Selected Works (40%) differ slightly from Sustained Investigation (60%)?',
    answer: 'Selected Works stresses peak 2-D craft and MPI synthesis in 5 resolved works, not a 15-slide arc',
    distractors: [
      'Selected Works ignores 2-D craft completely and evaluates only rough thumbnail sketches',
      'Selected Works requires all five works to explore one single guiding question identically',
      'Sustained Investigation ignores 2-D design skills and grades only the 1,200-character essay',
    ],
    rationale: 'Sustained Investigation tracks inquiry-led growth, experimentation, and revision across 15 images plus 2-D skills, whereas Selected Works zeroes in on peak synthesis of materials, processes, ideas, and 2-D craft across 5 resolved works.',
    wrongReasons: [
      'Selected Works specifically assesses resolved 2-D skills and technical craft at their highest level.',
      'unlike Sustained Investigation, Selected Works permits five thematically independent works.',
      'Sustained Investigation evaluates visual 2-D design skills and synthesis directly alongside inquiry and revision.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When performing a March self-audit of your Sustained Investigation, you find 12 finished works that show strong composition, but zero visible evidence of how ideas evolved or were tested. What targeted addition before May boosts alignment fastest?',
    answer: 'Curate 3 crisp process slides showing thumbnails, color/lighting tests, and before-after pivots',
    distractors: [
      'Write "I experimented a lot" ten times in the written evidence box',
      'Lower the contrast of three finished works so they look rougher and less polished',
      'Upload twelve identical copies of your favorite poster to fill the grid',
    ],
    rationale: 'Inserting 3 clean, readable process slides directly adjacent to the finished pieces they transformed makes experimentation and revision unmistakably visible to readers.',
    wrongReasons: [
      'repeating unsupported claims in text cannot replace visible visual evidence of iteration.',
      'degrading finished craft weakens 2-D skill quality without documenting authentic studio process.',
      'duplicating one poster destroys series breadth and signals total absence of evolution.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Why is an independent self-check rubric (or peer studio audit) helpful during portfolio preparation, even though AlloFlow and classroom checklists cannot predict official AP scores?',
    answer: 'Clear criteria spot concrete visual gaps—like flat contrast or missing process—early enough to revise',
    distractors: [
      'Classroom checklists officially guarantee a specific College Board score in July',
      'Self-checks allow students to skip teacher critiques and digital documentation checks',
      'Rubric checklists eliminate the need for original artistic voice',
    ],
    rationale: 'Using clear diagnostic studio criteria early highlights actionable improvements (hierarchy, documentation, MPI alignment, character count) while keeping score expectations honest and non-predictive.',
    wrongReasons: [
      'only official College Board portfolio readers assign AP scores; no study tool predicts official outcomes.',
      'self-checks prepare students to get even more out of teacher critiques and documentation audits.',
      'diagnostic criteria clarify craft and inquiry structure while preserving individual creative voice.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which subtle sign distinguishes a mature AP 2-D artist’s "experimentation" from aimless randomness?',
    answer: 'Every material or compositional test responds to a clear visual question and informs the next piece',
    distractors: [
      'Throwing unrelated paint splatters onto finished photographs without looking',
      'Switching themes every single week so no two works share conceptual curiosity',
      'Refusing to evaluate whether an experiment actually improved visual communication',
    ],
    rationale: 'Purposeful studio experimentation operates like artistic research: test a hypothesis (e.g., cooler shadows, torn edge layering, slower shutter), critique the visual result, and carry winning insights forward.',
    wrongReasons: [
      'unconsidered splatters disconnected from visual intent look arbitrary rather than exploratory.',
      'abandoning themes weekly prevents sustained depth and cumulative learning.',
      'critical reflection on what succeeded or failed is what turns a trial into genuine revision.',
    ],
  },

  // Topic 5.5 (8 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A student photographs a rectangular 18×24-inch collage lying flat on a classroom floor while standing slightly to one side. In the resulting photo, the top edge looks narrower than the bottom edge like a trapezoid. What documentation error occurred?',
    answer: 'Keystone distortion caused by tilting the camera off perpendicular alignment',
    distractors: [
      'Simultaneous contrast induced by gray classroom floor tiles',
      'Optical color mixing caused by printing cyan and yellow dots',
      'Intentional asymmetrical balance improving the rectangular border',
    ],
    rationale: 'Whenever the camera sensor is not strictly parallel to the flat 2-D surface, perspective convergence skews parallel edges into a trapezoid (keystoning); wall-mounting flat and leveling the lens perpendicularly prevents it.',
    wrongReasons: [
      'simultaneous contrast alters perceived hue/value rather than distorting rectangular geometry.',
      'optical color mixing blends side-by-side color dots rather than skewing borders.',
      'accidental trapezoidal camera skew degrades presentation craft rather than creating intentional balance.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When photographing a physical acrylic-and-collage piece with slight surface sheen for digital portfolio upload, which lighting setup eliminates harsh white glare hotspots most effectively?',
    answer: 'Even, diffuse light positioned symmetrically at roughly 45-degree angles on both sides',
    distractors: [
      'Direct built-in camera flash aimed straight at the center of the glossy work',
      'A single bare overhead ceiling bulb directly above the top edge',
      'Dim warm bedroom lamp light from one corner creating a deep shadow gradient',
    ],
    rationale: 'Placing two diffused light sources (or soft north window light plus a white bounce reflector) at 45-degree angles bounces specular reflection away from the camera lens, illuminating every corner evenly without glare.',
    wrongReasons: [
      'on-axis direct flash reflects straight back into the lens as a glaring white hotspot.',
      'a bare overhead bulb creates uneven top-to-bottom falloff and glossy highlights across the upper edge.',
      'dim single-side warm bulbs introduce both uneven dark gradients and yellow color casts.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'After photographing a white-paper ink drawing indoors under warm tungsten bulbs, the paper background looks distinctly yellow-orange on screen. What corrective adjustment restores authentic studio tones?',
    answer: 'Calibrate neutral white balance (in-camera or RAW editor) so true white paper reads neutral white',
    distractors: [
      'Apply a heavy vintage sepia filter to lean into the accidental yellow cast',
      'Leave the yellow tint untouched because readers expect warm indoor photos',
      'Overexpose the image until all delicate gray ink lines disappear into blank white',
    ],
    rationale: 'Setting accurate custom white balance (using a neutral gray card or white paper margin reference) neutralizes warm bulb casts while keeping delicate tonal nuances and authentic ink colors faithful.',
    wrongReasons: [
      'adding sepia filters falsifies the real colors of the artwork during portfolio review.',
      'uncorrected yellow casts misrepresent carefully chosen paper whites and cool hues.',
      'blowing out exposure erases subtle highlights and mid-tone line craft.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'How should a finished digital photograph of a physical 2-D artwork be cropped before uploading to the AP portfolio portal?',
    answer: 'Cropped cleanly and squarely right to the artwork’s true edges with zero desk, tape, or wall clutter',
    distractors: [
      'Uncropped to include paint palettes, painter’s tape, and studio shoes for authentic atmosphere',
      'Cropped tightly inside the artwork removing 20% of the outer composition arbitrarily',
      'Surrounded by a decorative digital gold picture frame clipart border',
    ],
    rationale: 'Clean edge-to-edge cropping presents the entire intended 2-D composition—including deliberate paper margins if part of the piece—without distracting studio clutter or artificial digital frames.',
    wrongReasons: [
      'visible desks, tape, and shoes distract readers and undermine professional presentation craft.',
      'slicing off 20% of the artwork alters carefully planned framing and balance.',
      'artificial clipart frames add cheesy visual noise that obscures true studio edges.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When editing a digital photograph of a physical mixed-media artwork prior to upload, what is the ethical and technical boundary for photo adjustments?',
    answer: 'Correct minor crop, white balance, and contrast only so the screen image matches the real physical artwork faithfully',
    distractors: [
      'Digitally paint in new textures and erase sloppy brush slips that still exist on the physical piece',
      'Crank saturation to +100% so muted gouache glows like artificial neon plastic',
      'Never adjust white balance or crop out cluttered tabletop backgrounds',
    ],
    rationale: 'Documentation editing aims for faithful accuracy: restoring true lens-straight edges, neutral whites, and natural contrast so evaluators see what the real artwork genuinely looks like in natural gallery light.',
    wrongReasons: [
      'falsifying physical craft digitally misrepresents physical work unless the piece is explicitly a hybrid digital-physical artwork.',
      'extreme saturation distortion falsifies careful studio color harmonies.',
      'clean cropping and accurate white balance are standard, expected documentation craft.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student uploads a 320×240-pixel tiny thumbnail screenshot of their detailed typographic poster to the AP portfolio portal instead of exporting a full crisp sRGB JPEG at recommended pixel dimensions. What immediate harm occurs during scoring?',
    answer: 'Severe pixel blur obscures kerning, texture, and subtle value craft when readers view it full-screen',
    distractors: [
      'The portal automatically upscales 320-pixel thumbnails into crystal-clear 4K prints',
      'Low-resolution blurry files earn extra credit for minimalist digital restraint',
      'Readers view portfolio slides strictly at 1-inch stamp size so resolution never matters',
    ],
    rationale: 'Evaluators inspect uploaded images full-screen on large high-resolution monitors; exporting crisp native sRGB JPEGs meeting College Board recommended pixel/file-size guidelines preserves every subtle mark and typographic detail.',
    wrongReasons: [
      'upscaling tiny thumbnails stretches blocky pixels without restoring real fine craft.',
      'accidental low-resolution pixelation weakens technical presentation rather than showing restraint.',
      'portfolio reading screens display full-size high-detail views where blurriness is immediately noticeable.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Before pressing final submit in the AP digital portfolio portal, what final three-part pre-flight audit prevents the most common avoidable submission mistakes?',
    answer: 'Verify 15+5 images load crisp and upright, confirm <= 1,200-char text matches slides, and audit citations',
    distractors: [
      'Delete all process slides at the last minute and replace citations with blank spaces',
      'Skip previewing uploaded slides because file uploads never rotate sideways accidentally',
      'Rewrite the entire guiding question to an unrelated topic without checking the fifteen images',
    ],
    rationale: 'Previewing every uploaded slide in the portal catches sideways phone rotations, accidental duplicate uploads, cut-off character counts, or swapped dimensions while there is still time to fix them cleanly.',
    wrongReasons: [
      'deleting process slides and citations strips essential visual and technical evidence.',
      'mobile camera EXIF metadata frequently causes unintended 90-degree rotations unless previewed directly.',
      'changing the guiding question away from the submitted images breaks inquiry-to-visual coherence.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is a flatbed scanner (at 300–600 PPI) often superior to a handheld phone camera for documenting flat physical 2-D works smaller than 11×17 inches?',
    answer: 'Scanners guarantee perfectly parallel geometry, uniform shadow-free light, and razor-sharp focus',
    distractors: [
      'Scanners automatically invent missing color harmonies not painted on the paper',
      'Scanners work only for wet oil paintings and cannot scan dry paper collages',
      'Scanners add artistic trapezoidal keystoning to flat geometric designs',
    ],
    rationale: 'For dry, flat works that fit the scanner bed (prints, drawings, flat collages, zine pages), high-resolution flatbed scanning eliminates hand-shake blur, keystoning, and uneven room light in one clean pass.',
    wrongReasons: [
      'scanners reproduce existing colors faithfully rather than inventing new color palettes.',
      'wet oil paintings should never touch scanner glass; scanners excel specifically on dry flat paper works.',
      'flatbed scanning keeps edges strictly parallel, completely avoiding trapezoidal keystoning.',
    ],
  },
];

module.exports = { AP2D_ITEMS_U5 };

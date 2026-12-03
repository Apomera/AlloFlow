#!/usr/bin/env node
'use strict';

// Wave 12 Finale deepening: 40 original text-accessible AP 3-D Art and Design items
// Unit 4 (Structure, Surface & Safety):       +20 items [4.1..4.5: +4 each] -> 60 total (12/topic)
// Unit 5 (Revision & 3-D Selected Works):     +20 items [5.1..5.5: +4 each] -> 60 total (12/topic)

const ART_3D_ITEMS_WAVE12_B = [
  // ===================== UNIT 4 (+20 items: 4 per topic 4.1-4.5) =====================
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A wooden cantilever sculpture projects a 4 kg oak beam 30 cm past its fulcrum. How heavy a stone counterweight placed 12 cm on the opposite side is needed for exact rotational equilibrium?',
    answer: '10 kg counterweight (since 4 kg × 30 cm = 120 kg·cm = 10 kg × 12 cm)',
    distractors: [
      '4 kg counterweight (matching mass without accounting for shorter lever distance)',
      '1.6 kg counterweight (dividing 4 × 12 by 30 instead of balancing torque)',
      '18 kg counterweight (adding the beam weight and lever lengths directly)',
    ],
    rationale: 'Rotational equilibrium requires equal opposing torques (m₁d₁ = m₂d₂): 4 kg × 30 cm = 120 kg·cm, so at 12 cm the counterweight must weigh 120 ÷ 12 = 10 kg to prevent the cantilever from tipping.',
    wrongReasons: [
      'At a shorter 12 cm lever arm, 4 kg produces only 48 kg·cm of restoring torque—far below the 120 kg·cm tipping torque.',
      '1.6 kg at 12 cm generates only 19.2 kg·cm, causing immediate collapse of the cantilevered beam.',
      '18 kg at 12 cm creates 216 kg·cm, over-balancing the pivot rather than matching the 120 kg·cm moment.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student suspends a 6 kg welded sculpture from ceiling hardware rated at 24 kg breaking strength. What is the structural safety factor, and is a 4:1 factor appropriate for overhead rigging?',
    answer: 'Safety factor = 4.0 (24 ÷ 6), providing conservative margin for dynamic overhead loads',
    distractors: [
      'Safety factor = 0.25 (6 ÷ 24), meaning the hardware fails immediately under static load',
      'Safety factor = 18 (24 − 6), showing subtraction measures rigging capacity',
      'Safety factor = 1.0, because hardware should always operate right at its snapping limit',
    ],
    rationale: 'Safety factor = rated capacity ÷ actual load (24 kg ÷ 6 kg = 4.0); overhead museum and school installations rely on high safety factors (4:1 to 5:1+) to absorb sway, vibration, and fastener fatigue.',
    wrongReasons: [
      'Dividing load by capacity (6 ÷ 24 = 0.25) inverts the safety-factor formula and reverses the meaning of margin.',
      'Safety factor is a dimensionless ratio (capacity ÷ load), never the arithmetic difference between two weights.',
      'Operating overhead rigging at a 1.0 factor leaves zero margin against jolts, airflow sway, or hardware wear.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is a tall slender bronze figure mounted on a broad, heavy steel plinth far more stable than the same figure resting on narrow tiptoes without a base?',
    answer: 'Lowers the combined center of gravity and widens the supporting footprint against tipping',
    distractors: [
      'Raises the center of gravity above the figure\'s head to cancel lateral bumps',
      'Eliminates gravity acting on the upper torso once steel touches the floor',
      'Makes the sculpture lighter so minor air drafts slide it across the gallery',
    ],
    rationale: 'A sculpture stays upright as long as a vertical plumb line from its center of gravity stays inside its base footprint; a heavy wide plinth both pulls the center of gravity lower and broadens the stable base.',
    wrongReasons: [
      'Raising the center of gravity makes a tall sculpture top-heavy and much easier to knock over.',
      'Gravity still acts on the entire figure; stability comes from widening the base and lowering mass distribution.',
      'Adding a dense steel plinth increases anchoring weight to resist sliding rather than making the work lighter.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why do architectural domes, arches, and thin ribbed ceramic shells carry heavy loads efficiently compared to flat unreinforced clay slabs spanning the same distance?',
    answer: 'Curved geometry channels weight into compression along ribs rather than weak bending tension',
    distractors: [
      'Fired stoneware excels under extreme tensile stretching across flat unsupported spans',
      'Flat thin slabs automatically resist sagging better than curved arches in kilns',
      'Ribbed shells carry zero gravitational weight once kiln firing finishes',
    ],
    rationale: 'Ceramic, stone, and concrete are vastly stronger in compression than in tension; curving a span into an arch or adding structural ribs redirects vertical load into compression, preventing mid-span sag and cracking.',
    wrongReasons: [
      'Stoneware and masonry are brittle under bending tension, which is why flat unreinforced spans sag and crack.',
      'During high-fire softening (pyroplastic deformation), flat horizontal clay slabs slump far more readily than arched shells.',
      'Every physical structure carries its own dead load; curved geometry simply routes that weight into compression.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does "burnishing" leather-hard earthenware clay with a smooth river stone transform the vessel\'s surface before firing?',
    answer: 'Aligns flat clay platelets tightly to produce a warm satin sheen without liquid glaze',
    distractors: [
      'Scratches deep rough grooves across the wall to trap dark pooling glaze',
      'Melts silica into thick transparent glass strictly through cold hand friction',
      'Turns unfired earthenware waterproof enough to boil soup without kiln firing',
    ],
    rationale: 'Rubbing leather-hard clay (often coated in fine terra sigillata slip) with a smooth stone compacts microscopic clay platelets parallel to the surface, creating a lustrous satin finish visible after low firing.',
    wrongReasons: [
      'Burnishing compresses and polishes the surface smooth rather than carving rough incised grooves.',
      'Hand friction aligns platelets mechanically; actual glass formation requires high-temperature kiln vitrification.',
      'Burnished greenware remains unfired clay and will dissolve in water unless hardened in a kiln.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'On a cast bronze bust, how does applying a dark liver-of-sulfur patina and selectively buffing the high ridges with wax enhance three-dimensional legibility?',
    answer: 'Deepens recessed shadows while brightening raised planes to amplify carved volume',
    distractors: [
      'Flattens every facial contour into a uniform matte silhouette lacking depth',
      'Corrodes the entire bronze wall through to hollow dust within one afternoon',
      'Prevents raking gallery lighting from reflecting off any raised bronze edges',
    ],
    rationale: 'Chemical patination paired with selective burnishing and protective microcrystalline wax creates tonal separation between dark hollows and warm gleaming highlights, sharpening sculptural modeling from afar.',
    wrongReasons: [
      'Contrasting dark recesses against buffed bright ridges intensifies three-dimensional volume rather than flattening it.',
      'Controlled surface patination forms a thin decorative oxide layer sealed with wax, not deep structural corrosion.',
      'Buffed metallic highlights actively catch directional gallery light to clarify facial planes.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student contrasts a mirror-polished stainless-steel interior hollow against a rough, charred cedar exterior ("shou sugi ban") on one vessel. What optical effect does this surface pairing create?',
    answer: 'Draws ambient light into the interior void while anchoring the exterior in matte shadow',
    distractors: [
      'Eliminates tactile contrast so both surfaces reflect identical specular glare',
      'Weakens cedar wood by leaving wet charcoal unsealed and crumbling off',
      'Prevents viewers from distinguishing interior cavity space from exterior mass',
    ],
    rationale: 'Juxtaposing light-absorbing matte charred timber against specular mirror-finished steel dramatizes the threshold between outer mass and inner luminous void, amplifying spatial depth.',
    wrongReasons: [
      'Matte charred wood diffuses light softly while polished steel produces crisp mirror reflections—maximizing contrast.',
      'Traditional shou sugi ban brushing and oiling actually seals and stabilizes charred cedar against rot and flaking.',
      'Sharp value and sheen contrast makes the boundary between outer shell and interior cavity unmistakably legible.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why might a sculptor deliberately choose a dry, stony matte crawl glaze over a glossy transparent glaze on an architectural clay form inspired by desert erosion?',
    answer: 'Tactile surface dryness and fissured texture echo geological weathering conceptually',
    distractors: [
      'Glossy glazes cannot be fired above Cone 06 in electric studio kilns',
      'Dry matte glazes guarantee food-safe watertight interiors for drinking vessels',
      'Surface finish has zero impact on how viewers interpret sculptural ideas',
    ],
    rationale: 'In AP 3-D, surface finish is never arbitrary decoration: a parched, fissured crawl glaze reinforces themes of aridity and erosion far more coherently than a slick commercial gloss.',
    wrongReasons: [
      'Glossy glazes fire cleanly across low-fire, mid-fire (Cone 6), and high-fire (Cone 10) stoneware ranges.',
      'Fissured crawl glazes are sculptural surfaces unsuitable for food contact because crevices trap bacteria and moisture.',
      'Texture, sheen, and patina actively shape emotional tone and conceptual reading in every 3-D work.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why do CDC/NIOSH studio safety standards mandate wet mopping and sponging—rather than dry sweeping—when cleaning dry clay dust and glaze powders in a ceramics studio?',
    answer: 'Dry sweeping launches respirable crystalline silica into the air, risking chronic lung disease',
    distractors: [
      'Wet sponging dissolves ceramic tabletops faster than dry nylon broom bristles',
      'Clay dust is completely harmless once swept vigorously into open classroom air',
      'Dry sweeping is preferred because fine silica settles harmlessly within two seconds',
    ],
    rationale: 'Dry clay and glaze materials contain crystalline silica; dry sweeping suspends invisible respirable particles in air for hours (silicosis hazard), whereas wet sponging and HEPA vacuuming capture dust safely.',
    wrongReasons: [
      'Damp sponges clean studio benches safely without damaging work surfaces.',
      'Inhaling respirable silica dust over time poses serious irreversible respiratory risks (silicosis).',
      'Microscopic respirable silica stays airborne for hours after dry sweeping rather than settling immediately.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why must studio artists NEVER pour liquid plaster of Paris down a sink drain, even when diluted with running tap water?',
    answer: 'Plaster hardens chemically underwater via hydration and permanently clogs plumbing pipes',
    distractors: [
      'Tap water neutralizes plaster instantly so it evaporates harmlessly as steam',
      'Plaster only sets when completely dry in an oven above 500°C',
      'Running hot water dissolves cured gypsum rock back into clear drinking water',
    ],
    rationale: 'Plaster cures by an exothermic chemical reaction with water (not by drying); pouring slurry down drains causes it to solidify right inside traps and sewer lines, requiring a settling bucket and solid trash disposal.',
    wrongReasons: [
      'Mixing plaster with water triggers hydration hardening rather than harmless evaporation.',
      'Plaster cures at room temperature through water hydration—and actually breaks down if heated too high.',
      'Once hydrated into gypsum stone, plaster will not redissolve in hot tap water.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When pouring two-part polyester or epoxy casting resin, which combined PPE and engineering control protects the sculptor most reliably?',
    answer: 'Active exhaust ventilation, organic-vapor respirator, nitrile gloves, and splash goggles',
    distractors: [
      'A thin paper dust mask inside a sealed windowless closet with bare hands',
      'Cotton cloth gloves that soak resin directly onto skin for prolonged contact',
      'Relying strictly on open fragrance candles to mask resin fumes indoors',
    ],
    rationale: 'Uncured casting resins release volatile fumes and act as potent skin sensitizers; active exhaust ventilation, splash eye protection, chemical-resistant nitrile gloves, and proper SDS review prevent injury.',
    wrongReasons: [
      'Simple particulate dust masks do not filter organic chemical vapors, and bare skin risks severe epoxy sensitization.',
      'Absorbent cotton gloves hold liquid resin directly against skin, worsening chemical exposure.',
      'Scented candles do not remove hazardous vapors and introduce a dangerous open-flame ignition risk.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'What thermal hazard occurs if a student pours a deep 10 cm single batch of fast-cure casting resin meant only for 1 cm thin pours?',
    answer: 'Runaway exothermic heat buildup can crack, yellow, smoke, or warp the mold and cast',
    distractors: [
      'Thick resin pours stay permanently liquid because mass prevents chemical curing',
      'Deep fast-cure batches freeze into solid ice crystals below 0°C',
      'Pouring ten times deeper reduces curing heat to zero inside the mold cavity',
    ],
    rationale: 'Resin curing is exothermic; thick masses trap heat faster than it dissipates, accelerating reaction speed into thermal runaway (cracking, bubbling, scorching)—requiring deep-pour resin or staged thin layers.',
    wrongReasons: [
      'Larger resin volume accelerates curing heat rather than preventing polymerization.',
      'Polymerization releases intense heat rather than absorbing heat or freezing.',
      'Increasing pour depth dramatically amplifies peak core temperature instead of lowering it.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'When photographing a dark iron-glazed ceramic sculpture for AP 3-D submission, why does a smooth seamless mid-gray or soft white sweep outperform a cluttered workshop shelf?',
    answer: 'Isolates the dark sculptural silhouette cleanly so contours and voids read effortlessly',
    distractors: [
      'Blends the dark pottery into visual clutter so edges disappear from view',
      'Forces the camera to blur the sculpture while keeping background tools sharp',
      'Adds distracting bright posters that compete with the sculpture\'s glaze patina',
    ],
    rationale: 'A curved seamless sweep eliminates harsh horizon lines and background clutter while giving a dark sculpture clear figure-ground contrast so readers immediately appreciate silhouette, voids, and surface craft.',
    wrongReasons: [
      'Cluttered shelves disguise sculptural edges; a neutral seamless backdrop does the opposite by clarifying form.',
      'A clean studio sweep keeps focus squarely on the artwork rather than distracting background tools.',
      'Neutral backdrops avoid competing colors so the true glaze patina and lighting gradient stand out.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why should a student step back and shoot a 3-D sculpture with a moderate focal length (e.g., 50–85 mm equivalent) rather than holding a wide-angle phone lens 15 cm away?',
    answer: 'Prevents barrel distortion that exaggerates foreground protrusions and warps true proportions',
    distractors: [
      'Wide-angle close-ups always flatten three-dimensional curves into accurate blueprints',
      'Stepping back forces the sculptor to omit physical dimensions from portfolio forms',
      'Moderate lenses erase all cast shadows and turn ceramics completely monochrome',
    ],
    rationale: 'Shooting too close with a wide-angle lens foreshortens and inflates protruding parts (noses, spouts, cantilevers); stepping back with a normal-to-short-telephoto lens records truthful sculptural proportions.',
    wrongReasons: [
      'Close wide-angle lenses introduce severe perspective distortion rather than orthographic blueprint accuracy.',
      'Camera focal length does not alter required H × W × D metadata entries.',
      'Moderate lenses preserve truthful color and natural studio shadow modeling without flattening form.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How can a sculptor photograph a transparent blown-glass or clear cast-acrylic sculpture so its edges and interior refractions remain visible?',
    answer: 'Use dark-field or edge-rim lighting against a clean gradient to trace glass contours',
    distractors: [
      'Blast direct frontal flash straight into the clear glass to wash out reflections',
      'Spray opaque primer across the finished glass solely for photography day',
      'Place the transparent piece in front of a busy patterned curtain in sunlight',
    ],
    rationale: 'Clear glass and acrylic read through light refraction at their rims; placing dark cards or edge-lit gradients behind the piece traces crisp luminous contours without ugly frontal flash glare.',
    wrongReasons: [
      'Direct frontal flash creates harsh white hot spots and flattens translucent interior depth.',
      'Coating finished transparent glass with opaque paint destroys the artwork\'s actual optical medium.',
      'Busy patterned curtains bleed visually through transparent glass and obscure sculptural contours.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'For a 3-D Selected Work that requires two digital views, which pair of photographs gives portfolio readers the richest spatial understanding?',
    answer: 'A primary three-quarter view paired with an opposite-side or structural detail view',
    distractors: [
      'Two copies of the exact same JPEG file cropped one millimeter differently',
      'One dark underexposed photo paired with a blurry smartphone screenshot of text',
      'One view of the sculpture paired with a photo of the student\'s empty backpack',
    ],
    rationale: 'Each AP 3-D Selected Work gets two dedicated image slots specifically so readers can verify three-dimensionality—pairing an overall three-quarter view with an alternate angle or revealing detail of craft.',
    wrongReasons: [
      'Nearly identical crops waste the second view slot and leave the sculpture\'s back and depth unseen.',
      'Underexposed or blurry shots conceal craftsmanship and violate clear visual documentation standards.',
      'Both slots must document the submitted artwork itself rather than unrelated personal belongings.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Under AP Art and Design originality policy, why is downloading a pre-made 3-D STL character mesh from an online repository and 3-D printing it unchanged unacceptable?',
    answer: 'It reproduces another creator\'s sculptural form without original student design or transformation',
    distractors: [
      'All 3-D printing technology is strictly prohibited across AP 3-D portfolios',
      'Digital fabrication requires using only handmade wooden gears without electricity',
      'Online STL files automatically violate physical weight limits on pedestals',
    ],
    rationale: 'AP 3-D welcomes 3-D printing when the student authors the 3-D digital model, tests structural prints, and finishes or integrates forms originally; printing someone else\'s downloaded mesh is plagiarism.',
    wrongReasons: [
      'Student-designed CAD models and 3-D-printed forms are completely eligible when genuinely authored by the student.',
      'Digital fabrication tools are valid contemporary 3-D processes alongside hand carving, casting, and ceramics.',
      'The objection is intellectual-property plagiarism and lack of student authorship, not pedestal weight.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student takes a photograph of an old barn from a local public road, studies its roof truss geometry, and fabricates an abstract wire-and-wood hanging sculpture. Why does this respect attribution and originality boundaries?',
    answer: 'Uses original personal observation and transforms architectural geometry into a new 3-D voice',
    distractors: [
      'Copies a protected contemporary sculptor\'s museum installation verbatim',
      'Claims the historic barn structure as a ready-made unmodified gallery piece',
      'Relies on AI-generated 3-D renders submitted as handmade wood joinery',
    ],
    rationale: 'Drawing inspiration from firsthand structural observation and translating truss mechanics into original abstract sculpture exemplifies authentic artistic voice and ethical visual research.',
    wrongReasons: [
      'Translating vernacular roof trusses from firsthand study does not copy another sculptor\'s copyrighted installation.',
      'The student physically fabricates an original wire-and-wood interpretation rather than claiming an existing building.',
      'The sculpture is built physically from wood and wire rather than fabricated through deceptive AI rendering.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why is submitting an AI-generated 3-D rendering as evidence of completed sculptural fabrication prohibited in AP 3-D Art and Design?',
    answer: 'AP policy forbids AI-generated imagery and requires authentic student-authored physical making',
    distractors: [
      'AI software cannot render gray studio pedestals with neutral lighting',
      'Students are forbidden from using digital cameras to photograph real sculptures',
      'Written evidence replaces all physical sculptures in the digital submission portal',
    ],
    rationale: 'College Board AP Art and Design policies explicitly ban AI-generated images and require every portfolio work to reflect the student\'s own authentic ideas, fabrication, and documented studio process.',
    wrongReasons: [
      'The prohibition rests on academic integrity and genuine student authorship, not software rendering limits.',
      'Digital photography of real student-built sculptures is the standard submission method for AP 3-D.',
      'Physical three-dimensional artworks documented visually remain the core basis of portfolio evaluation.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student incorporates a mass-produced plastic mannequin head into a mixed-media sculpture. What distinguishes transformative sculptural appropriation from unoriginal commercial reliance?',
    answer: 'Substantially alters, integrates, or conceptually subverts the commercial object into a new 3-D form',
    distractors: [
      'Sets the untouched store-bought mannequin on a table with a single ribbon tied around it',
      'Claims the student hand-carved the factory-molded plastic head from raw marble',
      'Hides the commercial origin while copying another living artist\'s exact mannequin piece',
    ],
    rationale: 'Ready-made or commercial components are valid only when substantially transformed—re-carved, cast, embedded in new spatial structure, and conceptually reinvented—with transparent material listing.',
    wrongReasons: [
      'Minimal decoration on an unaltered factory mannequin leaves the commercial form dominant over student craft.',
      'Falsifying materials violates honest metadata reporting; found components should be listed transparently.',
      'Copying another living artist\'s ready-made concept violates originality guidelines regardless of medium.',
    ],
  },

  // ===================== UNIT 5 (+20 items: 4 per topic 5.1-5.5) =====================
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How are images structured and weighted in the AP 3-D Art and Design Selected Works section compared with AP 2-D and Drawing?',
    answer: '5 realized 3-D works × 2 views each = 10 digital images, accounting for 40% of the score',
    distractors: [
      '5 physical sculptures mailed in wooden crates directly to scoring tables',
      '5 single-angle flat images totaling 5 slides and accounting for 80% of the score',
      '15 process sketches totaling 60% of the score with zero finished sculptures',
    ],
    rationale: 'Unlike 2-D and Drawing (which submit 5 physical works or 5 single images), AP 3-D Selected Works submits 10 digital images (2 complementary views of each of 5 works) worth 40% of the total portfolio score.',
    wrongReasons: [
      'AP 3-D Selected Works is submitted digitally via 10 photographs (2 views per work), never mailed as physical crates.',
      'Each of the 5 3-D works receives two views (10 images total), and Selected Works carries 40% weight, not 80%.',
      '15 images at 60% weight describes the Sustained Investigation section, not Selected Works.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'May a student include one or two of their strongest resolved sculptures from their Sustained Investigation inside their 5 Selected Works?',
    answer: 'Yes—overlapping top resolved works is permitted when they best showcase 3-D synthesis and craft',
    distractors: [
      'No—AP rules strictly ban any sculpture in Sustained Investigation from Selected Works',
      'Yes, provided the student submits only one view instead of the required two views',
      'No—Selected Works must consist solely of unfinished first-month classroom exercises',
    ],
    rationale: 'Selected Works showcases the student\'s five strongest demonstrations of 3-D design synthesis and craftsmanship; works MAY come from the Sustained Investigation or stand independently, each with two clear views.',
    wrongReasons: [
      'AP Art and Design explicitly allows works from Sustained Investigation to appear in Selected Works when strongest.',
      'Every AP 3-D Selected Work requires two digital views (10 images across 5 works), even if also in Sustained Investigation.',
      'Selected Works should highlight the student\'s most accomplished resolved craftsmanship, not rough early exercises.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When selecting 5 pieces for 3-D Selected Works, what curatorial mistake weakens the overall 40% section most frequently?',
    answer: 'Including one rushed, structurally flimsy piece just to add medium variety over strong craft',
    distractors: [
      'Choosing five impeccably crafted ceramic and metal works that showcase consistent mastery',
      'Pairing an overall three-quarter view with a crisp alternate-angle view for each work',
      'Writing accurate H × W × D dimensions and concise materials for every piece',
    ],
    rationale: 'Readers score Selected Works holistically on 3-D design skills and material-process-idea synthesis; five consistently rigorous works outperform four strong works dragged down by one flimsy filler piece.',
    wrongReasons: [
      'Consistent high craftsmanship across one or two deep media scores far stronger than uneven medium sampling.',
      'Complementary two-view photography is best practice for revealing true spatial form across all 5 works.',
      'Accurate three-dimensional measurements and clear material notes strengthen reader comprehension.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student submits 5 Selected Works spanning stoneware ceramics, bentwood furniture, and cast bronze. What unifies these diverse works so the section still reads with high artistic authority?',
    answer: 'Consistently resolved volume, structural craft, and intentional surface across all five',
    distractors: [
      'Painting all five sculptures identical neon green to hide different media',
      'Using the exact same 10 cm cube dimensions for furniture, pottery, and bronze',
      'Omitting process notes so readers guess how each diverse sculpture was fabricated',
    ],
    rationale: 'Unlike Sustained Investigation, Selected Works does NOT require one shared theme; instead, uniform mastery of 3-D spatial design, craft, and material-idea synthesis gives diverse pieces commanding authority.',
    wrongReasons: [
      'Uniform neon paint masks genuine material mastery in stoneware, bentwood, and bronze.',
      'Furniture, vessels, and bronze sculpture naturally employ varied scales suited to their forms and functions.',
      'Clear concise materials, processes, and ideas commentary helps readers recognize intentional technical synthesis.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What does "synthesis of materials, processes, and ideas" mean when evaluating an AP 3-D sculpture?',
    answer: 'Physical medium, fabrication method, and spatial concept reinforce one another seamlessly',
    distractors: [
      'The artist uses at least ten unrelated materials glued onto one board',
      'The written caption invents a deep concept completely absent from the physical form',
      'The sculpture relies strictly on store-bought kits assembled from printed instructions',
    ],
    rationale: 'True synthesis happens when material behavior and making process embody the concept directly—such as tensioned rusted wire binding fractured cast plaster to express urban decay and repair.',
    wrongReasons: [
      'Piling up ten unrelated materials without conceptual necessity creates clutter rather than coherent synthesis.',
      'Readers evaluate visual evidence in the sculpture itself; verbal claims cannot rescue disconnected craft.',
      'Pre-packaged commercial kits lack authentic artistic inquiry and original process-idea synthesis.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Compare two sculptures exploring "fragility": Work A is a clunky solid plaster lump painted with the word "FRAGILE"; Work B is an eggshell-thin pierced porcelain cage resting on delicate needle points. Why does Work B show stronger 3-D synthesis?',
    answer: 'Work B embodies fragility directly through material thinness, void, and delicate balance',
    distractors: [
      'Work A communicates fragility better because painted letters replace sculptural craft',
      'Work B avoids spatial risk by making walls as thick and heavy as possible',
      'Work A scores higher because literal text labels are preferred over physical form',
    ],
    rationale: 'Work B lets material choice (translucent porcelain), process (piercing and high-firing thin walls), and spatial poise (balancing on points) physically enact fragility instead of relying on literal text.',
    wrongReasons: [
      'Painting explanatory words onto a heavy lump substitutes 2-D signage for genuine 3-D visual synthesis.',
      'Work B specifically embraces delicate thin walls and precarious balance rather than thick solid bulk.',
      'AP 3-D rewards expressive spatial form and material intelligence far above literal painted labels.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student carving an abstract driftwood torso leaves rough natural weathered bark on the back while sanding and oiling the carved concave interior smooth. How does this craft decision serve synthesis?',
    answer: 'Contrasts untouched natural history outside against intimate human intervention within',
    distractors: [
      'Proves the student ran out of sandpaper halfway through finishing the sculpture',
      'Prevents anyone from recognizing that the sculpture was carved from wood',
      'Eliminates all contrast between exterior volume and recessed negative space',
    ],
    rationale: 'Selective surface refinement—pairing raw weathered exterior grain with luminous, hand-burnished interior hollows—turns craft contrast itself into a rich conceptual dialogue between nature and sculptor.',
    wrongReasons: [
      'When transitions are crisp and intentional, raw-vs-polished contrast reads as sophisticated craft rather than neglect.',
      'Retaining natural bark and oiled grain celebrates the authentic wood medium unmistakably.',
      'Contrasting rough exterior against smooth concave interior heightens spatial separation between mass and void.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How can a sculptor verify during studio work that a complex metal-and-glass assemblage achieves visual craft from ALL viewing angles ("360-degree resolution")?',
    answer: 'Place the work on a banding wheel, rotate slowly in 45° increments, and resolve weak rear views',
    distractors: [
      'Leave messy welds and dangling wires hidden strictly on the back side',
      'Photograph only the prettiest front angle and never rotate the sculpture',
      'Attach heavy mirrors behind the piece so viewers cannot inspect its rear joints',
    ],
    rationale: 'True 3-D mastery resolves the sculpture in the round; rotating on a turntable or banding wheel exposes flat backs, sloppy rear joints, or awkward profiles early enough to refine every angle cleanly.',
    wrongReasons: [
      'Messy rear welds undermine 3-D integrity and quickly show up in required two-view portfolio photography.',
      'Ignoring alternate angles treats a three-dimensional form like a flat front-only relief.',
      'Hiding unresolved rear structure with mirrors evades structural craft rather than solving it.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What key spatial distinction separates an AP 3-D Art and Design portfolio submission from an AP 2-D Art and Design submission?',
    answer: 'AP 3-D focuses on actual physical depth, mass, void, and space across H × W × D',
    distractors: [
      'AP 3-D focuses strictly on painted illusion of depth on flat canvas sheets',
      'AP 2-D requires welding heavy steel armatures and kiln-firing stoneware clay',
      'AP 3-D forbids using color, texture, rhythm, or balance in sculptural works',
    ],
    rationale: 'While AP 2-D organizes elements across a flat plane (even when creating optical depth illusions), AP 3-D engages actual physical three-dimensional space—height, width, depth, volume, void, and real light.',
    wrongReasons: [
      'Creating optical illusion of depth on a flat plane belongs to AP 2-D or Drawing rather than physical 3-D design.',
      'Welded steel and stoneware ceramics are quintessential 3-D sculptural media rather than 2-D flat design.',
      'Color, texture, rhythm, and balance are vital 3-D design principles operating across physical surfaces and space.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student submits a thin paper collage whose layered cutouts rise only 2 millimeters off a flat matte board. Why would portfolio readers question its placement in AP 3-D?',
    answer: 'Lacks substantial three-dimensional depth, spatial projection, or volumetric engagement',
    distractors: [
      'Paper is strictly forbidden as a medium in AP 3-D architectural or sculptural work',
      'AP 3-D pieces must weigh at least 50 kilograms to qualify as sculptural',
      'Collage artists are barred from using neutral gray photographic backgrounds',
    ],
    rationale: 'Paper IS a wonderful 3-D medium when folded, scored, cast as pulp, or built into deep spatial forms; however, a 2 mm flat collage functions as 2-D design rather than engaging actual sculptural space.',
    wrongReasons: [
      'Folded paper engineering, origami architecture, and cast paper pulp are celebrated 3-D sculptural media.',
      'Lightweight paper, wire, and fiber works qualify fully in AP 3-D whenever they activate genuine three-dimensional space.',
      'Neutral photographic backdrops are standard across AP portfolios; the issue here is insufficient physical depth.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'On the AP 3-D Sustained Investigation rubric, what separates "advanced" synthesis of materials, processes, and ideas from "moderate" alignment?',
    answer: 'Visual evidence shows deep, unmistakable fusion of medium, technique, and spatial inquiry across works',
    distractors: [
      'Written text alone claims deep synthesis while visual craftsmanship stays rough and disconnected',
      'Every piece repeats one safe classroom assignment without revision or personal inquiry',
      'The student uses expensive imported bronze without connecting bronze to the concept',
    ],
    rationale: 'Top rubric bands require compelling VISUAL evidence—readers must see right in the sculptures how thoughtful material choices, skilled fabrication, and iterative risk-taking embody the student\'s spatial inquiry.',
    wrongReasons: [
      'Strong written claims cannot override weak, disconnected, or unresolved visual evidence in the submitted sculptures.',
      'Repeating safe teacher-led exercises without personal experimentation caps scores in lower rubric tiers.',
      'Expensive materials add zero rubric credit unless conceptually and technically integrated into the inquiry.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why is an AP 3-D portfolio evaluated holistically across all 15 Sustained Investigation images rather than grading each image in isolation like a math quiz?',
    answer: 'Holistic reading captures cumulative growth, risk-taking, and conceptual evolution over time',
    distractors: [
      'Readers skip twelve of the fifteen slides and look only at Image 15',
      'Holistic review means individual craftsmanship and lighting quality no longer matter',
      'Early process slides are averaged downward as penalties for showing rough tests',
    ],
    rationale: 'Holistic rubric assessment evaluates the entire body of work together—weighing how inquiry deepens, how early experiments inform later structural leaps, and how craft matures across the sequence.',
    wrongReasons: [
      'Readers carefully review every submitted image and written note across the entire Sustained Investigation.',
      'High craftsmanship and clear photography remain critical across every resolved work in the portfolio.',
      'Early process tests and maquettes actually strengthen the Practice, Experimentation, and Revision row.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'During a mid-year 3-D peer critique, which feedback comment offers the most actionable sculptural guidance?',
    answer: '"The rear cantilevered fin feels heavy; piercing a void could echo the front rhythm"',
    distractors: [
      '"I really like your sculpture a lot because it looks super neat and cool"',
      '"You should throw this away and switch to flat watercolor landscapes tomorrow"',
      '"Wood is boring—I personally hate brown colors so paint it bright pink"',
    ],
    rationale: 'Constructive studio critique diagnoses specific spatial, structural, or surface relationships (heavy rear fin vs. front rhythm) and proposes testable 3-D revisions while respecting the artist\'s own inquiry.',
    wrongReasons: [
      'Vague praise ("neat and cool") identifies no concrete spatial strengths or actionable opportunities for revision.',
      'Dismissing the sculpture wholesale without structural diagnosis undermines iterative problem-solving.',
      'Imposing arbitrary personal color preferences ignores the artist\'s guiding question and material intent.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'After a critique notes that a tall plaster tower looks static and box-like from side views, which studio revision best transforms its spatial dynamism?',
    answer: 'Carve spiraling diagonal planes and asymmetric pierced apertures connecting adjacent faces',
    distractors: [
      'Leave the rigid box untouched and rename the piece "Dynamic Spiral Tower"',
      'Rotate the studio lamp slightly while refusing to carve or alter the plaster',
      'Sand one millimeter off the flat top while keeping all four walls blank',
    ],
    rationale: 'Genuine sculptural revision alters physical three-dimensional form—introducing diagonal planar shifts and interconnected voids that pull viewers smoothly around all four faces of the tower.',
    wrongReasons: [
      'Renaming a static box does not create real spatial movement or three-dimensional visual evidence.',
      'Changing lamp angle alone cannot substitute for resolving weak sculptural geometry.',
      'Sanding one millimeter off a flat top leaves the monotonous box walls essentially unchanged.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why is taking calculated "structural or material risk" prized in upper-tier AP 3-D portfolios when paired with documented follow-through?',
    answer: 'Pushes beyond predictable formulas to uncover authentic spatial discoveries and craft growth',
    distractors: [
      'Rewards dangerous studio shortcuts such as skipping goggles or kiln ventilation',
      'Means submitting broken, half-glued debris with zero follow-up revision',
      'Guarantees top marks even when none of the experiments connect to the guiding question',
    ],
    rationale: 'Artistic risk-taking—like testing dramatic overhangs, combining contrasting media, or scaling up hollow thin walls—drives genuine innovation when backed by safe studio habits and disciplined revision.',
    wrongReasons: [
      'Creative risk never excuses unsafe studio behavior; NIOSH respiratory, eye, and tool safety are non-negotiable.',
      'Productive experimentation follows setbacks with informed structural redesigns rather than stopping at broken debris.',
      'Experiments earn strongest credit when clearly driven by and illuminating the student\'s guiding inquiry.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A student notices their fired stoneware vessel warped slightly oval in a Cone 6 kiln. Rather than immediately discarding it, what studio critique question leads to the richest learning?',
    answer: '"Did uneven wall thickness or rapid drying trigger memory warp, and how can I test a stronger rim?"',
    distractors: [
      '"Which classmate can I blame so I never have to inspect my clay wall thickness?"',
      '"Can I photoshop the oval rim completely round so readers never see the warp?"',
      '"Should I stop firing ceramic work altogether and submit raw wet greenware photos?"',
    ],
    rationale: 'Treating kiln warping as diagnostic data—examining "clay memory," wall evenness, and rim compression—turns a setback into improved structural craft and compelling revision evidence.',
    wrongReasons: [
      'Blaming external factors skips the technical wall-thickness analysis needed to prevent repeat warping.',
      'Digitally altering a sculpture\'s physical geometry misrepresents actual craftsmanship and violates portfolio integrity.',
      'Abandoning firing avoids mastering ceramic craft instead of solving structural shrinkage.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In AP 3-D portfolio metadata, which dimension entry properly documents a freestanding ceramic vessel standing 14 inches tall, 9 inches wide, and 9 inches deep?',
    answer: 'Height: 14 in · Width: 9 in · Depth: 9 in (all three spatial axes reported)',
    distractors: [
      'Height: 14 in · Width: 9 in · Depth: N/A (treating the vessel as flat 2-D)',
      'Height: 9 in · Width: 9 in · Depth: 0 in (omitting vertical and depth axes)',
      'Size: "Medium tabletop pottery" (omitting numerical measurements altogether)',
    ],
    rationale: 'AP 3-D submissions require numerical Height × Width × Depth measurements (in inches) for physical works so portfolio readers can immediately visualize true real-world sculptural scale.',
    wrongReasons: [
      'Marking depth "N/A" is reserved for flat 2-D works, whereas every 3-D sculpture occupies measurable depth.',
      'Reporting 0 inches of depth contradicts a volumetric 9-inch-deep ceramic vessel.',
      'Vague words like "medium" do not convey accurate physical scale the way exact H × W × D numbers do.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Within Selected Works\' 100-character "Ideas" field for a cast-plaster and copper-wire nest sculpture, which statement adds the highest analytical value?',
    answer: '"Tensioned copper cages fragile cast plaster, contrasting protective enclosure with urban constriction"',
    distractors: [
      '"This is my fourth Selected Work made in plaster and copper wire during spring semester"',
      '"I worked really hard on this piece and hope everyone viewing it likes the texture"',
      '"Height 16 inches, width 12 inches, depth 10 inches, photographed on gray backdrop"',
    ],
    rationale: 'With only 100 characters available for Ideas, avoiding redundant metadata (materials, dimensions, semester dates) lets every word articulate the exact conceptual tension embodied by the physical 3-D form.',
    wrongReasons: [
      'Materials belong in the dedicated Materials field rather than consuming scarce Ideas characters.',
      'Statements of personal effort or hoping readers like a piece convey zero conceptual insight.',
      'Dimensions and photographic setup belong elsewhere and leave the sculptural concept completely unexplained.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When documenting a site-specific or wearable 3-D work whose exact bounding box shifts slightly during wear or installation, how should the artist report dimensions?',
    answer: 'Measure the installed or worn 3-D bounding envelope (H × W × D) accurately in inches',
    distractors: [
      'Enter 0 × 0 × 0 inches because flexible works have no physical extent',
      'Report only the pixel dimensions of the digital camera sensor file',
      'Estimate wildly by multiplying actual height by ten for dramatic impact',
    ],
    rationale: 'Reporting realistic installed or worn Height × Width × Depth dimensions gives readers truthful spatial context—such as distinguishing a 24 × 18 × 14 in wearable collar from a 96 × 72 × 48 in room installation.',
    wrongReasons: [
      'Flexible wearables and installations still occupy real physical space that can be measured accurately.',
      'Camera pixel dimensions measure digital image resolution, not the physical scale of the sculpture.',
      'Inflating dimensions misleads readers and violates truthful documentation of physical artworks.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Before final AP 3-D digital submission, what final cross-check ensures complete alignment between images, dimensions, materials, processes, and written commentary?',
    answer: 'Verify every image pair matches its piece, every H×W×D is realistic, and every written claim appears visually',
    distractors: [
      'Delete all process photos so readers see only five works repeated three times each',
      'Leave character counters overflowing so key conceptual conclusions get truncated mid-word',
      'Submit raw unrotated sideways photos because readers prefer tilting their screens',
    ],
    rationale: 'A disciplined pre-submission audit confirms upright sharp imagery, matching two-view Selected Works pairs, accurate H × W × D scale, untruncated written evidence, and verifiable visual-text alignment.',
    wrongReasons: [
      'Deleting process evidence strips away critical proof of practice, experimentation, and revision.',
      'Exceeding character limits truncates arguments mid-sentence and weakens written evidence clarity.',
      'Sideways or poorly oriented images disrupt visual reading of sculptural gravity, balance, and craft.',
    ],
  },
];

module.exports = { ART_3D_ITEMS_WAVE12_B };

#!/usr/bin/env node
'use strict';

// 5 Chapters x 4 rich sections = 20 sections, 20 balanced inline KCs
// (strictly 0.0% tied-or-longer rate, 0 warningCodes), and 5 concept diagrams + placements
// for AP 3-D Art and Design Native Learning Library.

const { unitReferences } = require('./ap_3d_art_and_design_blueprint.cjs');

const ART_3D_CHAPTER_SPECS = [
  // ===================== UNIT 1: SUSTAINED INVESTIGATION IN 3-D =====================
  {
    unit: 1,
    summary: 'Design an inquiry-driven 3-D Sustained Investigation across 15 digital images, iterative maquettes, multi-angle process documentation, and concise written evidence within the 1,200-character budget.',
    objective: 'Formulate open-ended spatial guiding questions and document practice, experimentation, and revision across three-dimensional forms.',
    sections: [
      {
        heading: '1.1-1.2 Guiding Spatial Questions, 15-Image Scope & Iterative Maquettes',
        keyTerms: ['Sustained Investigation (60%)', 'Guiding Question', 'Maquette', 'Iterative Prototyping', 'Process Image'],
        content: 'The AP 3-D Art and Design Sustained Investigation accounts for 60% of the portfolio score and consists of 15 digital images demonstrating sustained spatial inquiry through practice, experimentation, and revision. Rather than picking a rigid subject list ("fifteen ceramic bowls"), an effective guiding question investigates a spatial, structural, or conceptual tension—such as how modular tensioned planes can enclose protective interior space while casting shifting architectural shadows. Small-scale maquettes in cardboard, wire, clay, or foam core let sculptors test balance, silhouette, and negative voids rapidly before committing heavy clay, timber, or welded steel. Including select process images (annotated maquettes, failed joinery tests, glaze test tiles) proves authentic experimentation alongside resolved 3-D pieces.',
        examples: [
          'Open inquiry question: "How can interlocking bent-plywood planes and suspended voids express tension between architectural shelter and fragility?"',
          'Maquette workflow: constructing three 1:10 cardboard studies to test cantilever angles and shadow cast before fabricating a 90 cm basswood sculpture.',
          'Documenting iteration: pairing a cracked first stoneware coil test with a revised ribbed wall profile showing deliberate structural problem-solving.',
        ],
        nonExamples: [
          'Submitting 15 unrelated classroom projects united only by using clay as a medium.',
          'Treating all 15 Sustained Investigation slots as polished final views with zero visible experimentation or revision.',
          'Writing a closed yes/no prompt ("Can I make metal jewelry?") instead of an open spatial investigation.',
        ],
        misconception: 'Assuming every one of the 15 Sustained Investigation images must be a separate finished sculpture; detail views, alternate angles, and documented process/maquette studies are explicitly valuable when they show inquiry growth.',
        dataRows: [
          ['Sustained Investigation', '15 digital images (60% of score) + written evidence', 'Filling 15 slots with unrelated standalone crafts'],
          ['Maquette Testing', 'Fast 1:10 or 1:12 scale trials for balance & void', 'Scaling up full-size without testing center of gravity'],
          ['Process Documentation', 'Test tiles, joinery trials, and revised silhouettes', 'Hiding experiments and showing only final polish'],
        ],
        retrieval: [
          'Why does an open spatial guiding question generate stronger 3-D portfolio cohesion than a narrow object list?',
          'How do maquettes and process images provide concrete visual evidence of practice, experimentation, and revision?',
        ],
        transfer: 'Whenever an AP 3-D scenario asks how to strengthen a repetitive series, recommend revising spatial variables—scale, interior void, joinery, or material tension—directly tied back to the guiding question.',
        check: {
          prompt: 'Which approach best strengthens an AP 3-D Sustained Investigation built around ceramic vessels?',
          choices: [
            'Varying voids and wall profiles to test balance',
            'Repeating one symmetrical cylinder shape fifteen times identically',
            'Avoiding process notes and submitting only final studio photographs',
            'Switching to flat ink portraits on paper midway through the series',
          ],
          answerIndex: 0,
          rationale: 'Systematically testing interior voids, asymmetrical silhouettes, and altered wall profiles demonstrates authentic 3-D experimentation and revision anchored in spatial inquiry rather than uniform repetition.',
        },
      },
      {
        heading: '1.3 Written Evidence Strategy Within the 1,200-Character Limit',
        keyTerms: ['Written Evidence (<= 1,200 chars)', 'Inquiry Statement', 'Visual Evidence', 'Materials-Processes-Ideas', 'Concise Syntax'],
        content: 'Alongside the 15 Sustained Investigation images, AP 3-D students submit concise written responses totaling no more than 1,200 characters (including spaces) across two complementary prompts: identifying the question(s) or inquiry guiding the investigation, and describing how the work shows evidence of practice, experimentation, and revision guided by that inquiry. Because every character counts, strong artists avoid vague biographical fluff ("I have loved art since childhood") and instead name concrete spatial decisions—for instance, switching from solid plaster to hollow wax-cast ribs to open interior light, or testing three kiln-glaze formulas to evoke weathered erosion. Written evidence never replaces weak visuals, yet precise language clarifies non-obvious engineering choices and thematic pivots.',
        examples: [
          'High-density phrasing: "Testing cantilevered wire armatures (Works 3-5) shifted my focus from static symmetry to dynamic gravitational tension."',
          'Character budgeting: allocating ~450 characters to the core spatial inquiry and ~700 characters to specific material/process revisions (total 1,150 <= 1,200).',
          'Connecting process to concept: explaining why leaving unglazed grogged stoneware exposed reinforces geological strata.',
        ],
        nonExamples: [
          'Spending 400 characters narrating childhood art memories unrelated to the 15 submitted images.',
          'Listing generic adjectives ("cool, expressive, unique") without naming actual 3-D materials, structural changes, or image numbers.',
          'Exceeding the 1,200-character limit so critical closing explanations are truncated in the submission portal.',
        ],
        misconception: 'Believing written commentary can rescue an unrevised portfolio; readers evaluate written evidence in direct partnership with visible 3-D changes inside the images.',
        dataRows: [
          ['Character Ceiling', '1,200 characters total (including spaces)', 'Writing long essays that get truncated on upload'],
          ['Inquiry Statement', 'Names spatial tension, concept, and visual direction', 'Generic statements like "expressing my feelings"'],
          ['Revision Evidence', 'Cites exact structural/material pivots across works', 'Repeating material names without explaining why'],
        ],
        retrieval: [
          'How should an AP 3-D artist allocate the 1,200-character written evidence budget across inquiry and revision?',
          'Why is citing specific material or joinery shifts stronger than summarizing personal art history?',
        ],
        transfer: 'In critique or portfolio planning items, eliminate wordy filler and pick the response that ties a named 3-D material or structural change directly to the conceptual inquiry.',
        check: {
          prompt: 'How can a sculptor best use the 1,200-character Sustained Investigation written evidence limit?',
          choices: [
            'Cite specific structural pivots tied to the inquiry',
            'Recount early elementary school art projects in full narrative prose',
            'Repeat every dimension already entered in the separate image fields',
            'Copy generic dictionary definitions of three-dimensional art principles',
          ],
          answerIndex: 0,
          rationale: 'Because the combined written evidence cap is 1,200 characters including spaces, naming concrete structural, material, and spatial revisions directly linked to the guiding inquiry maximizes clarity.',
        },
      },
      {
        heading: '1.4 Sequencing 3-D Progression, Multi-Angle Views & Process Clarity',
        keyTerms: ['Visual Sequencing', 'Detail Shot', 'In-the-Round View', 'Scale Reference', 'Process Collage'],
        content: 'Because sculptures, wearables, ceramics, and architectural models occupy three-dimensional space, a single flat frontal photograph rarely conveys depth, undercuts, or structural balance. Within the 15 Sustained Investigation images, artists strategically sequence works so readers can trace conceptual and technical evolution from early explorations through bold structural breakthroughs to mature synthesis. Combining a clean three-quarter primary view with targeted detail shots—such as a close-up of mortise-and-tenon joinery, hollow interior lighting, or surface patina—reveals craftsmanship invisible from afar. Thoughtful process composites (kept clean, uncluttered, and legible) can group maquettes and sketchbook elevations into one image slot without wasting scarce slots on redundant angles.',
        examples: [
          'Three-quarter angle: rotating an asymmetrical architectural model 35-45 degrees reveals both facade planes and interior recessed courtyard depth simultaneously.',
          'Focused detail image: zooming into copper rivets and annealed folds highlights metalworking craftsmanship that drives the investigation.',
          'Clean process composite: pairing one annotated ortho-sketch, one cardboard maquette, and one joinery mock-up in a high-contrast 3-panel grid.',
        ],
        nonExamples: [
          'Photographing a complex in-the-round sculpture strictly dead-on from the front against a cluttered classroom chalkboard.',
          'Cramming twelve tiny blurry phone snapshots into one process collage so no texture or seam is readable.',
          'Placing images in random order that hides how earlier structural failures led to later engineering breakthroughs.',
        ],
        misconception: 'Thinking every Sustained Investigation image must be an uncropped wide room shot; tight detail views and structured 2-to-3-panel process frames often communicate 3-D mastery far better.',
        dataRows: [
          ['Three-Quarter Angle', 'Shows front, side depth, and silhouette at once', 'Flat dead-on angle that flattens 3-D form into 2-D'],
          ['Process Composite', '2-3 crisp panels linking sketch, maquette, and test', 'Crowded 12-photo collage with unreadable thumbnails'],
          ['Portfolio Order', 'Logical inquiry arc showing experimentation/growth', 'Random sequence hiding cause-and-effect revision'],
        ],
        retrieval: [
          'Why does a three-quarter camera angle typically outperform a flat frontal photograph for 3-D forms?',
          'When is a focused detail shot or 2-3 panel process composite worth dedicating one of the 15 image slots?',
        ],
        transfer: 'Look for answer choices emphasizing clear three-dimensional legibility—raking light, three-quarter angles, uncluttered process grids, and deliberate narrative progression.',
        check: {
          prompt: 'Why do sculptors favor a three-quarter camera view when documenting a freestanding 3-D form?',
          choices: [
            'It reveals depth, side planes, and silhouette together',
            'It hides every structural seam and base support completely',
            'It compresses the sculpture into a flat two-dimensional outline',
            'It eliminates the need for neutral lighting or uncluttered backdrops',
          ],
          answerIndex: 0,
          rationale: 'A three-quarter viewpoint displays multiple planes, interior depth, and edge contours simultaneously, conveying true three-dimensional spatial structure far better than a flat frontal shot.',
        },
      },
      {
        heading: '1.5 Visual Research, Cultural Context & Originality in 3-D Inquiry',
        keyTerms: ['Visual Research', 'Transformative Synthesis', 'Cultural Context', 'Direct Observation', 'Originality'],
        content: 'Strong 3-D investigations grow from deep observation of natural anatomy, architectural engineering, historic craft traditions, and contemporary spatial art—never from copying commercial kits, anime figurines, or another sculptor\'s signature design. Ethical visual research analyzes structural principles (such as Japanese nail-free timber joinery, West African lost-wax filigree, or skeletal bone trusses) and transforms those principles into original forms driven by the student\'s own inquiry and lived environment. When referencing an existing cultural motif or historical prototype, artists investigate its meaning respectfully, attribute inspiration transparently in process notes, and build from primary sketches, physical measurements, and original material experiments.',
        examples: [
          'Structural synthesis: studying honeycomb hexagonal load cells in nature and engineering an original interlocking recycled-cardboard seating module.',
          'Respectful craft research: investigating traditional coil-and-paddle vessel compression, then applying the technique to an original asymmetrical acoustic form.',
          'Primary observation: measuring local bridge trusses and taking original site photographs before designing a site-responsive wire installation.',
        ],
        nonExamples: [
          'Sculpting a direct replica of a copyrighted movie helmet or commercially sold collectible figure.',
          'Copying a Pinterest ceramic mug silhouette verbatim and calling a glaze color swap "original revision."',
          'Appropriating sacred ceremonial regalia purely as decorative surface styling without understanding or transforming structural ideas.',
        ],
        misconception: 'Assuming looking at historical sculpture or engineering makes work "unoriginal"; researching principles and transforming them through personal inquiry is foundational to studio art, whereas copying surface designs violates originality.',
        dataRows: [
          ['Principle Research', 'Adapts structural joinery, load paths, or natural geometry', 'Reproducing a published sculpture or commercial character'],
          ['Primary Observation', 'Original life measurements, site visits, and sketches', 'Tracing stock 3-D renders or copying tutorial templates'],
          ['Cultural Respect', 'Contextualizes craft lineage and transforms form ethically', 'Borrowing sacred motifs superficially without attribution'],
        ],
        retrieval: [
          'What separates transformative structural research from unacceptable copying in an AP 3-D portfolio?',
          'How can primary physical observation enrich a student\'s sculptural Sustained Investigation?',
        ],
        transfer: 'On AP Art ethics questions, reject any option that copies commercial pop-culture IP or published artworks; select transformative, observation-rooted original form-making.',
        check: {
          prompt: 'Which research practice meets AP 3-D originality standards when drawing inspiration from architecture?',
          choices: [
            'Adapting structural load principles into an original form',
            'Casting a commercial souvenir Eiffel Tower replica in resin',
            'Recreating a famous modern sculpture exactly in a smaller size',
            'Downloading and printing a pre-made online 3-D mesh unmodified',
          ],
          answerIndex: 0,
          rationale: 'Analyzing architectural load paths, cantilevers, or modular ribs and synthesizing them into an original spatial form demonstrates authentic inquiry and transformative originality.',
        },
      },
    ],
  },

  // ===================== UNIT 2: 3-D DESIGN PRINCIPLES =====================
  {
    unit: 2,
    summary: 'Master core 3-D design principles—mass, volume, void, occupied versus unoccupied space, additive/subtractive/assemblage form-making, planes, balance, kinetics, scale, and light-shadow modeling.',
    objective: 'Analyze and manipulate spatial relationships, sculptural form strategies, scale ratios, and illumination to activate three-dimensional space.',
    sections: [
      {
        heading: '2.1-2.2 Mass, Volume, Void & Additive, Subtractive, Replacement & Assemblage Methods',
        keyTerms: ['Mass', 'Volume', 'Void (Negative Space)', 'Additive vs. Subtractive', 'Replacement / Assemblage'],
        content: 'Three-dimensional design orchestrates the interplay between occupied space (positive mass and enclosed volume) and unoccupied space (negative voids that pierce, frame, or surround the form). Mass conveys dense material weight (like carved granite), whereas volume can enclose airy interior space with thin walls (like a coiled vessel or inflated wire membrane). Piercing a closed block with an intentional void draws viewer sightlines through the sculpture and lightens visual gravity. Four primary sculptural processes govern form-making: additive (building up clay coils, welded rods, or laminated layers), subtractive (carving away stone, wood, or plaster block), replacement/casting (converting a model into a mold and pouring molten bronze, resin, or slip), and assemblage (joining diverse pre-existing or fabricated elements into a unified 3-D whole).',
        examples: [
          'Activated void: carving a sweeping tunnel through an alabaster block so ambient light illuminates the inner concavity and frames the gallery behind it.',
          'Additive vs. subtractive contrast: laminating thin bent-ash strips outward (additive) versus chiseling recessed flutes from solid basswood (subtractive).',
          'Volume without heavy mass: constructing a 1-meter geodesic bamboo sphere that occupies huge spatial volume while weighing under 2 kilograms.',
        ],
        nonExamples: [
          'Treating negative space around or inside a sculpture as accidental leftover emptiness rather than a designed visual element.',
          'Confusing replacement casting (mold + pour) with direct subtractive carving.',
          'Equating large spatial volume automatically with heavy solid mass.',
        ],
        misconception: 'Assuming mass and volume mean the exact same thing; solid cast iron possesses high physical mass, whereas a thin wire cage can define expansive enclosed volume with minimal mass.',
        dataRows: [
          ['Mass vs. Volume', 'Mass = dense bulk/weight; Volume = enclosed 3-D extent', 'Treating hollow thin-walled forms as solid heavy mass'],
          ['Intentional Void', 'Unoccupied space piercing or framing the sculpture', 'Ignoring negative silhouettes when rotating the piece'],
          ['Four 3-D Processes', 'Additive, Subtractive, Replacement (Cast), Assemblage', 'Labeling bronze lost-wax casting as subtractive carving'],
        ],
        retrieval: [
          'Distinguish physical mass, enclosed volume, and activated negative void in a three-dimensional sculpture.',
          'Give one studio example each of additive, subtractive, replacement, and assemblage form-making.',
        ],
        transfer: 'Verify the exact process verb in every prompt: carving/chiseling = subtractive, building/coiling/welding = additive, mold/pouring = replacement, uniting found/mixed parts = assemblage.',
        check: {
          prompt: 'How can a lightweight wire-and-paper lantern demonstrate large volume without heavy mass?',
          choices: [
            'Its thin shell encloses expansive interior space',
            'Its outer frame is poured from solid molten bronze',
            'Its carved granite core eliminates all open interior voids',
            'Its flat surface adheres strictly to a rigid wooden panel',
          ],
          answerIndex: 0,
          rationale: 'Volume measures the three-dimensional space a form occupies or encloses; a thin ribbed shell defines generous spatial volume while maintaining very low physical mass.',
        },
      },
      {
        heading: '2.3 Planes, Linear Elements in Space, Relief Depth & Rhythmic Movement',
        keyTerms: ['Planar Construction', 'Linear Space', 'Bas-Relief vs. High Relief', 'Freestanding In-the-Round', 'Visual Rhythm'],
        content: 'Sculptors articulate space through points, lines, planes, and solids. Linear elements (bent steel rods, tensioned cord, reed ribs) slice through air to trace directional trajectories and delicate transparent cages. Planar constructions (folded sheet metal, scored matboard, laminated veneer) intersect at crisp angles to catch contrasting planes of light and shadow. Relief sculpture bridges 2-D wall attachment and 3-D depth: low relief (bas-relief) projects shallowly like a coin, whereas high relief (haut-relief) projects over half its depth with dramatic undercuts, and sunken relief carves below the surrounding surface plane. Unlike relief viewed mainly from the front, freestanding in-the-round sculpture must reward inspection across a full 360-degree walk-around through continuous visual rhythm.',
        examples: [
          'Planar facets: folding brass sheet along alternating score lines creates bright illuminated facets right beside deep shadowed valleys.',
          'Rhythmic progression: spacing 18 wooden ribs along a twisting spine with gradually increasing tilt guides the eye smoothly around the sculpture.',
          'High relief vs. in-the-round: a wall-mounted ceramic panel with deep undercut botanicals is high relief, whereas a freestanding stoneware column demands 360-degree cohesion.',
        ],
        nonExamples: [
          'Designing a freestanding sculpture with an elaborate front face and a completely neglected, flat, unfinished back.',
          'Calling a slightly embossed coin surface "high relief" when projection is minimal and lacks deep undercuts.',
          'Confusing linear armature wire (structural line in space) with solid volumetric mass.',
        ],
        misconception: 'Believing relief sculptures do not belong in AP 3-D Art and Design; deep relief works that genuinely activate depth, shadow, undercuts, and spatial planes are valid 3-D pieces, whereas flat decorative collage belongs in 2-D.',
        dataRows: [
          ['Linear vs. Planar', 'Lines trace open trajectories; planes define faceted surfaces', 'Ignoring how planes catch contrasting directional light'],
          ['Relief Depth Tiers', 'Bas (shallow), High (>50% projection/undercuts), Sunken', 'Submitting flat painted wall collage as 3-D relief'],
          ['In-the-Round Rhythm', 'Cohesive directional flow viewed across 360 degrees', 'Leaving the rear view of a freestanding piece blank'],
        ],
        retrieval: [
          'Compare bas-relief, high relief, and freestanding in-the-round sculpture in terms of depth and viewing angles.',
          'How do progressive shifts in planar angle create visual rhythm and directional light contrast?',
        ],
        transfer: 'Check whether a freestanding piece activates all 360 degrees and whether relief pieces exhibit true sculptural projection and shadow rather than shallow 2-D surface decoration.',
        check: {
          prompt: 'What defines a high-relief sculpture compared with a shallow bas-relief panel?',
          choices: [
            'Forms project over half their depth with deep undercuts',
            'Forms remain completely flush with the flat wall plane',
            'Forms require a 360-degree walk-around pedestal view',
            'Forms rely strictly on painted value gradients without depth',
          ],
          answerIndex: 0,
          rationale: 'High relief (haut-relief) projects substantially—typically more than half its full depth—from the background plane, creating pronounced undercuts and dramatic cast shadows.',
        },
      },
      {
        heading: '2.4 Balance, Kinetic Articulation & Site-Specific Installation',
        keyTerms: ['Asymmetrical Balance', 'Center of Gravity', 'Kinetic Sculpture', 'Counterweight', 'Site-Specific Installation'],
        content: 'Unlike two-dimensional images that need only visual equilibrium, three-dimensional forms must obey both physical balance (gravity, center of mass over the support base) and visual balance (symmetrical, asymmetrical, or radial distribution of weight and energy). Asymmetrical balance often generates livelier spatial dynamism—for example, offsetting a compact dark iron mass with an extended light-colored wooden cantilever. Kinetic sculptures incorporate real physical motion driven by air currents, balanced counterweights, pendulums, or viewer interaction, transforming time into a fourth design dimension. Site-specific installations respond directly to architectural proportions, natural light angles, circulation paths, and cultural history of a chosen location, so removing the piece alters its very meaning.',
        examples: [
          'Dynamic counterweight: balancing a 3 kg cantilevered steel arm extending 40 cm from a pivot with an 8 kg bronze counterweight placed 15 cm on the opposite side (3×40 = 8×15 = 120 kg·cm).',
          'Air-driven mobile: suspending tiered aluminum fins from nested swivel pivots so gentle room currents continuously shift overlapping shadows.',
          'Site-specific hallway work: stringing translucent vertical filaments from skylight beams so walking commuters experience shifting moire depth.',
        ],
        nonExamples: [
          'Building a tall top-heavy asymmetrical form whose center of gravity projects outside its narrow base without hidden ballast or anchoring.',
          'Designing a generic tabletop figurine and labeling it "site-specific" simply because it was photographed outdoors.',
          'Assuming symmetrical balance is always superior to asymmetrical equilibrium in sculptural design.',
        ],
        misconception: 'Equating physical stability with dull symmetry; daring asymmetrical balance can look weightless and dramatic when hidden internal ballast or calculated counterweights keep the center of gravity safely anchored.',
        dataRows: [
          ['Physical vs. Visual Balance', 'Center of gravity stays inside base; visual weight equilibrates', 'Ignoring real gravitational torque in tall designs'],
          ['Kinetic Motion', 'Pivots, bearings, and counterweights enable real movement', 'Rigid bolted joints with zero articulated freedom'],
          ['Site-Specificity', 'Integrates architecture, light path, and viewer circulation', 'Placing any studio object outdoors without site dialogue'],
        ],
        retrieval: [
          'Explain how a sculptor achieves dramatic asymmetrical visual balance without sacrificing physical stability.',
          'What distinguishes a true site-specific installation from a portable sculpture photographed in a park?',
        ],
        transfer: 'Verify torque balance (`F1 * d1 = F2 * d2`) on cantilever/mobile problems, and verify genuine architectural or environmental integration on site-specific questions.',
        check: {
          prompt: 'What makes a sculpture genuinely site-specific rather than simply installed outdoors?',
          choices: [
            'Its meaning and scale depend directly on that setting',
            'Its metal surface is sealed against rain and humidity',
            'Its pedestal weighs enough to resist wind gusts outdoors',
            'Its silhouette repeats identical radial arms on every side',
          ],
          answerIndex: 0,
          rationale: 'A site-specific installation is conceived directly in response to a particular location\'s architecture, sightlines, light, and social context, so relocating it fundamentally changes its meaning.',
        },
      },
      {
        heading: '2.5 Proportion, Human Scale, Ratio Scaling & Light-Shadow Modeling',
        keyTerms: ['Human Scale', 'Monumental vs. Intimate Scale', 'Linear Scale Ratio', 'Cubic Volume Scaling', 'Raking Light'],
        content: 'Scale describes a 3-D object\'s size relative to the human body, architectural surroundings, or familiar everyday norms, whereas proportion describes internal part-to-part relationships. Intimate handheld scale (jewelry, netsuke, palm vessels) invites tactile closeness, while monumental scale towers over the viewer to command awe and spatial movement. Architects and sculptors rely on exact linear ratios when translating between maquettes and full-scale works—for instance, an 18-foot pavilion (216 inches) built at 1:24 scale stands exactly 9 inches tall. Crucially, scaling is non-linear for surface and mass: doubling every linear dimension quadruples surface area (2² = 4×) and multiplies material volume and weight eightfold (2³ = 8×). Finally, directional raking light across concave flutes and sharp ridges reveals sculptural planes far more clearly than flat frontal floodlighting.',
        examples: [
          'Architectural ratio: at 1:50 scale, a 25-meter (2,500 cm) courtyard plaza measures exactly 50 cm long in the studio maquette.',
          'Cubic volume law: scaling a solid clay maquette up by 2× in height, width, and depth requires 8× as much clay—explaining why full-size pieces must be hollowed.',
          'Surface-area law: tripling linear dimensions increases outer glaze or patina coverage area by 3² = 9×.',
        ],
        nonExamples: [
          'Assuming doubling a sculpture\'s height, width, and depth only doubles the plaster or bronze needed to cast it.',
          'Confusing proportion (head-to-body ratio inside one figure) with scale (whether the figure is 10 cm tall or 4 meters tall).',
          'Using flat on-camera flash that washes out carved hollows and flattens tactile surface relief.',
        ],
        misconception: 'Assuming material weight grows linearly with height; because volume scales with the cube of linear scale factor (s³), even a modest 2× enlargement octuples mass and demands engineered armatures or hollow-core walls.',
        dataRows: [
          ['Scale vs. Proportion', 'Scale = size relative to human/site; Proportion = internal ratios', 'Using scale and proportion interchangeably'],
          ['Square-Cube Scaling', 'Linear ×s -> Area ×s² -> Volume/Mass ×s³', 'Budgeting only 2× casting resin for a 2× scaled mold'],
          ['Directional Light', 'Raking side light models ridges, hollows, and cast shadows', 'Direct frontal flash erasing 3-D surface depth'],
        ],
        retrieval: [
          'If a 1:24 architectural model stands 9 inches tall, what is the full-scale height in feet?',
          'Why does doubling all linear dimensions of a solid sculpture increase its material weight by a factor of eight?',
        ],
        transfer: 'Always separate linear ratio (`s`), surface area (`s²`), and volume/mass (`s³`) on AP 3-D scaling calculations, and convert feet to inches (`×12`) or meters to centimeters (`×100`) first.',
        check: {
          prompt: 'If a sculptor doubles every linear dimension of a solid plaster maquette, how does its volume change?',
          choices: [
            'It increases to eight times the original volume',
            'It increases to exactly twice the original volume',
            'It increases to four times the original volume',
            'It remains identical because proportions stayed constant',
          ],
          answerIndex: 0,
          rationale: 'Volume scales with the cube of the linear scale factor (2³ = 8), so doubling height, width, and depth simultaneously multiplies material volume and weight eightfold.',
        },
      },
    ],
  },

  // ===================== UNIT 3: 3-D MATERIALS & FABRICATION =====================
  {
    unit: 3,
    summary: 'Apply fabrication craft across ceramics (shrinkage, drying stages, kiln cones, glaze fit), wood/metal joinery and armatures, casting/molds, fiber/assemblage, and architectural/wearable design.',
    objective: 'Select appropriate three-dimensional materials, fabrication workflows, and structural craft techniques aligned with conceptual intent.',
    sections: [
      {
        heading: '3.1-3.2 Ceramics (Shrinkage, Cones, Glaze) & Wood/Metal Joinery and Armatures',
        keyTerms: ['Leather-Hard', 'Orton Kiln Cones', 'Linear Shrinkage', 'Mortise-and-Tenon', 'Annealing & Armatures'],
        content: 'Ceramic mastery manages clay from wet plasticity through leather-hard (ideal for carving and joining slabs via scoring, slip, and compression), bone-dry greenware, bisqueware (Cone 06 ≈ 999°C), and glaze-fired ware (mid-fire Cone 6 ≈ 1,222°C; high-fire Cone 10 ≈ 1,305°C). Because clay shrinks 10%-14% linearly, achieving an 18 cm fired porcelain cylinder at 10% shrinkage requires throwing it 20 cm wet (18 / 0.90 = 20). In wood and metal fabrication, carving with wood grain prevents tear-out, interlocking mortise-and-tenon joints resist cantilevered shear far better than end-grain butt joints, and annealing restores ductility to work-hardened copper or brass. Internal metal armatures support wet clay, wax, or plaster forms, yet rigid steel cores must be removed before kiln firing because shrinking clay cracks against expanding metal.',
        examples: [
          'Shrinkage calculation: a 25 cm wet stoneware sculpture with 12% total shrinkage fires down to 25 × 0.88 = 22.0 cm.',
          'Joinery upgrade: replacing a butt-glued wooden cantilever with a pinned mortise-and-tenon joint resists rotational shear cleanly.',
          'Metal annealing & ceramic cores: heating work-hardened copper restores malleability, while ceramic forms rely on combustible paper or removable leather-hard cores rather than kiln-fired steel.',
        ],
        nonExamples: [
          'Attaching a wet handle to a bone-dry mug body or firing rigid steel rods sealed inside shrinking stoneware clay.',
          'Confusing Orton Cone 06 (~999°C low-fire/bisque) with Cone 6 (~1,222°C mid-fire stoneware) because of the leading zero.',
          'Relying solely on wood glue on narrow end-grain butt joints to carry a heavy cantilevered beam.',
        ],
        misconception: 'Thinking Cone 06 is hotter than Cone 6 or that metal armatures survive kiln firing inside clay; leading-zero cones are cooler (Cone 06 ≈ 999°C vs. Cone 6 ≈ 1,222°C), and clay shrinks while metal expands.',
        dataRows: [
          ['Orton Cone & Shrinkage', 'Cone 06 (~999°C) < Cone 6 (~1,222°C); Wet = Fired/(1-r)', 'Confusing Cone 06 with Cone 6 or joining wet to bone-dry'],
          ['Wood & Metal Craft', 'Mortise-and-tenon interlocks grain; annealing restores ductility', 'End-grain butt joints or cold-working brittle metal'],
          ['Armature Boundary', 'Use wire/steel for unfired/cast forms; remove before firing', 'Firing shrinking clay tightly wrapped around rigid steel'],
        ],
        retrieval: [
          'Why must ceramic slabs be joined at matching leather-hard dryness and why must rigid steel armatures be removed before firing?',
          'Explain why Orton Cone 6 (~1,222°C) is significantly hotter than Cone 06 (~999°C) and why mortise-and-tenon outperforms butt joints.',
        ],
        transfer: 'Check leading zeros on Orton cones (`06` = low-fire/bisque vs. `6` = mid-fire), apply `Wet = Fired / (1 - r)`, and match joinery/armature choices to real material physics.',
        check: {
          prompt: 'What happens if a ceramicist bisque-fires wet earthenware wrapped tightly around an unyielding iron rod?',
          choices: [
            'Shrinking walls fracture against expanding metal',
            'The rod evaporates harmlessly at Cone 06 bisque temperature',
            'The clay expands outward to create a loose hollow channel',
            'The metal fuses cleanly into translucent porcelain glaze',
          ],
          answerIndex: 0,
          rationale: 'Clay shrinks roughly 10-14% during drying and firing while metal expands thermally; leaving a rigid steel armature inside causes severe cracking or shattering.',
        },
      },
      {
        heading: '3.3 Mold-Making, Plaster/Resin/Lost-Wax Casting & Undercut Strategy',
        keyTerms: ['Undercut', 'Multi-Part Piece Mold', 'Silicone Flexible Mold', 'Lost-Wax Casting (Cire Perdue)', 'Sprues & Vents'],
        content: 'Casting (the replacement process) translates an original model into durable or repeatable multiples using plaster, hydrocal, resin, slip clay, or cast metal. The central geometric problem in rigid mold-making is the undercut—any recessed hook, overhang, or narrow neck that mechanically locks a rigid plaster mold onto the sculpture. Artists solve undercuts either by designing multi-part plaster piece molds separated along clean parting lines (with registration keys and mold release) or by using flexible silicone rubber inner molds supported by a rigid plaster mother mold. In lost-wax metal casting (cire perdue), a wax positive is fitted with wax sprues (channels for molten metal entry) and vents (for escaping air), encased in refractory investment, burned out in a kiln, and poured with molten bronze (~10:1 bronze-to-wax weight ratio).',
        examples: [
          'Plaster mixing ratio: preparing casting plaster at 100 parts plaster to 70 parts water by weight (e.g., 2,500 g plaster sifted smoothly into 1,750 g water) avoids weak chalky casts or premature lump setting.',
          'Bronze weight estimate: a 0.45 kg solid wax model requires roughly 4.5 kg of molten bronze (plus sprues/cup) given bronze\'s ~10× density over wax.',
          'Mold release discipline: brushing Murphy\'s Oil Soap or petroleum barrier onto plaster shim faces ensures clean parting without fusing mold halves.',
        ],
        nonExamples: [
          'Pouring a one-piece rigid plaster mold around a deeply undercut branching tree form—the cast cannot be extracted without destroying the mold.',
          'Pouring water into dry plaster powder instead of sifting plaster into measured water (causes dry lumps and air bubbles).',
          'Omitting air vents on a closed lost-wax investment mold, causing trapped gas pockets and incomplete bronze fills.',
        ],
        misconception: 'Thinking flexible silicone molds need no rigid support; thin brush-on silicone skins warp under heavy liquid resin or plaster unless cradled inside a rigid multi-part plaster or fiberglass mother mold.',
        dataRows: [
          ['Undercut Solution', 'Multi-part rigid piece mold OR silicone + mother mold', 'Pouring a 1-piece rigid mold over deep overhangs'],
          ['Plaster Mixing', 'Sift plaster into water (~100:70 by weight); avoid stirring air', 'Dumping water onto dry plaster powder'],
          ['Lost-Wax Casting', 'Sprues feed molten metal; vents release trapped air', 'Omitting air vents and trapping gas voids'],
        ],
        retrieval: [
          'How do mold-makers prevent a rigid plaster mold from locking permanently onto sculptural undercuts?',
          'Explain the distinct roles of sprues and vents in lost-wax bronze casting.',
        ],
        transfer: 'Verify mold parting lines, registration keys, mother molds for silicone, and proper plaster-into-water mixing ratios on all casting questions.',
        check: {
          prompt: 'Why does a brush-on silicone rubber mold require a rigid plaster mother mold during casting?',
          choices: [
            'It prevents the flexible skin from distorting under load',
            'It melts the original wax model out inside the kiln',
            'It replaces mold release agent on rigid plaster seams',
            'It eliminates every parting line across complex undercuts',
          ],
          answerIndex: 0,
          rationale: 'Flexible silicone pulls cleanly over deep undercuts, but its thin elastomeric walls bulge under liquid plaster or resin unless supported externally by a rigid mother mold.',
        },
      },
      {
        heading: '3.4 Fiber Sculpture, Soft Form, Found-Object Assemblage & Sustainability',
        keyTerms: ['Fiber & Soft Sculpture', 'Tensioned Textile', 'Found-Object Assemblage', 'Conceptual Resonance', 'Upcycled Craft'],
        content: 'Contemporary 3-D portfolios thrive well beyond stone and bronze, embracing felted wool, knotted hemp, sewn canvas, reed basketry, cast handmade paper, and found-object assemblage. Soft sculpture challenges traditional expectations of hard monumental permanence by celebrating gravity, drape, compression, stuffing, and tactile vulnerability—or by stiffening fabric with wire ribs, starch, or resin into architectural shells. In found-object assemblage, every repurposed object brings embedded cultural history and association; strong artists unify disparate elements through disciplined formal continuity (repeating geometry, cohesive surface treatment, intentional joinery) so the piece transcends a chaotic pile of thrift-store items. Sustainable material choices—such as reclaimed timber, biodegradable natural fibers, and low-VOC binders—often deepen environmental Sustained Investigations.',
        examples: [
          'Unified assemblage: riveting oxidized bicycle sprockets, bent copper tubing, and charred cedar into an articulated skeletal wing with consistent warm-rust patina.',
          'Tensioned fiber space: stretching hand-dyed sisal cords across a bowed ash hoop to create translucent hyperbolic surfaces that shift with viewer angle.',
          'Soft sculpture tension: cinching tightly stuffed muslin pods with heavy linen binding cords to dramatize compression and organic bulge.',
        ],
        nonExamples: [
          'Hot-gluing miscellaneous household trinkets onto a shoebox with sloppy visible glue strings and zero formal unity.',
          'Assuming soft textile works lack structural design principles simply because they yield to gravity.',
          'Ignoring the cultural associations already attached to recognizable found objects in an assemblage.',
        ],
        misconception: 'Thinking found-object assemblage requires lower craftsmanship than carving or metalwork; strong assemblage demands deliberate mechanical joinery (rivets, wiring, mortises, bolts), surface integration, and disciplined compositional restraint.',
        dataRows: [
          ['Soft Sculpture', 'Uses drape, stuffing, cinching, and tension deliberately', 'Treating sagging seams as accidental carelessness'],
          ['Assemblage Unity', 'Integrates found items via clean joinery and formal rhythm', 'Hot-gluing unrelated clutter without spatial structure'],
          ['Material Meaning', 'Object history and sustainability amplify the inquiry', 'Choosing random recycled scraps disconnected from ideas'],
        ],
        retrieval: [
          'How do sculptural artists unify disparate found objects into a cohesive, high-craft assemblage?',
          'In what ways can soft fiber materials express spatial tension, volume, and conceptual vulnerability?',
        ],
        transfer: 'Evaluate fiber and assemblage choices on both mechanical craft (clean stitching, riveting, binding vs. sloppy hot glue) and conceptual resonance between object history and guiding inquiry.',
        check: {
          prompt: 'What elevates a found-object assemblage from random clutter into a cohesive AP 3-D sculpture?',
          choices: [
            'Deliberate joinery, unified form, and conceptual resonance',
            'Piling maximum unrelated trinkets onto one flat wooden board',
            'Applying thick hot-glue seams quickly to preserve raw chaos',
            'Hiding every original object texture beneath identical white tape',
          ],
          answerIndex: 0,
          rationale: 'Strong assemblage transforms repurposed materials through secure mechanical joinery, disciplined spatial rhythm, and thoughtful alignment between each object\'s associations and the inquiry.',
        },
      },
      {
        heading: '3.5 Architectural Maquettes, Spatial Circulation, Jewelry & Industrial Ergonomics',
        keyTerms: ['Architectural Maquette', 'Spatial Circulation', 'Fenestration & Daylighting', 'Wearable Ergonomics', 'Industrial Prototyping'],
        content: 'AP 3-D Art and Design explicitly encompasses architectural design, environmental installation, jewelry/metalsmithing, wearable body adornment, and industrial/product design. Architectural maquettes use exact scale ratios (1:12, 1:24, 1:50, 1:100), human scale figures, and clean basswood/museum-board/acrylic craft to investigate threshold, circulation flow, structural enclosure, and natural daylighting (fenestration). Jewelry and wearable forms negotiate direct contact with the moving human body: weight distribution, balanced clasps, smooth skin-contact edges, and anatomical proportion dictate comfort and kinetic elegance. Industrial product prototypes—such as ergonomic adaptive utensils, modular lamps, or acoustic seating—integrate human factors (anthropometrics, grip geometry, usability) with expressive three-dimensional form.',
        examples: [
          'Architectural daylight study: testing angled roof louvers on a 1:24 basswood library model under a directional desk lamp to track interior shadow patterns across seasons.',
          'Wearable ergonomics: curving a sterling-silver neckpiece along the clavicle contour with a balanced counterweight clasp so it rests securely without pinching.',
          'Adaptive product prototype: shaping an angled beechwood handle with concave thumb rests for users with reduced grip strength.',
        ],
        nonExamples: [
          'Building an architectural model with crooked torn foam-core edges, smeared glue, and no human-scale reference.',
          'Designing a jagged, overly heavy metal collar with sharp unfiled edges that cannot safely rest on a wearer\'s shoulders.',
          'Evaluating an industrial product prototype solely by decorative paint while ignoring grip ergonomics and structural usability.',
        ],
        misconception: 'Assuming AP 3-D Art and Design only accepts traditional gallery statues; thoughtfully crafted architectural models, functional ceramics, wearable metalwork, and ergonomic industrial prototypes are flagship 3-D disciplines.',
        dataRows: [
          ['Architectural Model', 'Precise scale ratio, daylighting, circulation & human figure', 'Sloppy glued cardboard with inconsistent door heights'],
          ['Wearable / Jewelry', 'Anatomical curve, balanced weight, smooth filed edges', 'Sharp unburnished metal prongs that injure skin'],
          ['Product Ergonomics', 'Aligns tactile form, grip comfort, and structural function', 'Decorative shell unusable for its intended human task'],
        ],
        retrieval: [
          'Why should an architectural maquette include a proportional scale figure and clean daylighting openings?',
          'How do ergonomics and weight distribution shape successful jewelry and industrial design pieces?',
        ],
        transfer: 'On architectural, wearable, and industrial items, prioritize clean scale precision, human-body interaction (circulation/comfort/grip), and seamless fusion of function and sculptural form.',
        check: {
          prompt: 'Why do architects place a proportional scale figure inside a 1:24 studio maquette?',
          choices: [
            'It clarifies human scale, ceiling height, and flow',
            'It adds enough heavy ballast to stabilize loose foam walls',
            'It replaces the need for consistent linear scale ratios',
            'It conceals rough glue joints along interior wall corners',
          ],
          answerIndex: 0,
          rationale: 'A correctly scaled human figure immediately lets viewers gauge ceiling volume, doorway clearance, sightlines, and spatial intimacy inside an architectural model.',
        },
      },
    ],
  },

  // ===================== UNIT 4: SURFACE, STRUCTURE, SAFETY & ETHICS =====================
  {
    unit: 4,
    summary: 'Engineer structural integrity (load paths, cantilevers, center of gravity), deliberate surface/patina finishes, studio safety & ventilation, multi-angle photography, and ethical attribution.',
    objective: 'Integrate structural stability, expressive surface treatment, safe studio protocols, high-craft documentation, and ethical attribution in 3-D works.',
    sections: [
      {
        heading: '4.1-4.2 Structural Integrity, Cantilevers & Expressive Surface/Patina Craft',
        keyTerms: ['Load Path', 'Center of Gravity', 'Cantilever Torque', 'Surface Patina', 'Tactile Texture'],
        content: 'Every freestanding 3-D work negotiates gravity through clear load paths that channel weight safely from cantilevered arms, arches, or upper volumes down into a stable base footprint. Keeping the center of gravity well within the base—or anchoring a tall 3:1 height-to-base sculpture with concealed steel pins, weighted plinths, or tensile guy wires—prevents toppling without clumsy visual bulk. Equally vital is surface treatment: texture, sheen, and patina actively alter how light reads a 3-D form. Matte grogged clay, charred Shou Sugi Ban cedar, liver-of-sulfur bronze patina, burnished terra sigillata, or satin beeswax polish all interact with directional illumination differently, reinforcing whether a sculpture feels ancient, fragile, industrial, or organic.',
        examples: [
          'Cantilever equilibrium: supporting a sweeping 40 cm overhanging wing via an internal triangular truss and weighted stone base so the piece feels airborne yet rock-solid.',
          'Optical surface contrast: pairing highly polished brass inner hollows (reflecting warm golden light) with matte blackened exterior patina to intensify interior depth.',
          'Ceramic surface unity: brushing iron oxide stain into carved stoneware grooves and wiping high ridges clean to accentuate sculptural relief.',
        ],
        nonExamples: [
          'Coating a finely carved walnut sculpture in thick glossy house paint that clogs subtle chisel facets and hides natural grain.',
          'Balancing a 120 cm heavy plaster tower on an unpinned 15 cm foam base with zero counterweight.',
          'Treating surface finish as a hasty last-minute coat unrelated to the conceptual inquiry.',
        ],
        misconception: 'Assuming glossy bright coatings always look "more finished"; shiny specular glare can visually scramble delicate carved planes, whereas matte, satin, or selectively burnished surfaces often reveal 3-D geometry much more clearly.',
        dataRows: [
          ['Load & Base Stability', 'Center of gravity inside footprint; triangulated trusses', 'Top-heavy unpinned overhangs prone to shear failure'],
          ['Surface & Light', 'Matte/satin vs. specular polish guides eye across planes', 'Heavy glossy paint obscuring crisp carved facets'],
          ['Patina & Stain', 'Darkened recesses and burnished ridges heighten 3-D depth', 'Random decorative color clashing with form'],
        ],
        retrieval: [
          'How can triangular bracing or concealed base counterweights enable an expressive asymmetrical cantilever?',
          'Why does rubbing dark oxide or patina into recessed grooves while polishing raised edges clarify 3-D form?',
        ],
        transfer: 'Check both physical mechanics (load path, trussing, torque balance) and optical surface behavior (how matte, satin, burnished, or oxidized finishes interact with directional light).',
        check: {
          prompt: 'How does darkening recessed carved grooves while lightly burnishing raised ridges affect a 3-D surface?',
          choices: [
            'It intensifies tonal contrast and clarifies spatial depth',
            'It flattens carved contours into a uniform matte silhouette',
            'It weakens the structural load path of the underlying base',
            'It eliminates all directional shadows under raking light',
          ],
          answerIndex: 0,
          rationale: 'Concentrating darker stain or patina in hollows while polishing elevated edges amplifies light-to-shadow contrast, making sculptural relief and planar transitions read crisply.',
        },
      },
      {
        heading: '4.3 3-D Studio Safety, Silica/Fume Ventilation, PPE & Hazardous Disposal',
        keyTerms: ['Crystalline Silica', 'Wet-Wiping & HEPA', 'Local Exhaust Ventilation', 'NIOSH Respirator & PPE', 'Exothermic Resin Cure'],
        content: 'Responsible 3-D craft protects lung, eye, skin, and studio health every day. Dry clay dust, glaze powders, plaster dust, and carved stone release respirable crystalline silica—a serious chronic lung hazard—so ceramic studios forbid dry sweeping, relying instead on wet-sponging surfaces, HEPA filtration, and NIOSH-approved N95/P100 particulate respirators when mixing dry glazes. Wood and metal workshops require ANSI Z87.1 eye protection, hearing protection, tied-back hair, zero loose sleeves/jewelry near rotating saws or lathes, and welding helmets plus fume extraction during brazing or welding. Two-part epoxy/polyester resins and patina acids demand nitrile gloves, splash goggles, and active local exhaust ventilation—and thick resin pours must be staged in shallow layers to prevent dangerous exothermic overheating. Never pour liquid plaster or glaze slurry down standard sinks, as hardened plaster permanently blocks plumbing and heavy-metal glazes require hazardous-waste settling traps.',
        examples: [
          'Silica dust control: cleaning dried clay tables with a damp sponge and water bucket rather than whisk-broom sweeping dust into the breathing zone.',
          'Plaster disposal: letting leftover plaster harden inside a flexible rubber bowl, flexing it out into solid trash, and rinsing hands in a dedicated sediment bucket—never a sink drain.',
          'Woodshop machine safety: removing rings/dangling necklaces, fastening long hair, wearing safety glasses, and using push blocks on table saws.',
        ],
        nonExamples: [
          'Dry-sweeping bone-dry stoneware clay scraps across a shared ceramics studio without wet mopping.',
          'Pouring leftover wet plaster of Paris down a sink drain with running water.',
          'Mixing two-part urethane resin or spraying lacquer indoors inside a windowless closet without a vapor cartridge respirator or exhaust hood.',
        ],
        misconception: 'Believing running extra tap water washes wet plaster harmlessly down a sink; plaster cures chemically even underwater inside drain traps, hardening into solid stone blockages.',
        dataRows: [
          ['Silica / Clay Dust', 'Wet-sponge cleaning, clay traps, and P100/N95 for dry mixing', 'Dry-sweeping dust clouds into studio air'],
          ['Plaster & Glaze Waste', 'Cure plaster solid in trash; settle glaze in trap buckets', 'Pouring wet plaster or heavy-metal glaze down sinks'],
          ['Resin / Welding / Saws', 'Exhaust ventilation, nitrile gloves, ANSI goggles, no loose cloth', 'Casting deep epoxy indoors without fume extraction'],
        ],
        retrieval: [
          'Why is wet-sponging mandatory instead of dry-sweeping in ceramics and stone-carving studios?',
          'Explain why running water cannot prevent liquid plaster from clogging studio plumbing.',
        ],
        transfer: 'On studio-safety questions, select engineering controls first (wet methods, local exhaust ventilation, clay/plaster traps) paired with matched PPE (P100/N95 for dust, organic-vapor cartridges for solvents, ANSI eye protection).',
        check: {
          prompt: 'Why must studio artists never rinse liquid plaster of Paris directly down a sink drain?',
          choices: [
            'Plaster cures chemically underwater and blocks pipes solid',
            'Plaster dissolves copper drain pipes through acid corrosion',
            'Plaster floats endlessly and clogs municipal water filters',
            'Plaster evaporates into toxic chlorine gas when wet',
          ],
          answerIndex: 0,
          rationale: 'Plaster sets through an exothermic hydration reaction that hardens even while submerged in water, rapidly forming rock-solid blockages inside sink traps and plumbing lines.',
        },
      },
      {
        heading: '4.4 Multi-Angle Studio Photography, Raking Light & Neutral Backdrops',
        keyTerms: ['Seamless Sweep Backdrop', 'Raking Side Light', 'Key & Fill Ratio', 'Depth of Field (f/8-f/11)', 'Color Calibration'],
        content: 'AP 3-D portfolios are evaluated entirely through digital images—meaning photography quality directly affects how clearly readers perceive craftsmanship, texture, and spatial depth. A seamless curved paper or cloth sweep (neutral gray, matte black, or soft off-white contrasting with the sculpture\'s value) eliminates distracting horizon seams, desks, and hallway clutter. Positioning a diffused primary key light at roughly 45 degrees off-axis (raking light) with a softer reflector fill card on the opposite side models roundness, highlights carved textures, and preserves crisp shadow edges without blowing out highlights. Using a tripod, moderate aperture (f/8-f/11) for sharp front-to-back depth of field, and neutral white balance ensures true material color without heavy artificial filters.',
        examples: [
          'Backdrop contrast: photographing pale unglazed porcelain against a matte mid-charcoal seamless sweep makes subtle white rims and shadow gradients stand out unmistakably.',
          'Sculptural lighting: angling a diffused softbox 45 degrees to the left with a white foam-core bounce card on the right models curved ceramic planes cleanly.',
          'Depth of field: shooting on a tripod at f/11 keeps both the foreground cantilevered tip and the rear structural spine crisp and legible.',
        ],
        nonExamples: [
          'Photographing a white plaster sculpture against a glaring white wall with harsh direct phone flash.',
          'Leaving backpacks, lockers, electrical outlets, and teacher posters visible behind the sculpture.',
          'Applying dramatic neon Instagram color filters that distort true wood, glaze, or patina colors.',
        ],
        misconception: 'Assuming uniform flat lighting from directly in front of the camera is ideal; flat frontal light flattens 3-D forms into 2-D cutouts, whereas angled key-plus-fill lighting reveals real volume and surface tactility.',
        dataRows: [
          ['Seamless Backdrop', 'Uncluttered neutral sweep contrasting with piece value', 'Classroom clutter or matching white-on-white background'],
          ['Lighting Setup', '45° diffused key light + gentle bounce fill card', 'Harsh on-camera flash flattening sculptural shadows'],
          ['Camera Settings', 'Tripod, f/8-f/11 sharp focus, accurate white balance', 'Blurry handheld shots or color-distorting social filters'],
        ],
        retrieval: [
          'Why should a pale unglazed porcelain vessel be photographed against a matte mid-gray or charcoal seamless sweep?',
          'How do a 45-degree diffused key light and a gentle bounce fill card improve 3-D photographic legibility?',
        ],
        transfer: 'Pick photographic solutions featuring seamless neutral backdrops, angled diffused key lighting with soft fill, tripod sharpness across depth of field, and accurate unmanipulated color.',
        check: {
          prompt: 'Which lighting setup best reveals carved surface texture and round volume on a 3-D sculpture?',
          choices: [
            'Angled diffused key light paired with soft bounce fill',
            'Direct on-camera flash aimed flatly at the front face',
            'Overhead fluorescent classroom tubes with no directional contrast',
            'Colored party spotlights projecting neon patterns over patina',
          ],
          answerIndex: 0,
          rationale: 'An angled diffused key light (around 45 degrees) creates gentle shadow modeling across ridges and hollows while a bounce reflector keeps shadow details legible without flattening depth.',
        },
      },
      {
        heading: '4.5 Originality, Appropriation Boundaries & Ethical Attribution in 3-D Portfolios',
        keyTerms: ['Plagiarism Policy', 'Transformative Use', 'Public Domain vs. Copyright', 'AI-Generation Prohibition', 'Found-Object Ethics'],
        content: 'College Board AP Art and Design policies enforce strict ethical integrity: submitting work copied from another artist, fabricated primarily by another person, cast directly from commercial molds/toys without substantial transformation, or generated using artificial intelligence tools violates portfolio policy and risks score cancellation. Using a purchased commercial ceramic slip-cast mold or downloading an online 3-D printable STL sculpture authored by someone else is unacceptable even if painted differently. Ethical appropriation in contemporary 3-D art—such as incorporating mass-produced found hardware or referencing a historical architectural motif—must substantially transform form, context, and meaning through the student\'s own hands-on fabrication and transparent process documentation.',
        examples: [
          'Ethical 3-D printing: modeling an original parametric ceramic-mold geometry from scratch in CAD, printing the original master, casting slip clay, and hand-carving every surface.',
          'Transparent documentation: photographing original clay sketches and progressive fabrication states to verify authentic student authorship.',
          'Substantial transformation: disassembling salvaged umbrella ribs and re-engineering them into an original kinetic light pavilion.',
        ],
        nonExamples: [
          'Downloading a free dragon STL mesh online, 3-D printing it unchanged, and spray-painting it metallic bronze for Selected Works.',
          'Slip-casting a commercial hobby-shop mug mold and claiming only the painted polka dots as 3-D sculptural design.',
          'Using generative AI image tools to create synthetic "sculpture photographs" or letting a studio mentor weld the primary structure.',
        ],
        misconception: 'Thinking 3-D printing itself is prohibited in AP 3-D Art and Design; digital fabrication tools (CAD, laser cutters, 3-D printers) are completely valid when the student authors the original 3-D geometry and integrates fabrication with personal inquiry.',
        dataRows: [
          ['Original Digital Fab', 'Student authors original 3-D CAD/parametric geometry', 'Printing downloaded online STL sculptures unchanged'],
          ['Commercial Molds', 'Student builds original master and mold from scratch', 'Slip-casting store-bought hobby molds unmodified'],
          ['Authorship Integrity', 'Student executes primary craft; zero AI-generated imagery', 'Submitting mentor-built or AI-synthesized images'],
        ],
        retrieval: [
          'When is 3-D printing or laser-cutting ethically acceptable in an AP 3-D Art and Design portfolio?',
          'Why does painting a store-bought commercial slip-cast figurine fail AP 3-D originality standards?',
        ],
        transfer: 'Verify direct student authorship of the 3-D form itself—reject downloaded meshes, unmodified commercial molds, third-party fabrication, and AI-generated images.',
        check: {
          prompt: 'When does a 3-D printed element satisfy AP 3-D Art and Design originality standards?',
          choices: [
            'When the student models original 3-D geometry themselves',
            'When the student downloads a popular mesh and scales it',
            'When the student paints a commercial figurine in new colors',
            'When an AI generator outputs synthetic renders of a statue',
          ],
          answerIndex: 0,
          rationale: 'Digital fabrication is a valid 3-D medium only when the student personally designs the original three-dimensional form and integrates the process meaningfully with their artistic ideas.',
        },
      },
    ],
  },

  // ===================== UNIT 5: REVISION & 3-D SELECTED WORKS =====================
  {
    unit: 5,
    summary: 'Curate 5 standout 3-D Selected Works (2 views each = 10 digital images, 40% weight), synthesize materials-processes-ideas, align with holistic rubric criteria, revise through studio critique, and write crisp commentary.',
    objective: 'Curate, critique, revise, and document three-dimensional Selected Works demonstrating mature synthesis of materials, processes, and ideas.',
    sections: [
      {
        heading: '5.1-5.2 3-D Selected Works (5 Works × 2 Views = 10 Images) & Material-Process-Idea Synthesis',
        keyTerms: ['Selected Works (40%)', '10 Digital Images (5×2)', 'Materials-Processes-Ideas Synthesis', 'Complementary Second View', 'Portfolio Curation'],
        content: 'Unlike AP 2-D and AP Drawing (which submit 5 physical Selected Works), AP 3-D Art and Design submits Selected Works ENTIRELY digitally: 5 distinct sculptural/3-D works, each documented with 2 complementary views, totaling exactly 10 digital images (40% of the portfolio score). Selected Works may overlap with pieces from the Sustained Investigation OR be completely independent standalone works—the sole priority is showcasing the artist\'s highest synthesis of materials, processes, ideas, and 3-D craftsmanship. Pairing a clean three-quarter overall view (View 1) with an opposite-side elevation, overhead spatial shot, or crisp joinery/interior detail view (View 2) proves 360-degree resolution. True synthesis occurs when material choice, fabrication process, and conceptual idea reinforce one another seamlessly—for example, stitching fragile translucent beeswax-coated rice paper over bent willow ribs to evoke delicate botanical seed pods.',
        examples: [
          'Complementary 2-view pairing: View 1 shows the full 3/4 silhouette of an interlocking cedar chair maquette; View 2 shows an angled detail revealing wedge-tenon joinery and interior void alignment.',
          'Tight synthesis: firing unglazed reclaimed river clay into cracked interlocking plates to explore drought memory—material, process, and concept speak as one.',
          'Independent curation: selecting 3 standout Sustained Investigation pieces plus 2 exceptional independent metalwork pieces to maximize overall 3-D quality.',
        ],
        nonExamples: [
          'Mailing 5 fragile physical ceramic sculptures in a cardboard box (AP 3-D Selected Works are submitted strictly as 10 digital images!).',
          'Submitting two nearly identical camera angles rotated only 5 degrees apart for the same Selected Work.',
          'Including a technically weak work in Selected Works just to keep all 5 works tied to the Sustained Investigation theme.',
        ],
        misconception: 'Thinking AP 3-D students mail 5 physical sculptures like AP Drawing students mail 5 flat works on paper; AP 3-D Selected Works are ALWAYS submitted digitally as 5 works × 2 views = 10 digital images.',
        dataRows: [
          ['3-D Selected Works', '5 works × 2 views each = 10 digital images (40% score)', 'Attempting to mail physical 3-D sculptures'],
          ['View 1 + View 2 Pair', 'Overall 3/4 view + opposite angle or structural detail', 'Two nearly identical shots showing no new 3-D info'],
          ['M-P-I Synthesis', 'Material properties & craft actively advance the idea', 'Decorative surface mismatched to concept or structure'],
        ],
        retrieval: [
          'How does the AP 3-D Selected Works submission format (10 digital images) differ from AP Drawing Selected Works?',
          'What makes a second photographic view genuinely complementary for a 3-D Selected Work?',
        ],
        transfer: 'Verify exact AP 3-D portfolio numbers (`15` Sustained Investigation + `10` Selected Works = `25` digital images total) and ensure Selected Works prioritize peak M-P-I synthesis across 2 informative views per work.',
        check: {
          prompt: 'How are the five AP 3-D Art and Design Selected Works submitted for scoring?',
          choices: [
            'As ten digital images showing two views per work',
            'As five mailed physical sculptures shipped in padded crates',
            'As five single frontal digital photographs without alternate views',
            'As fifteen digital process slides merged with Sustained Investigation',
          ],
          answerIndex: 0,
          rationale: 'AP 3-D Art and Design Selected Works are submitted completely digitally—two complementary views of each of five 3-D works, totaling 10 digital images (40% of the score).',
        },
      },
      {
        heading: '5.3 Holistic Rubric Alignment & 3-D vs. 2-D Portfolio Distinction',
        keyTerms: ['3-D Design Issues', 'Visual Evidence', 'Synthesis & Craft', 'Portfolio Fit (3-D vs. 2-D)', 'Iterative Growth'],
        content: 'AP 3-D readers evaluate portfolios strictly through visible evidence of three-dimensional art and design skills: occupied/unoccupied space, mass, volume, plane, depth, light/shadow on physical forms, structural craftsmanship, and the synthesis of materials, processes, and ideas. A frequent error is submitting works that are fundamentally 2-D—such as flat collage, painted wooden boxes whose design lives solely on painted surfaces, or shallow relief with minimal spatial activation—into a 3-D portfolio. High-scoring portfolios demonstrate sustained inquiry evolution across works (visible risk-taking, structural problem-solving, and intentional revision) paired with mature technical control across every angle, seam, base, and surface finish.',
        examples: [
          'True 3-D activation: transforming a flat paper sheet via folded origami structural ribs into a freestanding cantilevered light sculpture that occupies depth from all angles.',
          'Visible growth across rubric criteria: early piece relies on timid box walls; later pieces open sweeping pierced voids and precision mitered corners.',
          'Boundary clarity: a hand-built ceramic vessel with carved relief belongs in 3-D, whereas a photograph of street shadows printed flat belongs in 2-D.',
        ],
        nonExamples: [
          'Painting a flat landscape onto the outside of a store-bought wooden jewelry box and submitting it as a 3-D sculpture.',
          'Submitting five identical safe pottery shapes with zero structural ambition or surface/form synthesis.',
          'Relying on written claims of "deep experimentation" when all 15 images look virtually unchanged.',
        ],
        misconception: 'Assuming any artwork made on a thick wooden panel automatically qualifies as strong 3-D design; unless the work actively engages physical depth, volume, spatial planes, and multi-angle form, it functions as 2-D.',
        dataRows: [
          ['Core 3-D Evidence', 'Volume, void, planar depth, structure, and 360° cohesion', 'Flat painted imagery applied onto a pre-made box'],
          ['Rubric Priority', 'Visible inquiry + practice/experimentation/revision + M-P-I synthesis', 'Technical neatness alone with zero conceptual growth'],
          ['Portfolio Fit', 'Physical depth drives visual meaning across angles', '2-D graphic layout mounted on thick foam board'],
        ],
        retrieval: [
          'Why would a flat acrylic painting executed on a store-bought wooden crate score poorly in AP 3-D Art and Design?',
          'What visible qualities distinguish a top-tier AP 3-D portfolio across inquiry, revision, and synthesis?',
        ],
        transfer: 'Check that every proposed portfolio work genuinely activates 3-D space (depth, volume, void, plane, structure) rather than merely decorating a 2-D surface.',
        check: {
          prompt: 'Which studio project best exemplifies genuine 3-D design issues rather than disguised 2-D work?',
          choices: [
            'Folded basswood planes enclosing cantilevered voids',
            'A flat ink comic drawn onto the lid of a store-bought box',
            'A digital poster mounted thickly onto half-inch foam board',
            'A shallow watercolor portrait framed under deep acrylic glass',
          ],
          answerIndex: 0,
          rationale: 'Interlocking cantilevered basswood planes actively engage physical volume, negative void, structural load, and multi-angle spatial depth—the core hallmarks of 3-D Art and Design.',
        },
      },
      {
        heading: '5.4 Structured Studio Critique, Structural Revision & Risk-Taking Refinement',
        keyTerms: ['Descriptive Critique', 'Structural Diagnosis', 'Intentional Revision', 'Risk-Taking Iteration', 'Visual Hierarchy'],
        content: 'Productive studio critique moves past vague praise ("I like it") into structured visual and structural diagnosis: (1) Describe what the 3-D form actually does across all angles (mass distribution, shadow flow, joinery visibility); (2) Analyze how materials and spatial choices support or contradict the guiding question; and (3) Propose actionable revisions. If peers note that a hanging ceramic installation looks static from the side or that visible hot-glue beads distract from delicate paper folds, the artist executes an authentic revision—re-engineering concealed wire loops, opening a central sightline void, or testing a cleaner stitched seam. Documenting before-and-after revisions directly inside the Sustained Investigation demonstrates courageous studio problem-solving.',
        examples: [
          'Actionable critique feedback: "From the rear three-quarter view, the solid clay back feels heavy and blocks light; piercing two asymmetrical voids would pull rhythm around all 360 degrees."',
          'Revision follow-through: replacing protruding brass bolts with recessed wooden dowels after critique notes hardware competes with organic carved curves.',
          'Constructive risk: testing a delicate cantilevered stoneware arch knowing one test may slump, then adjusting rib thickness on the second iteration.',
        ],
        nonExamples: [
          'Offering empty critique comments ("Looks awesome!" or "It\'s weird") with zero spatial or material specificity.',
          'Ignoring repeated peer feedback that a sculpture\'s base wobbles or appears unfinished from behind.',
          'Treating critique suggestions as harsh personal attacks rather than technical tools for strengthening 3-D impact.',
        ],
        misconception: 'Thinking revision means discarding an entire piece and starting over on an unrelated idea; targeted revision refines specific spatial, structural, or surface weaknesses while keeping the core inquiry advancing.',
        dataRows: [
          ['Descriptive Critique', 'Names exact angle, mass/void balance, and joinery impact', 'Generic emotional reactions like "cool" or "boring"'],
          ['Targeted Revision', 'Modifies void, base, seam, or finish to solve a diagnosis', 'Abandoning the inquiry whenever a challenge appears'],
          ['Documenting Growth', 'Before/after maquettes and tests prove studio learning', 'Hiding iterative prototypes from the portfolio'],
        ],
        retrieval: [
          'What three steps turn a casual classroom comment into an actionable 3-D studio critique?',
          'How should an artist document a critique-driven structural revision inside a Sustained Investigation?',
        ],
        transfer: 'Select critique responses that diagnose concrete 3-D variables (silhouette from alternate angles, void activation, joinery cleanliness, surface contrast) and propose focused structural revisions.',
        check: {
          prompt: 'Which peer critique comment offers the most actionable guidance for revising a freestanding sculpture?',
          choices: [
            'Opening a void on the dense back would unify all angles',
            'Your sculpture looks really neat and shows lots of effort',
            'Sculpture is harder than drawing so keep doing your best',
            'I personally prefer bright blue glaze over natural brown wood',
          ],
          answerIndex: 0,
          rationale: 'Pinpointing a specific spatial weakness (a dense, closed rear plane) and suggesting a concrete 3-D structural revision (piercing a void for 360-degree unity) gives clear, actionable studio direction.',
        },
      },
      {
        heading: '5.5 Concise Written Commentary: Dimensions (H×W×D), Materials, Processes & Ideas',
        keyTerms: ['Dimensions (H × W × D)', 'Materials Field (100 chars)', 'Processes Field (100 chars)', 'Ideas Field (100 chars)', 'Precision Editing'],
        content: 'Every image in an AP 3-D portfolio includes compact metadata fields—height × width × depth in inches (essential because digital photos alone cannot prove whether a piece is 4 inches or 6 feet tall!), materials (up to 100 characters), processes (up to 100 characters), and for Selected Works a concise 100-character statement of ideas. Precision matters tremendously: writing "Grogged stoneware, iron oxide wash, oxidized copper wire" tells readers far more than "clay and stuff," while "Coil-built, carved leather-hard, Cone 6 electric oxidation, cold-riveted" communicates exact studio mastery in 72 characters. Consistently verifying H×W×D accuracy (or noting "N/A — process maquettes" where appropriate on process slides) ensures readers immediately grasp scale and craftsmanship.',
        examples: [
          'Crisp Materials (56 chars): "Reclaimed white oak, blackened brass rods, beeswax oil."',
          'Crisp Processes (76 chars): "Steam-bent lamination, mortise-and-tenon joinery, hand-planed, oil-rubbed."',
          'Crisp Selected Works Idea (86 chars): "Interlocking cantilevered arcs contrast architectural tension with sheltered interior."',
        ],
        nonExamples: [
          'Entering only two dimensions (14 × 10 in) while leaving depth blank for a freestanding 3-D sculpture.',
          'Writing vague metadata ("Mixed media" / "Made by hand") that hides technical craft and material specificity.',
          'Typing 160-character paragraphs that exceed the 100-character field cap and cut off mid-word.',
        ],
        misconception: 'Assuming the compact 100-character Materials, Processes, and Ideas fields are minor clerical boxes; readers scan those fields immediately alongside every image to confirm technical vocabulary, scale, and M-P-I alignment.',
        dataRows: [
          ['Dimensions (H×W×D)', 'All 3 physical axes in inches establish true scale', 'Omitting depth on a three-dimensional form'],
          ['Materials (<=100c)', 'Specific clay body, timber species, alloy, or finish', 'Vague single-phrase label like "mixed media"'],
          ['Processes (<=100c)', 'Exact craft verbs (coiled, Cone 6, lost-wax, mortised)', 'Uninformative label like "sculpted and glued"'],
        ],
        retrieval: [
          'Why is recording all three dimensions (Height × Width × Depth) critical when scoring AP 3-D digital images?',
          'Draft a crisp <=100-character Materials entry and Processes entry for a coiled, burnished stoneware vessel.',
        ],
        transfer: 'Verify exact 3-axis dimensions (H×W×D), specific technical material/process vocabulary, and compliance with the 100-character field limits on metadata and commentary items.',
        check: {
          prompt: 'Which Processes entry best uses the 100-character AP 3-D image metadata field?',
          choices: [
            'Coil-built, carved leather-hard, Cone 6 fired, oxidized',
            'Made carefully by hand in art class over three weeks',
            'Sculpted with clay tools and finished nicely at the end',
            'Built using various three-dimensional artistic techniques',
          ],
          answerIndex: 0,
          rationale: 'Naming exact technical methods—coil-building, leather-hard carving, Cone 6 firing, and oxide finishing—conveys concrete 3-D craftsmanship concisely well within the 100-character limit.',
        },
      },
    ],
  },
];

function build3dArtDiagrams(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'AP 3-D Unit 1: Sustained Investigation Spatial Inquiry & Documentation Loop',
      summary: 'Connects open spatial guiding questions, rapid maquette prototyping, multi-angle process documentation, and concise <=1,200-character written evidence.',
      nodes: [
        { id: 'u1-n1', label: 'Spatial Guiding Question', detail: 'Open 3-D tension driving all 15 digital images (60%).' },
        { id: 'u1-n2', label: 'Maquettes & Material Tests', detail: '1:10 prototypes, glaze tiles, and joinery experiments.' },
        { id: 'u1-n3', label: 'Multi-Angle Sequencing', detail: '3/4 views + crisp details tracing inquiry growth.' },
        { id: 'u1-n4', label: 'Written Evidence (<=1,200c)', detail: 'Links named structural pivots directly to inquiry.' },
      ],
      edges: [
        { from: 'u1-n1', to: 'u1-n2', label: 'tested via' },
        { from: 'u1-n2', to: 'u1-n3', label: 'documented in' },
        { from: 'u1-n3', to: 'u1-n4', label: 'articulated by' },
      ],
    },
    {
      unit: 2,
      title: 'AP 3-D Unit 2: Mass, Volume, Void, Scale & Light-Shadow System',
      summary: 'Maps occupied mass and unoccupied void across additive/subtractive/cast/assemblage forms, asymmetrical balance, square-cube scaling, and raking light.',
      nodes: [
        { id: 'u2-n1', label: 'Mass, Volume & Void', detail: 'Occupied positive bulk vs. pierced negative space.' },
        { id: 'u2-n2', label: '4 Form Processes & Planes', detail: 'Additive, subtractive, replacement, assemblage; 360° rhythm.' },
        { id: 'u2-n3', label: 'Balance & Kinetics', detail: 'Center of gravity, counterweights (F1d1=F2d2), site fit.' },
        { id: 'u2-n4', label: 'Scale Ratios & Raking Light', detail: 'Linear s -> Area s² -> Volume s³; 45° light models depth.' },
      ],
      edges: [
        { from: 'u2-n1', to: 'u2-n2', label: 'shaped through' },
        { from: 'u2-n2', to: 'u2-n3', label: 'stabilized by' },
        { from: 'u2-n3', to: 'u2-n4', label: 'scaled & lit via' },
      ],
    },
    {
      unit: 3,
      title: 'AP 3-D Unit 3: Ceramics, Wood/Metal, Casting, Fiber & Architectural Craft',
      summary: 'Organizes 3-D fabrication across ceramic shrinkage/cones, wood joinery/annealing, undercut piece molds/lost-wax, soft/assemblage unity, and human-scale architecture/wearables.',
      nodes: [
        { id: 'u3-n1', label: 'Ceramics & Kiln Cones', detail: 'Leather-hard joins, 10-14% shrinkage, Cone 06 < Cone 6 < 10.' },
        { id: 'u3-n2', label: 'Wood, Metal & Armatures', detail: 'Mortise-tenon, annealing; remove steel before firing.' },
        { id: 'u3-n3', label: 'Molds & Lost-Wax Casting', detail: 'Piece/silicone+mother molds, 100:70 plaster, sprues/vents.' },
        { id: 'u3-n4', label: 'Fiber, Models & Wearables', detail: 'Unified assemblage, 1:24 maquettes, ergonomic wearables.' },
      ],
      edges: [
        { from: 'u3-n1', to: 'u3-n2', label: 'contrasts rigid' },
        { from: 'u3-n2', to: 'u3-n3', label: 'reproduced via' },
        { from: 'u3-n3', to: 'u3-n4', label: 'expands into' },
      ],
    },
    {
      unit: 4,
      title: 'AP 3-D Unit 4: Structural Load, Surface Patina, Safety & Documentation Flow',
      summary: 'Links structural load paths and cantilever balance with expressive patina finishes, wet-method silica/fume safety, seamless multi-angle photography, and originality ethics.',
      nodes: [
        { id: 'u4-n1', label: 'Load Paths & Cantilevers', detail: 'Triangulated bracing, pinned plinths, torque equilibrium.' },
        { id: 'u4-n2', label: 'Surface, Texture & Patina', detail: 'Darkened recesses + satin/burnished ridges clarify planes.' },
        { id: 'u4-n3', label: 'Studio Safety & Disposal', detail: 'Wet-sponge silica control, exhaust hoods, zero sink plaster.' },
        { id: 'u4-n4', label: 'Photo & Originality Ethics', detail: 'Seamless sweep, f/8-f/11, student-authored 3-D forms.' },
      ],
      edges: [
        { from: 'u4-n1', to: 'u4-n2', label: 'finished with' },
        { from: 'u4-n2', to: 'u4-n3', label: 'safeguarded by' },
        { from: 'u4-n3', to: 'u4-n4', label: 'presented with' },
      ],
    },
    {
      unit: 5,
      title: 'AP 3-D Unit 5: Critique, Revision & 10-Image Selected Works Curation',
      summary: 'Integrates descriptive studio critique and targeted structural revision into 5 standout Selected Works (2 views each = 10 digital images) with crisp H×W×D and <=100c metadata.',
      nodes: [
        { id: 'u5-n1', label: 'Studio Critique Diagnosis', detail: 'Audit 360° silhouette, voids, seams, and concept fit.' },
        { id: 'u5-n2', label: 'Intentional 3-D Revision', detail: 'Refine structure, balance, and surface finish purposefully.' },
        { id: 'u5-n3', label: 'Selected Works (5×2 = 10)', detail: 'Digital-only curation pairing 3/4 view + detail/alt view.' },
        { id: 'u5-n4', label: 'H×W×D & <=100c Metadata', detail: 'Precise dimensions, materials, processes, and ideas.' },
      ],
      edges: [
        { from: 'u5-n1', to: 'u5-n2', label: 'drives focused' },
        { from: 'u5-n2', to: 'u5-n3', label: 'culminates in' },
        { from: 'u5-n3', to: 'u5-n4', label: 'anchored by' },
      ],
    },
  ];

  const diagrams = specs.map((d) => {
    const ch = chapters[d.unit - 1];
    return {
      id: `ap-3d-diag-${String(d.unit).padStart(2, '0')}`,
      domainId: ch.domainId,
      chapterId: ch.id,
      title: d.title,
      diagramType: 'concept-flow',
      accessibleTextSummary: d.summary,
      nodes: d.nodes,
      edges: d.edges,
      references: unitReferences(d.unit),
    };
  });

  const diagramPlacements = diagrams.map((diag, idx) => ({
    id: `ap-3d-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: diag.id,
    chapterId: diag.chapterId,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-section-summary',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { ART_3D_CHAPTER_SPECS, build3dArtDiagrams };

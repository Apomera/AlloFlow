#!/usr/bin/env node
'use strict';

// Study layers for AP 3-D Art and Design Native Learning Library:
// 5 quickReference, 30 glossary (6/unit), 6 playbooks, 4 unscored 3-D Portfolio workshops
// (unique planningFrame, successCriteria, sampleOutline, commonPitfalls, taskParts),
// 20 flashcards (back >= 80c), 5 memoryAids, 20 routes, 10 sessions, 5 spacedPlans,
// 5 unitReviewRoutes, 3 reviewLadders, 3 40-MCQ practiceForms.

const { ART_3D_UNITS, unitReferences } = require('./ap_3d_art_and_design_blueprint.cjs');

function build3dArtStudyLayers(chapters, items) {
  const chId = (u) => `ap-3d-ch-${String(u).padStart(2, '0')}`;
  const unitId = (u) => ART_3D_UNITS[u - 1].id;

  // 1. Quick Reference (5)
  const quickReference = [
    {
      id: 'ap-3d-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: 3-D Sustained Investigation & Written Evidence',
      keyFacts: [
        'Sustained Investigation = 15 digital images (60% of score) + written evidence <= 1,200 characters total (including spaces).',
        'Process documentation (maquettes, glaze test tiles, joinery trials) directly evidences practice, experimentation, and revision.',
        'Three-quarter angles + targeted detail shots convey physical depth far better than dead-on flat frontal photos.',
        'Originality requires transforming structural/natural principles—never copying published sculptures or commercial molds.',
      ],
      decisionRules: [
        'Anchor every new piece in an open spatial guiding question rather than a repetitive object list.',
        'Budget ~450 chars for the inquiry statement and ~700 chars for concrete material/process pivots.',
        'Order the 15 images so readers clearly trace risk-taking, troubleshooting, and spatial maturation.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-3d-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Mass, Volume, Void, Scale Ratios & Balance',
      keyFacts: [
        'Mass = dense physical weight; Volume = enclosed spatial extent; Void = designed unoccupied negative space.',
        'Four processes: Additive (coil/weld/laminate), Subtractive (carve), Replacement (mold/cast), Assemblage (join parts).',
        'Square-Cube Law: multiplying linear scale by s multiplies surface area by s² and volume/mass by s³ (2× linear = 8× volume!).',
        'Cantilever torque equilibrium: F₁ × d₁ = F₂ × d₂; keep center of gravity inside base footprint.',
      ],
      decisionRules: [
        'Convert feet to inches (×12) or meters to centimeters (×100) before dividing by maquette scale ratio (1:12, 1:24, 1:50).',
        'Distinguish bas-relief (shallow) from high relief (>50% projection with deep undercuts) and freestanding 360° forms.',
        'Evaluate every freestanding sculpture from front, sides, rear, and oblique angles so no back face stays flat.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-3d-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Ceramics, Wood/Metal, Casting, Fiber & Maquettes',
      keyFacts: [
        'Clay shrinkage math: Fired = Wet × (1 - r); Wet = Fired / (1 - r) (e.g., 18 cm fired at 10% shrinkage = 20 cm wet).',
        'Orton kiln cones: Cone 06 bisque (~999°C) < Cone 6 mid-fire (~1,222°C) < Cone 10 high-fire (~1,305°C).',
        'Never kiln-fire rigid metal armatures inside clay; anneal work-hardened copper/brass to restore ductility.',
        'Plaster casting mix ≈ 100:70 plaster-to-water by weight (sift plaster into water); bronze-to-wax casting weight ≈ 10:1.',
      ],
      decisionRules: [
        'Join ceramic slabs strictly at matching leather-hard moisture using score, slip, compression, and interior coil.',
        'Solve deep mold undercuts using multi-part rigid piece molds or flexible silicone inside a rigid mother mold.',
        'Include a proportional human scale figure in architectural maquettes and verify smooth ergonomics on wearables.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-3d-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Load Paths, Patina, Studio Safety & Documentation',
      keyFacts: [
        'Darkened oxide/patina in recessed hollows paired with satin/burnished raised ridges intensifies 3-D tonal clarity.',
        'Silica safety: ALWAYS wet-sponge clay/stone dust (never dry-sweep); use P100/N95 respirators for dry glaze powders.',
        'NEVER pour wet plaster or heavy-metal glaze down sinks—plaster sets underwater and permanently blocks pipes.',
        'Studio photo standard: neutral seamless sweep contrasting with piece value, 45° diffused key + bounce fill, tripod f/8-f/11.',
      ],
      decisionRules: [
        'Apply engineering controls first (wet methods, exhaust ventilation, settling traps) plus matched PPE.',
        'Stage thick two-part resin pours in shallow lifts to prevent dangerous exothermic overheating.',
        'Verify student authorship on digital fabrication—original student CAD geometry is valid; downloaded STLs are not.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-3d-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Critique, Revision & 10-Image 3-D Selected Works',
      keyFacts: [
        'AP 3-D Selected Works = 5 works × 2 views each = 10 digital images (40% of score) — submitted 100% digitally (no mailed works).',
        'Total AP 3-D portfolio image count = 15 Sustained Investigation + 10 Selected Works = 25 digital images.',
        'Metadata limits: Dimensions (H × W × D in inches), Materials (<=100 chars), Processes (<=100 chars), Ideas (<=100 chars).',
        'Selected Works may overlap with Sustained Investigation or stand independently—curate purely for peak M-P-I synthesis.',
      ],
      decisionRules: [
        'Pair View 1 (overall three-quarter silhouette) with View 2 (opposite angle, overhead spatial shot, or crisp joinery detail).',
        'Reject works whose design lives only on flat painted box faces; require real spatial depth, volume, and 3-D craft.',
        'Use descriptive critique (observe -> analyze -> revise specific void/balance/seam) to document authentic growth.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (30 terms — 6 per Unit)
  const glossarySpecs = [
    [1, 'Sustained Investigation (AP 3-D)', 'Fifteen digital images (60% of the AP 3-D score) plus <=1,200 characters of written evidence demonstrating inquiry-driven practice, experimentation, and revision.'],
    [1, 'Maquette', 'A small-scale three-dimensional preliminary model used to test proportion, silhouette, structural balance, and light-shadow interplay before full-scale fabrication.'],
    [1, 'Guiding Question', 'An open-ended conceptual and spatial inquiry prompt that steers iterative material experiments and structural decisions across a portfolio series.'],
    [1, 'Process Documentation', 'Clean photographs of sketches, maquettes, glaze test tiles, joinery trials, and in-progress states providing visible proof of experimentation and revision.'],
    [1, 'Three-Quarter View', 'An oblique camera angle rotated roughly 35-45 degrees off center that displays front planes, side depth, interior voids, and silhouette simultaneously.'],
    [1, 'Transformative Originality', 'Synthesizing observed natural structures, engineering principles, or cultural craft lineages into genuinely original student-authored 3-D forms.'],
    [2, 'Mass vs. Volume', 'Mass refers to dense physical bulk and material weight, whereas volume describes the total three-dimensional space occupied or enclosed—even by thin shells.'],
    [2, 'Void (Negative Space)', 'Intentional unoccupied space piercing through, carved into, or framed around a three-dimensional form to activate sightlines and visual lightness.'],
    [2, 'Additive / Subtractive / Replacement / Assemblage', 'The four primary sculptural processes: building up material, carving away block, mold-casting molten/liquid media, and joining distinct fabricated/found parts.'],
    [2, 'High Relief (Haut-Relief)', 'Wall-anchored sculpture projecting more than half its full depth from the background plane, creating pronounced undercuts and dramatic cast shadows.'],
    [2, 'Kinetic Sculpture', 'Three-dimensional artwork engineered with pivots, bearings, or counterweights so wind, gravity, or viewer interaction produces real physical motion.'],
    [2, 'Square-Cube Scaling Law', 'Geometric rule stating that multiplying linear dimensions by scale factor s increases surface area by s² and material volume/weight by s³.'],
    [3, 'Leather-Hard Clay', 'Intermediate drying state when clay holds firm architectural edges yet stays moist enough to score, slip, join slabs, carve, and trim cleanly.'],
    [3, 'Orton Pyrometric Cone', 'Standardized ceramic heat-work scale where leading-zero cones are cooler (Cone 06 bisque ≈ 999°C) than whole-number cones (Cone 6 ≈ 1,222°C; Cone 10 ≈ 1,305°C).'],
    [3, 'Mortise-and-Tenon Joint', 'Interlocking woodworking joint inserting a carved tongue (tenon) into a matching recessed cavity (mortise) for superior shear and cantilever strength.'],
    [3, 'Annealing', 'Controlled heating and cooling of work-hardened non-ferrous metals (copper, brass, silver) to realign crystalline structure and restore malleability.'],
    [3, 'Undercut & Mother Mold', 'An overhanging contour that locks rigid molds onto a sculpture, solved via multi-part piece molds or flexible silicone cradled in a rigid outer mother mold.'],
    [3, 'Lost-Wax Casting (Cire Perdue)', 'Replacement metal-casting workflow encasing a sprued and vented wax model in refractory investment, burning out the wax, and pouring molten bronze.'],
    [4, 'Cantilever Torque Balance', 'Rotational equilibrium in overhanging 3-D structures governed by force times lever arm (F₁d₁ = F₂d₂) so the combined center of gravity remains inside the base.'],
    [4, 'Patina', 'Chemical, thermal, or mineral surface oxidation applied to metal or sculptural finishes to deepen color, contrast hollows, and evoke time or atmosphere.'],
    [4, 'Respirable Crystalline Silica', 'Microscopic quartz dust released by dry clay, glaze powders, and stone carving that causes chronic lung injury unless controlled via wet-wiping and P100/N95 PPE.'],
    [4, 'Exothermic Resin Cure', 'Heat-releasing chemical cross-linking of two-part epoxy or polyester resins that can overheat, crack, or emit hazardous fumes if poured too deeply in one lift.'],
    [4, 'Seamless Sweep & Raking Light', 'Curved neutral studio backdrop eliminating distracting seams paired with a 45-degree diffused key light and bounce fill to model 3-D depth accurately.'],
    [4, 'Ethical Digital Fabrication', 'Using CAD, 3-D printing, or laser cutting legitimately by authoring original 3-D geometry rather than printing downloaded online STL meshes.'],
    [5, '3-D Selected Works (10 Images)', 'Five standout 3-D artworks submitted entirely digitally via two complementary views each (10 digital images total, 40% of the AP 3-D portfolio score).'],
    [5, 'Materials-Processes-Ideas Synthesis', 'Holistic integration in which chosen physical materials, technical fabrication craft, and conceptual intent mutually amplify one another.'],
    [5, 'Descriptive Studio Critique', 'Structured peer review moving from objective 360-degree visual observation to material-concept analysis and actionable structural revision proposals.'],
    [5, 'Intentional Revision', 'Purposeful alteration of scale, void, balance, joinery, or surface treatment guided by critique or structural failure to deepen a Sustained Investigation.'],
    [5, 'H × W × D Scale Metadata', 'Mandatory three-axis height, width, and depth measurements in inches providing unambiguous physical scale alongside digital portfolio photographs.'],
    [5, '3-D vs. 2-D Portfolio Fit', 'Boundary confirming AP 3-D works activate physical depth, volume, and multi-angle spatial relationships rather than flat surface decoration on a box.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-3d-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-3d-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Turning a Repetitive Object List into a True 3-D Sustained Investigation',
      targetMisconception: 'Submitting 15 near-identical vessels or unrelated class assignments instead of documenting iterative spatial inquiry.',
      stages: [
        { stage: 1, title: 'Reframe Subject as Spatial Question', instruction: 'Replace "ceramic bowls" with a spatial tension ("How can asymmetrical pierced walls and altered rims shift perceived stability?").' },
        { stage: 2, title: 'Build 3 Rapid Maquettes', instruction: 'Test three contrasting scale, void, and balance variables in cardboard/clay and photograph the progression cleanly.' },
        { stage: 3, title: 'Connect Written Evidence to Visual Pivots', instruction: 'Within 1,200 characters, cite exact structural changes across numbered works that answered new questions.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-3d-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mastering Scale Ratios & Square-Cube Volume Math Without Under-Budgeting',
      targetMisconception: 'Assuming doubling a sculpture\'s linear size only doubles surface finish area and casting material weight.',
      stages: [
        { stage: 1, title: 'Unify Units Before Ratio Scaling', instruction: 'Convert feet -> inches (×12) or meters -> cm (×100), then divide by the scale denominator (1:12, 1:24, 1:50).' },
        { stage: 2, title: 'Separate Linear (s), Area (s²), and Volume (s³)', instruction: 'For 2× linear enlargement: budget 4× glaze/patina area and 8× solid material volume (or switch to hollow walls).' },
        { stage: 3, title: 'Check Center of Gravity & Torque', instruction: 'Verify cantilever counterweight balance via F₁d₁ = F₂d₂ and keep net weight safely over the base footprint.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-3d-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Preventing Ceramic Cracks, Cone Confusion & Armature Blowouts',
      targetMisconception: 'Confusing Orton Cone 06 with Cone 6, joining wet clay to bone-dry clay, or firing rigid metal inside clay.',
      stages: [
        { stage: 1, title: 'Match Leather-Hard Moisture', instruction: 'Assemble slabs and appendages only at matching leather-hard dryness with deep scoring, slip, and interior coil compression.' },
        { stage: 2, title: 'Apply Shrinkage & Cone Math', instruction: 'Compute wet target size via Fired / (1 - r); remember Cone 06 (~999°C) < Cone 6 (~1,222°C) < Cone 10 (~1,305°C).' },
        { stage: 3, title: 'Remove Rigid Cores Before Firing', instruction: 'Hollow thick walls evenly, remove metal/wood cores before bone-dry stage, or use burn-out paper cores.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-3d-pb-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Solving Mold Undercuts & Casting Ratios Cleanly',
      targetMisconception: 'Pouring a one-piece rigid plaster mold over undercut forms or dumping water onto dry plaster powder.',
      stages: [
        { stage: 1, title: 'Map Parting Lines & Undercuts', instruction: 'Check every overhang; split rigid plaster molds along zero-undercut seams with registration keys, or use silicone + mother mold.' },
        { stage: 2, title: 'Follow 100:70 Plaster-Into-Water Mix', instruction: 'Sift measured plaster smoothly into measured room-temperature water, wait to slake, and stir gently to avoid air pockets.' },
        { stage: 3, title: 'Include Sprues & Air Vents', instruction: 'Verify dedicated entry channels and escape vents on closed resin or lost-wax bronze molds.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-3d-pb-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Upgrading 3-D Studio Safety & Photographic Legibility',
      targetMisconception: 'Dry-sweeping clay dust, rinsing plaster in sinks, or shooting sculptures with harsh frontal flash against cluttered walls.',
      stages: [
        { stage: 1, title: 'Lock Wet Safety & Trap Disposal', instruction: 'Wet-sponge silica dust, wear P100/N95 for dry mixes, exhaust resin/welding fumes, and cure plaster solid for trash.' },
        { stage: 2, title: 'Build a Neutral Seamless Sweep', instruction: 'Select matte gray, black, or off-white seamless paper contrasting strongly with the piece\'s tonal value.' },
        { stage: 3, title: 'Light at 45° with Tripod f/8-f/11', instruction: 'Position a diffused key light at 45° plus bounce fill card to model ridges/hollows sharply without glare.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-3d-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Curating 10 High-Impact 3-D Selected Works Images & <=100c Metadata',
      targetMisconception: 'Submitting redundant second views, flat painted boxes, or vague 100-character metadata ("mixed media / made by hand").',
      stages: [
        { stage: 1, title: 'Audit True 3-D Depth & Synthesis', instruction: 'Verify all 5 works activate physical depth, volume, structure, and tight materials-processes-ideas unity.' },
        { stage: 2, title: 'Pair Complementary View 1 + View 2', instruction: 'Combine a 3/4 overall view with an opposite-side elevation, overhead spatial shot, or crisp joinery/surface detail.' },
        { stage: 3, title: 'Sharpen H×W×D & <=100c Fields', instruction: 'Enter exact H×W×D inches plus dense technical terms in Materials, Processes, and Ideas under 100 characters each.' },
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Four Unscored 3-D Studio Portfolio Workshops (100% unique arrays across all 4!)
  const constructedResponseWorkshops = [
    {
      id: 'ap-3d-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Portfolio Workshop 1: 3-D Sustained Investigation Spatial Inquiry Plan',
      taskType: 'Unscored Studio Planning: Sustained Investigation Inquiry & 15-Image Arc',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Design an original AP 3-D Art and Design Sustained Investigation blueprint centered on a spatial tension of your choice (such as architectural shelter vs. vulnerability, organic compression vs. rigid geometry, or wearable armor vs. kinetic lightness). Draft (1) an open-ended spatial guiding question, (2) a 3-stage progression across 15 digital images (including specific maquette/process documentation slots), and (3) a <=1,200-character written evidence draft linking structural pivots directly to your inquiry.',
      taskParts: [
        'Part A (Guiding Spatial Question): Write a single open-ended question naming both conceptual inquiry and concrete 3-D spatial variables (void, cantilever, scale, material tension).',
        'Part B (15-Image Progression Map): Outline Early Explorations (Images 1-4), Experimental Structural Pivots & Process Slides (Images 5-10), and Resolved Synthesis Works (Images 11-15).',
        'Part C (<=1,200-Char Written Evidence Draft): Draft both written responses (Inquiry + Practice/Experimentation/Revision) citing specific material/process changes within 1,200 characters total.',
      ],
      planningFrame: [
        'Step 1 (5 min — Inquiry Focus): Eliminate narrow subject lists; pair one conceptual question with two manipulable 3-D variables (e.g., hollow interior void + asymmetrical cantilevered balance).',
        'Step 2 (10 min — Maquette & Slot Budget): Reserve 3-4 of the 15 image slots for high-clarity process composites (1:10 cardboard maquettes, glaze tiles, joinery stress tests) and 11-12 for resolved multi-angle forms.',
        'Step 3 (10 min — 1,200-Char Precision Audit): Count characters including spaces; trim biographical filler and insert concrete craft verbs (laminated, pierced, annealed, mortised).',
      ],
      successCriteria: [
        'Guiding question is open-ended and specifically requires three-dimensional spatial investigation rather than 2-D imagery.',
        '15-image map visibly demonstrates progressive experimentation, risk-taking, and structural revision rather than uniform repetition.',
        'Written evidence draft stays strictly <=1,200 characters (including spaces) and cites exact material/structural pivots.',
      ],
      sampleOutline: [
        '1. Guiding Question: "How can interlocking bent-wood ribs and pierced ceramic shells explore the tension between protective architectural enclosure and fragile openness?"',
        '2. Images 1-4 (Early Trials): Cardboard 1:10 spatial maquettes + initial closed stoneware dome discovering overly heavy visual mass.',
        '3. Images 5-10 (Experimentation & Revision): Process slide of pierced rib tests + laminated ash-veneer frames + hybrid clay-and-timber cantilevers opening interior light channels.',
        '4. Images 11-15 (Mature Synthesis): Three large-scale hollow rib-and-stoneware forms photographed at 3/4 angles plus one crisp joinery detail showing mortised wood hugging raw clay.',
        '5. Written Evidence Note (980 chars): Explains how early heavy domes prompted piercing asymmetrical voids and steam-bending timber trusses to shift balance from static mass to airy suspended volume.',
      ],
      commonPitfalls: [
        'Writing a closed theme ("sculptures about nature") that produces 15 disconnected objects with no visible structural arc.',
        'Reserving zero slots for maquettes, failed joinery tests, or material experimentation.',
        'Exceeding the 1,200-character written evidence limit or wasting space on personal backstory instead of studio decisions.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-3d-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Portfolio Workshop 2: Structural Materials-Processes-Ideas Synthesis Audit',
      taskType: 'Unscored Technical Studio Audit: Engineering, Scale & Material Craft',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Audit one ambitious 3-D studio piece (ceramic sculpture, architectural maquette, cast bronze/plaster form, welded kinetic mobile, or ergonomic wearable). Specify (1) exact target dimensions (H×W×D) and scale/shrinkage or load calculations, (2) fabrication & joinery plan (clay moisture/cone, wood/metal joints, mold parting lines, or armature strategy), (3) surface patina/finish aligned with conceptual intent, and (4) mandatory studio safety and waste-disposal controls.',
      taskParts: [
        'Part A (Quantitative Engineering Check): Calculate exact scale ratio, ceramic wet-to-fired shrinkage, square-cube volume impact, or cantilever counterweight torque (`F1*d1 = F2*d2`).',
        'Part B (Fabrication & Joinery Architecture): Detail step-by-step construction, load paths into the base, and why chosen materials and processes physically embody the conceptual idea.',
        'Part C (Surface & Safety Protocol): Specify tactile/optical finish (matte oxide, burnish, patina, oil) plus wet-cleaning, ventilation, PPE, and disposal safeguards.',
      ],
      planningFrame: [
        'Phase 1 (Quantify First): Run exact shrinkage (`Wet = Fired / (1 - r)`), plaster mix (`100:70`), or torque (`F1*d1 = F2*d2`) checks before cutting timber or wedging clay.',
        'Phase 2 (Stress-Test Weak Links): Inspect every overhang, joint seam, undercut, and base ratio (`H:Base`) to prevent collapse or mold lock.',
        'Phase 3 (Safety Gate): Match every studio hazard (crystalline silica, welding fumes, exothermic epoxy, wet plaster) to its engineering control and PPE.',
      ],
      successCriteria: [
        'Includes at least one verified quantitative studio calculation (shrinkage, scale ratio, volume scaling, or counterweight balance).',
        'Fabrication method matches material physics (e.g., no metal armatures fired in clay; mortise-tenon over end-grain butt joints; mother mold for silicone).',
        'Surface finish and studio safety protocols are concrete, thorough, and aligned with the piece\'s conceptual intent.',
      ],
      sampleOutline: [
        '1. Target Form & Math: Cantilevered Cone 6 stoneware vessel (target fired height 22.0 cm at 12% shrinkage -> build 25.0 cm wet; hollow 8 mm uniform walls save ~70% clay mass).',
        '2. Structural Craft: Coiled over removable newspaper core; leather-hard slabs scored, slipped, and compressed with interior coils; weighted foot ring keeps center of gravity inside base.',
        '3. M-P-I Surface Synthesis: Grogged dark clay left unglazed outside with rubbed iron oxide in carved flutes contrasts with satin celadon interior lining to evoke weathered canyon walls.',
        '4. Safety & Disposal: Wet-sponge cleanup only (zero dry sweeping), P100 respirator when weighing dry oxide, sediment bucket for glaze rinses.',
      ],
      commonPitfalls: [
        'Forgetting clay shrinkage when designing interlocking ceramic parts or lids that must fit wood/metal frames.',
        'Leaving rigid wire or wood supports sealed inside kiln-fired clay walls.',
        'Omitting silica wet-wiping, fume ventilation, or plaster-trap disposal steps from the fabrication plan.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-3d-ws-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Portfolio Workshop 3: Multi-Angle Documentation & Revision Critique Log',
      taskType: 'Unscored Studio Review: 360° Photography & Critique-Driven Revision',
      estimatedMinutes: 20,
      unscored: true,
      prompt: 'Conduct a rigorous 360-degree visual audit and documentation upgrade for an in-progress 3-D work. Document (1) two specific structural, spatial, or surface weaknesses diagnosed from alternate viewing angles (side, rear, overhead, or close-up), (2) concrete physical revisions to execute before final documentation, and (3) a studio photography plan specifying seamless backdrop value, 45-degree key/fill lighting, camera aperture/tripod discipline, and complementary View 1 + View 2 framing.',
      taskParts: [
        'Part A (360° Diagnostic Critique): Identify two measurable visual/structural issues (e.g., dead flat rear plane, top-heavy silhouette, distracting hot-glue seams, or glaring surface finish).',
        'Part B (Actionable Studio Revision): Describe exact material/structural edits (piercing voids, upgrading to riveted/mortised seams, adjusting patina contrast) and how they strengthen inquiry.',
        'Part C (Documentation Rig Spec): Design backdrop contrast, directional raking light + bounce reflector placement, f/8-f/11 depth-of-field plan, and complementary primary/secondary camera angles.',
      ],
      planningFrame: [
        'Inspect All 6 Views: Rotate piece through front, left, rear, right, top-down, and low-oblique angles before locking geometry.',
        'Separate Craft Fixes from Concept Pivots: Clean up visible adhesives, rough burrs, and wobbly bases FIRST; then refine spatial voids and light interaction.',
        'Shoot Clean Evidence: Eliminate classroom backgrounds with a matte seamless paper sweep and test 45° key light vs. harsh frontal glare.',
      ],
      successCriteria: [
        'Critique diagnoses concrete 3-D spatial or craft issues from non-frontal views rather than offering vague praise.',
        'Revision steps physically resolve the diagnosed structural, void, joinery, or surface flaws.',
        'Photography plan enforces neutral backdrop contrast, raking key-plus-fill illumination, tripod depth of field, and zero color-distorting filters.',
      ],
      sampleOutline: [
        '1. 360° Diagnosis: Front 3/4 view reads dynamically, but the rear elevation appears flat and sealed, and exposed clear epoxy drips catch harsh glare along lower joints.',
        '2. Physical Revision: Carve two asymmetrical sightline voids connecting back to interior cavity, sand away epoxy beads, and reinforce hidden wooden dowel pins finished in matte oil.',
        '3. Backdrop & Lighting Rig: Matte charcoal seamless sweep contrasting with pale maple planes; diffused 45° key lamp left + white foam-core fill card right; tripod at f/11, neutral white balance.',
        '4. Complementary Views: View 1 captures full front-left 3/4 silhouette; View 2 shifts to rear-right oblique angle highlighting newly pierced light tunnel and flush dowel craft.',
      ],
      commonPitfalls: [
        'Photographing sculptures in front of classroom shelves, lockers, or window glare.',
        'Using direct on-camera flash that erases carved surface texture and turns concave hollows flat.',
        'Submitting two nearly identical camera angles that fail to prove 360-degree sculptural resolution.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-3d-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Portfolio Workshop 4: 3-D Selected Works 10-Image Curation & <=100c Commentary',
      taskType: 'Unscored Portfolio Curation: 5 Works × 2 Views & Metadata Precision',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Curate a complete AP 3-D Art and Design Selected Works slate (5 distinct 3-D artworks × 2 complementary digital views = 10 digital images, 40% of score). For each of the 5 works, verify genuine 3-D spatial activation (excluding flat 2-D-on-a-box pieces), specify View 1 and View 2 camera roles, record exact H × W × D dimensions in inches, and draft crisp <=100-character entries for Materials, Processes, and Ideas.',
      taskParts: [
        'Part A (5-Work Curation Rationale): Select 5 peak works (combining standout Sustained Investigation and/or independent 3-D pieces) showing range of spatial mastery and craft.',
        'Part B (10-Image View Pairing Matrix): Assign a distinct informational role to View 1 and View 2 for every work so all 10 slots reveal volume, 360° structure, and craft details.',
        'Part C (<=100-Char Metadata Table): Write exact H × W × D inches plus <=100-character Materials, Processes, and Ideas statements with crisp studio vocabulary.',
      ],
      planningFrame: [
        'Quality Over Theme Lock: Remember Selected Works do NOT have to match the Sustained Investigation theme—always pick your 5 strongest 3-D syntheses.',
        'Verify 10-Image Digital Parity: Confirm 5 works × 2 views = 10 digital files (no mailed sculptures) and check zero duplicate angles.',
        'Character-Count Every Box: Verify Materials <=100c, Processes <=100c, and Ideas <=100c with specific clay/wood/metal terms and strong action verbs.',
      ],
      successCriteria: [
        'Curates exactly 5 genuinely three-dimensional works documented across 10 non-redundant digital images (2 complementary views per work).',
        'Every work includes full 3-axis H × W × D measurements in inches establishing unambiguous scale.',
        'All Materials, Processes, and Ideas entries stay <=100 characters while conveying precise technical craft and M-P-I synthesis.',
      ],
      sampleOutline: [
        '1. Work 1 (18×12×10 in — Stoneware & Ash Rib Vessel): View 1 = front 3/4 silhouette; View 2 = top-oblique interior void detail. Materials (52c): "Grogged stoneware, steam-bent white ash, iron oxide." Processes (67c): "Coiled, carved leather-hard, Cone 6 oxidation, mortised timber rib." Ideas (84c): "Pierced clay walls and tensioned ribs explore protective yet porous spatial shelter."',
        '2. Work 2 (9×14×14 in — 1:24 Courtyard Pavilion Maquette): View 1 = corner eye-level view with scale figure; View 2 = roof-off daylight circulation view.',
        '3. Work 3 (11×8×6 in — Forged Copper & Brass Wearable Collar): View 1 = sculpted bust profile; View 2 = rear counterweight clasp and annealed texture detail.',
        '4. Work 4 (24×16×9 in — Cast Plaster & Reclaimed Wire Cantilever): View 1 = full balanced profile; View 2 = close-up of recessed patina seam and wire tension joinery.',
        '5. Work 5 (15×15×12 in — Tensioned Sisal & Willow Basketry Form): View 1 = full suspended shadow view; View 2 = low-angle translucent rib intersection detail.',
      ],
      commonPitfalls: [
        'Omitting depth (D) from H × W × D dimensions or forgetting to state units in inches.',
        'Writing generic filler ("mixed media / sculpted by hand / expresses emotion") instead of concrete technical vocabulary.',
        'Including a weak fifth work solely for thematic uniformity instead of curating peak 3-D craftsmanship.',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (20 — 4 per Unit, unique canonical fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'AP 3-D Sustained Investigation Image & Written Budget', 'Requires 15 digital images (60% of portfolio score) plus <=1,200 characters total (including spaces) of written evidence explaining the spatial guiding question and documented practice, experimentation, and revision.'],
    [1, 'Role of Maquettes & Process Images in 3-D Inquiry', 'Small-scale cardboard, wire, or clay maquettes plus glaze test tiles and joinery mock-ups test proportion, voids, and balance rapidly while supplying direct visual evidence of studio experimentation and revision.'],
    [1, 'Three-Quarter View vs. Flat Frontal 3-D Photography', 'Rotating a freestanding sculpture 35-45 degrees into a three-quarter angle displays front planes, side depth, interior voids, and outer silhouette together instead of flattening 3-D mass into a 2-D cutout.'],
    [1, 'Transformative Research vs. Copying in AP 3-D', 'Ethical visual research studies underlying natural trusses, joinery, or craft engineering and transforms them into original student-authored forms—never reproducing commercial molds, figurines, or published sculptures.'],
    [2, 'Distinguishing Physical Mass, Enclosed Volume & Void', 'Mass measures dense material weight (carved stone), volume measures enclosed 3-D spatial extent (even in thin wire shells), and void is designed unoccupied negative space piercing or framing the sculpture.'],
    [2, 'Four Primary Sculptural Form-Making Processes', 'Additive builds material up (coiling, welding, laminating), subtractive carves away solid block (wood/stone), replacement casts liquid/molten media into molds, and assemblage joins distinct fabricated or found parts.'],
    [2, 'Square-Cube Scaling Law (Linear s, Area s², Volume s³)', 'Multiplying every linear dimension of a 3-D maquette by scale factor s increases surface finish/glaze area by s² (2× -> 4×) and multiplies solid material volume and weight by s³ (2× -> 8×).'],
    [2, 'Cantilever Counterweight Torque Rule (F₁d₁ = F₂d₂)', 'To balance an overhanging cantilevered sculpture or kinetic mobile arm without tipping, multiply load by lever arm on both sides of the pivot (e.g., 3 kg at 40 cm requires 8 kg at 15 cm) and keep net center of gravity inside the base.'],
    [3, 'Ceramic Linear Shrinkage Formulas (Wet <-> Fired)', 'Because clay shrinks ~10-14% during drying and firing, Fired = Wet × (1 - r) and Wet = Fired / (1 - r); for an 18 cm fired porcelain cylinder at 10% shrinkage, throw it 20.0 cm tall wet.'],
    [3, 'Orton Kiln Cone Order (Cone 06 vs. Cone 6 vs. Cone 10)', 'Leading-zero Orton cones are cooler than whole-number cones: low-fire/bisque Cone 06 (~999°C) is 223°C cooler than mid-fire stoneware Cone 6 (~1,222°C), while high-fire Cone 10 reaches ~1,305°C.'],
    [3, 'Why Rigid Metal Armatures Cannot Stay Inside Kiln Clay', 'Clay shrinks 10-14% during drying and firing while metal expands thermally; leaving steel rods inside shatters ceramic walls, so artists use removable cores, burn-out paper, or cut-hollow-reassemble workflows.'],
    [3, 'Solving Mold Undercuts & Plaster-to-Water Mixing Ratio', 'Overhanging undercuts lock rigid 1-piece molds onto casts, requiring multi-part piece molds or flexible silicone cradled inside a rigid mother mold; mix casting plaster at ~100:70 plaster-to-water by weight (sifting plaster into water).'],
    [4, 'Expressive Patina & Optical Depth on 3-D Surfaces', 'Darkening recessed carved hollows with oxide or chemical patina while burnishing or satin-polishing raised edges intensifies light-to-shadow contrast and makes sculptural planes read crisply.'],
    [4, 'Respirable Crystalline Silica & Ceramic Studio Hygiene', 'Dry clay, stone, and glaze powders release carcinogenic crystalline silica; studios prohibit dry sweeping and mandate wet-sponge cleanup, HEPA vacuums, clay traps, and P100/N95 respirators during dry mixing.'],
    [4, 'Why Wet Plaster Must Never Enter Studio Sink Drains', 'Plaster of Paris cures through an exothermic hydration reaction that hardens rock-solid even underwater inside plumbing traps; always cure leftover plaster solid in flexible bowls and dispose in solid trash.'],
    [4, 'Studio Photography Rig for AP 3-D Digital Images', 'Use a matte neutral seamless sweep contrasting with the piece\'s tonal value, diffused 45-degree raking key light plus soft bounce reflector, tripod stability at f/8-f/11, and accurate unmanipulated white balance.'],
    [5, 'AP 3-D Selected Works Format (5 Works × 2 Views = 10)', 'Unlike AP Drawing\'s 5 mailed physical works, AP 3-D Selected Works are submitted 100% digitally as 5 standout sculptures documented across 2 complementary views each—10 digital images accounting for 40% of the score.'],
    [5, 'Genuine 3-D Design vs. Disguised 2-D Surface Work', 'Strong AP 3-D pieces activate real physical depth, enclosed volume, structural joinery, and 360-degree spatial planes rather than applying flat paintings or shallow graphic collages onto store-bought boxes.'],
    [5, 'Three-Step Descriptive 3-D Studio Critique Protocol', 'Effective critique first describes objective 360-degree spatial/craft evidence, next analyzes alignment between materials, processes, and inquiry, and finally proposes specific structural or surface revisions.'],
    [5, 'AP 3-D Image Metadata Limits (H×W×D & <=100 Chars)', 'Every 3-D work records all three physical dimensions (Height × Width × Depth in inches) plus concise <=100-character Materials, Processes, and Ideas fields packed with exact craft terminology.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-3d-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (5 — 1 per Unit)
  const memoryAidSpecs = [
    [1, '15 + 10 = 25 Images & 1,200-Char Inquiry Anchor (Unit 1)', 'SI = 15 images (60%) + <=1,200c written evidence; SW = 5 works × 2 views = 10 digital images (40%); always pair 3/4 views with maquette/process proof.'],
    [2, 'M-V-V + A-S-R-A + Square-Cube s / s² / s³ (Unit 2)', 'Mass/Volume/Void + Additive/Subtractive/Replacement/Assemblage; doubling linear scale = 4× surface area and 8× volume; cantilever torque F₁d₁ = F₂d₂.'],
    [3, '06 < 6 < 10 Cones + 100:70 Plaster + No Kiln Steel (Unit 3)', 'Leather-hard score-slip-coil; Wet = Fired/(1-r); Cone 06 (~999°C) < Cone 6 (~1,222°C) < Cone 10 (~1,305°C); silicone needs mother mold; remove steel before firing.'],
    [4, 'Wet Silica, Trash Plaster, 45° Sweep & Original CAD (Unit 4)', 'Never dry-sweep clay or pour plaster in sinks; ventilate epoxy/welds; light at 45° key + fill on contrasting seamless sweep; student must author 3-D CAD geometry.'],
    [5, '5×2 Digital SW + H×W×D + M-P-I <=100c (Unit 5)', 'AP 3-D Selected Works = 10 digital views (View 1 = 3/4 overall, View 2 = opposite/detail); verify all 3 axes (H×W×D) and pack technical craft verbs inside 100 chars.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-3d-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this anchor during ${ART_3D_UNITS[unit - 1].shortLabel} critique, studio planning, and portfolio review.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (20 — 1 per section)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-3d-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the studio craft matrices, and complete ${matchingItems.length} aligned AP 3-D items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 5 unit sprints + 4 portfolio workshop sprints + 1 full synthesis sprint)
  const studySessionPlans = [
    ...ART_3D_UNITS.map((u, idx) => ({
      id: `ap-3d-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 4 sections and ${u.targetItems} original AP 3-D foundation items.`,
      steps: [
        `Read all 4 sections of ${chapters[idx].title} and review the 4-node spatial concept flow diagram.`,
        'Complete all 4 inline knowledge checks before consulting rationales.',
        `Practice ${u.targetItems} unit-aligned spatial design, studio craft, calculation, and portfolio curation items.`,
        'Review the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-3d-session-06',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 6: Workshop 1 Sprint — 3-D Sustained Investigation & <=1,200c Evidence',
      durationMinutes: 45,
      focus: 'Draft an open spatial guiding question, 15-image progression with maquettes, and <=1,200-character written evidence.',
      steps: [
        'Complete Portfolio Workshop 1 (3-D Sustained Investigation Spatial Inquiry Plan).',
        'Audit against Playbook 1 to eliminate repetitive object lists and biographical filler.',
        'Drill flashcards 1-4.',
      ],
      sectionIds: [chapters[0].sections[0].id, chapters[0].sections[1].id],
    },
    {
      id: 'ap-3d-session-07',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Session 7: Workshop 2 Sprint — Scale Math, Ceramics, Casting & Structural Engineering',
      durationMinutes: 50,
      focus: 'Apply clay shrinkage, Orton cones, square-cube scaling, cantilever torque, and mold undercut strategy cleanly.',
      steps: [
        'Complete Portfolio Workshop 2 (Structural Materials-Processes-Ideas Synthesis Audit).',
        'Verify calculations and material physics via Playbooks 2, 3, and 4.',
        'Drill flashcards 5-12.',
      ],
      sectionIds: [chapters[1].sections[3].id, chapters[2].sections[0].id, chapters[2].sections[2].id],
    },
    {
      id: 'ap-3d-session-08',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Session 8: Workshop 3 Sprint — Studio Safety, 360° Critique & Seamless Photography',
      durationMinutes: 45,
      focus: 'Upgrade silica/plaster safety habits, diagnose 360-degree structural flaws, and build a crisp raking-light studio rig.',
      steps: [
        'Complete Portfolio Workshop 3 (Multi-Angle Documentation & Revision Critique Log).',
        'Verify safety & studio lighting setup via Playbook 5.',
        'Drill flashcards 13-16.',
      ],
      sectionIds: [chapters[3].sections[1].id, chapters[3].sections[2].id, chapters[4].sections[2].id],
    },
    {
      id: 'ap-3d-session-09',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 9: Workshop 4 Sprint — 10-Image 3-D Selected Works & <=100c Metadata',
      durationMinutes: 45,
      focus: 'Curate 5 standout 3-D Selected Works across 10 complementary digital views with exact H×W×D and <=100c metadata.',
      steps: [
        'Complete Portfolio Workshop 4 (3-D Selected Works 10-Image Curation & Commentary).',
        'Audit 3-D vs. 2-D portfolio fit and metadata precision via Playbook 6.',
        'Drill flashcards 17-20.',
      ],
      sectionIds: [chapters[4].sections[0].id, chapters[4].sections[1].id, chapters[4].sections[3].id],
    },
    {
      id: 'ap-3d-session-10',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 10: Full 40-MCQ Balanced AP 3-D Portfolio Synthesis Simulation',
      durationMinutes: 55,
      focus: 'Synthesize all 5 units and 25 topics (1.1-5.5) under timed 40-MCQ conditions.',
      steps: [
        'Complete Practice Form A (40 balanced items across Units 1-5).',
        'Route missed items directly to linked sections and playbooks.',
        'Finish with a rapid spaced pass across all 20 flashcards.',
      ],
      sectionIds: chapters.map((c) => c.sections[0].id),
    },
  ];

  // 9. Spaced Review Plans (5)
  const spacedReviewPlans = ART_3D_UNITS.map((u, idx) => ({
    id: `ap-3d-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-check ${u.shortLabel} principles, studio calculations, and portfolio decision rules at expanding intervals.`,
  }));

  // 10. Unit Review Routes (5)
  const unitReviewRoutes = ART_3D_UNITS.map((u, idx) => ({
    id: `ap-3d-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'ap-3d-ladder-01',
      title: 'Tier 1: Spatial Inquiry, Mass/Volume/Void & Scale Geometry (Units 1-2)',
      description: 'Lock in open 3-D guiding questions, maquettes, <=1,200c written evidence, four sculptural processes, balance, and square-cube scaling.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-3d-ladder-02',
      title: 'Tier 2: Fabrication Craft, Ceramics, Casting, Safety & Photo Rig (Units 3-4)',
      description: 'Master clay shrinkage/cones, wood/metal joinery, undercut molds, patina light contrast, silica/plaster safety, and 45° studio photography.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id, constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-3d-ladder-03',
      title: 'Tier 3: Critique, Revision & 10-Image 3-D Selected Works Mastery (Unit 5)',
      description: 'Integrate 360° descriptive critique, purposeful structural revision, 5×2 digital Selected Works curation, and exact H×W×D / <=100c metadata.',
      chapterIds: [chId(5)],
      workshopIds: [constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 balanced 40-MCQ simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 40 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-3d-form-a',
      title: 'Practice Form A: Balanced 5-Unit AP 3-D Art and Design 40-MCQ Simulation',
      description: '40 original text-accessible items spanning all 5 AP 3-D domains and 25 topics (1.1-5.5).',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-3d-form-b',
      title: 'Practice Form B: Spatial Principles, Scale Math & Fabrication 40-MCQ',
      description: '40 original items emphasizing mass/void, scale ratios, ceramic shrinkage, casting, and structural stability.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-3d-form-c',
      domainId: unitId(5),
      title: 'Practice Form C: Surface, Safety, Documentation & Selected Works 40-MCQ',
      description: '40 original items emphasizing patina, silica/fume safety, multi-angle photography, ethics, and 10-image curation.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(2),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { build3dArtStudyLayers };

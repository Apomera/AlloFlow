#!/usr/bin/env node
'use strict';

// Study layers for AP Drawing Native Learning Library:
// 5 quickReference, 30 glossary (6/unit), 6 playbooks, 4 unscored Drawing Portfolio workshops
// (unique planningFrame, successCriteria, sampleOutline, commonPitfalls, taskParts),
// 20 flashcards (back >= 80c), 5 memoryAids, 20 routes, 10 sessions, 5 spacedPlans,
// 5 unitReviewRoutes, 3 reviewLadders, 3 40-MCQ practiceForms.

const { DRAWING_UNITS, unitReferences } = require('./ap_drawing_blueprint.cjs');

function buildDrawingStudyLayers(chapters, items) {
  const chId = (u) => `ap-draw-ch-${String(u).padStart(2, '0')}`;
  const unitId = (u) => DRAWING_UNITS[u - 1].id;

  // 1. Quick Reference (5)
  const quickReference = [
    {
      id: 'ap-draw-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Drawing Sustained Investigation & Ethics',
      keyFacts: [
        'Sustained Investigation = 15 digital images (60% of score) + <=1,200 characters total (including spaces) of written evidence.',
        'AP Drawing welcomes dry media, ink, watercolor, gouache, oil, acrylic, and printmaking whenever drawing issues lead the work.',
        '3-value thumbnails and annotated sketchbook spreads directly document practice, experimentation, and compositional revision.',
        'Originality forbids grid-copying published photos, celebrity headshots, or AI-generated imagery—shoot your own references or draw from life.',
      ],
      decisionRules: [
        'Frame an open guiding question naming manipulable drawing issues (mark-making, light, surface, edge control).',
        'Cite exact numbered works (e.g., Works 5-8) inside the 1,200-char written evidence to highlight concrete revisions.',
        'Preserve authentic personal mark-making rather than over-blending charcoal into sterile gray fog.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-draw-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Contour, Hatching, Line Weight, Gesture & Surface',
      keyFacts: [
        'Cross-contour lines wrap across interior surfaces to map curved 3-D volume even without tonal shading.',
        'Layer directional cross-hatching at gentle 20-45° oblique angles rather than stiff 90° plaid grids.',
        'Thick/dark lines advance spatially and anchor shadow undersides; thin/broken lines recede and preserve sunlit highlights.',
        'Subtractive charcoal lifts light out of toned ground via kneaded/vinyl erasers; sgraffito incises bright underlayers.',
      ],
      decisionRules: [
        'Start figure and organic drawings from the sweeping line of action and opposing hip/shoulder contrapposto shift.',
        'Draw from the shoulder for confident rhythmic arcs instead of cramped hesitant wrist dashes.',
        'Contrast thin translucent shadow washes with selective tactile impasto light ridges.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-draw-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Light Anatomy, Perspective, Sighting & Edges',
      keyFacts: [
        '6 light zones: Highlight -> Halftone -> Core Shadow (along terminator) -> Reflected Light (STRICTLY darker than halftones!) -> Cast Shadow -> Occlusion.',
        'Horizon Line ALWAYS equals viewer Eye Level; below eye level shows tops, above eye level shows undersides.',
        'Space 2-point vanishing points wide apart (often off-sheet) to prevent pinched wide-angle corner distortion.',
        'Atmospheric perspective compresses value contrast, softens edges, lowers detail, and shifts distant tones cooler/muted.',
      ],
      decisionRules: [
        'Keep your elbow locked straight with one eye closed during comparative pencil sighting so unit ratios stay accurate.',
        'Use stacked cross-contour ellipses and crisp T-overlaps to sell steep foreshortening convincingly.',
        'Reserve razor-sharp high-contrast edges for focal areas; let rear shadow contours melt into lost edges.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-draw-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Dry/Wet Media, Fat-Over-Lean, Print & Grounds',
      keyFacts: [
        'Vine charcoal erases cleanly for gesture layout; binder-bound compressed charcoal anchors matte glare-free blacks (unlike shiny 8B graphite).',
        'Oil painting fat-over-lean rule: higher-oil slower-drying layers ALWAYS go over leaner faster-drying underlayers to prevent cracking.',
        'Printmaking polarity: Relief (linocut/woodcut) inks RAISED ridges; Intaglio (drypoint burr/etching) inks RECESSED grooves; both print mirror-reversed.',
        'Paper tooth: Hot-press = smooth pen; Cold-press = versatile tooth; Rough = broken dry-brush; 300 gsm (140 lb) acid-free cotton resists wash buckling.',
      ],
      decisionRules: [
        'Use waterproof carbon India/sumi ink underneath transparent watercolor washes so linework stays razor crisp.',
        'Interleave finished charcoal and soft-pastel works with anti-static acid-free glassine (never static plastic wrap).',
        'Spray fixative outdoors/under exhaust and store oil-soaked rags in water-filled lidded metal safety cans.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-draw-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Critique Diagnostics & 5 Physical Selected Works',
      keyFacts: [
        'AP Drawing Selected Works = 5 ACTUAL PHYSICAL artworks mailed flat (40% of score) + uploaded digital companion images & text.',
        'Strict physical Selected Works ceiling: max 18 × 24 inches INCLUDING mat/backing; NO glass, NO rigid wooden stretcher bars, NO wet tacky paint.',
        'AP Drawing evaluates mark-making, line quality, light/shade, surface manipulation, and depth illusion (distinct from AP 2-D photo/logo layout).',
        'Per-work metadata: Dimensions (H × W inches), Materials (<=100 chars), Processes (<=100 chars), Selected Works Ideas (<=100 chars).',
      ],
      decisionRules: [
        'Run 10-foot squint checks (big value pattern), mirror flips (hidden tilts), and grayscale phone checks before locking final pieces.',
        'Keep oversized works (>18×24 in) inside digital Sustained Investigation slots; curate peak <=18×24 in works for physical Selected Works.',
        'Use nouns (media/grounds) in Materials and craft verbs (subtractive, cross-hatched, glazed) in Processes inside 100 chars.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (30 terms — 6 per Unit)
  const glossarySpecs = [
    [1, 'AP Drawing Sustained Investigation', 'Fifteen digital images (60% of score) plus <=1,200 characters of written evidence exploring an inquiry through mark-making, light, surface, and iterative revision.'],
    [1, 'Three-Value Thumbnail', 'Small rapid compositional study mapping dark, middle, and light value masses to lock focal hierarchy and cropping before starting a full-size drawing.'],
    [1, 'Drawing Issues', 'Core AP Drawing evaluation pillars: mark-making, line quality, light and shade, rendering of form, surface manipulation, and illusion of depth.'],
    [1, 'Visual Voice', 'An artist\'s recognizable mark-making sensibility, tonal atmosphere, and interpretive touch cultivated consistently across an evolving drawing series.'],
    [1, 'Direct Life Observation', 'Drawing physical subjects directly in real space to capture true binocular parallax, reflected light, and volumetric weight flattened by camera lenses.'],
    [1, 'Original Reference Ethics', 'AP policy requiring student-shot reference photos or live observation and strictly prohibiting copying published photographs or AI-generated imagery.'],
    [2, 'Cross-Contour Line', 'Lines traveling across the interior surface topography of a drawn form to reveal convex curves, hollows, and three-dimensional volume without shading.'],
    [2, 'Directional Cross-Hatching', 'Layering parallel strokes following surface form curvature at gentle 20-45° oblique angles to build luminous, non-mechanical tonal modeling.'],
    [2, 'Calligraphic Line Weight', 'Fluid thick-to-thin stroke modulation shifting dark heavy lines forward into shadow/weight and pale hairline contours backward into light or distance.'],
    [2, 'Line of Action & Contrapposto', 'Primary sweeping directional thrust uniting a figure\'s gesture paired with opposing shoulder-and-hip weight tilts showing living balance.'],
    [2, 'Subtractive (Reductive) Drawing', 'Toning a drawing ground mid-dark in vine charcoal first and actively lifting bright light planes out using kneaded, chamois, and vinyl erasers.'],
    [2, 'Sgraffito & Impasto', 'Tactile surface strategies: sgraffito incises crisp lines through dark upper media to reveal bright underlayers; impasto builds thick physical paint ridges.'],
    [3, 'Chiaroscuro & Tenebrism', 'Chiaroscuro models three-dimensional volume through graduated light and shade; tenebrism heightens drama with deep dark grounds pierced by bright spotlight.'],
    [3, 'Core Shadow vs. Occlusion Shadow', 'Core shadow is the darkest band ON a turning form past the light terminator; occlusion shadow is the pitch-dark crevice where two surfaces touch tightly.'],
    [3, 'Reflected Light Value Rule', 'Subtle light bounced from nearby surfaces into a form\'s shadowed underside that must ALWAYS stay darker than lit halftones to preserve form unity.'],
    [3, 'Horizon Line (Eye Level)', 'Horizontal reference line in linear perspective marking the viewer\'s exact eye height and anchoring vanishing points for receding horizontal planes.'],
    [3, 'Foreshortening & Sight-Size Measurement', 'Apparent length compression of forms angled toward the viewer, measured accurately via locked-arm pencil sighting, plumb lines, and T-overlaps.'],
    [3, 'Atmospheric Perspective & Lost Edges', 'Optical distance cues compressing value contrast and softening/losing peripheral shadow edges so sharp focal edges command immediate viewer attention.'],
    [4, 'Vine vs. Compressed Charcoal', 'Binder-free vine charcoal lifts cleanly for fluid gesture layout; binder-bound compressed charcoal creates rich dead-matte blacks without graphite shine.'],
    [4, 'Waterproof India Ink & Gouache', 'Carbon-based India ink dries permanent under transparent watercolor washes, while opaque matte gouache layers bright light strokes cleanly over dark tones.'],
    [4, 'Fat-Over-Lean Oil Rule', 'Archival oil-painting principle placing slower-drying higher-oil ("fat") paint layers over faster-drying leaner underlayers to prevent cracking.'],
    [4, 'Glazing vs. Scumbling', 'Glazing applies thin transparent color veils over dry lighter paint for jewel depth; scumbling drags broken semi-opaque pale paint lightly across dry darks.'],
    [4, 'Intaglio Drypoint Burr vs. Relief Linocut', 'Intaglio holds ink in recessed grooves (drypoint\'s raised burr prints velvety lines); relief rolls ink onto raised uncut ridges; both print mirror-reversed.'],
    [4, 'Paper Tooth, Weight (gsm) & Glassine', 'Hot-press (smooth), cold-press (medium), and rough tooth paired with sturdy 300 gsm cotton rag and anti-static acid-free glassine interleaving protect art longevity.'],
    [5, 'AP Drawing Physical Selected Works', 'Five actual physical artworks (max 18 × 24 inches including mounting, no glass/stretchers) mailed for 40% of the score alongside digital companion files.'],
    [5, 'AP Drawing vs. AP 2-D Boundary', 'AP Drawing prioritizes drawn mark-making, light/shade, surface, and form illusion, whereas AP 2-D emphasizes photography, typography, and graphic layout.'],
    [5, 'Ten-Foot Squint Diagnostic', 'Viewing an in-progress drawing from across the room through half-closed eyes to test whether big dark-mid-light value masses read clearly without mud.'],
    [5, 'Mirror-Flip Proportion Audit', 'Inspecting a drawing reversed in a mirror (or upside down) to reset brain adaptation and catch subtle leaning axes or lopsided proportions instantly.'],
    [5, 'Grayscale Value Check', 'Converting a phone photo of a colored pastel, watercolor, or oil drawing to black-and-white to verify strong underlying value contrast independent of hue.'],
    [5, 'Drawing Metadata Precision (<=100c)', 'Reporting accurate H × W inches plus distinct technical nouns (Materials) and craft verbs (Processes) strictly within 100-character submission boxes.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-draw-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-draw-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Replacing Generic Class Projects & Copied Photos with Authentic Drawing Inquiry',
      targetMisconception: 'Submitting unrelated classroom still lifes or grid-copied celebrity/Pinterest photographs as a Sustained Investigation.',
      stages: [
        { stage: 1, title: 'Stage Original Observation', instruction: 'Set up live studio lighting or shoot your own original multi-angle reference photographs aligned with one open drawing question.' },
        { stage: 2, title: 'Draft 4 Three-Value Thumbnails', instruction: 'Test asymmetric crops, dark-light patterns, and directional eye paths in 2-inch boxes before touching final paper.' },
        { stage: 3, title: 'Document Sketchbook Pivots', instruction: 'Include 2-3 sharp process spreads and reference numbered drawing shifts cleanly within <=1,200 characters.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-draw-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Curing Stiff Outlines & Muddy Over-Blended Charcoal Through Directional Marks',
      targetMisconception: 'Tracing uniform coloring-book outlines or smudging every charcoal stroke with paper stumps into lifeless gray fog.',
      stages: [
        { stage: 1, title: 'Unlock Shoulder Gesture First', instruction: 'Sweep the line of action and contrapposto tilts in erasable vine charcoal before tightening any local detail.' },
        { stage: 2, title: 'Wrap Marks Along Form Curvature', instruction: 'Curve hatching/cross-contour strokes along actual surface planes at gentle 20-45° crossing angles.' },
        { stage: 3, title: 'Draw Light Actively with Erasers', instruction: 'Use sharp vinyl and kneaded erasers to carve crisp highlights and break sunlit contour edges cleanly.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-draw-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Locking Light-vs-Shadow Separation & Eliminating Perspective Distortion',
      targetMisconception: 'Over-brightening reflected light inside shadows, placing 2-point vanishing points too close together, or ignoring foreshortening.',
      stages: [
        { stage: 1, title: 'Enforce the Shadow-Family Ceiling', instruction: 'Verify reflected bounce light stays strictly darker than lit halftones; tuck pitch-dark occlusion right into contact seams.' },
        { stage: 2, title: 'Extend 2-Pt Vanishing Points Off-Sheet', instruction: 'Tape scrap extensions outside the page so 90-degree corners stay natural and anchor every plane to Eye Level.' },
        { stage: 3, title: 'Verify Locked-Arm Sighting & Lost Edges', instruction: 'Sight foreshortened ratios with a locked straight arm and soften background edges so focal contrast leads.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-draw-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Matching Media Physics, Oil Fat-Over-Lean & Paper Tooth Without Technical Failure',
      targetMisconception: 'Chasing matte blacks with shiny 8B graphite, breaking fat-over-lean in oils, or washing wet ink on thin unsized paper.',
      stages: [
        { stage: 1, title: 'Pair Right Medium to Ground Tooth', instruction: 'Use hot-press for crisp dip pen, cold-press/rough 300 gsm cotton rag for washes/pastel, and toned paper for chalk + dark.' },
        { stage: 2, title: 'Protect Oil & Print Polarity', instruction: 'Layer oil fat-over-lean (more oil over lean base); mirror-reverse linocut text; exploit intaglio drypoint burr.' },
        { stage: 3, title: 'Enforce Archival & Safety Care', instruction: 'Use acid-free 100% cotton rag, glassine interleaving, outdoor fixative, and water-filled metal cans for oily rags.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-draw-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Running Fast 3-Test Studio Diagnostics (Squint, Mirror Flip, Grayscale Check)',
      targetMisconception: 'Finishing a 15-hour drawing strictly up close without testing value readability, hidden proportion lean, or edge hierarchy.',
      stages: [
        { stage: 1, title: '10-Foot Squint Value Test', instruction: 'Step ten feet back and squint: verify clear dark-mid-light pattern and unmistakable focal contrast immediately.' },
        { stage: 2, title: 'Mirror / Upside-Down Flip', instruction: 'Hold the drawing to a mirror to break eye fatigue and fix tilted heads, off-plumb walls, or skewed ellipses.' },
        { stage: 3, title: 'Grayscale Phone Audit', instruction: 'Desaturate a photo of color pastel/paint work to confirm value structure carries the form even without color.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-draw-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Preparing 5 Flawless Physical Selected Works (<=18×24 in) & <=100c Metadata',
      targetMisconception: 'Mailing oversized >18×24 in pieces, bulky wooden stretcher frames, wet oil paint, or straight photographs in AP Drawing.',
      stages: [
        { stage: 1, title: 'Verify Drawing Issues & Size Ceiling', instruction: 'Confirm all 5 works showcase rich mark-making/light/surface and fit <=18×24 inches flat including any lightweight backing.' },
        { stage: 2, title: 'Strip Frames & Protect Surfaces', instruction: 'Remove stretcher bars/glass, ensure oil/acrylic is 100% dry, lightly fix pastel outdoors, and interleave clean glassine.' },
        { stage: 3, title: 'Polish H×W & <=100c Commentary', instruction: 'Enter accurate H×W inches plus dense technical nouns (Materials) and verbs (Processes) strictly <=100 characters.' },
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Four Unscored Drawing Portfolio Workshops (100% unique arrays across all 4!)
  const constructedResponseWorkshops = [
    {
      id: 'ap-draw-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Portfolio Workshop 1: Drawing Sustained Investigation & Mark-Making Plan',
      taskType: 'Unscored Studio Planning: Inquiry Question, Sketchbook Arc & <=1,200c Evidence',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Design an original AP Drawing Sustained Investigation centered on a compelling observational or conceptual inquiry (such as late-night domestic interiors, generational hands at work, or weathered neighborhood facades). Draft (1) an open guiding question explicitly naming two manipulable drawing issues (mark-making, light/shade, surface, or edge control), (2) a 15-image progression map including 3-value thumbnails and sketchbook experiments, and (3) a <=1,200-character written evidence draft linking numbered mark/ground shifts to your inquiry.',
      taskParts: [
        'Part A (Drawing Guiding Question): Formulate one open-ended question connecting personal theme directly to specific drawing craft levers (e.g., vine-charcoal erasure vs. dense dip-pen cross-hatching).',
        'Part B (15-Image Evolution Plan): Map Images 1-4 (direct-life thumbnail/gesture studies), Images 5-10 (media, toned-ground & edge-control experiments), and Images 11-15 (mature large-scale synthesis works).',
        'Part C (<=1,200-Char Written Evidence Draft): Write both inquiry and practice/experimentation/revision statements citing numbered works and exact drawing craft shifts within 1,200 characters.',
      ],
      planningFrame: [
        'Step 1 (5 min — Original Source Check): Commit strictly to direct life setups or student-shot lighting references—zero internet photo copying or AI imagery.',
        'Step 2 (10 min — Escalate Drawing Variables): Plan deliberate shifts across paper tooth/tone, scale (9×12 studies -> 18×24 resolved sheets), and mark velocity across the 15 slots.',
        'Step 3 (10 min — Character & Lexicon Audit): Verify total written draft <=1,200 chars including spaces; swap vague adjectives for crisp terms (subtractive, tenebrism, cross-contour, lost edge).',
      ],
      successCriteria: [
        'Guiding question explicitly anchors conceptual exploration in genuine AP Drawing issues (mark, line, light, surface, spatial illusion).',
        '15-image sequence visibly documents sketchbook thumbnails, controlled risk-taking, and progressive technical evolution.',
        'Written evidence stays strictly <=1,200 characters and ties concrete numbered revisions directly back to the inquiry.',
      ],
      sampleOutline: [
        '1. Guiding Question: "How can shifting between urgent subtractive charcoal erasure and sharp dip-pen cross-hatching convey memory fading inside familiar kitchen spaces?"',
        '2. Images 1-4 (Life & Thumbnail Studies): Direct-life 3-value ink thumbnails + rapid gesture studies of cluttered countertops under single-lamp night lighting.',
        '3. Images 5-10 (Ground & Mark Experiments): Process spread testing hot-press vs. toned 300 gsm cotton rag + hybrid sepia wash and sgraffito oil-pastel scratches dissolving edges.',
        '4. Images 11-15 (Resolved Series): Five atmospheric 18×24 chiaroscuro interiors combining crisp focal utensils with soft lost peripheral shadows.',
        '5. Written Evidence Note (960 chars): Explains how rigid early outlines in Works 1-3 prompted toned-ground reductive charcoal and selective lost edges in Works 6-14.',
      ],
      commonPitfalls: [
        'Framing a generic subject theme ("portraits of friends") with zero investigation of mark-making, light, or surface.',
        'Planning to copy online reference photographs instead of staging original lighting or drawing directly from life.',
        'Exceeding the 1,200-character limit or wasting space on personal biography instead of numbered drawing revisions.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-draw-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Portfolio Workshop 2: Light-Form-Surface Synthesis Audit',
      taskType: 'Unscored Technical Drawing Audit: Chiaroscuro, Perspective & Media Physics',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Audit one ambitious AP Drawing composition (figure interior, foreshortened portrait, architectural street view, or layered mixed-media still life). Document (1) light-and-shadow anatomy across all six zones (verifying reflected light stays strictly darker than halftones), (2) spatial structure (eye-level horizon, off-sheet VP spacing, foreshortened overlaps, and atmospheric edge hierarchy), and (3) exact media/ground compatibility (paper weight/tooth, dry-to-wet layering or oil fat-over-lean, and archival protection).',
      taskParts: [
        'Part A (Six-Zone Light & Value Plan): Map primary light source direction, highlight peak, halftone turn, core shadow band, subdued reflected bounce light, softening cast shadow, and darkest occlusion crevices.',
        'Part B (Perspective, Sighting & Edge Map): Lock Horizon = Eye Level, verify wide off-sheet vanishing points, mark overlapping T-junctions, and designate hard focal edges versus lost shadow edges.',
        'Part C (Media, Ground & Safety Spec): Specify exact ground (e.g., 300 gsm cold-press cotton rag or gessoed panel), layering order (vine -> compressed, waterproof ink -> wash, or oil fat-over-lean), and archival/safety controls.',
      ],
      planningFrame: [
        'Audit Values First: Sketch a 5-step value key assigning light family (steps 1-3) strictly separate from shadow family (steps 4-5, including reflected light).',
        'Check Geometry Before Detail: Verify vertical plumb lines, eye-level plane flips, and off-page vanishing points before committing dark ink or paint.',
        'Match Media Physics: Confirm paper tooth holds dry pigment, waterproof ink dries fully before wash, and oily paint layers obey fat-over-lean.',
      ],
      successCriteria: [
        'Light plan cleanly separates lit halftones from darker shadow-family reflected light and anchors pitch-dark contact occlusion.',
        'Spatial layout prevents close-VP perspective warping and pairs sharp focal edges with soft/lost peripheral transitions.',
        'Media and ground selections prevent technical failure (buckling, graphite glare, paint cracking, static pastel lift) and observe studio safety.',
      ],
      sampleOutline: [
        '1. Light Anatomy: Single warm overhead desk lamp left at 40°; core shadow wraps turning cheekbone; cool tabletop bounce stays value 4 (darker than value 2-3 lit halftones); value 5 occlusion under collar.',
        '2. Spatial & Edge Plan: Seated eye-level horizon slices mid-window; 2-point room VPs taped 14 inches off-sheet to keep walls natural; sharp high-contrast edges on foreground hands fade to lost edges in rear bookshelf.',
        '3. Media & Ground Craft: 18×24 inch toned gray 300 gsm cotton rag; vine-charcoal gesture -> subtractive kneaded-eraser lights -> compressed-charcoal matte darks + white conté accents.',
        '4. Archival & Safety: Light workable fixative sprayed outdoors, dry sheet interleaved with neutral-pH glassine (zero plastic cling).',
      ],
      commonPitfalls: [
        'Brightening reflected bounce light to white so the shadowed edge pops forward and breaks spherical roundness.',
        'Cramming both 2-point vanishing points inside the 18×24 paper borders, warping room corners severely.',
        'Applying lean mineral-spirit washes on top of thick slow-drying oily impasto, causing future cracking.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-draw-ws-03',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Portfolio Workshop 3: Studio Critique & Compositional Revision Log',
      taskType: 'Unscored Studio Review: Squint, Mirror, Grayscale & Edge-Value Revision',
      estimatedMinutes: 20,
      unscored: true,
      prompt: 'Run the complete three-diagnostic studio critique on an in-progress drawing or painting: (1) 10-foot squint test for big value hierarchy, (2) mirror or upside-down flip for hidden proportional leans, and (3) grayscale smartphone value audit (if colored). Document two specific visual flaws exposed by these diagnostics, outline exact targeted revisions (darkening background contrast, softening competing edges, shifting focal crop, or reactivating expressive brushwork), and verify the before-and-after impact.',
      taskParts: [
        'Part A (Three-Diagnostic Audit): Record concrete findings from the 10-foot squint check, mirror/upside-down proportion flip, and grayscale value scan.',
        'Part B (Targeted Mark, Value & Edge Revision): Specify exact physical adjustments (e.g., punching occlusion darks, lifting a focal rim with vinyl eraser, losing competing background contours, or re-establishing directional cross-hatching).',
        'Part C (Inquiry Alignment Reflection): Explain in <=200 characters how this revision directly advances your Sustained Investigation guiding question.',
      ],
      planningFrame: [
        'Step Back Physically: Pin the drawing upright at eye level and evaluate from 10 feet away—never critique exclusively from 10 inches.',
        'Diagnose Big Shapes Before Micro-Details: Fix value separation, focal crop, and structural tilt first; polish surface accents last.',
        'Log Before/After Proof: Snap a sharp pre-revision and post-revision photo so authentic experimentation is ready for Sustained Investigation if helpful.',
      ],
      successCriteria: [
        'Uses objective visual diagnostics (squint, mirror flip, grayscale check) rather than vague emotional self-criticism.',
        'Targets concrete high-leverage drawing fixes (value range, focal edge hierarchy, proportional plumb, mark energy).',
        'Connects technical revisions clearly back to conceptual voice and guiding inquiry.',
      ],
      sampleOutline: [
        '1. Diagnostic Findings: (a) 10-ft squint showed lit shoulder blending into mid-gray rear curtain (both value 4); (b) mirror flip exposed head tilted 6° right; (c) grayscale check confirmed bright red sleeve lacked dark fold contrast.',
        '2. Executed Revisions: Deepened rear curtain behind sunlit shoulder to velvety compressed-charcoal value 5, corrected cranium plumb axis in vine charcoal, softened distracting window blinds into lost edges, and punched occlusion shadows inside sleeve folds.',
        '3. Inquiry Link (165 chars): "Deepening background tenebrism and losing rear blind edges pulled immediate psychological focus onto the hands, advancing my nocturnal stillness inquiry."',
      ],
      commonPitfalls: [
        'Fixing tiny surface details (hair strands or shirt buttons) while major value mud or crooked proportions remain unresolved.',
        'Leaving every background edge just as razor-sharp as the primary focal point.',
        'Smudging entire areas blindly when crisp directional marks and higher dark-light contrast are what the drawing actually needs.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-draw-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Portfolio Workshop 4: Drawing Selected Works 5-Work Curation & Commentary',
      taskType: 'Unscored Portfolio Curation: 5 Physical Works (<=18×24 in) & <=100c Metadata',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Curate and prepare a complete AP Drawing Selected Works slate of 5 physical artworks (40% of portfolio score) plus companion digital files. For all 5 works, verify (1) genuine AP Drawing issues (mark-making, line, light/shade, surface manipulation—excluding straight photos or flat logos), (2) strict physical mailing compliance (each <= 18 × 24 inches including mounting, completely dry, zero glass/wooden stretcher frames, glassine-protected), and (3) crisp H × W inches plus <=100-character Materials, Processes, and Ideas metadata.',
      taskParts: [
        'Part A (5-Work Curation & Boundary Check): Select your 5 strongest physical drawing/painting/print works (from Sustained Investigation and/or standalone pieces), auditing each for unmistakable drawing issues.',
        'Part B (Physical Shipping & Archival Prep Checklist): Verify H × W dimensions <= 18 × 24 in (including lightweight mount), complete dryness, stretcher/glass removal, outdoor fixative, and anti-static glassine interleaving.',
        'Part C (<=100-Char Metadata Table): Draft exact H × W inches plus <=100-character Materials, Processes, and Ideas entries with crisp drawing lexicon and zero noun/verb redundancy.',
      ],
      planningFrame: [
        'Respect the 18×24 Physical Ceiling: Keep giant 30×40 canvases inside digital Sustained Investigation slots; curate only works fitting <=18×24 in cleanly for physical Selected Works.',
        'Audit Real Surface Craft Up Close: Readers hold AP Drawing Selected Works in their actual hands—check clean paper borders, secure dry mounts, zero stray smudge marks, and tactile richness.',
        'Count Every Metadata Character: Lock Materials <=100c (exact media + ground), Processes <=100c (exact mark/layer verbs), and Ideas <=100c (tight M-P-I link).',
      ],
      successCriteria: [
        'Curates exactly 5 physical works demonstrating unmistakable AP Drawing issues and peak materials-processes-ideas synthesis.',
        'Enforces <=18×24 inch physical ceiling, zero glass or rigid stretchers, 100% cured paint, and anti-static glassine interleaving.',
        'All Materials, Processes, and Ideas fields stay <=100 characters while communicating rich technical drawing craft.',
      ],
      sampleOutline: [
        '1. Work 1 (18×24 in — Nocturnal Kitchen Sink): Materials (64c): "Vine & compressed charcoal, white conté on gray 300 gsm cotton." Processes (74c): "Subtractive kneaded-eraser lifting, directional hatching, lost-edge shadow." Ideas (88c): "Raking lamp chiaroscuro transforms quiet late-night chores into contemplative solitude."',
        '2. Work 2 (15×20 in — Grandfather\'s Hands): Waterproof India ink, dip pen, sepia walnut wash on 300 gsm cold-press cotton; unframed flat with glassine.',
        '3. Work 3 (16×20 in — Rain-Slicked Transit Platform): Oil paint on unstretched primed linen mounted flat to museum board (100% dry, fat-over-lean glazing + alla prima knife lights).',
        '4. Work 4 (12×16 in — Winter Elm Branches): Intaglio drypoint on copper with chine-collé mulberry paper; lush burr lines paired with delicate warm tone.',
        '5. Work 5 (14×18 in — Draped Linen & Ceramic Pitcher): Soft pastel & sgraffito oil pastel on sanded rag board, lightly fixed outdoors and glassine-interleaved.',
      ],
      commonPitfalls: [
        'Attempting to mail a 20×26 inch piece, heavy wooden stretcher bars, or glass frames inside the 18×24 AP Drawing portfolio packet.',
        'Including straight DSLR photographs or flat vector typography better suited to AP 2-D Art and Design.',
        'Submitting vague metadata ("charcoal on paper / shaded nicely") or exceeding 100 characters so ideas cut off mid-sentence.',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (20 — 4 per Unit, unique canonical fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'AP Drawing Sustained Investigation Scope & Media Breadth', 'Requires 15 digital images (60% of score) plus <=1,200 characters of written evidence exploring an inquiry through drawing issues—welcoming dry media, ink, watercolor, gouache, oil, acrylic, and printmaking.'],
    [1, 'Purpose of Three-Value Thumbnails in Drawing Planning', 'Small 2-to-3-inch compositional boxes map dark, middle, and light value masses rapidly to lock focal hierarchy, asymmetric cropping, and viewer eye movement before committing to full paper scale.'],
    [1, 'Why Over-Blending Charcoal Weakens Visual Voice', 'Excessive smudging with paper stumps erases authentic directional mark-making, compresses crisp value planes into muddy mid-gray fog, and strips drawings of expressive hand-made touch.'],
    [1, 'Direct Life Observation vs. Published Reference Photos', 'AP Drawing requires direct observation or student-shot original references; grid-copying published photos, celebrity headshots, or AI-generated imagery violates originality policy regardless of shading skill.'],
    [2, 'Cross-Contour Lines vs. Flat Outer Outlines', 'Cross-contour lines sweep across interior topography like latitude/longitude to model curved three-dimensional volume directly, whereas flat outlines only trace silhouettes and leave interiors hollow.'],
    [2, 'Directional Cross-Hatching Angle Best Practice', 'Layer curved hatching passes following actual form volume at gentle 20-45° oblique intersections rather than stiff 90° plaid grids to achieve luminous, organic tonal transitions.'],
    [2, 'Calligraphic Line Weight & Spatial Push-Pull', 'Thick, dark, high-contrast contours visually advance and signal shadow undersides or contact weight, while fine, pale, broken implied lines recede into distance and let sunlit edges glow.'],
    [2, 'Subtractive (Reductive) Charcoal & Sgraffito Surface Craft', 'Subtractive drawing tones cotton paper mid-dark first and carves luminous planes out with kneaded and vinyl erasers; sgraffito scratches crisp lines through dark upper media to reveal bright underlayers.'],
    [3, 'Reflected Light Value Rule in Chiaroscuro', 'Reflected bounce light inside a form\'s shadowed underside belongs strictly to the shadow family and must ALWAYS stay darker than lit halftones, or three-dimensional volumetric clarity collapses.'],
    [3, 'Core Shadow vs. Ambient Occlusion Shadow', 'Core shadow is the darkest band ON a turning form right past the light terminator (not the outer rim), whereas ambient occlusion is the pitch-dark crevice where two physical surfaces touch tightly.'],
    [3, 'Linear Perspective Eye Level & Vanishing Point Spacing', 'The horizon line ALWAYS equals the viewer\'s eye level (showing tops below, undersides above); spacing 2-point vanishing points wide apart off-sheet prevents pinched wide-angle corner distortion.'],
    [3, 'Atmospheric Perspective & Lost-and-Found Edges', 'Distance compresses value contrast, softens details, blurs edges, and cools/mutes color; pairing crisp high-contrast focal edges with soft turning and lost rear shadow edges guides viewer gaze cleanly.'],
    [4, 'Vine Charcoal vs. Compressed Charcoal vs. Soft 8B Graphite', 'Binder-free vine charcoal erases cleanly for gesture layout, binder-packed compressed charcoal builds glare-free matte velvet blacks, whereas heavy 8B graphite burnishes into reflective silver glare.'],
    [4, 'Waterproof India Ink, Transparent Watercolor & Opaque Gouache', 'Waterproof carbon India ink stays razor-sharp beneath wet washes; transparent watercolor relies on white paper glow for light, whereas opaque matte gouache paints crisp light strokes over dark tones.'],
    [4, 'Oil Painting Fat-Over-Lean Archival Rule', 'Slower-drying higher-oil ("fat") paint layers must ALWAYS be applied over faster-drying leaner underlayers; putting rigid lean paint over flexible oily impasto causes alligator cracking as paint cures.'],
    [4, 'Relief Linocut vs. Intaglio Drypoint Burr Polarity', 'Relief printing rolls ink onto RAISED uncut ridges, whereas intaglio holds ink in RECESSED grooves (drypoint\'s raised plate burr prints velvety dark lines); both print mirror-reversed left-to-right.'],
    [5, 'AP Drawing Physical Selected Works Size & Shipping Rules', 'Submit 5 actual physical works mailed flat (40% of score) plus digital companion files—each <=18 × 24 inches INCLUDING mounting, 100% dry, zero glass or wooden stretcher bars, and glassine-interleaved.'],
    [5, 'Key Boundary Between AP Drawing & AP 2-D Art and Design', 'AP Drawing centers on mark-making, line quality, light and shade, surface manipulation, and form illusion; straight DSLR photography, vector logos, and flat graphic typography belong in AP 2-D.'],
    [5, 'Three Fast Studio Critique Diagnostics (Squint, Mirror, Grayscale)', 'Squinting from 10 feet tests big value hierarchy, mirror-flipping exposes normalized proportional leans instantly, and grayscale phone checks verify value contrast inside colored pastel or oil pieces.'],
    [5, 'Archival Paper Tooth, 300 gsm Cotton Rag & Glassine Care', 'Hot-press suits crisp pen, cold-press/rough grips charcoal/pastel/wash, 300 gsm (140 lb) acid-free cotton rag prevents yellowing/buckling, and anti-static glassine protects dry pigment without static lift.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-draw-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (5 — 1 per Unit)
  const memoryAidSpecs = [
    [1, '15 SI + 5 Physical SW (<=18×24") & Original Life Anchor (Unit 1)', 'SI = 15 digital (60%) + <=1,200c text; SW = 5 physical <=18×24 in (40%); draw from life or original student photos—zero copied internet photos or AI.'],
    [2, 'Cross-Contour + 20-45° Hatch + Thick-Shadow/Thin-Light (Unit 2)', 'Wrap strokes across volume; angle cross-hatching 20-45°; darken shadow/contact lines and break sunlit edges; draw light actively with kneaded/vinyl erasers.'],
    [3, 'H-HT-C-R-CS-O + Eye Level + Wide Off-Sheet VPs (Unit 3)', 'Highlight -> Halftone -> Core -> Reflected (< Halftone!) -> Cast (softens outward) -> Occlusion; Horizon = Eye Level; tape 2-Pt VPs wide; crisp focal vs. lost rear edges.'],
    [4, 'Vine->Compressed + Fat-Over-Lean + Relief-Up/Intaglio-Down (Unit 4)', 'Vine layouts -> compressed matte blacks; oil fat-over-lean prevents cracks; Relief inks RAISED, Intaglio inks RECESSED (drypoint burr); 300 gsm cotton + glassine.'],
    [5, 'Squint-Mirror-Gray + 5 Flat <=18×24" + <=100c Craft Lexicon (Unit 5)', 'Run 10-ft squint, mirror flip & grayscale checks; mail 5 dry flat <=18×24" works (no glass/stretchers); separate Materials nouns from Processes verbs <=100 chars.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-draw-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this anchor during ${DRAWING_UNITS[unit - 1].shortLabel} studio work, critique, and portfolio curation.`,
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
        id: `ap-draw-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the drawing craft matrices, and complete ${matchingItems.length} aligned AP Drawing items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 5 unit sprints + 4 workshop sprints + 1 full synthesis sprint)
  const studySessionPlans = [
    ...DRAWING_UNITS.map((u, idx) => ({
      id: `ap-draw-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 4 sections and ${u.targetItems} original AP Drawing foundation items.`,
      steps: [
        `Read all 4 sections of ${chapters[idx].title} and review the 4-node drawing concept diagram.`,
        'Complete all 4 inline knowledge checks before checking rationales.',
        `Practice ${u.targetItems} unit-aligned mark-making, light, perspective, media, and portfolio curation items.`,
        'Review the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-draw-session-06',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 6: Workshop 1 Sprint — Sustained Investigation, Thumbnails & <=1,200c Text',
      durationMinutes: 45,
      focus: 'Draft an open drawing guiding question, 15-image sketchbook-to-finished arc, and <=1,200c written evidence.',
      steps: [
        'Complete Portfolio Workshop 1 (Drawing Sustained Investigation & Mark-Making Plan).',
        'Audit originality & thumbnail value discipline via Playbook 1.',
        'Drill flashcards 1-4.',
      ],
      sectionIds: [chapters[0].sections[0].id, chapters[0].sections[1].id, chapters[0].sections[3].id],
    },
    {
      id: 'ap-draw-session-07',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Session 7: Workshop 2 Sprint — Chiaroscuro, Perspective, Sighting & Media Physics',
      durationMinutes: 50,
      focus: 'Audit all 6 light-and-shadow zones, wide off-sheet vanishing points, fat-over-lean oils, and paper tooth.',
      steps: [
        'Complete Portfolio Workshop 2 (Light-Form-Surface Synthesis Audit).',
        'Check directional marks, reflected light, and archival media compatibility via Playbooks 2, 3, and 4.',
        'Drill flashcards 5-16.',
      ],
      sectionIds: [chapters[1].sections[0].id, chapters[2].sections[0].id, chapters[3].sections[0].id],
    },
    {
      id: 'ap-draw-session-08',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 8: Workshop 3 Sprint — Squint, Mirror, Grayscale & Edge Revision Log',
      durationMinutes: 45,
      focus: 'Diagnose value hierarchy, hidden tilts, and competing sharp background edges for high-impact revision.',
      steps: [
        'Complete Portfolio Workshop 3 (Studio Critique & Compositional Revision Log).',
        'Apply the 3-step studio diagnostic protocol from Playbook 5.',
        'Review Unit 3 Section 3.5 (Atmospheric Perspective & Lost Edges).',
      ],
      sectionIds: [chapters[2].sections[3].id, chapters[4].sections[2].id],
    },
    {
      id: 'ap-draw-session-09',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 9: Workshop 4 Sprint — 5 Physical Selected Works (<=18×24") & <=100c Text',
      durationMinutes: 45,
      focus: 'Curate 5 dry flat <=18×24 in physical Selected Works showcasing peak drawing craft and crisp <=100c metadata.',
      steps: [
        'Complete Portfolio Workshop 4 (Drawing Selected Works 5-Work Curation & Commentary).',
        'Verify Drawing-vs-2-D fit, glassine prep, and metadata precision via Playbook 6.',
        'Drill flashcards 17-20.',
      ],
      sectionIds: [chapters[4].sections[0].id, chapters[4].sections[1].id, chapters[4].sections[3].id],
    },
    {
      id: 'ap-draw-session-10',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 10: Full 40-MCQ Balanced AP Drawing Portfolio Synthesis Simulation',
      durationMinutes: 55,
      focus: 'Synthesize all 5 units and 25 topics (1.1-5.5) under timed 40-MCQ conditions.',
      steps: [
        'Complete Practice Form A (40 balanced items across Units 1-5).',
        'Route missed items directly to linked sections and playbooks.',
        'Finish with a spaced pass across all 20 flashcards.',
      ],
      sectionIds: chapters.map((c) => c.sections[0].id),
    },
  ];

  // 9. Spaced Review Plans (5)
  const spacedReviewPlans = DRAWING_UNITS.map((u, idx) => ({
    id: `ap-draw-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-practice ${u.shortLabel} drawing craft principles, light/edge rules, and portfolio preparation checks at expanding intervals.`,
  }));

  // 10. Unit Review Routes (5)
  const unitReviewRoutes = DRAWING_UNITS.map((u, idx) => ({
    id: `ap-draw-unit-route-${String(idx + 1).padStart(2, '0')}`,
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
      id: 'ap-draw-ladder-01',
      title: 'Tier 1: Drawing Inquiry, Mark-Making, Gesture & Surface Touch (Units 1-2)',
      description: 'Lock in open drawing questions, 3-value thumbnails, cross-contour lines, 20-45° hatching, calligraphic line weight, and reductive surface craft.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-draw-ladder-02',
      title: 'Tier 2: Light Anatomy, Perspective, Media Physics & Grounds (Units 3-4)',
      description: 'Master chiaroscuro/tenebrism, off-sheet VPs, locked-arm sighting, lost edges, charcoal vs. graphite, oil fat-over-lean, drypoint burr, and cotton rag.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
    {
      id: 'ap-draw-ladder-03',
      title: 'Tier 3: Critique Diagnostics & 5 Physical Selected Works Mastery (Unit 5)',
      description: 'Integrate squint/mirror/grayscale audits, Drawing-vs-2-D fit, <=18×24 in physical Selected Works preparation, and crisp <=100c metadata.',
      chapterIds: [chId(5)],
      workshopIds: [constructedResponseWorkshops[2].id, constructedResponseWorkshops[3].id],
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
      id: 'ap-draw-form-a',
      title: 'Practice Form A: Balanced 5-Unit AP Drawing 40-MCQ Simulation',
      description: '40 original text-accessible items spanning all 5 AP Drawing domains and 25 topics (1.1-5.5).',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-draw-form-b',
      title: 'Practice Form B: Mark-Making, Chiaroscuro, Perspective & Edges 40-MCQ',
      description: '40 original items emphasizing contour/gesture, six-zone light anatomy, linear/aerial perspective, and foreshortening.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-draw-form-c',
      title: 'Practice Form C: Media, Grounds, Critique & Physical Selected Works 40-MCQ',
      description: '40 original items emphasizing dry/wet/paint/print physics, cotton rag archival care, diagnostics, and 18×24 physical curation.',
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

module.exports = { buildDrawingStudyLayers };

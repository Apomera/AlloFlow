#!/usr/bin/env node
'use strict';

// Study layers for AP 2-D Art and Design:
// 5 quickReference cards, 30 glossary terms, 6 misconception families + playbooks,
// 4 unscored Studio Portfolio workshops (Guiding Question & Inquiry Plan, MPI Synthesis Audit,
// Process & Revision Critique Log, Selected Works Curation & Written Evidence Draft),
// 20 unique flashcards (back >= 110c), 5 memory aids, 20 diagnostic routes,
// 10 study sessions, 5 spaced plans, 5 unit routes, 3 ladders, 3 40-MCQ practice forms.

const { AP2D_UNITS, unitReferences } = require('./ap_2d_art_and_design_blueprint.cjs');

function buildQuickReferenceCards(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'Unit 1 Quick Reference: Sustained Investigation Blueprint',
      subtitle: 'Open-ended guiding questions, 15 digital slides, <= 1,200-char evidence, and evolution.',
      cards: [
        { label: 'Portfolio Split', detail: 'Sustained Investigation = 60% (15 digital images + <= 1,200 chars total); Selected Works = 40% (5 digital works).' },
        { label: 'Guiding Question', detail: 'Open-ended "How can [2-D visual variables] explore [conceptual tension]?" — never a closed yes/no prompt.' },
        { label: 'Process Slides', detail: '3–4 crisp process/detail images (thumbnails, lighting tests, registration proofs) prove iteration visibly.' },
        { label: 'Cohesion vs. Formula', detail: 'Keep a unified inquiry thread while advancing viewpoint, layout, color, or craft across the sequence.' },
      ],
      checklist: [
        'Verify your written evidence fits strictly within 1,200 characters including spaces.',
        'Order all 15 digital slides so visual growth and mid-series pivots read immediately.',
        'Include specific material, process, and dimension metadata for every single image.',
      ],
    },
    {
      unit: 2,
      title: 'Unit 2 Quick Reference: 2-D Visual Architecture & Gestalt',
      subtitle: 'Figure-ground clarity, balance systems, hierarchy, rhythm, and grid alignment.',
      cards: [
        { label: 'Figure-Ground', detail: 'Treat negative space as an active structural partner; eliminate accidental edge tangents.' },
        { label: 'Visual Weight', detail: 'Dark value, vivid chroma, intricate texture, and sharp edges feel heavier than pale open areas.' },
        { label: 'Hierarchy & Flow', detail: 'Create distinct primary, secondary, and tertiary tiers; steer leading lines inside the frame.' },
        { label: 'Gestalt Grouping', detail: 'Proximity, similarity, closure, and continuity organize layouts cleanly without heavy boxes.' },
      ],
      checklist: [
        'Test figure-ground clarity by squinting or viewing the work as high-contrast silhouettes.',
        'Ask a critique partner where their eye lands first, second, and third within three seconds.',
        'Check margins, baselines, and spacing alignment before adding decorative dividers.',
      ],
    },
    {
      unit: 3,
      title: 'Unit 3 Quick Reference: Color Theory, Value & Output',
      subtitle: 'Hue/chroma/value, color harmonies, simultaneous contrast, tonal key, and RGB vs. CMYK.',
      cards: [
        { label: 'Value First', detail: 'Grayscale/notan value contrast drives legibility and structure far more than raw hue contrast.' },
        { label: 'Harmonies & Temp', detail: 'Split-complementary/analogous palettes + relative warm (advancing) vs. cool (receding) depth.' },
        { label: 'Simultaneous Contrast', detail: 'Adjacent hues shift perceived color temperature and lightness—always test colors in context.' },
        { label: 'RGB vs. CMYK', detail: 'sRGB for digital uploads; 300 PPI soft-proofed CMYK test strips for physical print work.' },
      ],
      checklist: [
        'Run a grayscale conversion test on every piece to confirm focal value separation.',
        'Use atmospheric perspective (softer edges, cooler muted tones, lower contrast) on distant planes.',
        'Soft-proof bright screen colors before printing on matte paper to avoid dull surprises.',
      ],
    },
    {
      unit: 4,
      title: 'Unit 4 Quick Reference: Media Craft & Originality Ethics',
      subtitle: 'Typography grids, photographic exposure triangle, printmaking/mixed media, and fair use.',
      cards: [
        { label: 'Typography Craft', detail: 'Kerning (pair), tracking (span), leading (line height); limit layouts to 2–3 complementary fonts.' },
        { label: 'Exposure Triangle', detail: 'Wide f/2.0 = shallow blur; narrow f/11–f/16 = deep focus; fast shutter freezes; slow blurs motion.' },
        { label: 'Print & Mixed Media', detail: 'Carve relief text in mirror reverse; use registration jigs and heavy archival supports.' },
        { label: 'Originality Policy', detail: 'Shoot your own references or transform public-domain sources substantially with clear credit.' },
      ],
      checklist: [
        'Never trace or merely recolor copyrighted photos, stock imagery, or other artists’ layouts.',
        'Log camera f-stop/shutter settings and print registration steps in your studio sketchbook.',
        'Use heavyweight acid-free papers and pH-neutral adhesives so physical works lie flat.',
      ],
    },
    {
      unit: 5,
      title: 'Unit 5 Quick Reference: Critique, MPI Synthesis & Selected Works',
      subtitle: '4-step critique, Materials-Processes-Ideas fusion, 5 Selected Works, and photo documentation.',
      cards: [
        { label: 'MPI Synthesis', detail: 'Materials and processes must visibly embody and amplify the conceptual idea on sight.' },
        { label: '4-Step Critique', detail: 'Describe neutrally -> Analyze 2-D principles -> Interpret meaning -> Recommend actionable fixes.' },
        { label: 'Selected Works (5)', detail: '40% of portfolio; submitted digitally for AP 2-D; may include strongest Sustained Investigation works.' },
        { label: 'Documentation', detail: 'Camera strictly parallel (zero keystoning), even diffuse light, accurate white balance, clean edge crop.' },
      ],
      checklist: [
        'Curate 5 resolved pieces at peak 2-D craft—cut sentimental favorites with weaker execution.',
        'Ensure every written claim of revision or synthesis is visibly verifiable in the submitted images.',
        'Check final digital images for zero glare hotspots, zero room clutter, and neutral whites.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    return {
      id: `ap-2d-quickref-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      subtitle: spec.subtitle,
      cards: spec.cards,
      checklist: spec.checklist,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    { unit: 1, term: 'Sustained Investigation', definition: '60% AP portfolio section of 15 digital images driven by an open-ended inquiry showing practice, experimentation, and revision.' },
    { unit: 1, term: 'Guiding Question', definition: 'Focused, open-ended "how" or "in what ways" question linking a conceptual tension to deliberate 2-D visual decisions.' },
    { unit: 1, term: 'Process Documentation', definition: 'Curated photographs or scans of thumbnails, swatch tests, contact sheets, and layout revisions proving iterative studio growth.' },
    { unit: 1, term: 'Thumbnail Sketch', definition: 'Rapid, small-scale (1–2 inch) compositional study focused on big figure-ground shapes, balance, and visual flow.' },
    { unit: 1, term: 'Written Evidence (1,200 chars)', definition: 'Concise Sustained Investigation commentary capped at 1,200 total characters explaining guiding questions and visible revisions.' },
    { unit: 1, term: 'Visual Cohesion', definition: 'Unified conceptual and formal identity across a series paired with deliberate evolution rather than identical repetition.' },
    { unit: 2, term: 'Figure-Ground Relationship', definition: 'Perceptual interplay between positive subject shapes (figure) and surrounding negative space (ground) on a 2-D plane.' },
    { unit: 2, term: 'Visual Tangent', definition: 'Unintentional grazing point where two shapes barely kiss at an edge, flattening depth and distracting viewer flow.' },
    { unit: 2, term: 'Asymmetrical Balance', definition: 'Dynamic compositional equilibrium achieved by counterbalancing unequal shapes of matching visual weight across an axis.' },
    { unit: 2, term: 'Visual Hierarchy', definition: 'Intentional ordering of primary, secondary, and tertiary visual elements so viewers read information in a planned sequence.' },
    { unit: 2, term: 'Progressive Rhythm', definition: 'Ordered sequence of motifs changing steadily in size, spacing, value, or angle to accelerate or calm visual movement.' },
    { unit: 2, term: 'Gestalt Closure', definition: 'Perceptual principle whereby the human mind bridges open gaps to perceive broken contours as a complete unified form.' },
    { unit: 3, term: 'Chroma (Saturation)', definition: 'Purity or vividness of a hue, ranging from intense pure color down to muted grays and desaturated earth tones.' },
    { unit: 3, term: 'Notan', definition: 'Two-value Japanese light-dark design study testing structural balance between black and white masses before adding color.' },
    { unit: 3, term: 'Split-Complementary Harmony', definition: 'Color scheme pairing one dominant hue with the two hues immediately adjacent to its direct complement on the wheel.' },
    { unit: 3, term: 'Simultaneous Contrast', definition: 'Optical effect in which adjacent colors alter each other’s apparent hue, temperature, or lightness when viewed side by side.' },
    { unit: 3, term: 'Tonal Key (High-Key / Low-Key)', definition: 'Dominant value register of a composition—mostly light tones (high-key) or mostly dark tones (low-key)—shaping emotional mood.' },
    { unit: 3, term: 'Additive RGB vs. Subtractive CMYK', definition: 'Light-emitting screen color mixing (RGB -> white) versus light-absorbing print ink mixing (CMYK -> dark neutral).' },
    { unit: 4, term: 'Kerning', definition: 'Fine optical adjustment of horizontal space between a single specific pair of adjacent characters (such as A and V).' },
    { unit: 4, term: 'Leading & Tracking', definition: 'Vertical baseline-to-baseline spacing between lines of text (leading) versus uniform horizontal spacing across a text span (tracking).' },
    { unit: 4, term: 'Depth of Field (Aperture)', definition: 'Zone of acceptable sharpness controlled by lens f-stop: wide f/2.0 yields shallow background blur; narrow f/11–f/16 yields deep focus.' },
    { unit: 4, term: 'Shutter Speed', definition: 'Exposure duration controlling motion capture: fast speeds (1/1000s) freeze action while slow speeds (1/4s) create deliberate motion blur.' },
    { unit: 4, term: 'Print Registration', definition: 'Precise mechanical alignment of multiple carved blocks, plates, or silkscreens so layered colors print accurately in position.' },
    { unit: 4, term: 'Transformative Use', definition: 'Substantial visual and conceptual reworking of source material into new artistic meaning, distinct from tracing or medium-copying.' },
    { unit: 5, term: 'Selected Works', definition: '40% AP 2-D portfolio section presenting 5 resolved digital works demonstrating peak 2-D craft and MPI synthesis.' },
    { unit: 5, term: 'MPI Synthesis', definition: 'Intentional fusion of Materials, Processes, and Ideas so physical or digital technique directly amplifies conceptual meaning.' },
    { unit: 5, term: 'Actionable Critique', definition: 'Structured four-step feedback (Describe, Analyze, Interpret, Recommend) linking specific 2-D elements to concrete revisions.' },
    { unit: 5, term: 'Keystone Distortion', definition: 'Trapezoidal skewing of rectangular 2-D artwork caused by photographing it from an angled rather than strictly perpendicular lens.' },
    { unit: 5, term: 'White Balance', definition: 'Color-temperature calibration ensuring neutral white paper and true hues appear accurately without yellow or blue lighting casts.' },
    { unit: 5, term: 'Soft-Proofing', definition: 'On-screen color-profile simulation previewing how an RGB digital file will translate into a specific printer and paper CMYK gamut.' },
  ];

  return entries.map((entry, idx) => {
    const ch = chapters[entry.unit - 1];
    return {
      id: `ap-2d-glossary-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      term: entry.term,
      definition: entry.definition,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMisconceptions(chapters, items) {
  const specs = [
    {
      unit: 1,
      title: 'Confusing a Broad Subject Label with a Researchable Guiding Inquiry',
      misconception: 'Naming a portfolio topic with a static noun ("nature", "portraits", "mental health") and making 15 unrelated or identically formatted pieces without a 2-D visual question.',
      correction: 'Frame an open-ended "how" question linking a conceptual tension to explicit 2-D visual tools (grid, color temperature, cropping, collage layering) and include curated process slides showing how the question evolved.',
      diagnosticClue: 'If you cannot name what visual variable changed between Piece 3 and Piece 9, your theme is acting as a label rather than an investigation.',
      practiceSteps: [
        'Rewrite your theme into a single sentence pairing one conceptual tension with two testable 2-D design variables.',
        'Create at least 6 rapid thumbnails per major work testing contrasting balance and crop structures.',
        'Reserve 3–4 Sustained Investigation slides for crisp, glare-free process documentation.',
      ],
    },
    {
      unit: 2,
      title: 'Treating Negative Space as Unfinished Background and Equalizing Every Element',
      misconception: 'Cramming every corner with high-contrast texture or bright color so nothing feels "empty", unintentionally destroying focal hierarchy and visual rest.',
      correction: 'Negative space is an active structural partner that sharpens silhouettes and reading order; establish clear primary, secondary, and tertiary contrast tiers so the viewer’s eye moves purposefully.',
      diagnosticClue: 'If a peer takes longer than three seconds to point to your main focal point, competing background contrast is weakening hierarchy.',
      practiceSteps: [
        'View your composition inverted or as pure black-and-white silhouettes to judge negative-space shapes.',
        'Scan every overlapping edge for accidental visual tangents and resolve them with decisive overlap or separation.',
        'Reduce saturation or value contrast in supporting areas by 30–40% to anchor the primary focal point.',
      ],
    },
    {
      unit: 3,
      title: 'Equating Hue Contrast with Legibility and Ignoring RGB-to-CMYK Shifts',
      misconception: 'Assuming complementary hues (like red on green) guarantee crisp readability regardless of value, or expecting glowing RGB screen neons to print identically on matte paper.',
      correction: 'Readability and structural depth rely first on value (luminance) separation tested in grayscale; commercial/studio printing requires 300 PPI files and CMYK soft-proofing.',
      diagnosticClue: 'When text vibrates uncomfortably against a colored background or looks muddy in print, value separation or gamut compression was skipped.',
      practiceSteps: [
        'Convert every draft composition to grayscale to audit light-dark value grouping before finalizing color.',
        'Use muted chroma across 70% of the plane so one saturated accent carries focused impact.',
        'Print a small test proof strip on final paper stock before running full-size posters.',
      ],
    },
    {
      unit: 4,
      title: 'Inverting Photographic f-Stops and Confusing Medium Transfer with Originality',
      misconception: 'Thinking f/16 creates blurrier backgrounds than f/2.0, or believing that repainting or vector-tracing someone else’s copyrighted photograph makes the artwork original.',
      correction: 'Smaller f-numbers (f/1.8–f/2.8) open wider for shallow background blur while larger f-numbers (f/11–f/16) sharpen front-to-back; ethical AP originality demands self-shot references, direct observation, or substantial visual and conceptual transformation.',
      diagnosticClue: 'If a side-by-side comparison with a web photo shows the same pose, crop, and lighting, the work fails AP originality standards.',
      practiceSteps: [
        'Stage and photograph your own reference shoots under directional lighting and archive contact sheets.',
        'Practice exposure-triangle brackets (f/2.0 vs. f/11; 1/1000s vs. 1/4s) in a documented studio log.',
        'Pair no more than 2–3 intentional typefaces and audit kerning on every display headline.',
      ],
    },
    {
      unit: 5,
      title: 'Relying on Written Commentary to Supply Meaning Absent from the 2-D Image',
      misconception: 'Using generic or arbitrary materials while hoping a passionate written statement will persuade readers that deep MPI synthesis exists.',
      correction: 'In AP 2-D Art and Design, synthesis must be visible directly in the artwork’s materials, processes, and 2-D design choices; concise written commentary clarifies—never invents—what the image demonstrates.',
      diagnosticClue: 'If covering up your written statement leaves a critique partner unable to sense the mood or inquiry, strengthen the visual MPI connection.',
      practiceSteps: [
        'Run a silent peer critique first: let peers describe mood and focus before you speak a single word.',
        'Align substrate, process, and color palette explicitly with the concept (e.g., fragile paper for impermanence).',
        'Edit written evidence tightly under 1,200 characters using concrete action verbs naming visual revisions.',
      ],
    },
    {
      unit: 5,
      title: 'Undermining Strong Studio Craft with Sloppy Digital Documentation',
      misconception: 'Assuming portfolio readers will overlook tilted camera angles, overhead lamp glare, yellow color casts, or cluttered tabletop borders when judging physical 2-D works.',
      correction: 'Because AP 2-D portfolios are read completely on screen, perpendicular camera alignment, diffuse even light, neutral white balance, and clean edge-to-edge cropping are essential presentation craft.',
      diagnosticClue: 'Check whether rectangle borders bow into trapezoids (keystoning) or whether white paper margins look warm yellow.',
      practiceSteps: [
        'Mount physical 2-D pieces flat on a neutral wall and level the camera sensor parallel to the center.',
        'Photograph near diffused window light or twin 45-degree diffused studio lamps to prevent hotspot glare.',
        'Crop cleanly to the artwork perimeter in sRGB without distorting true studio color values.',
      ],
    },
  ];

  const misconceptionFamilies = specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    const unitItemIds = items.filter((it) => it.domainId === ch.domainId).slice(0, 8).map((it) => it.id);
    return {
      id: `ap-2d-mf-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      label: spec.title,
      summary: spec.misconception,
      itemIds: unitItemIds,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const misconceptionRemediationPlaybooks = specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    const family = misconceptionFamilies[idx];
    return {
      id: `ap-2d-playbook-${String(idx + 1).padStart(2, '0')}`,
      familyId: family.id,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      misconception: spec.misconception,
      correction: spec.correction,
      diagnosticClue: spec.diagnosticClue,
      practiceSteps: spec.practiceSteps,
      itemIds: family.itemIds.slice(),
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildAp2dWorkshops(chapters) {
  return [
    {
      id: 'ap-2d-workshop-01',
      chapterId: chapters[0].id,
      domainId: chapters[0].domainId,
      domain: chapters[0].domain,
      title: 'Studio Portfolio Workshop 1: Sustained Investigation Guiding Question & Inquiry Plan',
      taskType: 'Portfolio 1: Guiding Question & 15-Slide Inquiry Architecture',
      estimatedMinutes: 25,
      stimulus: 'Studio Scenario: A student initially proposes "Urban Streets" as their AP 2-D Art and Design Sustained Investigation topic and plans to submit 15 similar wide-angle daylight photographs of local storefronts. During an early-fall studio conference, the teacher asks how the work will pose a genuine 2-D visual inquiry, show experimentation and revision across 15 digital images, and stay under the 1,200-character total written evidence limit.',
      prompt: 'Draft an improved, open-ended AP 2-D guiding question replacing "Urban Streets", map a progressive 3-phase sequence across 15 digital images (including 3–4 curated process slides), and write a tight <= 550-character opening inquiry statement naming testable 2-D design variables.',
      taskParts: [
        'Rewrite "Urban Streets" into an open-ended "how" guiding question pairing a conceptual tension with explicit 2-D design elements/principles.',
        'Outline a 3-phase arc across 15 digital slides (Early Exploration + Process, Mid-Series Pivot + Revision, Late Synthesis) showing growth rather than repetition.',
        'Draft a <= 550-character inquiry statement citing concrete visual strategies without generic biographical filler.',
      ],
      planningFrame: [
        { label: 'Step 1: Name conceptual tension', guidance: 'Move past a static noun ("streets") to an intriguing question (e.g., neighborhood gentrification, commuter isolation, or memory layered over redevelopment).' },
        { label: 'Step 2: Choose 2-D variables', guidance: 'Identify 2–3 concrete 2-D tools to test systematically (e.g., asymmetrical cropping, split-complementary duotone overlays, typographic grids, or cyanotype collage).' },
        { label: 'Step 3: Plan process slots', guidance: 'Allocate 3–4 of the 15 digital image slots specifically for annotated thumbnails, lighting contact sheets, or side-by-side color/layout revisions.' },
        { label: 'Step 4: Trim to character cap', guidance: 'Verify your inquiry paragraph stays under 550 characters (leaving room for the revision prompt inside the 1,200-character total cap).' },
      ],
      successCriteria: [
        'Guiding question is genuinely open-ended (no yes/no phrasing) and explicitly connects concept with 2-D visual design decisions.',
        '15-slide roadmap shows clear conceptual and compositional evolution rather than 15 identical wide-angle frames.',
        'Process documentation slots are deliberately planned to make experimentation and revision visible to portfolio readers.',
        'Drafted inquiry statement uses concise, active studio verbs and fits well within its share of the 1,200-character limit.',
      ],
      commonPitfalls: [
        'Leaving the prompt as a broad category ("City Life") with zero visual problem to investigate.',
        'Filling all 15 slots with near-identical daylight storefront shots using the same centered horizon line.',
        'Writing vague emotional generalizations ("I want viewers to feel deep feelings") instead of naming specific 2-D strategies.',
        'Forgetting that spaces and punctuation count toward the strict 1,200-character Sustained Investigation budget.',
      ],
      sampleOutline: [
        'Guiding Question: "How can layered archival transit maps, asymmetrical framing, and shifting warm-to-cool color temperature visualize the tension between longtime neighborhood identity and rapid urban redevelopment?"',
        '15-Image Arc: Slides 1–4 (self-shot storefront photos + 1 contact-sheet process slide); Slides 5–10 (mid-series pivot adding torn blueprint collage, diagonal grids, and 2 color/layout revision proofs); Slides 11–15 (resolved mixed-media poster/photo syntheses + 1 detail view).',
        'Concise Statement (~340 chars): "My investigation explores how rapid redevelopment reshapes neighborhood memory. Starting from wide daylight photography (Images 1–3), I tested asymmetrical cropping, split-complementary duotones, and translucent blueprint overlays (Images 5–9) to intensify figure-ground tension between historic storefronts and new glass facades."',
      ],
      references: unitReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-2d-workshop-02',
      chapterId: chapters[3].id,
      domainId: chapters[3].domainId,
      domain: chapters[3].domain,
      title: 'Studio Portfolio Workshop 2: Materials, Processes & Ideas (MPI) Synthesis Audit',
      taskType: 'Portfolio 2: Materials-Processes-Ideas Visual Alignment Audit',
      estimatedMinutes: 20,
      stimulus: 'Studio Scenario: A student is designing a 2-D series investigating "information overload and fading personal attention in algorithmic feeds." Their first draft prints crisp bright clipart icons onto plain white glossy photo paper using centered text. In critique, peers note the glossy centered layout feels like a cheerful greeting card rather than cognitive overload.',
      prompt: 'Conduct a full Materials-Processes-Ideas (MPI) Synthesis Audit: diagnose why the initial material/process choices undermine the idea, propose two distinct 2-D medium/process redesigns (one analog/mixed-media and one digital/graphic) that physically embody overload, and explain how 2-D design principles reinforce the concept.',
      taskParts: [
        'Diagnose specifically how the glossy paper, clipart icons, and centered symmetry clash with the idea of algorithmic overload.',
        'Design two concrete MPI upgrades—one tactile (e.g., risograph/screenprint/collage) and one digital/photographic—justifying exact substrate, process, and originality ethics.',
        'Connect at least three 2-D principles (figure-ground crowding, value hierarchy, color vibration, or typographic scale) to the visual redesign.',
      ],
      planningFrame: [
        { label: 'Step 1: Audit visual mismatch', guidance: 'Ask what emotional tone glossy white stock and centered clipart communicate vs. what algorithmic overload actually feels like.' },
        { label: 'Step 2: Align substrate + process', guidance: 'Choose materials and processes with conceptual resonance (e.g., thermal receipt paper, misregistered halftone screenprints, or long-exposure screen-glow photography).' },
        { label: 'Step 3: Deploy 2-D principles', guidance: 'Use deliberate edge crowding, stark focal isolation, simultaneous contrast vibration, and fractured modular grids to make the concept readable without text.' },
        { label: 'Step 4: Verify originality', guidance: 'Replace generic clipart with self-created vector glyphs, self-shot photography, or hand-cut typography so 100% of imagery is original.' },
      ],
      successCriteria: [
        'Pinpoints the exact formal disconnect between the initial draft’s materials/layout and its conceptual theme.',
        'Proposes two richly specific MPI redesigns where every material and technical process visibly intensifies the idea.',
        'Applies accurate 2-D vocabulary (hierarchy, simultaneous contrast, figure-ground, kerning/grid) rather than vague adjectives.',
        'Ensures all proposed visual assets uphold AP originality ethics (zero copied clipart or stock photography).',
      ],
      commonPitfalls: [
        'Suggesting random trendy materials (glitter, gold leaf) that have no conceptual link to information overload.',
        'Keeping pre-made clipart icons instead of designing original visual symbols or staging self-shot photography.',
        'Trying to explain the theme through a long paragraph pasted onto the artwork rather than visual composition.',
        'Ignoring grayscale value separation, causing dense layered text to collapse into illegible gray mud.',
      ],
      sampleOutline: [
        'Mismatch Diagnosis: Centered symmetry and glossy stock create polite calm, while borrowed clipart weakens originality and flattens emotional urgency.',
        'Redesign A (Analog Print/Collage): Overprint self-designed typographic alerts in slightly offset cyan/magenta screenprint layers onto thin translucent newsprint strips over a quiet charcoal self-portrait, letting visual crowding physically obscure the figure.',
        'Redesign B (Digital/Photo): Pair a tripod slow-shutter (1/2s) low-key studio portrait bathed in cool blue monitor light with a fractured 12-column Swiss typographic grid using stark value contrast so one calm human eye remains the isolated focal anchor.',
      ],
      references: unitReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-2d-workshop-03',
      chapterId: chapters[4].id,
      domainId: chapters[4].domainId,
      domain: chapters[4].domain,
      title: 'Studio Portfolio Workshop 3: Structured Critique & Actionable Revision Log',
      taskType: 'Portfolio 3: Process & Compositional Revision Critique Log',
      estimatedMinutes: 20,
      stimulus: 'Studio Scenario: During a mid-year pin-up, you review a classmate’s 2-D linocut-and-gouache poster about coastal wetland loss. Description: A blue heron stands dead-center in a square frame surrounded by equally bright orange reeds, four corner border emblems, and green lettering over a mid-value teal sky; the bottom-right reed tip barely kisses the text baseline (visual tangent), and grayscale preview shows the heron merging into the background.',
      prompt: 'Write a structured 4-step studio critique (Describe, Analyze, Interpret, Recommend) diagnosing three distinct 2-D compositional/value flaws, propose a concrete revision plan for Version 2, and draft a <= 260-character portfolio revision note documenting the change.',
      taskParts: [
        'Complete all four critique stages objectively, citing figure-ground, grayscale value separation, visual tangents, and focal hierarchy.',
        'Recommend three specific, measurable revisions (e.g., asymmetrical Rule-of-Thirds crop, value contrast boost, eliminating corner clutter and edge tangent).',
        'Draft a crisp <= 260-character written-evidence sentence showing portfolio readers how critique drove visible experimentation and revision.',
      ],
      planningFrame: [
        { label: 'Step 1: Neutral inventory', guidance: 'Describe exact placements, colors, and media without judgmental words ("good" or "bad").' },
        { label: 'Step 2: Diagnose 2-D flaws', guidance: 'Flag three clear technical issues: static centered heron, mid-value green-on-teal legibility failure, competing corner emblems + bottom-right tangent.' },
        { label: 'Step 3: Prescribe fixes', guidance: 'Give actionable adjustments: shift heron off-center asymmetrically, darken sky value behind light cream type, remove corner borders, and overlap reeds decisively.' },
        { label: 'Step 4: Condense for portfolio', guidance: 'Turn the before-and-after revision into one tight evidence sentence citing exact image numbers for the 1,200-character statement.' },
      ],
      successCriteria: [
        'Follows Describe -> Analyze -> Interpret -> Recommend in clear, respectful, evidence-based studio language.',
        'Correctly identifies value-parity legibility loss, accidental edge tangent, and competing focal clutter.',
        'Proposes actionable 2-D design revisions that preserve the artist’s wetland-conservation intent while sharpening impact.',
        'Drafted revision note stays under 260 characters and connects concrete visual changes directly to improved meaning.',
      ],
      commonPitfalls: [
        'Writing unhelpful praise ("I love birds, super cute!") or harsh personal criticism without formal remedies.',
        'Missing the grayscale value merger between mid-value green text and mid-value teal background.',
        'Overlooking the visual tangent where the reed tip awkwardly grazes the text baseline.',
        'Recommending a brand-new unrelated subject instead of strengthening the artist’s own concept.',
      ],
      sampleOutline: [
        'Describe & Analyze: Centered square linocut/gouache heron competes with saturated orange reeds and four corner icons; mid-value green type merges with teal sky in grayscale, and a reed grazes the text baseline.',
        'Interpret & Recommend: The conservation urgency feels diffused; shift the heron to the left vertical third, drop background sky value 35% behind warm off-white type, delete corner borders for active negative space, and overlap foreground reeds cleanly.',
        'Revision Note (~215 chars): "After critique revealed mid-value text loss and static centering (Image 6), I re-cropped asymmetrically, removed corner borders, and deepened sky value in Image 7 to isolate the heron and clarify typographic hierarchy."',
      ],
      references: unitReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-2d-workshop-04',
      chapterId: chapters[4].id,
      domainId: chapters[4].domainId,
      domain: chapters[4].domain,
      title: 'Studio Portfolio Workshop 4: Selected Works Curation & Written Evidence Draft',
      taskType: 'Portfolio 4: 5 Selected Works Curation, Documentation & Citations',
      estimatedMinutes: 25,
      stimulus: 'Studio Scenario: A student must curate 5 digital works for the AP 2-D Art and Design Selected Works section (40%) from 7 candidates: (A) Resolved low-key self-shot portrait with crisp rim lighting & hand-cut stencil overlay; (B) Sentimental early-fall watercolor with buckled copy paper and weak contrast; (C) Sharp Swiss-grid poster on transit equity (300 PPI, verified CMYK & sRGB); (D) Two-block registered linocut printed on cotton rag; (E) Vector-traced copy of a celebrity magazine photo; (F) Layered cyanotype & vellum map collage; (G) Slow-shutter (1/2s) tripod commuter motion photograph.',
      prompt: 'Select the strongest 5 works (justifying why you cut the other 2 on craft and originality grounds), write concise per-work Ideas/Materials/Processes citations for two selected pieces, and list a 4-point digital documentation checklist for photographing physical works cleanly.',
      taskParts: [
        'Identify the exact 5 Selected Works to submit and explain clearly why Candidate B and Candidate E must be excluded.',
        'Draft tight, specific Ideas, Materials, and Processes citations (<= 100 characters per field) for two of your curated works.',
        'Specify a 4-point documentation checklist covering perpendicular camera alignment, diffuse lighting, white balance, and edge cropping.',
      ],
      planningFrame: [
        { label: 'Step 1: Screen ethics first', guidance: 'Immediately disqualify Candidate E (tracing a copyrighted celebrity magazine photograph violates AP originality policy regardless of vector skill).' },
        { label: 'Step 2: Screen 2-D craft', guidance: 'Cut Candidate B (buckled copy paper and weak value contrast) in favor of the five resolved pieces (A, C, D, F, G).' },
        { label: 'Step 3: Craft crisp citations', guidance: 'Name exact substrates, tools, and visual intent (e.g., "Cyanotype on rag + layered vellum" rather than generic "mixed media").' },
        { label: 'Step 4: Audit digital files', guidance: 'Verify parallel lens (zero keystoning), even diffuse lighting, true sRGB white balance, and crisp cropping to artwork borders.' },
      ],
      successCriteria: [
        'Selects A, C, D, F, and G while accurately disqualifying E for plagiarism/copyright violation and B for weak archival craft and contrast.',
        'Demonstrates understanding that AP 2-D Selected Works are submitted digitally and may draw from peak Sustained Investigation pieces.',
        'Per-work citations link specific materials and processes directly to 2-D visual ideas within tight character budgets.',
        'Documentation checklist accurately prevents keystoning, hotspot glare, color casts, and distracting borders.',
      ],
      commonPitfalls: [
        'Keeping Candidate E under the false belief that vector-tracing a magazine photo makes it original.',
        'Keeping Candidate B out of personal sentiment despite warped paper and weak value hierarchy.',
        'Writing vague citations ("paper, ink, computer") without clarifying technique or conceptual connection.',
        'Photographing physical pieces tilted on a table under warm ceiling bulbs with tape visible around margins.',
      ],
      sampleOutline: [
        'Curated 5 Works: A, C, D, F, G. Cut E (copyright/plagiarism risk from tracing a published photo) and B (unarchival buckled copy paper + weak value separation).',
        'Sample Citation (Work F): Ideas: "Contrasts historic neighborhood maps with fading domestic memory." | Materials: "100% cotton rag, cyanotype chemistry, translucent vellum, archival PVA." | Processes: "UV contact printing, hand-cut layering, asymmetrical grid alignment."',
        'Documentation Checklist: (1) Wall-mount flat with camera perpendicular to prevent keystoning; (2) Diffuse north-window or twin 45° lamps to stop glare; (3) Calibrate neutral white balance in sRGB; (4) Crop cleanly to artwork edges with zero tabletop clutter.',
      ],
      references: unitReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const cards = [
    { unit: 1, front: 'How are the two sections of the AP 2-D Art and Design portfolio structured and weighted?', back: 'Sustained Investigation counts for 60% of the score (15 digital images showing inquiry-driven practice, experimentation, and revision plus <= 1,200 characters of written evidence), while Selected Works counts for 40% (5 resolved digital works demonstrating peak 2-D craft and MPI synthesis).' },
    { unit: 1, front: 'What makes a Sustained Investigation guiding question strong versus weak?', back: 'A strong guiding question is open-ended ("how" or "in what ways") and connects a conceptual tension directly to testable 2-D visual variables (grid, cropping, color, or media), whereas weak prompts are broad static nouns or closed yes/no questions.' },
    { unit: 1, front: 'Why should a student include 3–4 curated process or detail slides inside the 15 Sustained Investigation images?', back: 'Clean process slides—such as annotated thumbnail spreads, lighting contact sheets, color swatches, and side-by-side revisions—provide unmistakable visual proof of practice, experimentation, and revision rather than leaving growth invisible.' },
    { unit: 1, front: 'How does genuine visual cohesion differ from repetitive formula across a 15-image series?', back: 'Visual cohesion maintains an unmistakable conceptual and formal thread while evolving scale, viewpoint, palette, or media across successive pieces, whereas repetitive formula copies one identical centered template fifteen times with zero studio discovery.' },
    { unit: 2, front: 'What is active negative space, and what is an unintentional visual tangent?', back: 'Active negative space is deliberate breathing room that sharpens silhouettes, isolates focal points, and balances visual weight; an unintentional tangent occurs when two shapes barely graze an edge, flattening depth and distracting viewer eye flow.' },
    { unit: 2, front: 'How can a 2-D artist establish strong asymmetrical balance without mirror symmetry?', back: 'Asymmetrical balance distributes unequal shapes with equal visual weight—for example, counterbalancing a broad pale neutral zone on one side with a smaller dark, richly textured, or vividly saturated focal accent on the opposite side.' },
    { unit: 2, front: 'How do visual hierarchy and pattern interruption work together to guide eye movement?', back: 'Visual hierarchy separates dominant, subordinate, and background levels through scale and value contrast, while interrupting a repeating rhythm with one contrasting angle, hue, or size creates immediate focal emphasis without visual clutter.' },
    { unit: 2, front: 'Define the four core Gestalt grouping principles used in 2-D graphic and studio layout.', back: 'Proximity groups nearby elements together; similarity links matching shapes, sizes, or hues; closure lets the eye complete broken contours across open gaps; and continuity pulls gaze smoothly along aligned paths and curves.' },
    { unit: 3, front: 'Why does converting a colorful 2-D work-in-progress to grayscale immediately expose structural flaws?', back: 'Grayscale removes hue and isolates value (light-dark luminance), instantly revealing whether the primary focal point and typography separate crisply from the background or collapse into flat mid-gray confusion.' },
    { unit: 3, front: 'What is simultaneous contrast, and how does it affect color choices on a 2-D surface?', back: 'Simultaneous contrast (famously studied by Josef Albers) occurs when adjacent colors shift each other’s perceived temperature, hue, or lightness—for instance, making a neutral gray look subtly cool/bluish inside a bright orange surround.' },
    { unit: 3, front: 'What four visual shifts create convincing atmospheric (aerial) perspective across receding layers?', back: 'As spatial planes recede into the distance, atmospheric scattering lowers dark-light value contrast, desaturates chroma, shifts color temperature cooler, and softens crisp edge detail compared with high-contrast foreground forms.' },
    { unit: 3, front: 'Why do bright RGB screen designs often appear duller when printed in CMYK, and how do designers prevent surprises?', back: 'Backlit RGB screens mix additive light across a wider color gamut than reflective subtractive CMYK inks can reproduce on paper; designers work at 300 PPI, soft-proof CMYK profiles, and inspect physical test proof strips before final printing.' },
    { unit: 4, front: 'Distinguish kerning, tracking, and leading in 2-D typographic design.', back: 'Kerning fine-tunes horizontal spacing between one specific pair of adjacent characters (like A-V), tracking adjusts uniform horizontal spacing across a word or line, and leading controls vertical baseline-to-baseline spacing between lines.' },
    { unit: 4, front: 'How do aperture (f-stop) and shutter speed shape visual storytelling in 2-D photography?', back: 'A wide aperture (low f-number like f/2.0) creates shallow background bokeh to isolate a subject while narrow f/11–f/16 sharpens front-to-back; fast shutter speeds (1/1000s) freeze crisp motion while slow speeds (1/4s) produce expressive motion blur.' },
    { unit: 4, front: 'Why must relief printmakers carve lettering in mirror reverse and use registration jigs?', back: 'Raised inked relief surfaces transfer onto paper in reverse orientation so forward-carved letters print backward; mechanical registration jigs align multiple carved blocks or silkscreens consistently so layered colors lock cleanly without accidental shift.' },
    { unit: 4, front: 'Why does tracing or repainting a copyrighted web photograph in another medium still violate AP originality policy?', back: 'Transferring someone else’s photograph into paint or vector lines without substantial visual and conceptual transformation remains plagiarism; AP originality requires direct observation, self-shot original photography, or thoroughly transformed and credited public-domain work.' },
    { unit: 5, front: 'How is AP 2-D Selected Works submitted, and may it overlap with Sustained Investigation pieces?', back: 'AP 2-D Art and Design Selected Works (40%) submits 5 digital works—not mailed physical pieces—demonstrating peak 2-D craft and MPI synthesis, and students are allowed to include their strongest resolved pieces from Sustained Investigation.' },
    { unit: 5, front: 'What does synthesis of Materials, Processes, and Ideas (MPI) look like in a strong 2-D artwork?', back: 'Strong MPI synthesis fuses medium and message so what the piece is made with (e.g., fragile yellowing newsprint) and how it is processed (e.g., cropped halftone screenprint) visibly embody and intensify the conceptual idea on sight.' },
    { unit: 5, front: 'What are the four ordered stages of a productive, actionable studio critique?', back: 'Describe (neutral inventory of what is visibly present), Analyze (how 2-D elements and principles organize space and contrast), Interpret (what mood or concept emerges), and Recommend (specific, measurable visual revisions the artist can test).' },
    { unit: 5, front: 'What four technical checks guarantee color-true, distortion-free digital documentation of physical 2-D artwork?', back: 'Align the camera lens strictly parallel to the flat work (zero keystoning), illuminate evenly with diffuse light (zero glare hotspots), calibrate neutral white balance in sRGB, and crop cleanly to the true artwork perimeter without room clutter.' },
  ];

  return cards.map((c, idx) => {
    const ch = chapters[c.unit - 1];
    return {
      id: `ap-2d-fc-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      front: c.front,
      back: c.back,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMemoryAids(chapters) {
  const aids = [
    { unit: 1, title: 'G-P-E-W Check for Sustained Investigation (Question · Process · Evolution · Words)', content: 'G-P-E-W: Guiding "how" question -> 3–4 crisp Process slides -> Visible Evolution across 15 images -> Crisp Written evidence <= 1,200 characters citing specific revisions.' },
    { unit: 2, title: 'F-B-H-G Compositional Scan (Figure-Ground · Balance · Hierarchy · Gestalt)', content: 'F-B-H-G: Silhouette negative-space check + remove tangents -> Verify asymmetrical/symmetrical visual weight -> Lock 1-2-3 reading hierarchy -> Align with Gestalt proximity, closure, and grids.' },
    { unit: 3, title: 'V-H-A-P Color Pipeline (Value · Harmony · Atmosphere · Print Proof)', content: 'V-H-A-P: Grayscale/notan Value check first -> Choose unified Harmony + watch simultaneous contrast -> Recede background via Atmospheric perspective -> Soft-proof CMYK at 300 PPI for Print (sRGB for digital upload).' },
    { unit: 4, title: 'K-E-R-O Studio Craft Guardrails (Kerning · Exposure · Registration · Originality)', content: 'K-E-R-O: Audit Kerning/tracking/leading on type -> Low f/ = shallow blur, slow shutter = motion -> Mirror-reverse relief & lock Registration -> Shoot Original references or transform substantially with attribution.' },
    { unit: 5, title: 'D-A-I-R Critique & P-D-W-C Photo Rule', content: 'Critique = D-A-I-R (Describe -> Analyze 2-D -> Interpret -> Recommend). Documentation = P-D-W-C (Parallel lens -> Diffuse even light -> true White balance -> Clean border Crop) across 5 MPI-synthesized Selected Works.' },
  ];

  return aids.map((a, idx) => {
    const ch = chapters[a.unit - 1];
    return {
      id: `ap-2d-mem-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: a.title,
      content: a.content,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks, workshops) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((ch) => {
    ch.sections.forEach((sec, sIdx) => {
      const matchingItems = items.filter((it) => it.domainId === ch.domainId && it.learningSectionId === sec.id).slice(0, 6);
      const fallbackItems = items.filter((it) => it.domainId === ch.domainId).slice(sIdx * 4, sIdx * 4 + 6);
      const chosen = (matchingItems.length >= 3 ? matchingItems : fallbackItems).map((it) => it.id);
      topicDiagnosticRoutes.push({
        id: `ap-2d-route-${String(topicDiagnosticRoutes.length + 1).padStart(2, '0')}`,
        chapterId: ch.id,
        sectionId: sec.id,
        domainId: ch.domainId,
        domain: ch.domain,
        title: `Diagnostic route: ${sec.heading}`,
        objective: `Strengthen 2-D design reasoning, technical craft judgment, and portfolio alignment in ${sec.heading}.`,
        itemIds: chosen,
        recommendedNextStep: `Review the studio examples and pitfalls in "${sec.heading}", test one thumbnail exercise, and complete the linked items.`,
        references: ch.references.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const sessionSpecs = [
    { unit: 1, title: 'Session 1: Guiding Questions & 15-Slide Portfolio Architecture (30 min)', minutes: 30, steps: ['Read Unit 1 Sections 1–2 on open-ended guiding questions and 1,200-char written evidence.', 'Complete 10 studio inquiry scenarios from Unit 1.', 'Draft a revised guiding question in Studio Portfolio Workshop 1.'] },
    { unit: 1, title: 'Session 2: Thumbnails, Contact Sheets & Series Evolution (30 min)', minutes: 30, steps: ['Study Unit 1 Sections 3–4 distinguishing genuine cohesion from repetitive formula.', 'Solve 10 items on process documentation and mid-series pivots.', 'Review Unit 1 flashcards and memory aid G-P-E-W.'] },
    { unit: 2, title: 'Session 3: Figure-Ground, Negative Space & Balance Systems (35 min)', minutes: 35, steps: ['Read Unit 2 Sections 1–2 on active negative space, tangents, and asymmetrical weight.', 'Complete 12 items analyzing 2-D figure-ground and balance scenarios.', 'Practice squinting/silhouette checks on two personal layouts.'] },
    { unit: 2, title: 'Session 4: Hierarchy, Rhythm, Gestalt & Proportional Grids (30 min)', minutes: 30, steps: ['Study Unit 2 Sections 3–4 on focal hierarchy, progressive rhythm, and Gestalt closure.', 'Complete 12 items diagnosing eye-flow and grid alignment decisions.', 'Review Unit 2 quick reference and misconception playbook.'] },
    { unit: 3, title: 'Session 5: Grayscale Value, Harmonies & Simultaneous Contrast (35 min)', minutes: 35, steps: ['Read Unit 3 Sections 1–2 on hue/chroma/value, split-complementary palettes, and Albers contrast.', 'Solve 12 color and legibility scenarios from Unit 3.', 'Test one personal design in grayscale to inspect focal value separation.'] },
    { unit: 3, title: 'Session 6: Tonal Key, Atmospheric Depth & RGB vs. CMYK (30 min)', minutes: 30, steps: ['Study Unit 3 Sections 3–4 on high/low key, atmospheric perspective, 300 PPI, and soft-proofing.', 'Complete 10 items on color management and spatial depth.', 'Review Unit 3 flashcards and V-H-A-P memory aid.'] },
    { unit: 4, title: 'Session 7: Graphic Grids, Typography & Photo Exposure Triangle (35 min)', minutes: 35, steps: ['Read Unit 4 Sections 1–2 on kerning/tracking/leading and aperture/shutter/ISO craft.', 'Solve 12 technical craft items covering typography and photographic storytelling.', 'Audit one graphic or photographic piece using Workshop 2 (MPI Synthesis Audit).'] },
    { unit: 4, title: 'Session 8: Printmaking, Mixed Media & Originality Ethics (30 min)', minutes: 30, steps: ['Study Unit 4 Sections 3–4 on mirror-reversed relief, registration, archival craft, and fair use.', 'Solve 12 items distinguishing transformative work from plagiarism.', 'Review Unit 4 misconception playbook on f-stops and copyright boundaries.'] },
    { unit: 5, title: 'Session 9: MPI Synthesis, 4-Step Critique & Revision Logs (35 min)', minutes: 35, steps: ['Read Unit 5 Sections 1–3 on Selected Works (40%), MPI alignment, and D-A-I-R critiques.', 'Complete 15 portfolio synthesis and critique scenarios from Unit 5.', 'Complete Workshop 3 (Actionable Revision Critique Log).'] },
    { unit: 5, title: 'Session 10: Documentation Craft, Curation & 40-Question Synthesis (40 min)', minutes: 40, steps: ['Review Unit 5 Section 4 on perpendicular photography, diffuse lighting, and clean cropping.', 'Complete Workshop 4 (Selected Works Curation & Citations).', 'Run a full 40-question mixed synthesis form (Form A) across all 5 units.'] },
  ];

  const studySessionPlans = sessionSpecs.map((s, idx) => {
    const ch = chapters[s.unit - 1];
    return {
      id: `ap-2d-session-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: s.title,
      estimatedMinutes: s.minutes,
      steps: s.steps,
      quickReferenceId: quickReference[s.unit - 1].id,
      memoryAidId: memoryAids[s.unit - 1].id,
      diagramId: diagrams[s.unit - 1].id,
      playbookId: playbooks[Math.min(s.unit - 1, playbooks.length - 1)].id,
      workshopId: workshops[idx % workshops.length].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const spacedReviewPlans = chapters.map((ch, idx) => ({
    id: `ap-2d-spaced-${String(idx + 1).padStart(2, '0')}`,
    chapterId: ch.id,
    domainId: ch.domainId,
    domain: ch.domain,
    title: `Spaced Review Plan — ${ch.title}`,
    objective: `Lock in 2-D studio concepts, technical terminology, and portfolio decision judgment for ${ch.title} across four spaced intervals.`,
    stages: [
      { dayOffset: 1, label: 'Day 1: Active study & inline checks', action: `Read all 4 sections of ${ch.title} and complete its 4 inline knowledge checks.` },
      { dayOffset: 3, label: 'Day 3: Targeted studio set (12 items)', action: `Complete 12 items in ${ch.title} and bookmark any missed concepts for review.` },
      { dayOffset: 7, label: 'Day 7: Portfolio application workshop', action: `Apply two principles from ${ch.title} directly to a work-in-progress critique or workshop draft.` },
      { dayOffset: 14, label: 'Day 14: Cold retrieval & flashcard audit', action: `Test all Unit ${idx + 1} flashcards without notes and verify mastery on the Quick Reference card.` },
    ],
    flashcardIds: flashcards.filter((fc) => fc.chapterId === ch.id).map((fc) => fc.id),
    references: ch.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  const unitReviewRoutes = chapters.map((ch, idx) => {
    const unitItems = items.filter((it) => it.domainId === ch.domainId);
    return {
      id: `ap-2d-unit-route-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: ch.title,
      summary: `${ch.title} (${AP2D_UNITS[idx].examWeightRange}) — ${unitItems.length} original studio items across 5 aligned portfolio topics.`,
      itemCount: unitItems.length,
      recommendedOrder: ch.sections.map((s) => s.heading),
      itemIds: unitItems.slice(0, 15).map((it) => it.id),
      quickReferenceId: quickReference[idx].id,
      playbookId: playbooks[idx].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const byDiff = (d, count) => items.filter((it) => it.difficulty === d).slice(0, count).map((it) => it.id);
  const reviewLadders = [
    {
      id: 'ap-2d-ladder-01',
      title: 'Ladder 1: Portfolio Rules, Core Vocabulary & 2-D Fundamentals',
      level: 'foundational',
      description: 'Master Sustained Investigation specs, figure-ground, value/hue terms, exposure basics, and originality rules.',
      itemIds: byDiff('foundation', 24).length >= 18 ? byDiff('foundation', 24) : items.slice(0, 24).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-2d-ladder-02',
      title: 'Ladder 2: Applied Studio Decisions, Color Harmonies & Media Craft',
      level: 'intermediate',
      description: 'Apply asymmetrical balance, Gestalt grouping, simultaneous contrast, typographic craft, and print registration.',
      itemIds: byDiff('moderate', 24).length >= 18 ? byDiff('moderate', 24) : items.slice(24, 48).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-2d-ladder-03',
      title: 'Ladder 3: MPI Synthesis, Critique Revision & Portfolio Curation',
      level: 'advanced',
      description: 'Evaluate multi-variable critiques, RGB-to-CMYK trade-offs, ethical transformation, and Selected Works curation.',
      itemIds: byDiff('challenging', 24).length >= 18 ? byDiff('challenging', 24) : items.slice(48, 72).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];

  const byUnit = AP2D_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const formSpecs = [
    { id: 'ap-2d-form-a', title: 'Full Studio Practice — Form A (40 questions)', offset: 0, note: 'Balanced 40-item studio assessment (8 per unit) spanning inquiry, 2-D composition, color, media craft, and curation.' },
    { id: 'ap-2d-form-b', title: 'Full Studio Practice — Form B (40 questions)', offset: 8, note: 'Second independent 40-item cross-unit set emphasizing critique diagnostics, lighting, printmaking, and MPI synthesis.' },
    { id: 'ap-2d-form-c', title: 'Full Studio Practice — Form C (40 questions)', offset: 16, note: 'Third independent 40-item cross-unit set testing color management, Gestalt grids, ethics, and documentation accuracy.' },
  ];
  const practiceForms = formSpecs.map((f) => {
    const selected = [];
    const quotas = [8, 8, 8, 8, 8]; // sum = 40
    byUnit.forEach((list, uIdx) => {
      for (let i = 0; i < quotas[uIdx]; i += 1) {
        const item = list[(f.offset + i) % list.length];
        if (item) selected.push(item.id);
      }
    });
    return {
      id: f.id,
      title: f.title,
      questionCount: selected.length,
      estimatedMinutes: 50,
      note: f.note,
      itemIds: selected,
      unscored: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildAp2dWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

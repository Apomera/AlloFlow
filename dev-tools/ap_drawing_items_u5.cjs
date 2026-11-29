#!/usr/bin/env node
'use strict';

// 40 original, text-accessible AP Drawing items for Unit 5
// (Topics 5.1-5.5, 8 items/topic = 40 items).

const DRAWING_ITEMS_U5 = [
  // ===================== UNIT 5: REVISION & DRAWING SELECTED WORKS (40 ITEMS) =====================
  // Topic 5.1 (8 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How are the five AP Drawing Selected Works submitted for official College Board scoring, and what percentage of the score do they carry?',
    answer: '5 actual physical works mailed flat (plus digital files), worth 40% of the score',
    distractors: [
      '10 digital images showing two views per work with zero mailed artwork, worth 40%',
      '15 physical mailed paintings in wooden frames, worth 60% of the score',
      '3 physical mailed sketches only, worth 25% of the score',
    ],
    rationale: 'AP Drawing Selected Works requires 5 physical artworks (max 18 × 24 inches including mounting) shipped flat in the official portfolio packet—paired with companion digital uploads and metadata—for 40% of the score.',
    wrongReasons: [
      '10 digital images with zero mailed objects describes AP 3-D Art and Design Selected Works, not AP Drawing.',
      'Sustained Investigation carries 60% via 15 digital images—never 15 framed physical paintings.',
      'Selected Works always curates 5 physical works for 40% of the AP Drawing score, not 3 works for 25%.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the maximum physical size—INCLUDING any mat or backing mount—allowed for each mailed AP Drawing Selected Work?',
    answer: '18 × 24 inches (432 square inches maximum)',
    distractors: [
      '24 × 36 inches stretched on wooden bars',
      '11 × 14 inches framed behind glass',
      'Unlimited oversized canvas dimensions',
    ],
    rationale: 'Every physical AP Drawing Selected Work (including lightweight backing or mat) must fit cleanly within 18 × 24 inches without bulky glass, wood frames, or rigid stretcher bars.',
    wrongReasons: [
      '24 × 36 inches exceeds the physical mailing portfolio envelope ceiling and stretched wooden bars are prohibited.',
      '11 × 14 inches understates the generous 18 × 24 inch maximum, and glass frames are strictly banned in transit.',
      'Oversized works (>18×24 in) belong digitally inside Sustained Investigation rather than physical Selected Works.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student painted an extraordinary 30 × 40 inch charcoal-and-oil interior on canvas. How can they showcase this major piece cleanly inside their AP Drawing portfolio?',
    answer: 'Submit high-resolution digital photos of it inside Sustained Investigation; curate <=18×24 works for physical Selected Works',
    distractors: [
      'Fold the 30 × 40 inch canvas tightly into quarters so it squeezes inside the 18×24 Selected Works envelope',
      'Saw off twelve inches of the painted composition blindly so the canvas shrinks down to 18×24 inches',
      'Leave the masterpiece completely out of the entire portfolio because AP Drawing forbids large works',
    ],
    rationale: 'Sustained Investigation is 100% digital and imposes zero physical size limit—letting monumental 30×40 works shine alongside detail views while five peak <=18×24 works ship safely in Selected Works.',
    wrongReasons: [
      'Folding a cured oil canvas cracks paint films permanently and ruins physical presentation craft.',
      'Destroying an existing composition\'s proportions by chopping off twelve inches damages visual integrity.',
      'Large-scale drawings and paintings are warmly celebrated digitally inside Sustained Investigation.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student wants to mail an 16 × 20 inch oil painting (painted originally on stretched canvas over wooden bars) as one of their five AP Drawing Selected Works. How must it be prepared?',
    answer: 'Ensure oil is 100% dry, remove canvas cleanly from wooden stretchers, and mount flat <=18×24 inches',
    distractors: [
      'Keep the thick 1.5-inch wooden stretcher bars attached and wrap the painting in glass framing',
      'Mail the painting while thick impasto oil is still wet and shiny to show fresh studio energy',
      'Fold the unstretched linen tightly like a handkerchief inside a small letter envelope',
    ],
    rationale: 'Physical Selected Works must travel flat inside the portfolio packet without bulky stretcher frames or glass—so fully cured canvas paintings are unstretched and mounted smoothly onto lightweight archival board <=18×24 in.',
    wrongReasons: [
      'Wooden stretcher bars and glass frames exceed thickness limits and pose severe breakage hazards during shipping.',
      'Wet tacky oil smears hopelessly and glues protective interleaving sheets onto the painting in transit.',
      'Creasing cured oil linen sharply like a handkerchief fractures brittle paint ridges irreversibly.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Must the five physical works submitted in AP Drawing Selected Works also appear in the 15-image Sustained Investigation?',
    answer: 'No; they may overlap with Sustained Investigation, stand completely independent, or combine both',
    distractors: [
      'Yes; Selected Works must be strictly physical copies of Sustained Investigation Images 1-5',
      'No; any drawing included in Sustained Investigation is banned from Selected Works',
      'Yes; all five Selected Works must depict the exact same model in identical lighting',
    ],
    rationale: 'Selected Works curates strictly for highest drawing craftsmanship and synthesis of materials, processes, and ideas—whether drawn from standout Sustained Investigation pieces, independent studio works, or a mix.',
    wrongReasons: [
      'Students are welcome to include peak standalone observational works even if outside their Sustained Investigation theme.',
      'Standout Sustained Investigation works <=18×24 inches ARE explicitly permitted in Selected Works.',
      'Selected Works does not require thematic or lighting uniformity across all five works.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How should a student protect a heavily layered soft-pastel drawing and a rich compressed-charcoal portrait packed inside the physical AP Drawing Selected Works portfolio packet?',
    answer: 'Apply light outdoor workable fixative if appropriate and interleave clean acid-free glassine sheets',
    distractors: [
      'Wrap both drawings tightly in clingy static-charged plastic kitchen wrap',
      'Stack bare unfixed pastel directly face-to-face against the white cotton charcoal portrait',
      'Seal both surfaces thickly with glossy clear household polyurethane floor varnish',
    ],
    rationale: 'Neutral-pH smooth glassine shields dusty dry pigment cleanly during transit without static cling lifting pastel off the paper tooth or smudging neighboring artworks.',
    wrongReasons: [
      'Static-charged plastic wrap lifts powdery pastel and charcoal dust straight off the drawing surface.',
      'Stacking bare pastel face-to-face against another drawing guarantees cross-transfer smudging ruins both works.',
      'Glossy floor varnish darkens pastel dramatically, yellows with age, and destroys velvet matte surface craft.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Why is submitting companion digital uploads that accurately match the five mailed physical Selected Works critical during portfolio assembly?',
    answer: 'Digital images pair with H×W, Materials, Processes, and Ideas metadata to support complete scoring records',
    distractors: [
      'Digital uploads replace mailing physical works so students can skip shipping entirely',
      'Students are encouraged to upload five completely different digital drawings from the mailed works',
      'Companion uploads are used strictly to test internet upload bandwidth',
    ],
    rationale: 'Every physical AP Drawing Selected Work corresponds 1-to-1 with its uploaded digital reference image and <=100-character metadata fields, ensuring seamless identification and accurate holistic review.',
    wrongReasons: [
      'AP Drawing requires mailing the actual 5 physical Selected Works—digital files accompany rather than replace them.',
      'Uploading different images from the mailed physical works causes mismatched metadata and scoring confusion.',
      'Companion digital records serve official portfolio verification, archival reference, and metadata linking.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student has four superb 16×20 drawings plus two candidates for physical Selected Work #5: Work A is a stunning 14×18 standalone drypoint-and-charcoal study with masterly edges; Work B matches their Sustained Investigation theme but looks overworked and muddy. Which belongs in Selected Works?',
    answer: 'Work A, because Selected Works rewards peak drawing craft and synthesis over thematic matching',
    distractors: [
      'Work B, because Selected Works penalizes any work outside the Sustained Investigation theme',
      'Neither; leave slot #5 empty and mail only four works to keep average quality high',
      'Work B, because muddy overworked paper shows longer calendar hours spent',
    ],
    rationale: 'Because Selected Works evaluates peak quality independently of Sustained Investigation theme continuity, curating the luminous standalone drypoint-and-charcoal work elevates the entire 40% section.',
    wrongReasons: [
      'Selected Works never requires matching the Sustained Investigation theme—independent masterpieces shine there.',
      'Mailing only four Selected Works forfeits 20% of the section unnecessarily when Work A is exhibition-ready.',
      'Overworked muddy surfaces weaken craftsmanship regardless of hours invested.',
    ],
  },

  // Topic 5.2 (8 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In AP Drawing, what characterizes peak "synthesis of materials, processes, and ideas" (M-P-I synthesis)?',
    answer: 'Paper ground, media choice, mark-making process, and light directly embody the artwork\'s meaning',
    distractors: [
      'Using expensive gold leaf on every portrait regardless of whether it fits the subject',
      'Piling eight random supplies onto one sheet to prove the studio owns varied tools',
      'Rendering a generic smooth still life disconnected from any interpretive mood or intent',
    ],
    rationale: 'True drawing synthesis unites every tactile choice with conceptual truth—such as abrasive rough cotton rag, urgent sgraffito scratches, and stark tenebrism embodying weathered endurance.',
    wrongReasons: [
      'Expensive decorative materials disconnected from concept create surface gimmickry rather than authentic synthesis.',
      'Crowding eight unrelated supplies onto one page often muddies focus unless unified purposefully by concept.',
      'Mechanical rendering lacking conceptual connection between media, marks, and ideas stops short of full synthesis.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'An artist explores fragile childhood memories fading with time. Which pairing of ground, media, and process shows the tightest AP Drawing M-P-I synthesis?',
    answer: 'Soft vine charcoal and veiled subtractive erasure over tea-stained rag with lost atmospheric edges',
    distractors: [
      'Sharp neon acrylic paint markers outlining comic bubbles on glossy white poster board',
      'Uniform black architectural drafting lines ruled cleanly with a plastic T-square',
      'Heavy glossy metallic silver spray paint stenciled flatly across bright cardboard',
    ],
    rationale: 'Delicate ghosted charcoal erasure, warm nostalgic tea-stained rag, and dissolving lost edges let the physical drawing surface itself perform the quiet ephemerality of fading memory.',
    wrongReasons: [
      'Harsh neon markers on glossy board project loud commercial punch opposite to fragile fading memory.',
      'Rigid T-square drafting lines convey clinical architectural precision rather than dreamy ephemeral remembrance.',
      'Metallic stenciled spray paint feels industrial and mechanical rather than tender and nostalgic.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why can a single-medium masterpiece (such as pure dip-pen India ink on cold-press cotton rag) earn just as high a synthesis score as a complex mixed-media work?',
    answer: 'Deep control of mark, light, edge, and concept outweighs sheer supply count',
    distractors: [
      'Mixed-media layering is actually discouraged across AP Drawing rubrics',
      'Single-medium ink drawings automatically skip rubric scoring for craftsmanship',
      'Using more than one supply counts as cheating on AP Drawing Selected Works',
    ],
    rationale: 'AP Drawing scores how effectively chosen materials and processes articulate ideas—not how many jars sit on your desk; restrained single-medium mastery often produces electrifying focus.',
    wrongReasons: [
      'Both disciplined single-medium craft and cohesive mixed-media layering thrive equally in AP Drawing.',
      'Every drawing—single-medium or mixed—is evaluated rigorously for mark-making, light, surface, and synthesis.',
      'Thoughtful multi-media combinations (like ink + wash + chalk) are celebrated whenever formally unified.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student depicting bustling commuter rainstorms at night combines waterproof black reed-pen slashes, wet-on-wet indigo washes, and opaque white gouache headlight reflections on 300 gsm cold-press rag. How do these three processes reinforce the subject?',
    answer: 'Sharp slashed ink captures driving rain, bleeding washes build wet night air, and opaque gouache sparks glare',
    distractors: [
      'Waterproof ink dissolves uncontrollably under indigo wash so all architectural perspective vanishes',
      'Opaque white gouache sinks invisibly into dark indigo washes without brightening headlights',
      'Cold-press rag tears apart whenever waterproof ink and watercolor share one composition',
    ],
    rationale: 'Each medium performs an exact optical job—urgent calligraphic rain, fluid nocturnal moisture, and radiant opaque reflections—turning technical craft directly into sensory weather experience.',
    wrongReasons: [
      'Dry waterproof carbon ink stays locked crisp beneath wet indigo wash rather than dissolving.',
      'Opaque matte gouache covers dark indigo vividly, sparking unmistakable luminous headlight reflections.',
      'Sturdy 300 gsm cold-press cotton rag handles layered waterproof ink, wet wash, and gouache effortlessly.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Compare two drawings exploring anxiety. Drawing A features a flat smooth pencil face with the word "STRESS" written across the forehead; Drawing B uses tight claustrophobic cropping, frantic directional cross-hatching, and jagged high-contrast lamp shadows. Why does Drawing B achieve deeper synthesis?',
    answer: 'Drawing B builds visceral tension through framing, light, and urgent marks without text',
    distractors: [
      'Drawing B avoids using graphite pencil, which cannot express serious emotional themes',
      'Drawing A uses text, and every word written inside any drawing disqualifies a portfolio',
      'Drawing B relies purely on smooth airbrushed blending to keep marks completely invisible',
    ],
    rationale: 'Visual craft—claustrophobic borders, urgent angular strokes, and harsh chiaroscuro—makes viewers FEEL tension directly rather than telling them what to feel with an obvious forehead label.',
    wrongReasons: [
      'Graphite excels at intense emotional themes when activated through dramatic value, cropping, and mark velocity.',
      'Integrated text is allowed when thoughtful, yet stamping a literal emotion label over flat shading signals weak visual synthesis.',
      'Drawing B specifically deploys frantic visible directional cross-hatching—the opposite of smooth airbrushed hiding.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does deliberately choosing a warm deckle-edged handmade cotton sheet versus a razor-trimmed crisp smooth bristol sheet affect conceptual voice in a drawing?',
    answer: 'Organic deckled rag evokes handmade intimacy and age; crisp smooth bristol heightens clinical modern precision',
    distractors: [
      'Paper edge and texture play zero expressive role once dark charcoal marks touch the center',
      'Deckle-edged archival rag is rejected in AP Drawing Selected Works for looking uneven',
      'Smooth bristol forces every artist to work strictly in loose messy wet-on-wet watercolor',
    ],
    rationale: 'Paper materiality is immediately palpable when readers hold physical Selected Works; matching warm organic rag or razor-crisp bristol to your inquiry elevates material-idea resonance.',
    wrongReasons: [
      'Tactile paper border, warmth, and tooth frame viewers\' very first physical impression of a drawing.',
      'Natural handmade cotton deckle edges are treasured archival presentation qualities, never penalized.',
      'Slick bristol suits precision pen and crisp graphite rather than heavy wet-on-wet watercolor puddles.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is clean presentation craft (smudge-free margins, crisp borders, sound dry surfaces, secure archival hinges) part of strong AP Drawing Selected Works curation?',
    answer: 'Pristine craft lets readers focus wholly on expressive marks rather than distracting accidental grime',
    distractors: [
      'Fingerprints and wrinkled edges earn extra credit for proving rapid spontaneous speed',
      'Readers grade outer paper margins exclusively and ignore the central artwork',
      'Clean archival mounting substitutes for weak value contrast inside the drawing',
    ],
    rationale: 'Because AP Drawing readers physically handle all five Selected Works up close, tidy borders, clean glassine care, and sound mounting honor your studio work with gallery-ready respect.',
    wrongReasons: [
      'Accidental greasy fingerprints and dog-eared folds signal careless handling rather than intentional expressive gesture.',
      'Presentation supports—never replaces—the visual power of the drawing itself.',
      'Crisp mats cannot rescue flat value structure or unresolved drawing craft inside the image.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A student depicts heirloom cast-iron kitchen skillets using heavy compressed charcoal, matte metallic graphite highlights, and incised sgraffito oil pastel scratches on heavy dark-toned board. Why does this demonstrate advanced AP Drawing synthesis?',
    answer: 'Dense matte carbon, subtle metallic glint, and scratched texture physically echo seasoned cast iron',
    distractors: [
      'Heavy dark-toned board makes bright white highlights impossible to layer on top',
      'Graphite shine—normally a flaw in matte skin—works here to mimic authentic cast-iron sheen',
      'Combining charcoal and oil pastel on heavy board turns the drawing into a 3-D bronze sculpture',
    ],
    rationale: 'Thoughtful mastery turns even material quirks into strengths—pairing velvety matte carbon soot with selective metallic sheen and scraped iron texture aligns physical craft 100% with the subject.',
    wrongReasons: [
      'Opaque white conté, pastel, and gouache actually glow vividly across heavy dark-toned archival boards.',
      'Notice the subtle trap: while selective metallic graphite glint DOES echo iron sheen well, the comprehensive answer captures ALL three integrated material processes (matte carbon, glint, and scratched iron texture) cleanly!',
      'Drawing media layered onto flat board remains a two-dimensional AP Drawing work, not a freestanding 3-D sculpture.',
    ],
  },

  // Topic 5.3 (8 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What core visual focus separates AP Drawing from AP 2-D Art and Design?',
    answer: 'AP Drawing centers on mark-making, line quality, light/shade, surface manipulation, and rendering of form',
    distractors: [
      'AP Drawing forbids color while AP 2-D forbids monochrome black-and-white imagery',
      'AP Drawing evaluates strictly photography and logos while AP 2-D evaluates strictly charcoal',
      'AP Drawing submits 10 digital Selected Works while AP 2-D mails 5 physical sculptures',
    ],
    rationale: 'While both live on two-dimensional surfaces, AP Drawing specifically scores active drawing issues (mark-making, surface touch, light/shade, illusion of depth), whereas AP 2-D focuses broadly on 2-D design, photography, and graphic layout.',
    wrongReasons: [
      'Both portfolios welcome full color and monochrome palettes whenever aligned with the student\'s inquiry.',
      'This directly reverses the two portfolios: photography/logos belong to AP 2-D, while charcoal belongs to AP Drawing.',
      'Both AP Drawing and AP 2-D mail 5 physical flat Selected Works (<=18×24 in); AP 3-D submits 10 digital views.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student submits five crisp unmanipulated DSLR black-and-white street photographs for AP Drawing Selected Works. Why will this misalign severely with the AP Drawing rubric?',
    answer: 'Straight camera photography lacks active hand-made mark-making, surface manipulation, and drawn form',
    distractors: [
      'Black-and-white imagery is barred from AP Drawing portfolios under College Board rules',
      'DSLR photographs can never exceed 8×10 inches when printed on archival paper',
      'Street scenes are unacceptable subjects inside any AP Art and Design portfolio',
    ],
    rationale: 'Even brilliant straight photography belongs in AP 2-D Art and Design (where framing, exposure, and 2-D composition are scored), whereas AP Drawing requires demonstrable drawing issues.',
    wrongReasons: [
      'Monochrome charcoal, graphite, and ink are flagship AP Drawing media—lack of drawn mark-making is the issue.',
      'Archival photo prints easily reach 18×24 inches, yet straight camera prints still belong in AP 2-D.',
      'Street scenes make magnificent AP Drawing series when drawn, painted, or etched with expressive marks.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which student work fits AP Drawing cleanly rather than belonging strictly in AP 2-D Design or AP 3-D?',
    answer: 'An expressive alla prima oil painting modeling a rain-soaked street through bold palette-knife and bristle marks',
    distractors: [
      'A minimalist vector corporate brand-identity poster composed of flat sans-serif type and solid rectangles',
      'A freestanding 20-inch welded steel cantilever sculpture photographed from two studio angles',
      'A straight digital macro photograph of dewdrops on a spiderweb printed glossy',
    ],
    rationale: 'Expressive directional brushwork, tactile palette-knife surface manipulation, luminous light/shade, and atmospheric recession sit squarely inside AP Drawing rubric excellence.',
    wrongReasons: [
      'Flat vector typography and corporate brand layouts evaluate graphic design hierarchy inside AP 2-D.',
      'Freestanding welded steel sculptures belong exclusively to AP 3-D Art and Design.',
      'Unmanipulated digital macro photography evaluates lens framing and exposure inside AP 2-D.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'What about original digital stylus drawing (e.g., hand-drawn expressive brushwork on a drawing tablet) in AP Drawing?',
    answer: 'Eligible with genuine hand-drawn marks and light; print cleanly for Selected Works',
    distractors: [
      'Strictly prohibited across all 15 Sustained Investigation slots even when drawn 100% by hand',
      'Accepted even when generated by typing text prompts into an AI art generator',
      'Exempt from showing light, shade, edge control, or mark variety because pixels glow',
    ],
    rationale: 'Original student hand-drawn digital brushwork (zero AI, zero photo-bashing filters) is permitted when exhibiting authentic drawing issues—and must be printed archivally flat (<=18×24 in) if curated for physical Selected Works.',
    wrongReasons: [
      'Authentic hand-drawn digital illustration/painting is allowed when genuinely engaging drawing craft.',
      'AI prompt generation is strictly banned across all AP Art and Design portfolios without exception.',
      'Digital drawings face the exact same rigorous rubric expectations for mark quality, value, edges, and surface.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'What four core dimensions guide holistic AP Drawing rubric evaluation across Sustained Investigation?',
    answer: 'Inquiry focus, documented practice/experimentation/revision, M-P-I synthesis, and drawing skills',
    distractors: [
      'Pure photorealistic neatness, expensive European paint brands, and essay length',
      'Strict adherence to monochrome graphite across identical 9×12 portrait grids',
      'Submitting zero process images so readers see only polished final illustrations',
    ],
    rationale: 'AP Drawing assesses inquiry coherence, visible studio risk-taking and revision, integration of materials/processes/ideas, and mature command of drawing craft holistically.',
    wrongReasons: [
      'Expensive supplies and mechanical photorealism alone never outscore inventive inquiry and expressive drawing craft.',
      'Media diversity, varied scale, and color exploration are fully celebrated when driven by inquiry.',
      'Documenting experimentation and sketchbook revision actively strengthens Sustained Investigation scores.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student submits fifteen tightly rendered mechanical ink comic-book outlines filled with flat unshaded pastel colors and zero light-and-shadow modeling or edge variety. Which AP Drawing rubric dimension is most vulnerable?',
    answer: 'Drawing skills: light and shade, volume rendering, surface craft, and edge control',
    distractors: [
      'Compliance with uploading fifteen separate digital image files to the portal',
      'Legibility of crisp black marker borders around flat cartoon panels',
      'Eligibility of ink and pastel as acceptable two-dimensional art supplies',
    ],
    rationale: 'Flat coloring-book fills inside uniform mechanical outlines miss the rich spatial depth, chiaroscuro modeling, calligraphic weight variation, and tactile surface engagement prized in AP Drawing.',
    wrongReasons: [
      'Uploading fifteen files meets basic technical file count without satisfying deep drawing skill criteria.',
      'Uniform flat marker borders are part of the limitation rather than a missing technical box.',
      'Ink and pastel are classic eligible media when pushed into rich light, edge, and surface depth.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why does an independent study pack like this pilot label its four Drawing Portfolio workshops "unscored" and disclaim official College Board affiliation?',
    answer: 'Only trained College Board readers scoring real submitted portfolios award official 1-to-5 AP Drawing scores',
    distractors: [
      'AP Drawing uses a timed 100-question multiple-choice exam graded automatically by computer',
      'Unscored studio planning and critique workshops provide no benefit for real portfolio creation',
      'College Board lets independent study websites issue official college credit scores directly',
    ],
    rationale: 'AP Drawing is assessed 100% through human holistic portfolio review (no seated multiple-choice test); unscored planning, audit, critique, and curation workshops build real studio habits honestly.',
    wrongReasons: [
      'AP Drawing has no seated multiple-choice exam—only the 15-image Sustained Investigation and 5 physical Selected Works.',
      'Structured planning, value audits, and curation checklists directly elevate studio clarity and craft.',
      'No independent tool can issue official AP scores or college credit outside College Board\'s scoring process.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'When can mixed-media collage work legitimately excel inside AP Drawing rather than AP 2-D Art and Design?',
    answer: 'When collaged papers serve as an expressive ground heavily transformed by drawn marks, wash, and light',
    distractors: [
      'When gluing unmodified cut-out magazine advertisements neatly into flat geometric grids',
      'When arranging commercial color swatches cleanly with zero drawn lines or tonal modeling',
      'Never; glued paper of any kind is strictly banned from AP Drawing portfolios',
    ],
    rationale: 'Integrating chine-collé, toned book pages, or textured collage into vigorous charcoal, ink, wash, and chalk light modeling elevates tactile surface manipulation squarely inside AP Drawing.',
    wrongReasons: [
      'Flat cut-and-paste magazine grids lack active drawing issues and risk copyright/originality problems.',
      'Pure color-swatch flat layout addresses 2-D graphic organization rather than drawing craft.',
      'Tactile mixed-media grounds worked extensively with drawing media are celebrated in contemporary AP Drawing.',
    ],
  },

  // Topic 5.4 (8 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What immediate compositional diagnosis does stepping ten feet back and squinting through half-closed eyelids provide during a drawing session?',
    answer: 'It blurs micro-details to reveal whether big dark-mid-light value masses and focal hierarchy read clearly',
    distractors: [
      'It magnifies microscopic eyelash strokes so tiny surface textures look twice as sharp',
      'It reveals the exact gsm paper weight stamped invisibly inside cotton fibers',
      'It permanently softens harsh compressed charcoal lines without touching the paper',
    ],
    rationale: 'Squinting compresses visual noise into big simplified tonal shapes—catching muddy mid-tone crowding, competing background highlights, and weak focal contrast in two seconds.',
    wrongReasons: [
      'Squinting purposefully suppresses microscopic surface details to audit macro value architecture.',
      'Paper weight in gsm is a physical manufacturing spec unrelated to optical squint evaluation.',
      'Squinting is strictly a diagnostic seeing tool that guides where YOU physically soften or darken marks.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Why do portrait and architectural draftsmen regularly hold an in-progress drawing up to a studio mirror (or turn it upside down)?',
    answer: 'Flipping resets visual adaptation so subtle leaning axes and asymmetrical distortions jump out immediately',
    distractors: [
      'Mirror reflections magically straighten crooked vertical walls onto the physical paper',
      'Turning paper upside down shifts warm sepia chalk pigments into cool blue hues',
      'Upside-down viewing eliminates the need to check light direction or cast shadows',
    ],
    rationale: 'After staring at a drawing for an hour, the brain normalizes skewed jaws, tilted eyes, and leaning door frames; reversing left-to-right breaks adaptation immediately so flaws leap out for easy correction.',
    wrongReasons: [
      'A mirror diagnoses distortions visually so the artist can physically correct them on paper.',
      'Optical reflection flips spatial orientation without altering physical pigment hue.',
      'Artists still verify lighting coherence—mirror flipping targets subtle structural and proportional leans.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student working in vivid soft pastel suspects their sunlit portrait looks oddly flat even though the colors look bright. What quick phone diagnostic pinpoints whether value contrast is failing?',
    answer: 'Snap a photo and switch it to grayscale (black-and-white) to audit pure light-dark value separation',
    distractors: [
      'Crank color saturation up to 200% on the phone screen until bright reds glow neon',
      'Zoom in 10x onto one tiny square centimeter of paper grain and ignore the whole face',
      'Apply a heavy sepia vintage blur filter to hide weak shadow structure',
    ],
    rationale: 'Stripping color hue away in grayscale instantly exposes when bright warm orange and bright cool blue sit at the exact same mid-gray value 5—showing exactly where shadows must deepen or lights brighten.',
    wrongReasons: [
      'Boosting saturation hides weak value contrast behind louder chroma instead of diagnosing structural tonality.',
      'Extreme macro zooming onto tiny grain misses whole-composition dark-to-light tonal balance completely.',
      'Blur filters obscure value clarity instead of objectively testing underlying grayscale contrast.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which peer critique statement gives the most actionable drawing revision advice during a mid-project AP Drawing review?',
    answer: 'Soften the sharp background blinds and deepen coat occlusion to anchor focus on the face.',
    distractors: [
      'Your charcoal drawing is really awesome and shows so much talent and dedication!',
      'I personally prefer watercolor flowers over moody interior portraits in charcoal.',
      'You should erase the whole background and draw a cartoon rainbow behind the chair.',
    ],
    rationale: 'Diagnosing competing sharp peripheral edges (window blinds) plus weak dark anchoring (coat occlusion) hands the artist two immediate, concrete drawing revisions that elevate focal power.',
    wrongReasons: [
      'Warm generic compliments encourage morale yet offer zero concrete diagnostic direction for revision.',
      'Unrelated personal subject preference fails to evaluate the artist\'s actual inquiry and craft.',
      'Suggesting an unrelated cartoon rainbow contradicts the piece\'s tonal atmosphere and guiding inquiry.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During critique of a finished charcoal figure interior, peers notice the viewer\'s eye keeps sliding straight off the lower-right corner along a bright diagonal floorboard. How can targeted revision retain viewer attention cleanly?',
    answer: 'Subdue the bright corner highlight slightly and angle a subtle shadow or object edge steering gaze inward',
    distractors: [
      'Brighten the lower-right corner pure white with sharp vinyl-eraser streaks to grab attention there',
      'Draw a thick bright red arrow pointing back toward the figure\'s face from the corner',
      'Cut off the entire bottom half of the figure\'s legs randomly to remove the floorboard',
    ],
    rationale: 'Lowering peripheral corner contrast (natural vignetting) and introducing a gentle compositional return cue redirects eye movement effortlessly back to the focal hub.',
    wrongReasons: [
      'Brightening the exit corner intensifies visual pull straight off the page rather than holding gaze inside.',
      'Literal red arrows disrupt observational illusion instead of solving visual flow through light and edge.',
      'Chopping off legs abruptly damages figure proportion when toning down one bright floorboard solves flow cleanly.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student steps back from their 15-piece Sustained Investigation wall and discovers Works 1-10 are all intimate close-up square still lifes with identical soft diffused daylight. What bold compositional revision energizes Works 11-15?',
    answer: 'Introduce dramatic steep vantage points, directional raking chiaroscuro, and expanded environmental depth',
    distractors: [
      'Keep identical soft diffused lighting and tight square cropping through Works 11-15 for safety',
      'Switch randomly to drawing cartoon outer-space robots unrelated to the still-life inquiry',
      'Upload five digitally tinted copies of Work 6 with slightly shifted blue filters',
    ],
    rationale: 'Pushing dramatic viewpoint, bold lighting contrast, and fuller spatial depth while staying rooted in the guiding inquiry demonstrates fearless late-series growth and command of drawing issues.',
    wrongReasons: [
      'Repeating safe identical lighting and cropping misses the late-series momentum readers love to see.',
      'Abandoning the guiding inquiry for unrelated robots fractures Sustained Investigation coherence.',
      'Padding slots with filtered copies of one existing drawing adds zero new physical studio experimentation.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why is pausing to make an intentional "half-way critique check" BEFORE rendering fine details (fabric weave, hair strands, wood grain) far more effective than waiting until the drawing is 95% finished?',
    answer: 'Fixing structural perspective, proportion, or big value blocks is fast and clean before micro-detail locks in',
    distractors: [
      'Fine fabric textures automatically fix tilted eye alignments and broken vanishing points',
      'Charcoal and oil paint become easier to move radically once twenty hours of detail are complete',
      'Half-way critiques prevent students from ever adding realistic focal details later',
    ],
    rationale: 'Correcting big proportional tilts, horizon level, and dark-light grouping at the lay-in stage takes minutes—saving hours of heartbreaking erasure over painstaking micro-detail.',
    wrongReasons: [
      'Surface micro-detail can never disguise crooked anatomy or broken perspective underneath.',
      'Moving major forms after twenty hours of tight rendering risks overworking paper tooth and muddying layers.',
      'Locking sound structural foundations early actually frees artists to layer crisp focal details confidently.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'How does documenting a real critique-driven turnaround (for example, showing a flat early thumbnail/study alongside the revised dramatic high-contrast finished drawing) benefit an AP Drawing Sustained Investigation?',
    answer: 'It supplies unmistakable visual proof of active critical reflection, experimentation, and iterative revision',
    distractors: [
      'It signals weakness to readers because top AP Drawing students never revise compositions',
      'It lets the student skip submitting any resolved drawings in the final five slots',
      'It reduces the required Sustained Investigation slot count from fifteen down to twelve',
    ],
    rationale: 'Visible before-and-after problem-solving directly aligns with the Sustained Investigation practice, experimentation, and revision rubric row—proving mature studio agency.',
    wrongReasons: [
      'Even master draftsmen iterate constantly; showing thoughtful revision actively boosts Sustained Investigation evidence.',
      'Process comparisons pair WITH strong resolved drawings rather than replacing finished capstone works.',
      'All fifteen Sustained Investigation slots remain active and valuable across the portfolio.',
    ],
  },

  // Topic 5.5 (8 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What physical dimensions are entered in inches for each flat two-dimensional artwork in AP Drawing?',
    answer: 'Height × Width (H × W in inches)',
    distractors: [
      'Height × Width × Depth (three axes mandatory for every thin paper sheet)',
      'Digital file size in megabytes × pixel count per inch',
      'Studio hours spent × total number of pencils sharpened',
    ],
    rationale: 'Flat AP Drawing works report Height × Width in inches (remembering physical Selected Works—including any mounting—cannot exceed 18 × 24 inches!).',
    wrongReasons: [
      'Three axes (H×W×D) are required for sculptural AP 3-D forms; flat drawings report Height × Width.',
      'Megabytes and DPI describe digital image upload specs rather than physical artwork dimensions.',
      'Hours spent and pencil counts are studio trivia rather than physical dimension metadata.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the maximum character count (including spaces) allowed inside each per-work Materials, Processes, and Selected Works Ideas field in AP Drawing?',
    answer: '100 characters per field',
    distractors: [
      '1,200 characters per field',
      '30 characters per field',
      '500 words per field',
    ],
    rationale: 'Every individual image\'s Materials, Processes, and Selected Works Ideas box caps strictly at 100 characters including spaces, rewarding ultra-precise studio terminology.',
    wrongReasons: [
      '1,200 characters is the combined Sustained Investigation written evidence cap, not per-image metadata.',
      '30 characters is far smaller than the actual 100-character limit per metadata box.',
      '500 words (~3,000 characters) would truncate 97% of the text inside a 100-character box.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which Materials entry (<=100 characters) gives AP Drawing readers the clearest technical information for a toned-paper portrait?',
    answer: 'Vine & compressed charcoal, sanguine & white conté on gray 300 gsm cotton rag (77 chars)',
    distractors: [
      'Drawing supplies and archival paper (35 chars)',
      'Black and white chalky stuff on thick gray art sheet from class (63 chars)',
      'Several high-quality dry drawing media combined thoughtfully on textured cotton paper over many weeks of studio practice (121 chars)',
    ],
    rationale: 'Naming exact dry media (vine/compressed charcoal, sanguine/white conté) plus exact ground weight and tone (gray 300 gsm cotton rag) packs maximum studio literacy cleanly inside 77 characters.',
    wrongReasons: [
      'Vague "drawing supplies" conceals both the media combination and the toned archival cotton rag ground.',
      'Informal phrasing ("chalky stuff") obscures specific atelier media like sanguine conté and compressed charcoal.',
      'At 121 characters this entry overflows the 100-character box limit without even naming one specific medium.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which Selected Works Ideas entry (<=100 characters) connects drawing craft and conceptual meaning most crisply for an ink-and-wash commuter station piece?',
    answer: 'Urgent dip-pen hatching and receding indigo wash contrast hurried transit crowds with stillness. (96 chars)',
    distractors: [
      'A nice ink drawing of people waiting for a train at my local downtown train station. (84 chars)',
      'I really enjoy drawing with black ink pens because they look cool and dry fast in class. (88 chars)',
      'Modern life moves very fast everywhere in the world and people commute to jobs every day. (89 chars)',
    ],
    rationale: 'Inside 96 characters, this crisp sentence binds specific drawing processes (urgent dip-pen hatching, receding indigo wash) directly to the emotional contrast (hurried crowds vs. quiet stillness).',
    wrongReasons: [
      'Simply labeling the subject ("people waiting for a train") omits conceptual intent and drawing synthesis.',
      'Stating that ink dries fast describes casual tool preference rather than the artwork\'s conceptual idea.',
      'Generic observations about modern commuting lack any connection to the student\'s specific drawing choices.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which Processes entry (<=100 characters) communicates craft clearly for a drypoint print reworked in pastel?',
    answer: 'Copper drypoint intaglio, chine-collé mulberry tissue, hand-worked soft pastel & sgraffito (90 chars)',
    distractors: [
      'Printed on a press machine and colored over by hand carefully in studio (71 chars)',
      'Used sharp printmaking tools and added bright drawing marks until finished (74 chars)',
      'Created with copper, mulberry paper, pastel sticks, and wooden scratching tools (79 chars)',
    ],
    rationale: 'Naming exact technical methods—copper drypoint intaglio, chine-collé, hand-worked pastel, and sgraffito—signals mature craft inside 90 characters without wasting space on vague filler.',
    wrongReasons: [
      'Vague wording ("press machine," "colored over") hides exact intaglio, chine-collé, and sgraffito craft.',
      'Saying "sharp tools" and "drawing marks" omits every identifiable printmaking and surface technique.',
      'Listing supply nouns repeats the Materials box instead of detailing actual fabrication and drawing processes.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP Drawing student avoid repeating the exact same words inside both the Materials box and the Processes box?',
    answer: 'Reserving Materials for media/ground nouns and Processes for mark/layer verbs doubles technical clarity',
    distractors: [
      'Portal validation blocks submission if the word "charcoal" appears twice anywhere in the account',
      'Readers grade strictly the Processes box and ignore the Materials box completely',
      'Materials boxes must describe emotional feelings while Processes boxes list H×W inches',
    ],
    rationale: 'With only 100 characters per box, separating exact media + ground (Materials) from specific mark, wash, and layering verbs (Processes) conveys rich technical depth cleanly.',
    wrongReasons: [
      'The portal does not block repeated words; avoiding duplication simply maximizes signal inside tight 100-character caps.',
      'Readers review Materials, Processes, and Ideas together to evaluate complete M-P-I synthesis.',
      'Dimensions go in the dedicated H×W fields, conceptual intent goes in Ideas, media in Materials, and craft actions in Processes.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student submits a two-page sketchbook process spread as Sustained Investigation Image 2 showing four 3-value thumbnails and ground tests. What is the cleanest way to fill the Dimensions field?',
    answer: 'Enter the open spread dimensions (e.g., 9 × 12 in) or "N/A" per portal process-slide conventions honestly',
    distractors: [
      'Type 36 × 48 inches falsely so the sketchbook spread sounds monumental',
      'Leave Materials and Processes completely blank because process spreads need no craft metadata',
      'Type "18 × 24 inches" automatically on every single slide regardless of true sheet size',
    ],
    rationale: 'Accurate reporting of either actual open sketchbook dimensions or "N/A" (alongside real sketchbook media/processes like "Walnut ink, graphite on 160 gsm sketch rag / 3-value thumbnails, ground tests") maintains transparent documentation.',
    wrongReasons: [
      'Exaggerating physical dimensions falsely misrepresents scale and undermines portfolio credibility.',
      'Process slides benefit hugely from crisp Materials and Processes entries highlighting exact experimental tests.',
      'Copying 18×24 blindly onto smaller 9×12 studies misleads readers about genuine scale progression across works.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Which final pre-submission audit prevents the most common avoidable pitfalls on an AP Drawing portfolio?',
    answer: 'Verify 15 SI + 5 flat <=18×24" dry glassine SW, non-truncated text, and zero AI/copies',
    distractors: [
      'Frame all 5 Selected Works behind heavy glass, exceed 1,400 chars of text, and add AI touch-ups',
      'Confirm all 20 images are straight unedited DSLR photographs printed at 24×36 inches',
      'Leave 5 physical Selected Works at home because AP Drawing is graded purely from 10 digital angles',
    ],
    rationale: 'Verifying exact physical Selected Works mailing rules (<=18×24 in, cured dry, glassine-protected, no glass/stretchers), crisp non-truncated text caps, matched companion files, and 100% original student work protects an entire year of studio dedication.',
    wrongReasons: [
      'Glass frames are banned, >1,200c text truncates mid-sentence, and AI touch-ups violate ethics policy.',
      'Straight DSLR photos belong in AP 2-D and 24×36 prints violate the 18×24 physical ceiling.',
      'AP Drawing requires mailing the 5 physical Selected Works—10 digital angles applies only to AP 3-D.',
    ],
  },
];

module.exports = { DRAWING_ITEMS_U5 };

#!/usr/bin/env node
'use strict';

// 5 Chapters x 4 rich sections = 20 sections, 20 balanced inline KCs
// (strictly 0.0% tied-or-longer rate, 0 warningCodes), and 5 concept diagrams + placements
// for AP Drawing Native Learning Library.

const { unitReferences } = require('./ap_drawing_blueprint.cjs');

const DRAWING_CHAPTER_SPECS = [
  // ===================== UNIT 1: SUSTAINED INVESTIGATION IN DRAWING =====================
  {
    unit: 1,
    summary: 'Launch an inquiry-driven AP Drawing Sustained Investigation across 15 digital images, iterative sketchbook and thumbnail studies, cohesive personal mark-making voice, <=1,200-character written evidence, and ethical direct observation.',
    objective: 'Formulate open-ended drawing inquiries and document sketchbook research, mark-making experimentation, and iterative revision.',
    sections: [
      {
        heading: '1.1-1.2 Inquiry-Driven Drawing Questions, 15-Image Scope & Sketchbook/Thumbnail Studies',
        keyTerms: ['Sustained Investigation (60%)', 'Drawing Issues', 'Value Thumbnail', 'Iterative Series', 'Process Spread'],
        content: 'The AP Drawing Sustained Investigation carries 60% of the portfolio score and consists of 15 digital images showing purposeful inquiry through drawing issues—mark-making, line quality, light and shade, surface manipulation, spatial illusion, and expressive brushwork or media control. Rather than repeating fifteen disconnected school exercises, strong students frame an open guiding question (such as "How can aggressive dry-brush ink marks versus veiled charcoal erasure evoke shifting memory inside family interiors?") and explore it iteratively. Compact value thumbnails (2-3 inch compositional boxes testing 3-4 tonal masses) and annotated sketchbook studies let artists solve focal point, eye path, and contrast before investing twenty hours in a large sheet. Including 2-4 crisp sketchbook/process slides directly proves authentic practice, experimentation, and revision.',
        examples: [
          'Open drawing question: "How can shifting between sharp dip-pen cross-hatching and erased charcoal haze contrast urban haste with quiet solitude?"',
          'Thumbnail workflow: drafting four 3-value ink thumbnails to test diagonal light corridors and asymmetric cropping before starting an 18×24 inch charcoal work.',
          'Documented iteration: placing an annotated sketchbook study of hand gesture and surface-wash trials right ahead of the resolved portrait.',
        ],
        nonExamples: [
          'Submitting fifteen unrelated class still lifes (apple, shoe, bicycle, self-portrait) united only by using graphite.',
          'Skipping thumbnail value planning and starting immediately on an 18×24 inch sheet with centered floating objects.',
          'Treating AP Drawing as strictly black-and-white pencil sketches when expressive painting and printmaking also engage drawing issues.',
        ],
        misconception: 'Assuming AP Drawing forbids color or paint; oil, acrylic, gouache, watercolor, pastel, and printmaking all excel in AP Drawing whenever mark-making, surface manipulation, light/shade, and spatial illusion lead the work.',
        dataRows: [
          ['Sustained Investigation', '15 digital images (60% score) anchored in drawing issues', 'Fifteen unrelated class projects with no shared inquiry'],
          ['Value Thumbnails', 'Fast 3-4 value small studies locking focal hierarchy first', 'Drawing final size blind without testing tonal balance'],
          ['Drawing Media Breadth', 'Dry, wet, paint, print, and hybrid surfaces welcome', 'Restricting AP Drawing exclusively to graphite pencil'],
        ],
        retrieval: [
          'How do three-value thumbnail sketches prevent weak composition before starting a large drawing?',
          'Why are expressive oil paintings or drypoint prints completely eligible for an AP Drawing portfolio?',
        ],
        transfer: 'On AP Drawing inquiry items, prioritize open-ended questions that explicitly manipulate drawing issues (mark-making, light/value, edge control, surface) across iterative series.',
        check: {
          prompt: 'Why do experienced AP Drawing students draft small three-value thumbnails before starting a full sheet?',
          choices: [
            'To test tonal hierarchy and cropping rapidly first',
            'To copy finished compositions directly from stock reference websites',
            'To avoid using charcoal, pastel, or fluid ink media',
            'To fulfill a rule requiring four miniature panels on every finished piece',
          ],
          answerIndex: 0,
          rationale: 'Small 3-value thumbnails let artists evaluate dark-mid-light pattern, focal emphasis, and eye movement in minutes before committing hours to a full-scale drawing.',
        },
      },
      {
        heading: '1.3 Written Evidence Strategy Within the 1,200-Character Drawing Budget',
        keyTerms: ['Written Evidence (<= 1,200 chars)', 'Mark-Making Vocabulary', 'Visual Proof', 'Revision Signposting', 'Concise Editing'],
        content: 'AP Drawing Sustained Investigation written evidence is strictly capped at 1,200 characters (including spaces) across two responses: naming the guiding inquiry and explaining how the 15 images demonstrate practice, experimentation, and revision. High-impact drawing commentary speaks specifically about drawing issues—referencing how switching from slick hot-press bristol to rough toned cotton paper opened broken scumbled texture (Works 4-7), or how shifting from uniform outline to lost-and-found chiaroscuro edges deepened psychological focus (Works 8-12). Avoid biographical fluff or generic mood adjectives; every phrase should guide the reader\'s eye directly to concrete visible shifts in mark, light, and surface across numbered works.',
        examples: [
          'Crisp inquiry line: "Investigating how gestural vine-charcoal erasure against dense compressed-charcoal shadows conveys restless insomnia."',
          'Revision signpost: "After Work 3 looked overly outlined, Works 5-9 dissolved contours into directional hatching and lost edges."',
          'Smart budgeting: spending ~420 characters on the guiding inquiry and ~740 characters on numbered media/mark/surface revisions (1,160 <= 1,200).',
        ],
        nonExamples: [
          'Spending 500 characters explaining how drawing calmed you down in middle school without mentioning one submitted image.',
          'Writing vague praise ("My drawings are super detailed and realistic") with zero mention of light, mark, ground, or revision.',
          'Writing 1,500 characters so the portal truncates your concluding revision explanation mid-sentence.',
        ],
        misconception: 'Thinking emotional poetry or dramatic titles replace clear technical evidence; readers want direct, plainspoken connections between your conceptual inquiry and visible drawing revisions across the 15 images.',
        dataRows: [
          ['Character Cap', '1,200 characters total (including spaces)', 'Overrunning 1,200 chars and cutting off closing evidence'],
          ['Drawing Precision', 'Names mark quality, ground tooth, edge shifts & work #s', 'Generic adjectives like "cool, moody, very artistic"'],
          ['Image Partnership', 'Clarifies visible revisions already present in the 15 works', 'Claiming heavy experimentation unseen in the drawings'],
        ],
        retrieval: [
          'What specific drawing variables should replace generic adjectives inside the 1,200-character written evidence?',
          'Why does citing exact work numbers (e.g., Works 4-7) make written evidence stronger for portfolio readers?',
        ],
        transfer: 'Select written-evidence answers that pair specific drawing craft shifts (toned paper, lost edges, dry-brush ink, sgraffito) with numbered portfolio works inside 1,200 characters.',
        check: {
          prompt: 'Which written evidence sentence best supports an AP Drawing Sustained Investigation within the 1,200-character cap?',
          choices: [
            'Switching to toned cotton rag in Works 5-8 unlocked chalk highlights',
            'I have enjoyed sketching realistic faces in notebooks since early elementary school',
            'Drawing is an ancient art form that lets creative people share feelings deeply',
            'All fifteen of my drawings took many long afternoons to complete carefully',
          ],
          answerIndex: 0,
          rationale: 'Pinpointing a concrete material/ground change (toned cotton rag unlocking chalk highlights) linked to specific numbered works directly proves inquiry-driven experimentation.',
        },
      },
      {
        heading: '1.4 Developing a Cohesive Personal Visual Voice Across an Evolving Series',
        keyTerms: ['Visual Voice', 'Mark Vocabulary', 'Series Continuity', 'Controlled Risk-Taking', 'Expressive Touch'],
        content: 'Personal visual voice in drawing is not a gimmicky trick or rigid formula—it is the recognizable sensibility born from how an artist\'s hand, eye, and curiosity consistently engage surface, light, and mark-making across an evolving series. Just as Rembrandt\'s reed-pen shorthand or Käthe Kollwitz\'s urgent charcoal thrusts remain unmistakable across varied subjects, a student\'s Sustained Investigation builds coherence through recurring tonal atmosphere, rhythmic stroke cadence, or deliberate surface layering while still pushing boundaries in composition, scale, and media. Balancing recognizable personal touch with bold risk-taking—such as moving from intimate 9×12 studies to dramatic 18×24 toned-ground nocturnal interiors—gives the 15-image arc unmistakable authority.',
        examples: [
          'Cohesive voice with growth: keeping an energetic scratchy dip-pen + sepia wash cadence while progressing from single objects to crowded transit-station perspective spaces.',
          'Consistent tonal drama: anchoring a nocturnal dining-table series in rich low-key tenebrism while varying lamp angles, viewpoints, and mixed chalk/pastel highlights.',
          'Authentic handwriting: letting honest sighting lines and lively pentimenti breathe rather than over-blending every surface into sterile plastic.',
        ],
        nonExamples: [
          'Switching randomly from anime ink fan art to hyper-smooth graphite celebrity copies to abstract splatter paint with no connecting thread.',
          'Over-blending every charcoal shadow with paper stumps until all expressive hand-made mark-making vanishes into foggy gray.',
          'Repeating the exact same centered front-facing head crop fifteen times with identical pencil shading.',
        ],
        misconception: 'Equating "strong drawing" exclusively with photorealistic smoothed-out blending; AP Drawing celebrates expressive visible mark-making, gestural touch, rhythmic brushwork, and interpretive surface richness equally alongside rigorous observation.',
        dataRows: [
          ['Personal Voice', 'Consistent mark cadence & tonal sensibility across varied scenes', 'Randomly jumping between unrelated borrowed styles'],
          ['Expressive Touch', 'Honest directional marks & lively surface texture', 'Sterile over-smudged fog erasing all stroke energy'],
          ['Series Momentum', 'Escalates viewpoint, scale, lighting, and spatial ambition', 'Repeating one identical centered mugshot fifteen times'],
        ],
        retrieval: [
          'How can a drawing series feel unmistakably unified in personal voice while still showing courageous experimentation?',
          'Why can excessive paper-stump smudging weaken expressive mark-making in an AP Drawing portfolio?',
        ],
        transfer: 'Reject choices advocating sterile over-blending or copying trendy pop styles; favor honest visible mark vocabulary, deliberate tonal sensibility, and escalating compositional ambition.',
        check: {
          prompt: 'How does excessive blending with paper stumps often weaken an AP Drawing charcoal portrait?',
          choices: [
            'It erases expressive directional marks into muddy gray fog',
            'It makes dark compressed charcoal permanently erasable in sunlight',
            'It guarantees razor-sharp linear perspective across every edge',
            'It prevents charcoal particles from adhering to rough tooth paper',
          ],
          answerIndex: 0,
          rationale: 'Over-smudging destroys rhythmic directional stroke quality, compresses crisp value planes, and leaves surfaces looking muddy rather than alive with intentional drawing marks.',
        },
      },
      {
        heading: '1.5 Direct Life Observation, Reference Photography & Attribution Ethics in Drawing',
        keyTerms: ['Direct Life Observation', 'Original Reference Photo', 'Plagiarism & Copyright', 'AI Prohibition', 'Transformative Study'],
        content: 'Direct observation from life—still-life setups, live figures, mirrors, and architectural interiors—trains the eye to measure true spatial parallax, subtle reflected light, and authentic three-dimensional weight that camera lenses flatten. When working from photography (such as fleeting street motion or family memories), AP Drawing students MUST shoot their own original photographs or combine multiple personally observed sources rather than copying published photos, Pinterest portraits, magazine ads, or celebrity headshots. Copying another photographer\'s composition violates College Board originality policy even when rendered meticulously in graphite—and submitting AI-generated imagery or tracing AI compositions is strictly prohibited.',
        examples: [
          'Original studio setup: lighting a cluttered kitchen sink at dusk with one clamped desk lamp and shooting your own multi-angle reference photos alongside live sketchbook studies.',
          'Life + photo fusion: drawing a live seated friend\'s hands and drape directly from life while staging original lighting studies for the background room.',
          'Master study boundary: analyzing Rembrandt\'s hatching economy inside private sketchbook research notes, then applying those principles to an original portrait of your grandfather.',
        ],
        nonExamples: [
          'Gridding and hyper-realistically copying a famous National Geographic photographer\'s portrait pixel-for-pixel in colored pencil.',
          'Redrawing a copyrighted movie still or celebrity magazine cover and changing only the background color.',
          'Prompting an AI image generator for a surreal portrait and tracing the AI output in charcoal.',
        ],
        misconception: 'Believing that spending forty hours drawing a published photographer\'s picture by hand makes it "original work"; transcribing someone else\'s lighting, pose, and framing verbatim remains direct visual plagiarism under AP policy.',
        dataRows: [
          ['Direct Observation', 'Captures true binocular depth, color nuance & subtle shadow', 'Relying solely on flattened flash-lit internet snapshots'],
          ['Reference Photos', 'Student-shot original staging, lighting & viewpoint', 'Grid-copying published Pinterest or celebrity photographs'],
          ['Ethical Boundary', '100% student-authored composition; zero AI generation', 'Tracing AI-generated imagery or copyrighted media stills'],
        ],
        retrieval: [
          'Why does grid-copying a published photographer\'s portrait verbatim fail AP Drawing originality standards even when shaded skillfully?',
          'What visual advantages does drawing directly from life offer over working strictly from single photographs?',
        ],
        transfer: 'On AP Drawing ethics questions, immediately reject grid-copied published photos, celebrity headshots, and AI-assisted compositions; select direct life observation and student-staged original references.',
        check: {
          prompt: 'Why does meticulously grid-drawing a published magazine celebrity portrait violate AP Drawing ethics?',
          choices: [
            'It copies another creator\'s composition and lighting verbatim',
            'Colored pencil and graphite are disallowed for human portraiture',
            'Proportional grids are prohibited even on student-shot reference photos',
            'Magazine portraits always have too few value gradations to shade',
          ],
          answerIndex: 0,
          rationale: 'Reproducing a published photographer\'s lighting, pose, and framing without substantial original authorship constitutes visual plagiarism regardless of manual shading labor.',
        },
      },
    ],
  },

  // ===================== UNIT 2: MARK-MAKING, LINE & GESTURE =====================
  {
    unit: 2,
    summary: 'Command the core drawing language of line and surface: blind/modified/cross-contour volume mapping, directional hatching and stippling, calligraphic line weight, dynamic gesture, and subtractive/impasto surface manipulation.',
    objective: 'Deploy intentional mark-making, varied line weight, gestural energy, and tactile surface processes to articulate form, space, and emotion.',
    sections: [
      {
        heading: '2.1-2.2 Contour/Cross-Contour Mapping & Hatching, Stippling and Scumbling Economy',
        keyTerms: ['Blind & Modified Contour', 'Cross-Contour Line', 'Hatching & Cross-Hatching', 'Stippling', 'Directional Mark Economy'],
        content: 'Line in drawing does far more than trace flat outlines around shapes. Blind contour drawing (eyes locked strictly on the subject without glancing at paper) sharpens raw eye-hand observation, while modified contour integrates quick glances for accurate placement. Cross-contour lines travel ACROSS the interior topography of a form—like latitude and longitude wrapping an apple, sleeve, or cheekbone—instantly revealing three-dimensional curvature even without tonal shading. To build value through pure mark-making, artists control mark density, spacing, and direction: parallel hatching builds clean directional planes; cross-hatching layers angled passes for deep velvety shadows; stippling modulates dot density cleanly in ink; and scumbling builds organic broken tonal clouds through swirling overlapped strokes.',
        examples: [
          'Volumetric cross-contours: curving ink strokes horizontally around a folded linen sleeve turns a flat silhouette into unmistakable cylindrical mass immediately.',
          'Directional hatching: curving hatching lines along the form\'s actual surface axis rather than slapping flat diagonal scratches across curved cheeks.',
          'Tonal stippling control: packing dense clusters of 0.1 mm technical-pen dots inside core shadow crevices while opening airy pinpoints near highlights.',
        ],
        nonExamples: [
          'Using one uniform dead mechanical marker outline around every object like a coloring book.',
          'Slashing flat parallel straight lines indiscriminately across a spherical bowl, flattening its roundness.',
          'Overworking cross-hatching into heavy muddy 90-degree checkerboard grids that look stiff and screen-like.',
        ],
        misconception: 'Thinking cross-hatching should intersect strictly at stiff 90-degree right angles; overlapping passes at gentle 20-45 degree oblique angles creates far more organic, luminous form modeling than rigid plaid grids.',
        dataRows: [
          ['Cross-Contour Line', 'Wraps across interior topography to show 3-D curvature', 'Flat outer outline leaving interior space empty'],
          ['Cross-Hatching Angle', 'Curved directional passes layered at gentle 20-45° shifts', 'Stiff 90° flat checkerboard grid flattening volume'],
          ['Stippling / Scumbling', 'Modulates dot or swirl density for crisp or organic tone', 'Uniform even dots creating flat wallpaper texture'],
        ],
        retrieval: [
          'How do cross-contour lines communicate three-dimensional form differently from outer silhouette outlines?',
          'Why do slight oblique crossing angles (20-45°) produce more luminous cross-hatching than rigid 90-degree grids?',
        ],
        transfer: 'Verify whether mark direction follows physical form curvature (cross-contour/directional hatching) rather than fighting form with flat mechanical strokes.',
        check: {
          prompt: 'How do cross-contour lines strengthen a drawing of a draped fabric sleeve without adding shading?',
          choices: [
            'They wrap across interior surfaces to map curved volume',
            'They remove outer sleeve contours from visible linework',
            'They construct two-point perspective across flat backgrounds',
            'They replace wet wash layers with rigid right-angle grids',
          ],
          answerIndex: 0,
          rationale: 'Cross-contour lines travel across the interior topography of a cylinder or fold, instantly communicating convex bulges, concave dips, and spatial turning without any tonal shading.',
        },
      },
      {
        heading: '2.3 Line Weight Variation, Calligraphic Pressure & Spatial Push-Pull',
        keyTerms: ['Line Weight', 'Calligraphic Pressure', 'Spatial Push-Pull', 'Implied Line', 'Weighted Shadow Edge'],
        content: 'Varying line weight—shifting fluidly between razor-thin whispered strokes and bold dark pressure accents—creates immediate illusion of light, weight, and spatial depth even in pure line drawings. Thick, dark, high-contrast lines visually advance toward the viewer and signal shadow undersides or heavy contact points (such as where a boot sole presses into the floor), whereas fine, pale, broken lines recede smoothly into light or distance. Flexible nibs (crowquill, reed pen, pointed sable brush) and angled charcoal sticks produce calligraphic thick-to-thin swells within a single stroke. Equally powerful is implied line: breaking a sunlit contour cleanly lets the viewer\'s brain bridge the gap automatically, preserving radiant light where a heavy unbroken line would kill luminosity.',
        examples: [
          'Light-responsive line: letting the sunlit shoulder contour break into an airy hairline whisper while thickening the shadowed lower arm edge boldly.',
          'Depth push-pull: rendering foreground branches in rich dark loaded ink while drawing distant hill ridges in delicate pale dry-brush lines.',
          'Grounded weight: darkening the crisp occlusion line right underneath a ceramic cup\'s base so it sits firmly on the table instead of floating.',
        ],
        nonExamples: [
          'Drawing foreground and distant background mountains with the exact same heavy black marker thickness.',
          'Wrapping a heavy solid black outline completely around a bright white sunlit cloud or glowing lightbulb.',
          'Gripping a pencil tightly at the tip with identical pressure from start to finish.',
        ],
        misconception: 'Assuming objects must be enclosed by continuous unbroken outlines to look finished; breaking sunlit edges (implied line) lets highlights breathe and mimics real optical perception far more convincingly.',
        dataRows: [
          ['Thick / Dark Line', 'Advances spatially; anchors shadow undersides & contact weight', 'Using heavy dark borders on bright sunlit highlights'],
          ['Thin / Broken Line', 'Recedes into distance; preserves radiant sunlit edges', 'Drawing distant horizons as dark as foreground edges'],
          ['Calligraphic Swell', 'Flexible brush/nib pressure shifts width smoothly in one stroke', 'Monotonous uniform wire-like line weight everywhere'],
        ],
        retrieval: [
          'How does shifting line weight between foreground and background create immediate spatial push-pull?',
          'Why should a contour line lighten or break completely along a strongly lit highlight edge?',
        ],
        transfer: 'Match thick/dark/sharp lines to foreground, shadow undersides, and grounded weight; match thin/pale/broken lines to sunlit edges and distant space.',
        check: {
          prompt: 'Where should an artist typically thicken and darken a contour line to heighten depth and light?',
          choices: [
            'Along foreground shadow undersides and grounded contact edges',
            'Around distant hazy hills receding toward the far horizon',
            'Directly across the brightest sunlit highlight of a white sphere',
            'Uniformly along every single object boundary across the sheet',
          ],
          answerIndex: 0,
          rationale: 'Dark, heavier line accents advance visually and signal shadow occlusion or gravitational weight beneath objects, whereas sunlit edges and distant contours stay light and delicate.',
        },
      },
      {
        heading: '2.4 Gestural Energy, Line of Action, Weight Shift & Dynamic Rhythmic Marks',
        keyTerms: ['Gesture Drawing', 'Line of Action', 'Contrapposto & Weight Shift', 'Rhythmic Flow', 'Visual Velocity'],
        content: 'Gesture drawing captures life force, weight distribution, and directional energy in seconds to minutes—prioritizing what a pose or tree is DOING over isolated surface details. Starting from the sweeping line of action (the primary spine/thrust curve running through a figure or wind-bent pine) and opposing shoulder-hip tilts (contrapposto weight shift) locks structural vitality before anatomy or clothing is layered on. Loosening the grip to draw from the shoulder and elbow—not merely cramped wrist strokes—produces sweeping, confident arcs and varied rhythmic speed. Even in finished long-pose portraits or architectural scenes, retaining underlying gestural rhythm prevents stiff, mannequin-like woodenness.',
        examples: [
          '30-second figure warmup: sweeping one bold C-curve vine charcoal stroke from crown through ribcage and planted heel before noting opposing hip tilt.',
          'Landscape gesture: capturing a storm-bent cypress tree through urgent diagonal rhythmic thrusts rather than drawing individual pine needles first.',
          'Contrapposto balance: tilting the pelvis higher over the weight-bearing leg while sloping the shoulders oppositely to show living gravitational equilibrium.',
        ],
        nonExamples: [
          'Spending the first ten minutes of a figure drawing rendering eyelashes meticulously while the head sits misaligned over stiff vertical legs.',
          'Drawing cramped tiny wrist strokes that stitch hesitant hairy "chicken-scratch" dashes around contours.',
          'Ignoring gravitational plumb lines so a standing figure appears to lean off balance unintentionally.',
        ],
        misconception: 'Thinking gesture drawing means sloppy careless scribbling; strong gesture rapidly distills accurate weight balance, anatomical thrust, and directional rhythm with maximum visual economy.',
        dataRows: [
          ['Line of Action', 'Primary sweeping thrust unifying whole figure or form', 'Drawing isolated parts before establishing main axis'],
          ['Shoulder-Arm Stroke', 'Fluid confident curves with expressive rhythmic velocity', 'Cramped wrist-only hesitant "hairy" outline dashes'],
          ['Contrapposto Shift', 'Opposing hip/shoulder angles express authentic weight', 'Rigid symmetrical stick-figure shoulders and hips'],
        ],
        retrieval: [
          'Why should figure artists establish the sweeping line of action and weight-bearing plumb line before adding details?',
          'How does drawing from the shoulder instead of locking the wrist change line quality and gesture?',
        ],
        transfer: 'On gesture and figure-drawing items, prioritize main action axis, opposing weight shift (contrapposto), shoulder-driven confident strokes, and avoiding premature isolated detailing.',
        check: {
          prompt: 'What is the primary goal of establishing a sweeping line of action at the start of a figure drawing?',
          choices: [
            'To unify dynamic movement, balance, and structural thrust early',
            'To finish fine facial details like eyelashes before mapping posture',
            'To divide the sheet evenly into rigid two-inch tracing squares',
            'To ensure both shoulders and hips remain perfectly horizontal',
          ],
          answerIndex: 0,
          rationale: 'Laying in the sweeping line of action first captures the pose\'s living energy, directional rhythm, and weight distribution so subsequent anatomical forms stay organically unified.',
        },
      },
      {
        heading: '2.5 Tactile Surface Manipulation, Impasto, Sgraffito & Subtractive Drawing',
        keyTerms: ['Subtractive Drawing', 'Kneaded & Vinyl Eraser', 'Sgraffito', 'Impasto', 'Pentimenti'],
        content: 'AP Drawing explicitly highlights "surface manipulation"—treating the paper, panel, or canvas as a responsive physical terrain that can be built up, scratched back, lifted, and layered rather than a passive flat backdrop. In subtractive (reductive) charcoal drawing, the artist tones the entire sheet to rich mid-dark vine charcoal first and "draws with light" using kneaded and sharp-edged vinyl erasers, sculpting luminous planes right out of shadow. Sgraffito scratches crisp linear highlights through wet oil pastel, wax crayon, or dark ink wash to expose bright underlayers, while impasto builds palpable ridges of thick oil or acrylic paste with palette knives or stiff hog-bristle brushes. Even visible pentimenti (ghosted earlier revision marks left subtly peeking through) enrich surface history and authentic studio immediacy.',
        examples: [
          'Subtractive lighting: laying a velvety vine-charcoal middle tone across cotton paper, lifting broad sunlit drapery planes with a chamois and kneaded eraser, then punching deepest occlusion shadows in compressed charcoal.',
          'Sgraffito texture: layering warm ochre oil pastel beneath dense Prussian-blue oil pastel and incising fine botanical stems with a blunt wooden stylus.',
          'Tactile impasto: loading thick titanium-white acrylic paste onto a palette knife strictly on catching sunlight ridges while keeping shadows thin and translucent.',
        ],
        nonExamples: [
          'Leaving untouched white printer paper across 80% of the sheet with timid faint graphite marks that never engage the surface.',
          'Treating an eraser strictly as a "mistake remover" rather than an active light-drawing tool.',
          'Piling thick opaque mud evenly over shadows and highlights alike, losing contrast between thin transparent darks and tactile lights.',
        ],
        misconception: 'Assuming an eraser exists solely to fix errors; in reductive charcoal, graphite, and pastel drawing, kneaded, rubber, and sharp vinyl erasers function as primary luminous drawing instruments.',
        dataRows: [
          ['Subtractive Charcoal', 'Tone sheet mid-dark -> lift light planes -> deepen darks', 'Treating erasers purely as error-correction tools'],
          ['Sgraffito Incising', 'Scratches crisp linear light through dark top layers', 'Muddy over-blending that buries bright underlayers'],
          ['Impasto / Pentimenti', 'Thick tactile light ridges vs. thin shadows; honest history', 'Uniform flat paste eliminating depth contrast'],
        ],
        retrieval: [
          'Walk through the three core stages of a subtractive (reductive) charcoal drawing.',
          'How do sgraffito and selective highlight impasto elevate tactile surface richness in AP Drawing?',
        ],
        transfer: 'Look for active surface engagement—reductive lifting with erasers, sgraffito incision, thin-shadow/thick-light impasto contrast, and layered pentimenti—as signature AP Drawing craft.',
        check: {
          prompt: 'How does an artist primarily create bright light planes during a subtractive (reductive) charcoal drawing?',
          choices: [
            'By lifting tone cleanly out of a darkened ground with erasers',
            'By leaving bare untouched white paper completely unshaded first',
            'By brushing glossy transparent varnish across raw white bristol',
            'By tracing heavy uniform outlines using a waterproof black pen',
          ],
          answerIndex: 0,
          rationale: 'Subtractive drawing tones the entire ground with charcoal first and then actively draws with kneaded, chamois, and sharp vinyl erasers to carve glowing light shapes out of value.',
        },
      },
    ],
  },

  // ===================== UNIT 3: LIGHT, VALUE & SPATIAL ILLUSION =====================
  {
    unit: 3,
    summary: 'Master value scales, chiaroscuro/tenebrism, complete light-and-shadow anatomy, 1/2/3-point linear perspective, foreshortening and sight-size proportion, atmospheric recession, and lost-and-found edge control.',
    objective: 'Construct convincing illumination, volumetric form modeling, proportional accuracy, and spatial depth on two-dimensional drawing surfaces.',
    sections: [
      {
        heading: '3.1-3.2 Value Scales, Chiaroscuro/Tenebrism & Full Light-and-Shadow Anatomy',
        keyTerms: ['Chiaroscuro & Tenebrism', 'High-Key vs. Low-Key', 'Terminator & Core Shadow', 'Reflected Light', 'Occlusion Shadow'],
        content: 'Value—relative lightness and darkness—does far more heavy lifting for believable form and mood than color hue alone. A full 9-to-10-step value scale spans luminous paper white to deep velvety black; high-key drawings cluster in airy light values for quiet delicacy, whereas low-key drawings (and dramatic Baroque tenebrism) plunge most of the scene into rich shadow pierced by a focused spotlight. Convincing three-dimensional form modeling (chiaroscuro) tracks six distinct light zones on every lit curved object: (1) bright specular highlight, (2) center light and turning halftones, (3) the core shadow (darkest band ON the turning form right past the terminator where direct light stops reaching), (4) subtle reflected light bounced back from the tabletop into the shadow underside (ALWAYS kept darker than the lit halftones!), (5) the cast shadow projected across neighboring surfaces (crisp near the object, softer farther away), and (6) the razor-dark ambient occlusion shadow tucked into tight contact crevices.',
        examples: [
          'Value discipline rule: keeping reflected light on a sphere\'s shadowed bottom edge clearly darker than the darkest halftone on the lit side so light and shadow families never scramble.',
          'Cast shadow softening: rendering the cast shadow edge razor-sharp right beneath a ceramic pear\'s contact occlusion and gently diffusing its far outer edge.',
          'Tenebrism drama: surrounding a single candlelit figure in rich compressed charcoal darkness to command immediate psychological focus.',
        ],
        nonExamples: [
          'Making reflected light inside the shadow side as bright as the direct sunlit highlight—which instantly flattens form into metallic confusion.',
          'Confining an entire graphite drawing to timid pale gray values 2-5 with zero true rich darks.',
          'Drawing cast shadows with identical razor-hard black outlines from object contact all the way to their far tip.',
        ],
        misconception: 'Brightening reflected light inside a shadow until it matches the lit side; reflected light belongs strictly to the shadow family and must remain distinctly darker than lit halftones or the volumetric illusion collapses.',
        dataRows: [
          ['Core Shadow', 'Darkest band ON curved form right past light terminator', 'Placing darkest shadow on the very outer rim edge'],
          ['Reflected Light', 'Subtle bounce light kept STRICTLY darker than lit halftones', 'Erasing reflected light bright white like a highlight'],
          ['Cast & Occlusion', 'Pitch-dark contact occlusion; cast edge softens with distance', 'Drawing uniform razor-hard black shadow outlines'],
        ],
        retrieval: [
          'Why must reflected light inside a shadow ALWAYS stay darker than halftones on the lit side of a form?',
          'Contrast the placement and visual function of core shadow versus ambient occlusion shadow.',
        ],
        transfer: 'Enforce strict light-family vs. shadow-family value separation, place the core shadow along the turning terminator (not the outer edge), and soften cast shadows as distance increases.',
        check: {
          prompt: 'Why must reflected light on the shadowed underside of a drawn sphere stay darker than lit halftones?',
          choices: [
            'It preserves clear separation between light and shadow families',
            'Reflected bounce light never occurs on matte ceramic spheres',
            'Lighter shadows make core shadows shift onto the sunlit highlight',
            'Charcoal erasers cannot lift subtle mid-dark bounce values',
          ],
          answerIndex: 0,
          rationale: 'Keeping reflected light subordinated inside the shadow value range maintains unbroken light-versus-shadow unity; over-brightening bounce light breaks three-dimensional volumetric clarity.',
        },
      },
      {
        heading: '3.3 Linear Perspective (1-Point, 2-Point, 3-Point), Eye Level & Vanishing Points',
        keyTerms: ['Horizon Line (Eye Level)', '1-Point / 2-Point / 3-Point', 'Vanishing Point', 'Orthogonal Lines', 'Cone of Vision'],
        content: 'Linear perspective translates three-dimensional geometry systematically onto a flat picture plane anchored by the horizon line—which ALWAYS equals the viewer\'s exact eye level. In 1-point perspective, front planes face the viewer squarely while parallel receding depth lines (orthogonals) converge toward one central vanishing point (e.g., looking straight down a hallway or railroad). In 2-point perspective, objects turn at an angle so vertical edges stay upright while left and right horizontal planes recede to two vanishing points spaced comfortably apart along the horizon line. In 3-point perspective (dramatic worm\'s-eye looking up at skyscrapers or bird\'s-eye looking down into a stairwell), even vertical edges converge toward a third zenith or nadir vanishing point. Placing two vanishing points too close together inside the drawing frame causes unnatural warped fisheye corners—so artists often extend vanishing points well off the paper edges.',
        examples: [
          'Eye-level rule: any horizontal tabletop surface located BELOW eye level reveals its top face; any ceiling beam ABOVE eye level reveals its underside.',
          'Avoiding distortion: taping scrap paper wings outside an 18×24 drawing so 2-point vanishing points sit wide apart, keeping architectural corners natural and unwarped.',
          'Dramatic 3-point angle: tilting a camera/viewpoint steeply upward into a cathedral atrium so tall pillars converge toward an overhead third zenith point.',
        ],
        nonExamples: [
          'Placing two vanishing points 4 inches apart on an 18-inch sheet, warping rectangular buildings into sharp pointy pyramids.',
          'Drawing a tilted room table whose parallel left and right receding edges diverge outward instead of converging toward eye level.',
          'Assuming the horizon line must always sit strictly halfway down the middle of the page.',
        ],
        misconception: 'Believing both vanishing points in 2-point perspective must fit inside the edges of the drawing sheet; placing them inside the narrow page creates extreme wide-angle corner distortion, so one or both usually belong outside the frame.',
        dataRows: [
          ['Horizon = Eye Level', 'Below eye level shows tops; above eye level shows undersides', 'Forcing the horizon line dead-center on every page'],
          ['1-Pt vs. 2-Pt vs. 3-Pt', '1-Pt frontal; 2-Pt angled verticals; 3-Pt tall upward/downward', 'Using 1-Pt when viewing a building corner obliquely'],
          ['VP Spacing Rule', 'Space 2-Pt VPs wide (often off-sheet) to prevent warping', 'Cramming both VPs tightly inside the drawing margins'],
        ],
        retrieval: [
          'Why does placing two vanishing points close together inside the drawing borders distort rectangular architecture?',
          'How does the viewer\'s eye level (horizon line) determine whether you see the top or bottom of a shelf?',
        ],
        transfer: 'Anchor every perspective check on Eye Level = Horizon Line, verify parallel orthogonals converge cleanly toward their matching VP, and check wide VP spacing against corner distortion.',
        check: {
          prompt: 'What optical distortion occurs when an artist places both 2-point vanishing points too close together inside a drawing sheet?',
          choices: [
            'Rectangular building corners warp into steep pinched wedges',
            'Receding horizontal lines stay perfectly parallel across the page',
            'Vertical skyscraper walls curve upward toward an overhead sky point',
            'Objects below eye level suddenly expose their undersides upward',
          ],
          answerIndex: 0,
          rationale: 'Crowding two vanishing points inside a narrow cone of vision produces severe wide-angle geometric distortion, pinching 90-degree architectural corners unnaturally.',
        },
      },
      {
        heading: '3.4 Foreshortening, Sight-Size Measurement, Comparative Proportion & Overlap',
        keyTerms: ['Foreshortening', 'Comparative Sighting', 'Plumb & Level Alignment', 'T-Overlap', 'Negative Shape Check'],
        content: 'When an arm, branch, violin neck, or railway tie points steeply toward or away from the viewer, its apparent visual length compresses dramatically—a phenomenon called foreshortening. Because the human brain "knows" an arm is long, beginners instinctively draw foreshortened limbs way too long and flat; artists overcome mental bias through objective comparative measurement (holding a straight pencil at full locked arm\'s length with one eye closed to compare unit ratios—e.g., head height into shoulder width), vertical plumb lines and horizontal level checks, crisp overlapping contours (T-junctions showing exactly which fold sits in front of another), and drawing the abstract negative shapes trapped between limbs.',
        examples: [
          'Locked-arm sighting: locking the elbow straight when measuring a seated model\'s head height ensures every subsequent ratio comparison uses an identical measuring plane.',
          'Foreshortened overlap: stacking overlapping cylindrical ellipses along a hand reaching forward—knuckles overlapping palm overlapping wrist overlapping elbow—proves dramatic depth immediately.',
          'Negative-space check: drawing the exact triangular void trapped between a violinist\'s elbow, torso, and bow catches proportion errors instantly.',
        ],
        nonExamples: [
          'Bending your elbow closer and farther while sighting with a pencil, corrupting every proportional ratio.',
          'Drawing a pointing forearm at its full unforeshortened side-profile length when it reaches straight toward the viewer.',
          'Ignoring overlapping T-junctions so foreground sleeves and background torsos merge ambiguously.',
        ],
        misconception: 'Thinking sight-measuring with a pencil is "cheating"; comparative sighting, plumb lines, and negative-space checking are time-honored observational drawing disciplines used by master draftsmen for centuries.',
        dataRows: [
          ['Comparative Sighting', 'Lock elbow straight, close one eye, compare exact unit ratios', 'Bending arm unevenly between successive measurements'],
          ['Foreshortening Cue', 'Compressed length + stacked overlapping rings + scale jump', 'Drawing full remembered arm length pointing straight out'],
          ['Plumb & Negative Shape', 'Check vertical alignments and trapped air shapes between forms', 'Guessing feature distances from memorized symbols'],
        ],
        retrieval: [
          'Why must an artist keep their measuring elbow strictly locked straight during comparative pencil sighting?',
          'How do overlapping T-junctions and stacked cross-contour rings make steep foreshortening look believable?',
        ],
        transfer: 'Verify locked-arm sighting discipline, vertical plumb/level alignments, overlapping contour T-junctions, and compressed-length + dramatic scale jump on foreshortening items.',
        check: {
          prompt: 'Why must an artist lock their elbow straight when using a pencil for comparative sight measurement?',
          choices: [
            'It keeps the measuring plane fixed so ratios stay accurate',
            'It forces charcoal marks onto paper with heavier line weight',
            'It eliminates the need to observe foreshortening or overlap',
            'It aligns both eyes simultaneously for double stereoscopic depth',
          ],
          answerIndex: 0,
          rationale: 'Changing arm bend moves the pencil closer to or farther from the eye, shifting apparent unit scale and invalidating every proportional ratio compared across the subject.',
        },
      },
      {
        heading: '3.5 Atmospheric Perspective, Edge Control (Lost/Found) & Focal Hierarchy',
        keyTerms: ['Atmospheric Perspective', 'Lost & Found Edges', 'Hard vs. Soft Edge', 'Contrast Hierarchy', 'Focal Point'],
        content: 'Even without architectural vanishing points, artists build deep breathable space through atmospheric (aerial) perspective and deliberate edge control. As distance increases through airborne moisture and dust, four optical shifts occur predictably: value contrast compresses (darks lighten, highlights dim toward mid-tone haze), fine surface details soften, edges blur, and colors cool and desaturate slightly toward sky hue. Across any composition—portrait, still life, or interior—masterful edge variety directs viewer attention like a camera lens: razor-sharp high-contrast edges command immediate focal priority (e.g., eyes or a sunlit glass rim), softer graduated edges roll smoothly around turning volume, and "lost" edges let shadow planes merge quietly into dark backgrounds so the eye glides smoothly without hard cutout stiffness.',
        examples: [
          'Focal edge hierarchy: rendering the nearer eye and sunlit cheek plane with crisp value contrast while letting the back of the coat dissolve into soft lost edges against dark charcoal.',
          'Aerial landscape recession: drawing foreground boulders with ink-black crevices and crisp edges while distant mountain ridges sit in muted pale cool-blue washes with zero harsh outlines.',
          'Turning cylinder edge: softening the curved side of a ceramic vase while sharpening the crisp overlapping rim edge in front.',
        ],
        nonExamples: [
          'Outlining every distant mountain, background curtain fold, and foreground focal hand with identical razor-sharp black contrast.',
          'Making distant background clouds darker and sharper than foreground figures.',
          'Treating every edge in a drawing as uniformly fuzzy so no focal area achieves crisp resolution.',
        ],
        misconception: 'Assuming every contour in a realistic drawing must stay sharp and visible; intentionally losing edges where dark form meets dark background creates breathtaking optical realism and focuses viewer gaze right onto crisp focal areas.',
        dataRows: [
          ['Atmospheric Depth', 'Distance lowers contrast, softens edges, cools/mutes color', 'High-contrast sharp dark outlines on distant mountains'],
          ['Hard / Found Edge', 'Reserves crisp high contrast strictly for focal areas & overlap', 'Uniform razor-sharp sticker outlines around every form'],
          ['Soft / Lost Edge', 'Turns rounded volume smoothly & merges shadows seamlessly', 'Fearing lost shadow edges and outlining dark-on-dark'],
        ],
        retrieval: [
          'Name three predictable optical shifts that create atmospheric perspective across distant landscapes.',
          'How do lost edges and selective sharp edges work together to establish an unmistakable focal point?',
        ],
        transfer: 'Reserve highest value contrast, crispest detail, and sharpest hard edges for foreground/focal areas; compress contrast, soften edges, and cool/mute tones to push space cleanly back.',
        check: {
          prompt: 'How do distant mountain ranges shift optically as atmospheric perspective increases across a valley?',
          choices: [
            'Tonal range narrows and contours soften into cool haze',
            'Darks turn pitch-black and ridges sharpen to crisp outlines',
            'Colors grow warmer and more saturated near the far horizon',
            'Surface textures become larger and crisper than foreground rocks',
          ],
          answerIndex: 0,
          rationale: 'Intervening atmospheric haze scatters light over distance, narrowing value range, softening contour edges, reducing surface texture detail, and shifting tones cooler and less saturated.',
        },
      },
    ],
  },

  // ===================== UNIT 4: DRAWING MEDIA & GROUNDS =====================
  {
    unit: 4,
    summary: 'Harness dry media (graphite 9H-9B, vine vs. compressed charcoal, conté, pastel), fluid ink/watercolor/gouache, painting as drawing (oil/acrylic fat-over-lean), printmaking/monotype hybrids, and archival paper tooth, weight, and sizing.',
    objective: 'Select, layer, and preserve drawing and painting media, print processes, and textured grounds to amplify mark-making and conceptual synthesis.',
    sections: [
      {
        heading: '4.1-4.2 Dry Media (Graphite, Charcoal, Conté, Pastel) & Fluid Ink/Watercolor/Gouache',
        keyTerms: ['Graphite Grading (9H-9B)', 'Vine vs. Compressed Charcoal', 'Conté Crayon & Soft Pastel', 'Sumi/India Ink Wash', 'Transparent Watercolor vs. Opaque Gouache'],
        content: 'Dry drawing media differ dramatically in binder, darkness, and erasability. Graphite spans 20 grades from hard pale 9H (high clay binder, crisp architectural lines) through HB to velvety soft 9B (high graphite, rich darks—though heavy graphite builds shiny metallic glare under light). Charcoal yields matte, glare-free velvety blacks: vine/willow charcoal lifts easily with a kneaded eraser for fluid gesturing and reductive drawing, whereas binder-packed compressed charcoal delivers dense permanent blacks. Oil/wax-bound conté crayons (sanguine, bistre, black, white) excel on toned paper ("trois crayons" tradition), while high-pigment soft pastels layer rich dusty chroma. Among fluid drawing media, waterproof carbon India/sumi ink allows transparent watercolor glazing over crisp dry linework, whereas water-soluble dye inks re-wet for expressive washes; transparent watercolor relies on white paper glow for highlights, whereas opaque gouache layers matte flat light strokes right over dark underlayers.',
        examples: [
          'Charcoal pairing: blocking composition and mid-tones freely in erasable vine charcoal, then anchoring final deep occlusion shadows with matte compressed charcoal.',
          'Waterproof ink + wash: drawing brisk reed-pen contours in waterproof India ink, letting dry completely, then laying cool indigo watercolor shadow washes without smearing linework.',
          'Gouache over watercolor: painting transparent atmospheric watercolor skies and adding crisp opaque white-and-ochre gouache highlight marks on window frames.',
        ],
        nonExamples: [
          'Pressing a 6B graphite pencil hard to chase pitch-black velvet shadow—producing distracting silver-mirror graphite shine instead of matte charcoal black.',
          'Attempting to erase heavily ground-in compressed charcoal cleanly back to bright white paper.',
          'Applying wet watercolor washes directly over water-soluble fountain-pen ink while expecting razor-sharp unbleeding lines.',
        ],
        misconception: 'Thinking soft 8B graphite gives the same matte black finish as compressed charcoal; heavy graphite burnishes into reflective silver sheen under gallery lights, whereas compressed charcoal stays dead-matte velvet black.',
        dataRows: [
          ['Graphite vs. Charcoal', '9H-9B crisp (darks reflect glare); Charcoal = matte velvet black', 'Burnishing 8B graphite expecting glare-free matte darks'],
          ['Vine vs. Compressed', 'Vine = soft, erasable layout; Compressed = dense rich black', 'Laying dense compressed charcoal first before gesture check'],
          ['Watercolor vs. Gouache', 'Watercolor = transparent glow; Gouache = opaque matte cover', 'Treating transparent watercolor like thick white-mixed gouache'],
        ],
        retrieval: [
          'Why do artists start charcoal studies with vine charcoal before bringing in compressed charcoal?',
          'Contrast how transparent watercolor and opaque gouache build luminous highlights on paper.',
        ],
        transfer: 'Match media physics directly to visual intent: vine charcoal for erasable revision, compressed charcoal for matte blacks, waterproof carbon ink under washes, and gouache for opaque matte marks.',
        check: {
          prompt: 'Why do studio artists lay down initial charcoal gesture lines with willow twigs before switching to denser bars?',
          choices: [
            'Light carbon lifts easily while pressed blocks lock blacks',
            'Vine charcoal dries waterproof under wet watercolor washes',
            'Compressed charcoal is paler and harder than 6H drafting graphite',
            'Vine charcoal contains heavy oil binders that resist erasing',
          ],
          answerIndex: 0,
          rationale: 'Soft binder-free vine charcoal lifts effortlessly with a kneaded eraser for fluid adjustment, whereas dense binder-bound compressed charcoal stains paper tooth deeply for final rich blacks.',
        },
      },
      {
        heading: '4.3 Painting as Drawing Issues (Oil, Acrylic, Glazing, Alla Prima & Fat-Over-Lean)',
        keyTerms: ['Painting as Drawing', 'Glazing vs. Scumbling', 'Alla Prima (Wet-on-Wet)', 'Fat-Over-Lean Rule', 'Solvent Ventilation'],
        content: 'AP Drawing welcomes oil, acrylic, alkyd, and egg tempera paintings whenever active mark-making, directional brushwork, light/shade modeling, and tactile surface drive the piece. Painters build optical richness through glazing (applying thin transparent dark/chroma veils over dry lighter passages so light bounces through jewel-like color), scumbling (dragging semi-opaque pale broken brush strokes thinly across a darker dry layer to catch paper/canvas weave), and alla prima (completing lively direct wet-into-wet brushwork in one session). Crucially, oil painters MUST obey the "fat-over-lean" rule: lower underpainting layers stay lean (thinned with odorless mineral spirits or lean paint) while upper layers grow progressively fatter (more linseed/stand oil), ensuring slower-drying flexible upper films never crack over faster-drying lower films—and oil solvents require active ventilation plus metal safety cans for oily rags.',
        examples: [
          'Optical glaze depth: painting a monochrome warm-umber tonal underpainting first, letting it cure, then glazing luminous translucent ultramarine shadows across drapery.',
          'Expressive alla prima drawing: carving bold directional bristle marks into wet paint so every brush track sculpts planes like cross-contour hatching.',
          'Acrylic drying advantage: layering fast-drying matte acrylic scumbles and dry-brush linework rapidly without waiting days for linseed oil oxidation.',
        ],
        nonExamples: [
          'Painting thin turpentine-washed lean oil paint directly over thick slow-drying oily impasto—causing severe alligator cracking as the top skin dries faster than the flexible layer beneath.',
          'Using toxic turpentine inside an unventilated bedroom without exhaust airflow or safe oily-rag disposal.',
          'Assuming oil paintings are disqualified from AP Drawing simply because they use brushes instead of pencils.',
        ],
        misconception: 'Thinking "fat-over-lean" means putting thick heavy paint over thin paint strictly by texture; it governs OIL CONTENT and drying rate—more flexible higher-oil (slower-drying) layers always go over leaner faster-drying layers.',
        dataRows: [
          ['Fat-Over-Lean (Oil)', 'Higher-oil slow-drying layers over lean fast-drying base', 'Applying lean fast-drying wash over thick oily impasto'],
          ['Glaze vs. Scumble', 'Glaze = transparent dark veil; Scumble = broken opaque light', 'Confusing transparent glazing with thick opaque impasto'],
          ['Studio Paint Safety', 'Ventilate OMS solvents; submerge oil rags in water metal cans', 'Crumpling linseed-oil rags dry inside paper trash bins'],
        ],
        retrieval: [
          'Explain why violating the oil-painting "fat-over-lean" rule causes surface cracking as layers cure.',
          'How does optical glazing differ from dry-brush scumbling in paint opacity and surface texture?',
        ],
        transfer: 'Lock in fat-over-lean (slower/oilier over faster/leaner) for oil longevity, distinguish glazing (transparent veil) from scumbling (broken semi-opaque drag), and verify solvent/rag safety.',
        check: {
          prompt: 'Why must oil painters apply higher-oil ("fat") layers over leaner, faster-drying ("lean") underlayers?',
          choices: [
            'Rigid surface films crack above soft, still-curing base',
            'Lean oil paint turns water-soluble whenever covered by linseed oil',
            'Fat layers evaporate completely in five minutes like acrylic water',
            'Underpaintings cannot adhere to gessoed canvas without heavy oil',
          ],
          answerIndex: 0,
          rationale: 'If a brittle fast-drying lean layer cures rigid on top of a soft slow-oxidizing high-oil underlayer, ongoing movement underneath fractures the top paint film into alligator cracks.',
        },
      },
      {
        heading: '4.4 Printmaking & Hybrid Drawing Processes (Drypoint, Etching, Linocut & Monotype)',
        keyTerms: ['Intaglio (Drypoint & Etching)', 'Drypoint Burr', 'Relief Print (Linocut/Woodcut)', 'Monotype', 'Chine-Collé'],
        content: 'Printmaking processes extend drawing mark-making through matrices, pressure, and expressive transfer—all fully celebrated in AP Drawing. In intaglio printing (drypoint and acid etching), ink is wiped into incised grooves below the plate surface and pulled onto damp rag paper under an etching press; scratching directly into copper or Plexiglas with a sharp needle raises a delicate displaced ridge called a "burr" that traps rich velvety dark ink lines unique to drypoint. In relief printing (woodcut and linocut), the artist carves away negative space so ink rolls onto the RAISED uncut ridges—remembering that both relief and intaglio matrices print as a mirror-reversed image! Monotype paints or draws ink onto a smooth uncarved glass or Plexiglas plate to pull one-of-a-kind painterly/subtractive impressions, while chine-collé bonds delicate colored tissue paper directly into the print during press pass.',
        examples: [
          'Drypoint velvet line: scratching dynamic cross-hatching into acrylic/copper plate to exploit the plush furry ink line held by the metal burr.',
          'Subtractive monotype: rolling smooth dark etching ink onto Plexiglas, wiping luminous highlights out with cotton swabs and rags, and transferring one evocative print onto damp cotton paper.',
          'Mirror-image check: carving directional letters backward on a linoleum block so they print right-reading onto the final sheet.',
        ],
        nonExamples: [
          'Carving standard right-reading words onto a linoleum block and acting surprised when they print backward.',
          'Confusing relief printing (ink on RAISED surface) with intaglio printing (ink held inside RECESSED grooves).',
          'Assuming printmaking belongs strictly in AP 2-D Design when drypoint, etching, and monotype center deeply on drawn line and surface.',
        ],
        misconception: 'Mixing up where ink sits in relief versus intaglio prints; in relief (linocut/woodcut), ink sits on the RAISED ridges left standing, whereas in intaglio (drypoint/etching), surface ink is wiped clean and printed from RECESSED incised lines.',
        dataRows: [
          ['Intaglio (Drypoint/Etch)', 'Ink held in RECESSED incised grooves; drypoint burr = velvety line', 'Thinking intaglio rolls ink onto raised carved ridges'],
          ['Relief (Linocut/Woodcut)', 'Carve away white space; roll ink on RAISED ridges; reverses L-R', 'Carving text forward without mirror-reversing block'],
          ['Monotype & Chine-Collé', 'One-of-a-kind painterly transfer; tissue laminated in press', 'Expecting 50 identical editions from one painted monotype'],
        ],
        retrieval: [
          'Contrast where ink resides on the plate in relief linocut versus intaglio drypoint printing.',
          'What creates the signature soft velvety dark line characteristic of a freshly scratched drypoint print?',
        ],
        transfer: 'Lock in Raised = Relief, Recessed = Intaglio, Burr = Drypoint velvety edge, Mirror-Reversed = Printed Matrix, and Unique Single Pull = Monotype.',
        check: {
          prompt: 'In intaglio drypoint printmaking, what produces the signature soft velvety dark quality along scratched lines?',
          choices: [
            'The raised displaced ridge of plate burr trapping extra ink',
            'Thick roller ink sitting across flat uncarved plate surfaces',
            'Carving away wide background planes with wooden block gouges',
            'Spraying glossy aerosol varnish across dry oil pastel paper',
          ],
          answerIndex: 0,
          rationale: 'Scratching a drypoint needle across metal or acrylic pushes up a rough displaced ridge (burr) beside the incised groove that holds extra ink, printing a lush velvety line.',
        },
      },
      {
        heading: '4.5 Paper Weight (gsm/lb), Tooth (Hot/Cold/Rough), Sizing, Toned Grounds & Archival Care',
        keyTerms: ['Paper Tooth (Hot/Cold/Rough)', 'Weight (gsm / lb)', 'Internal/External Sizing', 'Toned Ground', 'Acid-Free 100% Cotton Rag'],
        content: 'Paper and panel grounds actively co-author every mark an artist makes. Surface texture ("tooth") spans three classic finishes: hot-press (ultra-smooth, ideal for crisp dip pen, technical ink, and fine graphite), cold-press (moderate pebbled tooth, versatile for charcoal, pastel, and watercolor), and rough (pronounced valleys catching dramatic dry-brush and broken pastel skims). Paper weight (measured in gsm or pounds per ream—e.g., sturdy 300 gsm / 140 lb watercolor sheet vs. thin 75 gsm printer paper) and sizing (gelatin or synthetic water-resistance inside/on fibers) control whether wet washes stay crisp without buckling or bleeding like blotters. Working on a mid-value toned ground (gray, warm tan, or charcoal-washed cotton) unlocks simultaneous dark-and-light mark-making (dark charcoal + white chalk). Finally, archival longevity demands acid-free 100% cotton rag (never yellowing newsprint!), light workable fixative sprayed outdoors/under exhaust for pastel/charcoal, and glassine interleaving sheets to protect surfaces in transit.',
        examples: [
          'Toned paper efficiency: drawing a sunlit portrait on mid-warm gray Canson or cotton rag lets raw paper serve as automatic halftone while black conté models shadows and white chalk pops highlights.',
          'Wet-media stretching: taping 300 gsm (140 lb) cold-press cotton rag flat (or stretching soaked paper with gummed tape) prevents wavy buckling under heavy ink washes.',
          'Archival storage: slipping smooth acid-free glassine sheets between dry charcoal drawings prevents smudging while avoiding static-charged plastic cling that lifts pastel dust.',
        ],
        nonExamples: [
          'Executing a flagship AP Drawing Selected Work on cheap acidic newsprint pad paper that turns brittle yellow-brown within months.',
          'Laying heavy wet watercolor washes onto thin 75 gsm office copy paper, causing instant curling and fiber pilling.',
          'Spraying toxic aerosol pastel fixative right inside a crowded closed classroom without exhaust ventilation.',
        ],
        misconception: 'Thinking smooth hot-press bristol is always better than textured paper for charcoal and soft pastel; slick hot-press lacks physical tooth to grip dry pigment layers, so pastels and charcoal skate off unless given cold-press or sanded tooth.',
        dataRows: [
          ['Hot / Cold / Rough Tooth', 'Hot = crisp pen; Cold = versatile; Rough = expressive dry-brush', 'Layering heavy soft pastel onto slick glossy hot-press'],
          ['Weight & Sizing', '300 gsm (140 lb) + sizing resists wash buckling & bleed', 'Washing wet ink across thin unsized 75 gsm copy paper'],
          ['Archival & Toned Care', 'Acid-free 100% cotton rag, glassine interleaving, outdoor fixative', 'Submitting major works on acidic yellowing newsprint'],
        ],
        retrieval: [
          'Match hot-press, cold-press, and rough paper finishes to the drawing media that exploit each surface best.',
          'Why should pastel and charcoal works be interleaved with acid-free glassine rather than static plastic wrap?',
        ],
        transfer: 'Verify paper tooth, weight/sizing (`300 gsm / 140 lb` for wet washes), acid-free cotton rag durability, glassine (anti-static) protection, and ventilated fixative spraying.',
        check: {
          prompt: 'Why is acid-free glassine preferred over ordinary plastic cling wrap for protecting finished soft-pastel drawings?',
          choices: [
            'Neutral sheets avoid static pull that lifts dry dust',
            'Plastic cling wrap dissolves acid-free cotton rag fibers overnight',
            'Glassine sprays permanent glossy varnish automatically onto chalk',
            'Plastic sheets cannot be cut cleanly to 18×24 inch dimensions',
          ],
          answerIndex: 0,
          rationale: 'Plastic films build electrostatic charges that pull powdery soft pastel and charcoal dust straight off paper tooth, whereas smooth neutral-pH glassine protects surfaces without static lift.',
        },
      },
    ],
  },

  // ===================== UNIT 5: REVISION & DRAWING SELECTED WORKS =====================
  {
    unit: 5,
    summary: 'Curate 5 standout physical Drawing Selected Works (max 18×24 in including mounting, 40% weight), synthesize materials-processes-ideas through drawing issues, distinguish AP Drawing from AP 2-D, run value/edge critiques, and write crisp <=100c commentary.',
    objective: 'Curate, diagnose, revise, and prepare physical and digital Drawing Selected Works demonstrating peak mark-making, light, surface, and conceptual synthesis.',
    sections: [
      {
        heading: '5.1-5.2 Drawing Selected Works (5 Physical Works <= 18×24 in) & Drawing M-P-I Synthesis',
        keyTerms: ['5 Physical Selected Works (40%)', '18 × 24 in Maximum Limit', 'No Glass/Stretcher Frames', 'Digital Companion Upload', 'Drawing M-P-I Synthesis'],
        content: 'Unlike AP 3-D Art and Design (which submits 10 digital Selected Works images), AP Drawing submits 5 ACTUAL PHYSICAL artworks mailed in the official portfolio envelope (40% of the score), paired with digital companion photographs and written metadata uploaded online! Every physical Selected Work—including any mat or lightweight backing board—must measure NO LARGER than 18 × 24 inches (and lie flat enough to fit safely without heavy wood frames, glass, stretcher bars, or wet tacky oil paint!). Selected Works may overlap with Sustained Investigation pieces or stand independently, curated strictly for peak materials-processes-ideas synthesis through drawing issues. If an artist created a magnificent 36 × 48 inch canvas for Sustained Investigation, it belongs digitally in the 15 Sustained Investigation slots—not mailed over the 18 × 24 inch Selected Works limit.',
        examples: [
          'Physical shipping prep: mailing five dry, flat works <= 18 × 24 inches (including neutral protective mats or clean paper edges) interleaved with glassine, zero glass, and zero bulky wooden stretcher bars.',
          'Tight drawing synthesis: layering raw charcoal smoke, incised sgraffito lines, and tea-stained cotton rag to depict decaying family heirlooms—media, mark, and theme speak as one.',
          'Oversized work rule: showcasing a 30 × 40 inch charcoal piece in Sustained Investigation digitally while curating five <= 18 × 24 inch standout works for physical Selected Works.',
        ],
        nonExamples: [
          'Trying to mail a 24 × 36 inch stretched oil canvas on wooden stretcher bars or a glass-framed portrait inside the Selected Works envelope.',
          'Packing freshly painted still-wet oil paint face-to-face with paper tissue so the surface smears ruined in transit.',
          'Submitting 10 digital Selected Works files without mailing the 5 required physical AP Drawing Selected Works.',
        ],
        misconception: 'Assuming stretched wooden canvas frames or glass picture frames make physical Selected Works look more professional; heavy stretcher bars, glass, and works exceeding 18 × 24 inches cannot be mailed in the official AP Drawing portfolio packet—paintings on canvas must be removed from stretchers and mounted flat cleanly within 18 × 24 inches.',
        dataRows: [
          ['AP Drawing Selected Works', '5 physical works (<=18×24 in incl. mount) + digital files (40%)', 'Mailing oversized >18×24 in works, glass, or bulky stretchers'],
          ['Transit Protection', 'Completely dry media, glassine interleaving, crisp flat mounts', 'Shipping tacky wet oil paint or raw smudging pastel unprotected'],
          ['M-P-I Synthesis', 'Ground, mark-making & light directly embody conceptual idea', 'Generic drawing technique disconnected from subject meaning'],
        ],
        retrieval: [
          'What physical size ceiling (including mounting) and framing restrictions apply to the 5 mailed AP Drawing Selected Works?',
          'How should an artist prepare an oil painting originally painted on stretched canvas if curating it for AP Drawing Selected Works?',
        ],
        transfer: 'Verify exact AP Drawing Selected Works rules (`5 physical works`, `<= 18 × 24 inches` including mat/mount, zero glass/stretcher frames, dry + glassine-protected, `40%` of score).',
        check: {
          prompt: 'What is the maximum physical size (including any mat or backing) for each of the five mailed AP Drawing Selected Works?',
          choices: [
            '18 × 24 inches flat without glass or stretchers',
            '36 × 48 inches stretched tightly on wooden gallery bars',
            '11 × 14 inches framed permanently behind heavy glass',
            'Any size because AP Drawing Selected Works are digital only',
          ],
          answerIndex: 0,
          rationale: 'AP Drawing Selected Works are mailed physically (plus digital companion files) and each work—including any lightweight mount—must fit cleanly within 18 × 24 inches without glass or rigid stretcher frames.',
        },
      },
      {
        heading: '5.3 AP Drawing Rubric Criteria & Distinguishing AP Drawing from AP 2-D Art and Design',
        keyTerms: ['AP Drawing Issues', 'Mark-Making & Surface Evidence', 'AP Drawing vs. AP 2-D', 'Visual Evidence', 'Holistic Scoring'],
        content: 'Knowing the exact boundary between AP Drawing and AP 2-D Art and Design prevents costly misplacement. AP 2-D focuses broadly on two-dimensional design principles across photography, graphic design, typography, collage, and flat layout composition, whereas AP Drawing focuses specifically on **drawing issues**: expressive mark-making, line quality, light and shade, rendering of form, surface manipulation, and the illusion of depth! Therefore, straight unaltered digital photographs, pure vector typographic posters, or flat cut-paper graphic layouts belong in AP 2-D—not AP Drawing. Conversely, charcoal portraiture, dip-pen architecture, expressive alla prima oil brushwork, drypoint etching, and mixed-media collage richly worked with drawn marks shine in AP Drawing.',
        examples: [
          'Strong AP Drawing fit: an 18×24 inch layered ink-wash, pastel, and charcoal interior exploring chiaroscuro, directional cross-hatching, and lost-and-found edges.',
          'Strong AP 2-D (NOT Drawing) fit: a minimalist digital street photograph or crisp Swiss vector typography concert poster.',
          'Digital Drawing boundary: original hand-drawn stylus work demonstrating authentic brushwork, mark-making, and light modeling can enter AP Drawing digitally in Sustained Investigation, yet physical Selected Works must showcase tangible drawn craft.',
        ],
        nonExamples: [
          'Submitting five straight unmanipulated DSLR photographs as AP Drawing Selected Works.',
          'Submitting a purely flat graphic-design brand logo sheet built with vector shape fills and zero drawn mark-making.',
          'Thinking neat traced outlines alone outscore expressive light, form modeling, and rich surface craft.',
        ],
        misconception: 'Believing AP Drawing and AP 2-D are completely interchangeable; while some painterly mixed-media works can bridge both, AP Drawing readers specifically evaluate mark-making, line quality, surface manipulation, light/shade, and rendering of form.',
        dataRows: [
          ['AP Drawing Core', 'Mark-making, line quality, light/shade, surface, depth illusion', 'Straight camera photos or flat vector typography posters'],
          ['AP 2-D Core', 'Photography, graphic layout, typography, 2-D design principles', 'Forcing pure photo/logo series into AP Drawing'],
          ['Rubric Priority', 'Inquiry + experimentation/revision + M-P-I + drawing skills', 'Flat uniform outlines lacking light, edge, or surface depth'],
        ],
        retrieval: [
          'Name four signature "drawing issues" that AP Drawing readers look for across a portfolio.',
          'Why does a straight DSLR street photograph belong in AP 2-D Art and Design rather than AP Drawing?',
        ],
        transfer: 'Verify that every AP Drawing work showcases unmistakable drawing issues (mark-making, line quality, light/shade, surface manipulation, spatial illusion) rather than pure photography or flat graphic layout.',
        check: {
          prompt: 'Which artwork aligns most strongly with AP Drawing rubric criteria rather than AP 2-D Art and Design?',
          choices: [
            'A charcoal-and-chalk interior modeling chiaroscuro and directional marks',
            'A clean vector typography concert poster built from flat color blocks',
            'An unmanipulated black-and-white street photograph printed on glossy paper',
            'A minimalist corporate brand-identity manual displaying digital logo grids',
          ],
          answerIndex: 0,
          rationale: 'Expressive charcoal-and-chalk light modeling, tactile paper manipulation, and intentional directional mark-making sit directly at the heart of AP Drawing evaluation.',
        },
      },
      {
        heading: '5.4 Studio Critique, Value/Edge Diagnostics & Targeted Compositional Revision',
        keyTerms: ['Squint Value Check', 'Mirror / Upside-Down Flip', 'Grayscale Thumbnail Audit', 'Focal Edge Diagnosis', 'Targeted Revision'],
        content: 'Experienced draftsmen rely on quick optical diagnostics during self-critique and peer critique to spot hidden flaws immediately. Squinting down through half-closed eyelids blurs minor texture and exposes whether the big dark-mid-light value pattern reads cleanly from ten feet away—catching flat mid-tone mud immediately. Viewing a drawing in a mirror or upside down breaks mental familiarity so tilted eyes, off-plumb walls, and asymmetrical ellipses leap right out. Shooting a quick monochrome phone check on a color pastel or oil drawing verifies whether value structure holds up without relying solely on hue saturation. Once critique diagnoses a concrete weakness (weak focal contrast, competing sharp background edges, stiff outlines), targeted revision punches dark occlusion shadows, softens peripheral edges, or re-crops composition dramatically.',
        examples: [
          'Squint test win: squinting reveals the face and background share identical mid-gray value 5; darkening the rear wall behind the sunlit cheek instantly snaps focal hierarchy into relief.',
          'Mirror-flip fix: holding a portrait up to a studio mirror immediately reveals the jaw leans 8 degrees left—corrected cleanly in two minutes of vine charcoal adjustment.',
          'Edge softening revision: blurring razor-sharp distracting radiator bars in the background lets the crisp foreground hands command viewer gaze effortlessly.',
        ],
        nonExamples: [
          'Working strictly 8 inches from the paper for ten hours straight without ever stepping back six feet to check value balance.',
          'Accepting vague peer praise ("Super pretty!") without asking where the eye gets stuck or which values feel muddy.',
          'Redrawing an entire ruined composition blindly without diagnosing whether value, proportion, or edge contrast caused the stiffness.',
        ],
        misconception: 'Thinking squinting or mirror-checking is only for beginners; professional atelier artists and portrait painters use mirror flips, upside-down checks, and 10-foot squint checks constantly because the human brain adapts rapidly to its own drawing distortions.',
        dataRows: [
          ['Squint / 10-ft Check', 'Tests big dark-mid-light pattern and focal clarity instantly', 'Working strictly inches from paper with zero step-back'],
          ['Mirror / Upside-Down', 'Exposes hidden proportional tilts and warped ellipses', 'Trusting fatigued eyes that normalized crooked symmetry'],
          ['Monochrome Photo Audit', 'Proves color drawings hold strong underlying value contrast', 'Relying on bright hues while values sit flat mid-gray'],
        ],
        retrieval: [
          'How do squinting from ten feet away and checking a drawing in a mirror diagnose two different kinds of drawing errors?',
          'Why is converting a smartphone photo of a color oil pastel drawing to grayscale a powerful revision tool?',
        ],
        transfer: 'Select critique tools that diagnose concrete drawing structures—squint value check, mirror/upside-down proportion flip, grayscale value audit, and selective edge softening.',
        check: {
          prompt: 'What hidden drawing flaw does inspecting an in-progress portrait in a mirror reveal almost immediately?',
          choices: [
            'Subtle leans and crooked tilts your eyes normalized',
            'Whether archival cotton rag paper contains hidden acidic sizing',
            'Exact linear shrinkage percentages during ceramic kiln firing',
            'Whether aerosol fixative dried evenly across pastel highlights',
          ],
          answerIndex: 0,
          rationale: 'Reversing the image left-to-right resets visual adaptation instantly, making leaning heads, uneven eye alignments, and lopsided ellipses jump out for immediate correction.',
        },
      },
      {
        heading: '5.5 Written Commentary Precision: H×W Dimensions, Materials, Processes & Ideas (<=100c)',
        keyTerms: ['Dimensions (H × W in)', 'Materials (<=100 chars)', 'Processes (<=100 chars)', 'Selected Works Ideas (<=100 chars)', 'Technical Drawing Lexicon'],
        content: 'Every AP Drawing work pairs visual evidence with crisp metadata fields: Height × Width in inches (two axes for flat works; keep Selected Works <= 18 × 24 inches including mounting!), Materials (<=100 characters), Processes (<=100 characters), and for Selected Works a concise <=100-character Ideas field. Upgrading vague labels ("pencil and paint / drawn by hand") into sharp studio vocabulary ("Vine & compressed charcoal, white conté, toned 300 gsm cotton rag" and "Subtractive kneaded-eraser lifting, directional cross-hatching, lost-edge chiaroscuro") proves technical fluency inside every character while never duplicating nouns across the Materials and Processes boxes.',
        examples: [
          'Sharp Materials (67 chars): "Vine & compressed charcoal, white conté on gray 300 gsm cotton rag."',
          'Sharp Processes (79 chars): "Subtractive chamois lifting, directional cross-hatching, selective lost edges."',
          'Sharp Selected Works Idea (91 chars): "Dramatic lamp tenebrism and erased edges evoke quiet vulnerability inside late-night study."',
        ],
        nonExamples: [
          'Writing "Drawing supplies" in Materials and "I drew it carefully in studio" in Processes.',
          'Entering 140-character sentences into a 100-character box so the final conceptual clause truncates cleanly off.',
          'Listing measurements of a physical Selected Work as 24 × 30 inches when the official mailed maximum is 18 × 24 inches.',
        ],
        misconception: 'Assuming readers skip the compact 100-character Materials, Processes, and Ideas fields; readers check these fields constantly to confirm paper ground, layering sequence, and intentional alignment between drawing craft and concept.',
        dataRows: [
          ['Dimensions (H × W)', 'Accurate inches (Selected Works <= 18×24 in incl. mount)', 'Exceeding 18×24 in on mailed physical Selected Works'],
          ['Materials (<=100c)', 'Specific dry/wet media + exact paper weight/ground tooth', 'Generic label like "mixed drawing supplies"'],
          ['Processes (<=100c)', 'Exact mark/surface verbs (subtractive, glazed, drypoint)', 'Uninformative phrase like "drawn and shaded nicely"'],
        ],
        retrieval: [
          'Why should Materials strictly name media/grounds (nouns) while Processes strictly name drawing techniques (verbs)?',
          'Draft a <=100-character Materials entry and <=100-character Processes entry for an ink-and-watercolor architectural drawing.',
        ],
        transfer: 'Verify exact `H × W` inches (`<= 18×24 in` for physical Selected Works), crisp technical drawing terminology, zero noun/verb duplication, and strict compliance with the 100-character box cap.',
        check: {
          prompt: 'Which Processes entry best uses the 100-character AP Drawing image metadata limit?',
          choices: [
            'Reductive lifting, cross-hatching, and lost edges',
            'Drawn carefully by hand using lots of shading over two weeks',
            'Created in art studio class with many creative drawing steps',
            'Sketched lightly first and then colored neatly until finished',
          ],
          answerIndex: 0,
          rationale: 'Naming exact drawing processes—subtractive charcoal lifting, cross-hatching, and selective lost edges—conveys technical studio mastery vividly well inside 100 characters.',
        },
      },
    ],
  },
];

function buildDrawingDiagrams(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'AP Drawing Unit 1: Sustained Investigation Inquiry, Sketchbook & Voice Loop',
      summary: 'Connects open drawing guiding questions, 3-value thumbnail studies, authentic visual voice, <=1,200-character written evidence, and direct observation ethics.',
      nodes: [
        { id: 'u1-n1', label: 'Drawing Guiding Question', detail: 'Open inquiry steering 15 digital images (60% score).' },
        { id: 'u1-n2', label: 'Thumbnails & Life Studies', detail: '3-value comps + original direct observation (0 AI/copies).' },
        { id: 'u1-n3', label: 'Personal Mark Voice', detail: 'Consistent touch evolving across scale, light & media.' },
        { id: 'u1-n4', label: 'Written Evidence (<=1,200c)', detail: 'Links numbered mark/ground revisions directly to inquiry.' },
      ],
      edges: [
        { from: 'u1-n1', to: 'u1-n2', label: 'explored via' },
        { from: 'u1-n2', to: 'u1-n3', label: 'shapes authentic' },
        { from: 'u1-n3', to: 'u1-n4', label: 'clarified by' },
      ],
    },
    {
      unit: 2,
      title: 'AP Drawing Unit 2: Mark-Making, Contour, Line Weight, Gesture & Surface System',
      summary: 'Links cross-contour volume mapping, directional hatching/stippling, calligraphic spatial push-pull, dynamic line of action, and subtractive/sgraffito/impasto surface manipulation.',
      nodes: [
        { id: 'u2-n1', label: 'Contour & Cross-Contour', detail: 'Interior topography lines map 3-D volume cleanly.' },
        { id: 'u2-n2', label: 'Hatching, Stippling & Weight', detail: '20-45° oblique passes; thick dark advances, thin recedes.' },
        { id: 'u2-n3', label: 'Gesture & Contrapposto', detail: 'Line of action + shoulder strokes + living weight shift.' },
        { id: 'u2-n4', label: 'Surface Manipulation', detail: 'Subtractive eraser light, sgraffito, impasto & pentimenti.' },
      ],
      edges: [
        { from: 'u2-n1', to: 'u2-n2', label: 'modeled with' },
        { from: 'u2-n2', to: 'u2-n3', label: 'energized by' },
        { from: 'u2-n3', to: 'u2-n4', label: 'enriched through' },
      ],
    },
    {
      unit: 3,
      title: 'AP Drawing Unit 3: Chiaroscuro, Perspective, Foreshortening & Edge Control Flow',
      summary: 'Organizes light-and-shadow anatomy (core, reflected < halftone, occlusion), 1/2/3-point perspective from eye level, locked-arm sighting/foreshortening, and atmospheric lost/found edge hierarchy.',
      nodes: [
        { id: 'u3-n1', label: 'Light & Shadow Anatomy', detail: 'Highlight, halftone, core, reflected (< halftone), cast, occlusion.' },
        { id: 'u3-n2', label: '1/2/3-Pt Linear Perspective', detail: 'Horizon = Eye Level; wide off-sheet VPs stop distortion.' },
        { id: 'u3-n3', label: 'Sighting & Foreshortening', detail: 'Locked-arm ratios, plumb checks, T-overlaps & negative shapes.' },
        { id: 'u3-n4', label: 'Atmosphere & Edge Control', detail: 'Crisp focal edges vs. soft turning & lost shadow edges.' },
      ],
      edges: [
        { from: 'u3-n1', to: 'u3-n2', label: 'grounded inside' },
        { from: 'u3-n2', to: 'u3-n3', label: 'measured via' },
        { from: 'u3-n3', to: 'u3-n4', label: 'focused through' },
      ],
    },
    {
      unit: 4,
      title: 'AP Drawing Unit 4: Dry/Wet Media, Paint, Printmaking & Archival Grounds Matrix',
      summary: 'Maps graphite vs. vine/compressed charcoal, waterproof ink + watercolor/gouache, oil fat-over-lean glazing/scumbling, intaglio drypoint burr vs. relief linocut, and 300 gsm cotton rag + glassine care.',
      nodes: [
        { id: 'u4-n1', label: 'Dry & Fluid Media', detail: 'Vine->compressed matte black; waterproof ink + gouache.' },
        { id: 'u4-n2', label: 'Painting as Drawing', detail: 'Glazing, scumbling, alla prima & oil fat-over-lean rule.' },
        { id: 'u4-n3', label: 'Print & Monotype Hybrids', detail: 'Intaglio recessed (drypoint burr) vs. relief raised (mirrored).' },
        { id: 'u4-n4', label: 'Grounds & Archival Care', detail: 'Hot/cold/rough tooth, 300 gsm cotton rag, toned + glassine.' },
      ],
      edges: [
        { from: 'u4-n1', to: 'u4-n2', label: 'expands into' },
        { from: 'u4-n2', to: 'u4-n3', label: 'transfers via' },
        { from: 'u4-n3', to: 'u4-n4', label: 'anchored on' },
      ],
    },
    {
      unit: 5,
      title: 'AP Drawing Unit 5: Critique Diagnostics, Revision & 5 Physical Selected Works Flow',
      summary: 'Connects squint/mirror/grayscale diagnostics and targeted edge-value revision with 5 mailed physical Selected Works (<=18×24 in, no glass/stretchers) and crisp <=100c metadata.',
      nodes: [
        { id: 'u5-n1', label: 'Value & Mirror Diagnostics', detail: '10-ft squint, mirror flip, and grayscale value audit.' },
        { id: 'u5-n2', label: 'Targeted Drawing Revision', detail: 'Deepen occlusion darks, soften rear edges, refine crop.' },
        { id: 'u5-n3', label: '5 Physical Works (<=18×24")', detail: 'Mailed flat (40% score) + glassine + digital companion.' },
        { id: 'u5-n4', label: 'H×W & <=100c Commentary', detail: 'Drawing M-P-I synthesis in crisp technical terms.' },
      ],
      edges: [
        { from: 'u5-n1', to: 'u5-n2', label: 'guides focused' },
        { from: 'u5-n2', to: 'u5-n3', label: 'curated into' },
        { from: 'u5-n3', to: 'u5-n4', label: 'documented via' },
      ],
    },
  ];

  const diagrams = specs.map((d) => {
    const ch = chapters[d.unit - 1];
    return {
      id: `ap-draw-diag-${String(d.unit).padStart(2, '0')}`,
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
    id: `ap-draw-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: diag.id,
    chapterId: diag.chapterId,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-section-summary',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { DRAWING_CHAPTER_SPECS, buildDrawingDiagrams };

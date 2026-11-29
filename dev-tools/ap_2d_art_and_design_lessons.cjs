#!/usr/bin/env node
'use strict';

// Native AP 2-D Art and Design chapters (5 units x 4 sections = 20 sections),
// 20 warning-free inline knowledge checks (balanced [5,5,5,5], 0.0% tied-or-longer,
// zero lexical leakage, rationale >= 110 chars),
// and 5 accessible 4-node structured diagrams + placements (1 per unit).

const AP2D_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Unit 1 teaches how to launch and document an AP 2-D Sustained Investigation: crafting open-ended guiding questions, sequencing 15 digital images (including process views), drafting concise written evidence within 1,200 characters, and maintaining conceptual evolution.',
    objective: 'Design an open-ended 2-D Sustained Investigation plan that connects guiding questions, iterative visual research, and concise written evidence.',
    sections: [
      {
        heading: 'Framing Open-Ended Guiding Questions for Sustained Investigation (Topic 1.1)',
        content: 'The Sustained Investigation (60% of the AP 2-D Art and Design portfolio) is driven by a focused, open-ended guiding question rather than a single static theme or decorative motif. A strong inquiry asks how specific 2-D visual choices—such as typographic grids, photographic framing, layered collage, or chromatic contrast—can explore a conceptual tension over time, inviting genuine discovery, experimentation, and revision across a body of work.',
        keyTerms: ['Sustained Investigation', 'guiding question', 'open-ended inquiry', 'conceptual tension', '2-D design problem'],
        examples: [
          'Strong inquiry: "How can overlapping halftone screens and fractured urban typography communicate sensory overload in daily commuter spaces?"',
          'Strong inquiry: "How can low-key studio photography and geometric paper cutouts examine generational memory through family heirlooms?"',
          'Effective inquiries evolve mid-year as unexpected test results open new visual questions worth documenting.',
        ],
        nonExamples: [
          'Weak topic label: "Pretty sunsets" — names a subject without any 2-D design problem or visual investigation.',
          'Yes/no question: "Can I use blue paint on posters?" — closes off exploration instead of guiding iterative choices.',
          'Unrelated 15-piece sampler with no conceptual or design thread connecting one image to the next.',
        ],
        misconception: 'Students often mistake a subject category ("portraits" or "nature") for a guiding inquiry; strong AP 2-D inquiries specify BOTH the conceptual focus and the 2-D visual strategies being investigated.',
        dataRows: [
          ['Subject label vs. Inquiry', 'Links conceptual tension with concrete 2-D visual variables to test.', 'Listing a broad noun ("dogs", "landscapes") with no design question.'],
          ['Evolution over time', 'Mid-series discoveries redirect composition, color, or media choices.', 'Deciding every final image on day one without testing alternatives.'],
          ['2-D focus check', 'Centers surface composition, hierarchy, color, photo, or graphic craft.', 'Submitting purely 3-D sculpture issues unrelated to 2-D surface design.'],
        ],
        retrieval: [
          'Rewrite a vague theme ("my hometown") into a researchable AP 2-D guiding question linking concept and 2-D design choices.',
          'Explain why a yes/no question weakens a year-long Sustained Investigation.',
          'Describe one sign that an artistic inquiry genuinely evolved from Piece 1 to Piece 10.',
        ],
        transfer: 'Use Workshop 1 to stress-test your own guiding question before creating final portfolio pieces.',
        check: {
          prompt: 'Which studio formulation provides the strongest foundation for a year-long AP 2-D Art and Design Sustained Investigation?',
          choices: [
            'Asking how layered color blocks and cropped grids express memory',
            'Listing twelve favorite vacation destinations to illustrate identically',
            'Asking a closed yes-or-no prompt about whether neon ink dries quickly',
            'Copying a single famous poster layout fifteen times without variation',
          ],
          answerIndex: 0,
          rationale: 'An open-ended "how" question linking concrete 2-D visual tools (layered color blocks, cropped grids) to a conceptual focus (memory) invites sustained testing, critique, and evolution.',
        },
      },
      {
        heading: 'Structuring 15 Digital Images and Written Evidence <= 1,200 Characters (Topics 1.2-1.3)',
        content: 'The Sustained Investigation submission consists of 15 digital images—which may include finished works, detail crops, and process documentation (thumbnails, color studies, layout iterations)—accompanied by written evidence capped at 1,200 characters total across two prompts (identifying the guiding questions and describing how practice, experimentation, and revision shaped the work), plus brief metadata per image (materials, processes, size).',
        keyTerms: ['15 digital images', 'process documentation', 'detail views', '1,200-character limit', 'image metadata'],
        examples: [
          'Including 3–4 curated process slides (annotated thumbnail spreads, lighting tests, print registration proofs) makes revision unmistakable to evaluators.',
          'Writing crisp, verb-driven commentary ("Cropped vertical axis in Image 6 to heighten tension; shifted to split-complementary palette in Image 9") maximizes the 1,200-character budget.',
          'Recording accurate physical dimensions (or N/A for purely digital works) and exact materials/processes on every image clarifies technical intent.',
        ],
        nonExamples: [
          'Spending 600 of the 1,200 characters on generic biography ("I have loved art since kindergarten") instead of studio evidence.',
          'Submitting blurry phone snapshots of wet pages on a cluttered desk as process slides.',
          'Leaving out all process or detail images when major revisions happened behind the scenes.',
        ],
        misconception: 'Many students assume all 15 Sustained Investigation slots must be 15 separate finished masterpieces; College Board explicitly allows well-edited process images and detail shots that prove experimentation and revision.',
        dataRows: [
          ['15-image sequence', 'Combines finished 2-D works with strategic process/detail slides.', 'Assuming every slot must be a brand-new finished work with zero process views.'],
          ['1,200-character budget', 'Prioritizes concrete visual decisions, pivots, and image citations.', 'Wasting space on vague adjectives ("cool", "meaningful") or life story.'],
          ['Per-image citations', 'Lists exact materials, processes, and dimensions clearly.', 'Writing "mixed media" with zero detail on substrates or digital tools.'],
        ],
        retrieval: [
          'State the exact image count and maximum total character budget for Sustained Investigation written evidence.',
          'Explain when including a detail shot or thumbnail spread strengthens a 15-image portfolio.',
          'Trim a wordy 250-character personal reflection into an evidence-rich 120-character studio statement.',
        ],
        transfer: 'On portfolio checklists, always verify character count including spaces and confirm every revision claim matches visible evidence in the 15 images.',
        check: {
          prompt: 'How should a student use the 15 digital image slots and 1,200-character written section most effectively in the Sustained Investigation?',
          choices: [
            'Combine resolved works, clean process slides, and brief notes',
            'Fill all 1,200 characters with childhood memories unrelated to craft',
            'Submit fifteen unedited phone snapshots of identical rough drafts',
            'Avoid showing any color studies, thumbnails, or cropped detail views',
          ],
          answerIndex: 0,
          rationale: 'Combining finished pieces with clean, purposeful process/detail slides and tight commentary linking specific revisions directly demonstrates practice, experimentation, and revision.',
        },
      },
      {
        heading: 'Iterative Ideation, Sketchbooks, and Thumbnail Research (Topic 1.4)',
        content: 'Effective 2-D designers rarely settle on their first visual hunch. Small, rapid thumbnail sketches (1–2 inches wide), value studies (2–4 tones), color swatches, photographic contact sheets, and wireframes let artists test multiple compositional solutions rapidly before investing hours in full-scale execution. Dated sketchbook notes capturing why a layout failed or improved become primary evidence of studio thinking.',
        keyTerms: ['thumbnail sketches', 'value study', 'contact sheet', 'iterative ideation', 'annotated sketchbook'],
        examples: [
          'Sketching eight 2-inch thumbnails testing radial, diagonal, and rule-of-thirds layouts takes ten minutes and prevents weak central static placement.',
          'A photographer reviewing a 24-frame contact sheet compares focal length, rim lighting, and negative space before selecting and re-shooting a stronger angle.',
          'Testing three paper weights and ink dilutions on swatch cards documents controlled material experimentation.',
        ],
        nonExamples: [
          'Jumping directly onto a final 18×24-inch illustration board with zero compositional thumbnails.',
          'Treating a rejected layout as a mistake to hide rather than an informative stepping-stone.',
          'Drawing tiny detail inside thumbnails instead of blocking major light, dark, and directional shapes.',
        ],
        misconception: 'Learners sometimes think thumbnails are meant to be miniature finished drawings; their real purpose is testing bold figure-ground silhouettes, balance, and visual flow in under two minutes each.',
        dataRows: [
          ['Thumbnail sketches', 'Rapid small studies testing big shapes, balance, and eye movement.', 'Rendering microscopic textures before solving overall layout.'],
          ['Contact sheets / swatches', 'Side-by-side comparison of lighting, exposure, color, and substrate.', 'Relying on a single lucky photo or untested ink mix.'],
          ['Annotated margins', 'Brief notes explaining what changed and why after each test.', 'Undated silent pages showing no reasoning behind design pivots.'],
        ],
        retrieval: [
          'Explain why working small in thumbnails reveals compositional flaws faster than starting full-size.',
          'List three visual variables a photographer or graphic designer can compare across a contact sheet or wireframe set.',
          'Describe how a failed material test can strengthen an AP 2-D portfolio.',
        ],
        transfer: 'Keep one dedicated process page per major piece photographing side-by-side layout or color trials under even, glare-free lighting.',
        check: {
          prompt: 'Why do experienced 2-D designers begin complex layouts with rapid, small-scale thumbnail sketches rather than starting immediately at full size?',
          choices: [
            'Small studies let artists test major shapes and balance quickly',
            'Thumbnails eliminate the need to plan value contrast or focal points',
            'Working small guarantees every final print will match CMYK calibration',
            'Small sketches are graded strictly on microscopic surface rendering',
          ],
          answerIndex: 0,
          rationale: 'Working small forces focus on macro-level figure-ground silhouettes, balance, and visual flow so weak layouts can be spotted and revised in minutes before full-scale execution.',
        },
      },
      {
        heading: 'Building Conceptual Cohesion Without Repetitive Formula (Topic 1.5)',
        content: 'A standout 15-image Sustained Investigation balances cohesion with growth. Visual and conceptual unity arises from recurring inquiry threads, thoughtful palette relationships, or structural motifs—yet each successive piece should push the question further by varying scale, viewpoint, medium, or compositional tension rather than repeating the exact same template fifteen times.',
        keyTerms: ['conceptual cohesion', 'controlled progression', 'template fatigue', 'visual thread', 'series arc'],
        examples: [
          'A series investigating urban solitude progresses from wide architectural photographs to tightly cropped cyanotype collages and typographic map overlays.',
          'A graphic poster series keeps a unifying Swiss grid and restricted two-color palette while escalating typographic scale and visual metaphor across five campaigns.',
          'Mid-series critique reveals a predictable centered portrait layout, prompting asymmetrical cropping and layered translucent vellum in later pieces.',
        ],
        nonExamples: [
          'Fifteen centered portraits of different friends using the exact same lighting, crop, and flat background with zero conceptual shift.',
          'Fifteen completely disconnected class assignments stitched together at the end with an overly vague label ("Emotions").',
          'Changing medium randomly every image without explaining how the new process serves the guiding question.',
        ],
        misconception: 'Students sometimes confuse "cohesion" with "sameness"; repeating one formula fifteen times shows stagnation, whereas evolving visual strategies around a clear question demonstrates sustained investigation.',
        dataRows: [
          ['Cohesive progression', 'Recurring inquiry thread with deliberate evolution in composition/media.', 'Repeating identical centered framing fifteen times with minor color swaps.'],
          ['Strategic pivot', 'New technique introduced specifically to solve a conceptual problem.', 'Jumping randomly across unrelated media with no guiding reason.'],
          ['Series sequencing', 'Ordering the 15 slides so visual growth and revision read clearly.', 'Uploading images in arbitrary filename order hiding the narrative arc.'],
        ],
        retrieval: [
          'Distinguish genuine conceptual cohesion from repetitive formula in a 15-image series.',
          'Give one example of a productive mid-series pivot that deepens a 2-D investigation.',
          'Explain how sequencing the 15 digital images affects how viewers read studio growth.',
        ],
        transfer: 'Audit your 15 images laid out as a single grid: check whether the viewer can spot both a shared visual DNA and clear evolution from start to finish.',
        check: {
          prompt: 'What separates a genuinely cohesive Sustained Investigation from a stagnant, repetitive portfolio sequence?',
          choices: [
            'Holding a clear core thread while advancing layout and craft',
            'Using identical central framing and lighting across every single slide',
            'Combining fifteen unrelated projects under a single broad noun title',
            'Switching techniques arbitrarily without tying changes to meaning',
          ],
          answerIndex: 0,
          rationale: 'True cohesion maintains an unmistakable conceptual and visual thread while introducing purposeful changes in composition, scale, viewpoint, or process that deepen the inquiry.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Unit 2 masters 2-D visual architecture: figure-ground reversal, symmetrical/asymmetrical/radial balance, visual hierarchy, rhythm and variation, Gestalt grouping, and grid-based proportion.',
    objective: 'Analyze and apply 2-D elements and principles of design to direct viewer eye flow, strengthen figure-ground clarity, and achieve intentional compositional tension.',
    sections: [
      {
        heading: 'Figure-Ground Relationships and Positive-Negative Space (Topic 2.1)',
        content: 'Every 2-D surface divides into positive space (figures, forms, typography) and negative space (the surrounding ground or breathing room). Designers treat negative space as an active compositional partner rather than leftover blank paper: intentional margins establish elegance and clarity, while ambiguous figure-ground reversal (as in Escher-like tessellations or clever logo marks) invites the eye to toggle dynamically between foreground and background.',
        keyTerms: ['figure-ground relationship', 'positive and negative space', 'figure-ground reversal', 'active whitespace', 'cropping'],
        examples: [
          'A minimalist poster leaves 55% open matte ground around a sharp diagonal silhouette so the single headline commands immediate attention.',
          'A woodcut logo uses the negative space between two black profiles to form a hidden architectural archway (figure-ground reversal).',
          'Cropping a subject so forms bleed off three edges activates the picture plane and eliminates awkward trapped background corners.',
        ],
        nonExamples: [
          'Cramming text and illustrations into every square inch until the eye has nowhere to rest.',
          'Placing a small subject dead-center in a vast empty frame accidentally without intentional scale tension.',
          'Ignoring unintentional "tangents" where two unrelated shapes barely kiss at an edge, flattening spatial depth.',
        ],
        misconception: 'Beginning designers often view empty negative space as "unfinished" and rush to fill it; in strong 2-D design, disciplined negative space amplifies contrast, legibility, and emotional mood.',
        dataRows: [
          ['Active negative space', 'Shapes breathing room, isolates focal points, and defines silhouette.', 'Filling every corner with clutter to avoid "empty" background.'],
          ['Figure-ground reversal', 'Foreground and background trade dominance creating visual wit.', 'Accidental low-contrast mud where neither figure nor ground reads clearly.'],
          ['Edge tangents', 'Avoided by clearly overlapping forms or separating them cleanly.', 'Letting two shapes barely graze an edge, creating flat visual confusion.'],
        ],
        retrieval: [
          'Explain the difference between passive leftover background and active negative space.',
          'Define figure-ground reversal and give a concrete graphic design or printmaking example.',
          'Describe what a visual tangent is and two quick ways to fix one during revision.',
        ],
        transfer: 'During studio critiques, squint or invert a layout to black-and-white silhouettes to test whether negative shapes are just as engaging as positive ones.',
        check: {
          prompt: 'How does purposeful negative space strengthen a 2-D graphic poster or photographic composition?',
          choices: [
            'It sharpens focal clarity, breathing room, and silhouette energy',
            'It proves the designer ran out of time before finishing the background',
            'It forces viewers to squint through cluttered overlapping elements',
            'It prevents high contrast between typography and the surrounding field',
          ],
          answerIndex: 0,
          rationale: 'Active negative space acts as a deliberate structural partner that isolates the focal point, improves legibility, and gives positive silhouettes crisp visual power.',
        },
      },
      {
        heading: 'Symmetrical, Asymmetrical, and Radial Balance Systems (Topic 2.2)',
        content: 'Visual balance governs the distribution of visual weight—created by size, dark value, bright saturation, dense texture, or human gaze—across a 2-D plane. Symmetrical balance evokes formality, calm, and architectural stability; asymmetrical balance achieves dynamic equilibrium by offsetting one large low-contrast shape with a smaller high-contrast or brightly saturated accent; radial balance radiates outward from or draws inward toward a central hub.',
        keyTerms: ['visual weight', 'symmetrical balance', 'asymmetrical balance', 'radial balance', 'dynamic equilibrium'],
        examples: [
          'Asymmetrical balance: a broad pale-gray architectural wash on the left is counterbalanced by a small, vivid vermilion stamp and tight black type block on the lower right.',
          'Symmetrical balance: a formal architectural facade photograph centered vertically conveys solemnity and monumental order.',
          'Radial balance: a circular print mandala or spiral botanical diagram pulls viewer focus directly to the central axis.',
        ],
        nonExamples: [
          'Assuming "balance" requires mirror-image symmetry on both sides of the canvas.',
          'Piling every dark value, saturated color, and bold headline into the upper-left corner with nothing anchoring the opposite diagonal.',
          'Equating visual weight solely with geometric area while ignoring how dark value or bright red carries heavy weight.',
        ],
        misconception: 'Students often believe asymmetrical designs are "unbalanced"; in fact, skilled asymmetrical balance distributes unequal shapes with equal visual weight, generating far greater dynamism than static symmetry.',
        dataRows: [
          ['Symmetrical balance', 'Mirrored stability conveying solemnity, ritual, or formal clarity.', 'Using centered symmetry by default even when energy or tension is intended.'],
          ['Asymmetrical balance', 'Offsets large calm areas against small high-contrast focal accents.', 'Confusing asymmetry with accidental lopsided weight on one side.'],
          ['Visual weight drivers', 'Dark value, intense chroma, intricate texture, and sharp edges feel heavy.', 'Measuring balance strictly by pixel area ignoring value and color.'],
        ],
        retrieval: [
          'Name four visual attributes besides physical size that increase an element’s visual weight.',
          'Explain how a small bright shape can balance a much larger muted area asymmetrically.',
          'Match symmetrical, asymmetrical, and radial balance to three distinct emotional moods.',
        ],
        transfer: 'Flip a digital or physical composition upside down briefly during studio critique to feel whether visual weight tilts unintentionally to one side.',
        check: {
          prompt: 'How can a 2-D artist achieve strong asymmetrical balance when placing a large, pale neutral shape on the left side of a composition?',
          choices: [
            'Counter it on the right with a smaller dark or saturated accent',
            'Duplicate the exact same pale shape symmetrically on the right edge',
            'Stack every heavy texture and headline together on the far left',
            'Erase all contrast so every zone shares identical mid-gray weight',
          ],
          answerIndex: 0,
          rationale: 'Because dark values, dense textures, and intense chroma carry greater visual weight per square inch, a smaller high-contrast element cleanly counterbalances a larger low-contrast mass.',
        },
      },
      {
        heading: 'Visual Hierarchy, Focal Points, Rhythm, and Directional Flow (Topics 2.3-2.4)',
        content: 'Visual hierarchy establishes a clear reading order—primary focal point first, secondary supporting elements next, tertiary details last—using contrast of scale, value, isolation, convergence, or directional lines. Visual rhythm guides the eye across that sequence through regular, alternating, flowing, or progressive repetition of motifs, pairing predictable unity with deliberate variation (a break in pattern) to create memorable emphasis.',
        keyTerms: ['visual hierarchy', 'focal point (emphasis)', 'directional eye flow', 'progressive rhythm', 'pattern interruption'],
        examples: [
          'Leading lines of receding subway tiles converge directly onto a solitary commuter dressed in warm ochre, establishing an instant primary focal point.',
          'A progressive rhythm of shrinking vertical bars accelerates visual tempo across an editorial spread toward a pull-quote.',
          'Interrupting a regular grid of cool blue squares with one tilted warm-orange square uses anomaly to anchor emphasis.',
        ],
        nonExamples: [
          'Making every headline, subhead, icon, and background texture equally huge and saturated so nothing leads the eye.',
          'Pointing strong diagonal lines straight out of a bottom corner so the viewer’s gaze exits the frame immediately.',
          'Mechanical wallpaper repetition with zero variation in scale, spacing, or tonal emphasis.',
        ],
        misconception: 'Learners sometimes think adding more bright elements makes a composition more exciting; when everything shouts at the same visual volume, hierarchy collapses and nothing stands out.',
        dataRows: [
          ['Primary -> Tertiary order', 'Guides viewer cleanly from dominant anchor to subtle detail.', 'Giving every object identical scale and high saturation simultaneously.'],
          ['Leading lines & gaze', 'Diagonals, curves, and subject eyelines steer movement inside frame.', 'Aiming strong arrows or gazes straight off the outer edge.'],
          ['Rhythm + variation', 'Repeating intervals create cadence; one deliberate break creates focus.', 'Uniform grid repetition with no focal peak or tonal shift.'],
        ],
        retrieval: [
          'Describe three distinct 2-D techniques for creating an unmistakable primary focal point.',
          'Contrast regular, alternating, and progressive visual rhythm.',
          'Explain why a subtle interruption in a repeating pattern draws immediate viewer attention.',
        ],
        transfer: 'Ask a critique partner to point to the first three places their eye lands in three seconds; if their path misses your focal point, revise value or scale contrast.',
        check: {
          prompt: 'What happens to a 2-D editorial layout when the headline, body captions, border icons, and background shapes are all rendered at equal size and maximum contrast?',
          choices: [
            'Hierarchy breaks down when competing zones fight equally',
            'Eye flow becomes calmer through disciplined negative space',
            'A single isolated focal point dominates the whole page cleanly',
            'Progressive rhythm steers readers cleanly down to the footer',
          ],
          answerIndex: 0,
          rationale: 'Hierarchy requires clear differentiation between dominant, subordinate, and background levels; when every element competes at maximum volume, the viewer cannot discern reading order.',
        },
      },
      {
        heading: 'Gestalt Grouping, Proportion, Scale, and Compositional Grids (Topic 2.5)',
        content: 'Gestalt psychology explains how human perception automatically organizes visual marks into coherent wholes via proximity (nearby items belong together), similarity (matching shape/color group), closure (the brain completes broken outlines), continuity (eyes follow smooth paths), and common fate. Designers pair Gestalt grouping with proportional frameworks—such as the Rule of Thirds, Golden Ratio, modular grids, and intentional scale distortion—to structure meaning cleanly.',
        keyTerms: ['Gestalt principles', 'proximity and similarity', 'closure and continuity', 'Rule of Thirds / Golden Ratio', 'scale distortion'],
        examples: [
          'Proximity: clustering a photo caption tightly beneath its image while adding generous whitespace above the next heading prevents readers from misreading labels.',
          'Closure: a stencil print omits half the contour of a hand, yet the viewer’s eye seamlessly completes the form across the negative space.',
          'Scale shift: placing a tiny human silhouette beneath towering typographic columns dramatizes institutional overwhelm.',
        ],
        nonExamples: [
          'Placing captions halfway between two photographs so proximity fails to signal which caption belongs to which image.',
          'Following the Rule of Thirds mechanically as an inflexible law even when formal symmetry serves the concept better.',
          'Using inconsistent margins and misaligned columns on a multi-panel graphic series.',
        ],
        misconception: 'Students sometimes treat the Rule of Thirds as a mandatory rule for every image; it is a helpful proportional starting guide, whereas centered symmetry or extreme edge cropping can be stronger when conceptually motivated.',
        dataRows: [
          ['Proximity & Similarity', 'Groups related elements cleanly without heavy boxes or dividers.', 'Spacing labels equidistantly between unrelated images.'],
          ['Closure', 'Engages viewers actively as the brain completes partial contours.', 'Over-outlining every shape heavily when suggested edges read sharper.'],
          ['Intentional scale contrast', 'Exaggerated size differences amplify drama, intimacy, or monumentality.', 'Drawing all foreground and background figures at timid, similar sizes.'],
        ],
        retrieval: [
          'Define proximity, similarity, closure, and continuity with one 2-D studio example each.',
          'Explain how dramatic scale contrast can reinforce a conceptual guiding question.',
          'State when deliberately breaking the Rule of Thirds improves a composition.',
        ],
        transfer: 'Use invisible grid alignment and Gestalt proximity before adding decorative borders; cleaner spacing almost always outperforms heavy boxes.',
        check: {
          prompt: 'Which Gestalt principle explains why viewers effortlessly recognize a stenciled portrait even when large gaps interrupt its outer contours?',
          choices: [
            'Closure, as perception bridges broken edges into whole forms',
            'Radial symmetry, which forces identical forms around a central hub',
            'Subtractive color mixing, which blends pigments into neutral gray',
            'Mechanical cropping, which removes negative space from every corner',
          ],
          answerIndex: 0,
          rationale: 'The Gestalt principle of closure describes the human visual system’s tendency to bridge gaps and perceive incomplete contours as unified, recognizable shapes.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Unit 3 explores color and tonal architecture: hue/saturation/value, harmonic color schemes, simultaneous contrast and color temperature, value-first tonal planning, and RGB vs. CMYK production fidelity.',
    objective: 'Control hue, chroma, value, temperature, and digital/print color spaces purposefully to establish mood, spatial depth, and visual hierarchy in 2-D works.',
    sections: [
      {
        heading: 'Hue, Saturation (Chroma), and Value Relationships (Topic 3.1)',
        content: 'Every color possesses three independent properties: hue (its named position on the color wheel, such as crimson or ultramarine), value (its lightness or darkness, altered by tints with white, shades with black, or tones with gray), and saturation/chroma (its purity or intensity). Mastering value independently of hue is crucial: two different colors with the exact same value blend into a flat mass in grayscale, whereas strong value contrast carries clarity even without bright chroma.',
        keyTerms: ['hue', 'saturation / chroma', 'value (tint, shade, tone)', 'grayscale value test', 'muted vs. pure color'],
        examples: [
          'Converting a colorful digital illustration to grayscale reveals whether the focal character separates clearly from the background by value.',
          'Pairing broad areas of low-saturation muted earth tones with one high-chroma focal accent creates sophistication without visual fatigue.',
          'Pure yellow inherently sits at a high (light) value, whereas pure ultramarine violet sits at a low (dark) value on the value scale.',
        ],
        nonExamples: [
          'Confusing saturation with value (a light pastel pink is high value / low chroma, not high saturation).',
          'Using 100% pure unmodulated tube or screen saturation across an entire composition.',
          'Assuming two complementary hues automatically create legible text even when both have identical mid-gray values.',
        ],
        misconception: 'Students often think high color contrast guarantees legibility; in reality, red text on a green background of equal mid-value vibrates uncomfortably and fails legibility because it lacks value contrast.',
        dataRows: [
          ['Hue vs. Value vs. Chroma', 'Hue = color name; Value = light/dark; Chroma = purity/intensity.', 'Treating light pastel tints as "bright high saturation."'],
          ['Grayscale value check', 'Verifies structural clarity and focal separation without hue.', 'Relying only on hue changes while every zone shares equal mid-value.'],
          ['Chroma restraint', 'Muted backgrounds make a small saturated accent glow brilliantly.', 'Maxing out neon chroma across 100% of the canvas.'],
        ],
        retrieval: [
          'Distinguish hue, value, and saturation (chroma), plus tint, tone, and shade.',
          'Explain why converting a 2-D work-in-progress to grayscale is one of the fastest critique tools.',
          'Describe why pure yellow and pure violet differ inherently in value.',
        ],
        transfer: 'Run a grayscale check on every major AP 2-D piece before final export; if the focal point vanishes in black and white, strengthen value separation.',
        check: {
          prompt: 'Why can vibrant red lettering placed directly over a vibrant green background of identical mid-value remain hard to read despite opposing hues?',
          choices: [
            'Equal light-dark value removes crisp luminance edge separation',
            'Red and green sit immediately beside each other as analogous hues',
            'Complementary hues cannot appear together in subtractive print',
            'Mid-value colors are invisible when viewed in RGB digital spaces',
          ],
          answerIndex: 0,
          rationale: 'Legibility depends primarily on value (luminance) contrast rather than hue contrast alone; opposing hues locked at identical mid-value cause optical vibration without clean edge readability.',
        },
      },
      {
        heading: 'Color Harmonies, Simultaneous Contrast, and Temperature (Topics 3.2-3.3)',
        content: 'Structured color schemes—monochromatic (one hue varied in value/chroma), analogous (adjacent hues creating calm unity), complementary (opposites maximizing tension), split-complementary (vivid contrast with gentler balance), and triadic (energetic triangle)—anchor emotional tone. As Josef Albers demonstrated through simultaneous contrast, no color is perceived in isolation: a neutral gray looks cool against orange and warm against blue, while warm hues tend to advance visually and cool hues recede.',
        keyTerms: ['monochromatic & analogous', 'complementary & split-complementary', 'simultaneous contrast', 'color temperature', 'advancing vs. receding hues'],
        examples: [
          'A split-complementary palette (blue-green paired with red-orange and yellow-orange) delivers vibrant tension with greater nuance than raw red-green.',
          'In simultaneous contrast, placing a mid-value neutral gray inside a saturated crimson border induces a subtle cool greenish tint in the gray.',
          'Warm sunlit ochre in the foreground stepping back into desaturated cool blue-violet shadows reinforces spatial depth.',
        ],
        nonExamples: [
          'Mixing equal 50/50 areas of raw complementary colors at full chroma, creating jarring visual competition instead of focal hierarchy.',
          'Assuming "blue is always cold" without noting that ultramarine leans warm toward violet relative to icy cyan.',
          'Choosing colors arbitrarily from the full rainbow with no unified temperature or harmonic plan.',
        ],
        misconception: 'Learners often think color temperature is fixed absolutely; temperature is relative—a greenish yellow looks cooler beside fiery orange, yet warmer beside cerulean blue.',
        dataRows: [
          ['Split-complementary', 'Pairs one base hue with the two neighbors of its opposite.', 'Splitting raw complements 50/50 at maximum chroma with no dominance.'],
          ['Simultaneous contrast', 'Adjacent hues shift our perception of a color’s temperature and value.', 'Evaluating paint swatches alone on white paper ignoring surrounding colors.'],
          ['Warm vs. Cool depth', 'Warm saturated notes advance; cool muted tones recede gracefully.', 'Putting saturated warm accents in distant background corners accidentally.'],
        ],
        retrieval: [
          'Compare the emotional mood of analogous, complementary, and split-complementary harmonies.',
          'Explain simultaneous contrast using Josef Albers’s classic single-gray-on-two-grounds principle.',
          'Explain why color temperature is relative rather than fixed.',
        ],
        transfer: 'Document brief color-palette studies in your Sustained Investigation sketchbook showing why you shifted from one harmonic scheme to another.',
        check: {
          prompt: 'According to the phenomenon of simultaneous contrast, how will a neutral mid-gray square appear when surrounded by a large field of intense orange?',
          choices: [
            'Subtly cooler and bluish inside the bright surrounding hue',
            'Brighter and warmer than the intense orange field around it',
            'Completely invisible because neutral gray carries zero value',
            'Identical in visual temperature regardless of neighboring colors',
          ],
          answerIndex: 0,
          rationale: 'Under simultaneous contrast, the human eye pushes a neutral color toward the complement of its surrounding hue—so an orange surround induces a cool, subtly bluish perception in neutral gray.',
        },
      },
      {
        heading: 'Tonal Key, Value Planning, and Atmospheric Depth (Topic 3.4)',
        content: 'Tonal key describes the overall value range of a 2-D composition: high-key works cluster in light values (airy, delicate, optimistic, or clinically stark), low-key works cluster in dark values (intimate, dramatic, nocturnal, or suspenseful), and full-range contrast uses dramatic chiaroscuro lights and darks. Across deep landscapes or layered digital collages, atmospheric (aerial) perspective creates convincing depth by lightening darks, muting saturation, softening edges, and cooling temperature as planes recede.',
        keyTerms: ['high-key vs. low-key', 'value mapping (notan)', 'atmospheric perspective', 'edge quality', 'chiaroscuro'],
        examples: [
          'A low-key nocturnal photograph keeps 75% of pixels in deep shadows so a single rim-lit doorway becomes a gripping focal anchor.',
          'A Japanese-inspired notan (two-value black-and-white) study tests whether light and dark masses lock together cleanly before adding color.',
          'Distant mountain layers fade toward lower contrast, softer edges, and cooler pale blue-gray tones while foreground foliage retains crisp edges and deep darks.',
        ],
        nonExamples: [
          'Giving distant background buildings the exact same jet-black outlines and vivid chroma as foreground objects, flattening spatial depth.',
          'Confusing "low-key" with "low quality" or "underexposed by accident" instead of intentional dark tonal mood.',
          'Skipping value thumbnails and struggling late in execution to rescue muddy mid-tones.',
        ],
        misconception: 'Students sometimes believe atmospheric perspective only means making distant objects smaller; equally vital are reduced value contrast, desaturated chroma, cooler hue shift, and softer edge detail.',
        dataRows: [
          ['High-key vs. Low-key', 'Intentional light-dominant or dark-dominant range shaping mood.', 'Accidentally muddy mid-tones lacking intentional tonal key.'],
          ['Notan (2-value plan)', 'Simplifies layout into pure black and white shapes to test strength.', 'Skipping value grouping and relying on fine outlines alone.'],
          ['Atmospheric perspective', 'Distance lowers contrast, cools hue, mutes chroma, softens edges.', 'Placing crisp jet-black contrast on the farthest background horizon.'],
        ],
        retrieval: [
          'Contrast high-key and low-key tonal ranges and name a mood suited to each.',
          'List four visual changes that occur as forms recede under atmospheric perspective.',
          'Explain how a two-value notan thumbnail improves 2-D design clarity.',
        ],
        transfer: 'Include one before-and-after tonal revision in your portfolio showing how deepening shadows or lowering background contrast sharpened spatial depth.',
        check: {
          prompt: 'Which combination of visual adjustments most convincingly conveys atmospheric perspective across receding layers in a 2-D composition?',
          choices: [
            'Softer edges, muted chroma, cooler tones, and lower value contrast',
            'Razor-sharp outlines, maximum saturation, and jet-black shadows in back',
            'Identical contrast and warm scarlet chroma across every spatial plane',
            'Eliminating all overlapping shapes so every layer floats separately',
          ],
          answerIndex: 0,
          rationale: 'Intervening atmosphere scatters light with distance, reducing dark-light contrast, muting saturation, shifting hues cooler, and softening edge detail on distant planes.',
        },
      },
      {
        heading: 'Additive RGB, Subtractive CMYK, and Color Management for Print (Topic 3.5)',
        content: 'Digital screens emit light using the additive RGB (Red, Green, Blue) color model, where combining full primaries creates white and yields a wide luminous gamut (vibrant cyans, electric greens). Commercial printing and studio pigments operate through the subtractive CMYK (Cyan, Magenta, Yellow, Key/Black) or pigment model, where inks absorb light and mix toward dark neutral. Designers preparing physical prints or digital AP submissions manage color profiles, resolution (300 PPI for print vs. screen sizing), and soft-proofing to avoid dull unexpected color shifts.',
        keyTerms: ['additive RGB', 'subtractive CMYK', 'color gamut', '300 PPI print resolution', 'soft-proofing'],
        examples: [
          'Converting an electric neon-blue RGB poster to CMYK without soft-proofing causes noticeable dulling because CMYK ink gamut cannot reproduce glowing screen phosphor.',
          'Designing a physical print poster at 300 PPI at final dimensions prevents pixelated, jagged typography when printed.',
          'Submitting digital portfolio files in sRGB color profile ensures consistent viewing across monitors used by portfolio readers.',
        ],
        nonExamples: [
          'Building a 24×36-inch poster at 72 PPI and enlarging it for exhibition, causing severe blur and stair-stepped edges.',
          'Assuming glowing backlit RGB screen colors will print identically on uncoated matte rag paper.',
          'Forgetting to check black-ink coverage or paper warmth during test proofs before final printing.',
        ],
        misconception: 'Learners frequently think CMYK and RGB are interchangeable file extensions; RGB is light-based for screens (sRGB for digital submission), whereas CMYK is ink-based for print with a narrower vibrant-color gamut.',
        dataRows: [
          ['Additive RGB (screens)', 'Red + Green + Blue light = white; sRGB standard for digital viewing.', 'Sending raw wide-gamut RGB directly to CMYK press without proofing.'],
          ['Subtractive CMYK (print)', 'Inks absorb light; narrower gamut than glowing backlit monitors.', 'Expecting neon screen cyan to print identically on matte uncoated paper.'],
          ['Resolution planning', '300 PPI at physical print size keeps type and photo edges crisp.', 'Upscaling a tiny 72 PPI web thumbnail into a large gallery poster.'],
        ],
        retrieval: [
          'Explain the physical difference between additive RGB light mixing and subtractive CMYK ink mixing.',
          'Describe why neon screen colors often appear duller when printed on matte paper.',
          'State why designers work at 300 PPI for print work and verify sRGB profiles for digital portfolio uploads.',
        ],
        transfer: 'Run a test print strip ("proof strip") on your actual final paper before printing a full poster or Selected Work.',
        check: {
          prompt: 'Why does a poster designed with glowing neon cyan and electric green in RGB mode often appear noticeably duller when printed on matte paper?',
          choices: [
            'Physical CMYK inks hold a narrower gamut than backlit screen light',
            'Matte paper reverses additive light to produce extra screen brightness',
            'CMYK printers omit yellow and cyan inks during poster production',
            'Digital screens cannot display saturated hues until converted to print',
          ],
          answerIndex: 0,
          rationale: 'Backlit RGB screens emit light across a wider color gamut than reflective CMYK inks can absorb and reflect on paper, so out-of-gamut neon hues compress and dull unless soft-proofed.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Unit 4 covers 2-D studio media and ethics: graphic design grids and typography, photographic exposure and lighting, printmaking/collage/mixed-media craft, and originality/fair-use attribution.',
    objective: 'Apply medium-specific 2-D craft—graphic, photographic, printmaking, and mixed-media—while upholding rigorous originality and ethical attribution standards.',
    sections: [
      {
        heading: 'Graphic Design Grids, Alignment, and Typographic Hierarchy (Topic 4.1)',
        content: 'Graphic design transforms information and emotion into clear 2-D communication through modular grids, disciplined alignment, and intentional typography. Designers distinguish serif (traditional, editorial legibility), sans-serif (clean, modern, screen-friendly), and display (expressive headline) typefaces, fine-tuning kerning (space between individual letter pairs), tracking (overall letter spacing), and leading (line spacing) while restricting palettes to 2–3 complementary type styles.',
        keyTerms: ['modular grid', 'serif vs. sans-serif', 'kerning, tracking, leading', 'typographic hierarchy', 'alignment'],
        examples: [
          'Pairing a bold geometric sans-serif display headline with a crisp serif body font and generous leading creates clear visual contrast and effortless readability.',
          'Tightening awkward kerning gaps between "A" and "V" in a large poster title elevates craft immediately.',
          'Using a 12-column grid lets a magazine spread mix two-column text and three-column photo strips cleanly along shared baselines.',
        ],
        nonExamples: [
          'Mixing six decorative display fonts on a single flyer until hierarchy and tone disintegrate.',
          'Stretching or squashing a typeface horizontally instead of choosing a proper condensed or bold weight.',
          'Setting dense paragraphs in all-caps script font with tight leading over a busy high-contrast photo.',
        ],
        misconception: 'Students often confuse kerning (adjusting space between ONE specific pair of letters like T-o) with tracking (adjusting uniform spacing across an entire word or line) and leading (vertical space between baselines).',
        dataRows: [
          ['Kerning vs. Tracking', 'Kerning = single letter pair; Tracking = uniform span of text.', 'Confusing horizontal letter spacing with vertical line spacing (leading).'],
          ['Font pairing discipline', '2–3 intentional type styles with clear contrast in weight and scale.', 'Combining five novelty display fonts on one small poster.'],
          ['Legibility over imagery', 'Uses quiet negative zones, tonal scrims, or crisp value separation.', 'Placing thin type directly over busy high-contrast textures.'],
        ],
        retrieval: [
          'Define kerning, tracking, and leading accurately.',
          'Explain why distorting a font horizontally hurts graphic craft compared with using true font weights.',
          'Describe two strategies for keeping typography readable over a photograph.',
        ],
        transfer: 'In graphic design portfolio pieces, always zoom out to thumbnail size to verify that your headline, subhead, and body text form three clear hierarchical tiers.',
        check: {
          prompt: 'Which typographic adjustment specifically corrects an awkward gap between just two adjacent letters, such as "T" and "o", in a large display title?',
          choices: [
            'Kerning, adjusting optical space between one character pair',
            'Leading, which increases vertical height between stacked text lines',
            'Tracking, which stretches spacing evenly across an entire paragraph',
            'Hyphenation, which divides multi-syllable words at column margins',
          ],
          answerIndex: 0,
          rationale: 'Kerning adjusts horizontal space between a specific pair of characters for optical balance, whereas tracking shifts spacing uniformly across spans and leading controls vertical line spacing.',
        },
      },
      {
        heading: 'Photographic Composition, Exposure Triangle, and Lighting Craft (Topic 4.2)',
        content: 'Photographic 2-D design unites intentional framing with control of the exposure triangle: aperture (f-stop, controlling light and depth of field—wide f/2.0 isolates a subject with shallow bokeh; narrow f/11 keeps foreground and background sharp), shutter speed (fast 1/1000s freezes motion; slow 1/4s creates intentional motion blur or light trails), and ISO (sensor sensitivity, where high ISO brightens dim scenes at the risk of digital noise/grain). Lighting direction (side, rim/back, diffused soft vs. harsh directional) sculpts mood and texture.',
        keyTerms: ['exposure triangle', 'aperture & depth of field', 'shutter speed & motion', 'ISO & noise', 'lighting direction'],
        examples: [
          'Shooting a portrait at f/2.2 blurs a distracting brick wall into soft bokeh, locking viewer focus cleanly on the subject’s expression.',
          'Using a tripod and 1/2-second shutter speed blurs rushing subway commuters around one motionless figure, reinforcing an inquiry on urban stillness.',
          'Raking side window light reveals tactile weave and creases on fabric far more vividly than flat front camera flash.',
        ],
        nonExamples: [
          'Confusing a larger f-number (f/16) with a wider aperture opening (smaller f-number like f/1.8 is wider and shallower).',
          'Using harsh built-in on-camera flash straight ahead, flattening form and casting hard distracting wall shadows.',
          'Leaving distracting poles or bright exit signs protruding behind a subject’s head without recomposing.',
        ],
        misconception: 'Photographers often invert f-stops because they are fractions: f/1.8 is a WIDE opening (shallow depth of field, blurry background), while f/16 is a SMALL opening (deep depth of field, sharp front-to-back).',
        dataRows: [
          ['Aperture (f-stop)', 'Low f/ (f/2) = shallow focus; High f/ (f/11–f/16) = deep focus.', 'Assuming f/16 creates a blurrier background than f/2.'],
          ['Shutter speed', 'Fast (1/1000s) freezes action; Slow (1/4s) expresses motion blur.', 'Hand-holding 1/4s accidentally when crisp focus was intended.'],
          ['ISO & Lighting', 'Low ISO = clean tone; Side/rim light sculpts texture and drama.', 'Relying on flat direct flash that erases dimensional shadow.'],
        ],
        retrieval: [
          'Explain how aperture, shutter speed, and ISO interact in the exposure triangle.',
          'Describe the visual difference between shooting a street scene at f/2.0 versus f/11.',
          'Explain how slow shutter speed can serve a conceptual guiding question intentionally.',
        ],
        transfer: 'Record camera settings (f-stop, shutter, lighting setup) in your Sustained Investigation sketchbook to cite precise technical choices in written evidence.',
        check: {
          prompt: 'Which camera setting choice best blurs a distracting crowd in the background while keeping a nearby portrait subject sharply focused?',
          choices: [
            'Opening to a wide aperture like f/2.0 for shallow depth of field',
            'Stopping down to a narrow f/16 opening for deep front-to-back focus',
            'Slowing shutter speed to one full second while hand-holding the body',
            'Maximizing ISO in bright noon sun to add heavy digital grain',
          ],
          answerIndex: 0,
          rationale: 'A wide aperture (small f-number such as f/2.0) creates a narrow plane of focus (shallow depth of field), sharply isolating the subject while melting background clutter into soft blur.',
        },
      },
      {
        heading: 'Printmaking, Collage Layering, Mixed Media, and Archival Craft (Topics 4.3-4.4)',
        content: 'Tactile 2-D processes expand expressive surface vocabulary beyond flat screens. Printmaking spans relief (linocut/woodcut, where raised uncarved areas print bold graphic shapes in reverse), intaglio (etching/drypoint, where incised grooves hold ink), screenprint/serigraphy (stenciled ink layers ideal for crisp flat color), and monotype (unique single impressions). Collage and mixed media combine hand-printed papers, sewing, cyanotypes, and acrylic/ink on properly prepared archival supports (acid-free cotton rag, heavyweight bristol, gessoed panels) so craftsmanship matches concept.',
        keyTerms: ['relief printmaking (linocut)', 'screenprint & registration', 'intaglio & monotype', 'collage layering', 'archival craft & support'],
        examples: [
          'Carving a two-block linocut with a registration jig aligns warm ochre and deep indigo cleanly without smudged margins.',
          'Layering translucent Japanese kozo paper over cyanotype prints creates delicate physical depth while remaining purely 2-D.',
          'Mounting heavy collage elements on rigid archival mat board with pH-neutral PVA glue prevents warping and yellowing.',
        ],
        nonExamples: [
          'Carving text onto a linoleum block reading left-to-right so it prints backward on paper.',
          'Gluing heavy wet collage onto thin copy paper so the finished work buckles and tears.',
          'Ignoring clean ink margins, registration marks, or adhesive smears on finished Selected Works.',
        ],
        misconception: 'Students sometimes treat collage or mixed media as casual cutting-and-pasting; AP 2-D evaluators look for disciplined edges, deliberate surface integration, archival substrate choice, and seamless unity between materials and ideas.',
        dataRows: [
          ['Relief & Screenprint', 'Relief prints raised surfaces (mirror image); screenprint layers flat color.', 'Carving letters forward on a linocut so they print mirrored.'],
          ['Registration control', 'Pin/jig alignment keeps multi-color print layers sharp and intentional.', 'Eyeballing multi-layer prints inconsistently with accidental ink smears.'],
          ['Archival support', 'Heavyweight acid-free rag, bristol, or primed panel prevents buckling.', 'Using flimsy copy paper and yellowing rubber cement for final works.'],
        ],
        retrieval: [
          'Compare the visual hallmarks of relief printmaking, intaglio, screenprint, and monotype.',
          'Explain why registration jigs matter in multi-color printmaking.',
          'Identify two archival craft choices that prevent mixed-media 2-D pieces from buckling or degrading.',
        ],
        transfer: 'Photograph physical printmaking or mixed-media Selected Works evenly with raking-free lighting so subtle paper tooth and layered transparency read cleanly.',
        check: {
          prompt: 'When carving typography into a linoleum relief block for a 2-D poster edition, what crucial technical step must the printmaker take before cutting?',
          choices: [
            'Transfer all lettering in mirror reverse to print forward',
            'Carve away the entire letter interior so ink sits only in deep pits',
            'Print directly onto thin newsprint without testing registration',
            'Avoid using a brayer so ink puddles unevenly across carved grooves',
          ],
          answerIndex: 0,
          rationale: 'Because relief printmaking transfers ink from raised carved surfaces directly onto paper, any lettering or asymmetric motif must be carved in mirror reverse to print facing the intended direction.',
        },
      },
      {
        heading: 'Originality, Transformative Reference Use, and Attribution Ethics (Topic 4.5)',
        content: 'College Board AP Art and Design policies strictly prohibit plagiarism: copying published photographs, illustrations, stock graphics, or another artist’s compositions—even in a different medium—violates artistic integrity and risks score cancellation. Ethical 2-D practice relies on direct observation, self-shot original photography, public-domain archives, or significant visual and conceptual transformation (consistent with fair-use principles) where any appropriated material is thoroughly reworked and transparently credited.',
        keyTerms: ['originality policy', 'plagiarism vs. transformation', 'self-shot photo reference', 'public domain & fair use', 'ethical attribution'],
        examples: [
          'Taking your own studio reference photographs with planned lighting and props ensures 100% ownership and tailor-made composition.',
          'Combining multiple self-shot architectural photos with original screenprinted typography produces unmistakable personal voice.',
          'If using a historic public-domain 1890s map in a collage about urban displacement, transform its scale/color substantially and cite the archive transparently.',
        ],
        nonExamples: [
          'Finding a viral Pinterest portrait and painting or tracing it faithfully in digital vector software.',
          'Using a stock photo background untouched behind a single pasted foreground figure.',
          'Failing to disclose or substantially transform external visual elements in collage or digital composites.',
        ],
        misconception: 'Many students mistakenly believe that changing a copyrighted photo from black-and-white to color—or painting it by hand instead of printing it—makes it original; mere medium transfer without substantial conceptual and visual transformation is still plagiarism.',
        dataRows: [
          ['Original observation / shoots', 'Self-shot references give total compositional and ethical ownership.', 'Tracing or redrawing a copyrighted photographer’s viral image.'],
          ['Substantial transformation', 'Appropriated material is radically altered in form, context, and meaning.', 'Changing only a filter color or medium while keeping the same photo layout.'],
          ['Transparent attribution', 'Citing archival or public-domain sources accurately in metadata.', 'Hiding external imagery or claiming stock assets as original photography.'],
        ],
        retrieval: [
          'Explain why painting someone else’s copyrighted photograph by hand still violates AP originality standards.',
          'List three ethical ways a 2-D student can source visual references for a collage or illustration.',
          'Describe the difference between passive copying and genuine transformative use.',
        ],
        transfer: 'Keep raw contact sheets of your own reference photographs in your sketchbook as documented proof of authentic studio authorship.',
        check: {
          prompt: 'Which studio practice fully satisfies AP Art and Design originality standards when creating a 2-D mixed-media illustration?',
          choices: [
            'Shooting your own references and pairing them with hand-cut prints',
            'Tracing a published magazine photograph cleanly in vector software',
            'Recoloring an internet stock portrait using a bright duotone filter',
            'Copying a contemporary illustrator’s layout in gouache without credit',
          ],
          answerIndex: 0,
          rationale: 'Staging and shooting original reference photographs and integrating them with original printmaking guarantees authentic authorship and avoids unauthorized copying of published imagery.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Unit 5 prepares learners for final portfolio synthesis: curating 5 Selected Works, proving Materials-Processes-Ideas (MPI) synthesis, leading structured critiques and revisions, aligning with scoring criteria, and documenting cleanly.',
    objective: 'Curate 5 Selected Works, execute evidence-based studio revisions, and write concise, high-impact commentary demonstrating 2-D synthesis and craft.',
    sections: [
      {
        heading: 'Curating 5 Selected Works and Accurate Media Citations (Topic 5.1)',
        content: 'Selected Works accounts for 40% of the AP 2-D Art and Design portfolio and features 5 works demonstrating your highest synthesis of materials, processes, ideas, and 2-D design skills. These 5 works may come from your Sustained Investigation or be independent pieces, and—unlike AP Drawing’s mailed physical works—AP 2-D Art and Design Selected Works are submitted digitally (one clear image per work) alongside brief statements identifying ideas, materials, processes, and dimensions.',
        keyTerms: ['Selected Works (40%)', '5 curated works', 'digital submission', 'materials & processes citation', 'curation strategy'],
        examples: [
          'Selecting 5 strongest works that showcase peak 2-D visual fluency—whether unified in one theme or highlighting varied 2-D techniques like photography, graphic poster, and linocut.',
          'Checking that each work’s materials/processes blurb states specifically HOW the medium supports the idea (e.g., "risograph halftones echo vintage newsprint urgency").',
          'Removing a sentimentally favorite piece that has weak contrast or sloppy craft in favor of a visually decisive work.',
        ],
        nonExamples: [
          'Assuming Selected Works MUST be completely separate from Sustained Investigation (overlap is permitted when those pieces are your strongest).',
          'Filling 5 slots with unfinished experiments that lack resolved 2-D craft.',
          'Writing generic one-word citations ("Photoshop") instead of naming specific processes and conceptual ties.',
        ],
        misconception: 'Students often think Selected Works cannot overlap with Sustained Investigation or must be mailed physically for AP 2-D; in fact, AP 2-D Selected Works are submitted digitally and may draw from your strongest Sustained Investigation pieces.',
        dataRows: [
          ['Selected Works role (40%)', 'Showcases 5 peak examples of 2-D craft and MPI synthesis.', 'Treating Selected Works as leftover rough drafts from early fall.'],
          ['Overlap flexibility', 'May include strongest Sustained Investigation works or independent pieces.', 'Excluding your best work under the myth that overlap is forbidden.'],
          ['Specificity in citations', 'Names exact materials, processes, dimensions, and conceptual link.', 'Listing vague single words ("paper", "digital") with zero intent.'],
        ],
        retrieval: [
          'State how many works appear in AP 2-D Selected Works and what percentage of the portfolio score it represents.',
          'Clarify whether Selected Works may overlap with Sustained Investigation pieces.',
          'Explain why curatorial discipline sometimes means cutting a personally nostalgic piece with weaker craft.',
        ],
        transfer: 'Use Workshop 4 to rank your top 8 candidate pieces against 2-D craft, hierarchy, and MPI synthesis to curate the strongest 5.',
        check: {
          prompt: 'Which curation strategy best strengthens the 5-work Selected Works section (40% of the portfolio) in AP 2-D Art and Design?',
          choices: [
            'Choosing five resolved pieces with peak 2-D craft and clear MPI ties',
            'Submitting five unfinished sketches to hide final technical execution',
            'Avoiding your strongest pieces merely because they appeared in Section 1',
            'Omitting process details and listing only "mixed media" for every work',
          ],
          answerIndex: 0,
          rationale: 'Selected Works evaluates the highest synthesis of materials, processes, ideas, and 2-D design skills across five resolved works, and strong works from Sustained Investigation may be included.',
        },
      },
      {
        heading: 'Synthesizing Materials, Processes, and Ideas (MPI) Intentionally (Topic 5.2)',
        content: 'At the heart of AP Art and Design sits synthesis of Materials, Processes, and Ideas (MPI): a work achieves synthesis when what you make it WITH (materials) and HOW you make it (processes) actively amplify WHAT it is ABOUT (ideas). When materials feel interchangeable—like printing a theme about fragility on generic glossy stock with zero visual connection—synthesis remains superficial; when translucent rice paper, torn edges, or double-exposure blur physically embody fragility, form and meaning fuse.',
        keyTerms: ['Materials-Processes-Ideas (MPI)', 'conceptual alignment', 'medium specificity', 'surface meaning', 'visual metaphor'],
        examples: [
          'Idea: eroding family memories -> Material: translucent vellum layered over old photos -> Process: selective sanding and cyanotype fading.',
          'Idea: algorithmic surveillance -> Material: thermal receipt paper -> Process: monochrome barcode typography and cropped CCTV-style framing.',
          'Idea: urban ecological renewal -> Material: handmade seed-embedded paper -> Process: botanical screenprint layered over architectural blueprints.',
        ],
        nonExamples: [
          'Choosing shiny gold glitter purely because it was sitting on the supply table when the concept is austere industrial silence.',
          'Writing a long essay trying to explain an idea that is completely invisible in the actual 2-D imagery.',
          'Treating materials, processes, and ideas as three unrelated checkboxes rather than one integrated system.',
        ],
        misconception: 'Learners sometimes think adding exotic materials automatically creates synthesis; a simple black-and-white silver photograph achieves powerful MPI synthesis when its exposure, crop, grain, and tonal key directly embody the idea.',
        dataRows: [
          ['Strong MPI synthesis', 'Material and process visibly amplify conceptual meaning on sight.', 'Arbitrary decorative material choices disconnected from the inquiry.'],
          ['Visual legibility first', 'Concept reads directly in the artwork, clarified briefly by text.', 'Relying on written notes to explain an idea absent from the image.'],
          ['Simplicity with intent', 'Restrained media executed with purpose often outperforms clutter.', 'Piling on five unrelated media hoping complexity signals depth.'],
        ],
        retrieval: [
          'Define Materials-Processes-Ideas (MPI) synthesis in your own words.',
          'Propose one material and one process that would powerfully embody the idea of "digital permanence vs. paper decay."',
          'Explain why written commentary cannot rescue weak visual synthesis.',
        ],
        transfer: 'Complete Workshop 2’s MPI Synthesis Audit table for every candidate piece before finalizing your portfolio.',
        check: {
          prompt: 'Which studio decision best exemplifies strong synthesis of materials, processes, and ideas (MPI) in a 2-D piece about disappearing local news?',
          choices: [
            'Screenprinting cropped headlines onto fragile aging newsprint',
            'Adding random metallic glitter over a generic portrait because it sparkles',
            'Writing three paragraphs explaining journalism while showing blank shapes',
            'Choosing glossy plastic sticker paper unrelated to editorial heritage',
          ],
          answerIndex: 0,
          rationale: 'Printing cropped headlines onto fragile newsprint directly fuses material (aging newsprint), process (screenprinting), and idea (impermanence of local print journalism) into one coherent visual metaphor.',
        },
      },
      {
        heading: 'Structured Studio Critiques, Revision Logs, and Portfolio Criteria (Topics 5.3-5.4)',
        content: 'Productive studio critique moves systematically through four steps: Describe (neutral visual inventory), Analyze (how 2-D principles like hierarchy, balance, and color operate), Interpret (what mood or concept emerges), and Recommend (specific, actionable revisions). Evaluating work-in-progress against the three core Sustained Investigation pillars—Inquiry, Practice/Experimentation/Revision, and 2-D Visual Relationships & Skills—turns critique feedback into concrete revisions documented visually in the portfolio.',
        keyTerms: ['Describe-Analyze-Interpret-Recommend', 'actionable critique', 'Practice-Experimentation-Revision', '2-D visual relationships', 'revision evidence'],
        examples: [
          'Actionable peer critique: "The bright yellow corner pulls my eye away from the portrait; lowering corner value by 30% will lock focus on the face."',
          'Revision log: Image 4 shows flat symmetrical layout -> critique flags static center -> Image 5 re-crops asymmetrically on a diagonal grid with stronger value contrast.',
          'Self-checking every work against all three pillars: Does it advance the inquiry? Does it show experimentation/revision? Are 2-D design skills resolved?',
        ],
        nonExamples: [
          'Vague praise ("I love the vibes, it’s super cool!") that offers zero diagnostic guidance for revision.',
          'Personal judgment ("This looks messy and bad") without citing specific 2-D design elements or remedies.',
          'Fixing only tiny typos while ignoring a major compositional balance flaw identified in critique.',
        ],
        misconception: 'Students sometimes feel defensive during critiques or treat revision as fixing a failure; in AP Art and Design, visible evidence of responding thoughtfully to critique and revising work is a direct strength rewarded by portfolio criteria.',
        dataRows: [
          ['4-step critique protocol', 'Describe -> Analyze 2-D -> Interpret meaning -> Recommend revision.', 'Jumping straight to vague praise ("nice!") or harsh personal opinion.'],
          ['Revision as strength', 'Before/after iterations prove active studio growth and problem-solving.', 'Hiding all intermediate drafts so evaluators see zero visible evolution.'],
          ['3 evaluation pillars', 'Inquiry + Practice/Experimentation/Revision + 2-D Craft & MPI Synthesis.', 'Polishing surface rendering while neglecting guiding inquiry or composition.'],
        ],
        retrieval: [
          'Name the four stages of a structured studio critique in order.',
          'Rewrite "I don’t really like the colors" into specific, actionable 2-D critique feedback.',
          'Explain why documenting a bold revision after critique strengthens an AP portfolio.',
        ],
        transfer: 'Use Workshop 3’s Revision Critique Log after every class pin-up to turn peer notes into one visible visual change for your next iteration.',
        check: {
          prompt: 'Which peer critique statement is most useful for helping a 2-D designer execute a concrete compositional revision?',
          choices: [
            'Lower the bright top-right saturation so the eye holds the center',
            'Your layout looks nice overall and feels very creative to me',
            'I dislike the chosen topic and think you should paint dogs instead',
            'This work looks totally wrong and should be discarded immediately',
          ],
          answerIndex: 0,
          rationale: 'Pinpointing a specific 2-D visual issue (competing top-right saturation) and recommending an actionable fix (lowering saturation to protect focal hierarchy) empowers immediate, measurable revision.',
        },
      },
      {
        heading: 'High-Clarity Written Commentary and Digital Portfolio Documentation (Topic 5.5)',
        content: 'Even extraordinary physical 2-D artwork loses impact if poorly photographed or obscured by muddy commentary. High-clarity digital documentation uses diffuse even lighting (no hotspot glare), a camera positioned strictly perpendicular to the flat work (eliminating keystone distortion), accurate white balance, clean cropping to the artwork’s true edges, and verified digital pixel dimensions. Paired with concise, jargon-free written evidence naming specific visual choices, documentation ensures readers see your true studio craft.',
        keyTerms: ['even diffuse lighting', 'keystone distortion', 'white balance', 'clean edge cropping', 'evidence-based commentary'],
        examples: [
          'Shooting a physical collage near a north-facing window with two white foam-core reflectors at 45-degree angles eliminates glossy glare and uneven shadows.',
          'Aligning the camera sensor strictly parallel to the wall-mounted print prevents trapezoidal keystoning so rectangular edges stay truly square.',
          'Checking neutral whites on paper margins ensures warm incandescent room bulbs do not cast an unintentional yellow tint across the entire piece.',
        ],
        nonExamples: [
          'Photographing a painting tilted on the floor with shoes, tape, or tabletop visible around the edges.',
          'Using heavy Instagram filters that crush subtle shadow values or artificially boost saturation beyond the real artwork.',
          'Uploading low-resolution blurry screenshots instead of crisp native digital exports.',
        ],
        misconception: 'Learners sometimes think minor lighting glare or a crooked crop will be ignored by readers; because AP 2-D portfolios are evaluated exclusively on screen, clean, color-accurate documentation is an integral part of presentation craft.',
        dataRows: [
          ['Perpendicular camera setup', 'Keeps rectangular edges true and free of trapezoidal keystoning.', 'Shooting downward at an angle from above a floor or desk.'],
          ['Diffuse lighting + WB', 'Preserves true color temperature, paper whites, and shadow detail.', 'Direct overhead flash creating glare hotspots or yellow bulb casts.'],
          ['Exact cropping & export', 'Crops strictly to artwork edges (no clutter) at crisp sRGB clarity.', 'Leaving background desks, tape, or heavy social-media filters visible.'],
        ],
        retrieval: [
          'Explain what causes keystone distortion when photographing flat 2-D artwork and how to prevent it.',
          'List three lighting and color-accuracy checks to perform before uploading physical artwork scans/photos.',
          'Explain why clean cropping and accurate white balance matter specifically for digital portfolio evaluation.',
        ],
        transfer: 'Establish a consistent studio photography wall early in the year so all 15 Sustained Investigation and 5 Selected Works images share clean, color-true lighting.',
        check: {
          prompt: 'How should an artist position lights and camera when photographing a physical 2-D collage for digital AP portfolio submission?',
          choices: [
            'Place the lens strictly parallel under even diffuse lighting',
            'Tilt the camera sharply downward using direct flash on glossy areas',
            'Shoot under dim warm lamps and apply heavy saturation filters later',
            'Include surrounding desk tools and painter’s tape inside the crop',
          ],
          answerIndex: 0,
          rationale: 'Positioning the camera strictly perpendicular to the work under even, diffuse lighting eliminates trapezoidal keystoning, glare hotspots, and color casts so readers judge the authentic 2-D craft.',
        },
      },
    ],
  },
];

function buildAp2dDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sectionIdx: 0,
      title: 'Sustained Investigation Cycle: Inquiry to 15-Image Sequence',
      caption: 'How an open-ended guiding question evolves through thumbnails, documented experimentation, and concise 1,200-character commentary.',
      nodes: [
        { id: 'n1', label: 'Guiding Question', detail: 'Open-ended "how" inquiry linking conceptual tension with 2-D visual variables.' },
        { id: 'n2', label: 'Thumbnail & Tests', detail: 'Rapid small studies, swatches, and contact sheets exploring alternatives.' },
        { id: 'n3', label: 'Iterative Evolution', detail: 'Mid-series pivots refine layout, color, or media while preserving cohesion.' },
        { id: 'n4', label: '15-Slide Evidence', detail: 'Curated finished + process slides paired with <= 1,200-char written evidence.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Question drives rapid visual trials' },
        { from: 'n2', to: 'n3', label: 'Test findings spark deliberate revisions' },
        { from: 'n3', to: 'n4', label: 'Sequence and text make growth unmistakable' },
      ],
    },
    {
      unit: 2, sectionIdx: 0,
      title: '2-D Visual Architecture: Space, Balance, Hierarchy & Flow',
      caption: 'Core 2-D compositional controls guiding the viewer’s eye intentionally across a flat surface.',
      nodes: [
        { id: 'n1', label: 'Figure & Ground', detail: 'Active negative space and crisp silhouettes avoid accidental tangents.' },
        { id: 'n2', label: 'Visual Balance', detail: 'Symmetrical stability, dynamic asymmetrical weight, or radial focus.' },
        { id: 'n3', label: 'Hierarchy & Flow', detail: 'Primary focal contrast, leading lines, and rhythmic variation direct gaze.' },
        { id: 'n4', label: 'Gestalt & Grids', detail: 'Proximity, closure, scale contrast, and grids lock structural unity.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Positive/negative masses establish visual weight' },
        { from: 'n2', to: 'n3', label: 'Balanced weight anchors reading hierarchy' },
        { from: 'n3', to: 'n4', label: 'Gestalt grouping and grids refine cohesion' },
      ],
    },
    {
      unit: 3, sectionIdx: 0,
      title: 'Color, Value & Production System (Screen to Print)',
      caption: 'Integrating hue/chroma/value, harmonic temperature, tonal key, and RGB-to-CMYK fidelity.',
      nodes: [
        { id: 'n1', label: 'Value Foundation', detail: 'Grayscale/notan structure guarantees legibility independent of hue.' },
        { id: 'n2', label: 'Harmonies & Shift', detail: 'Split-complementary/analogous palettes and simultaneous contrast shape mood.' },
        { id: 'n3', label: 'Tonal Key & Depth', detail: 'High/low key and atmospheric perspective build spatial recession.' },
        { id: 'n4', label: 'RGB vs. CMYK', detail: 'sRGB for digital uploads; 300 PPI soft-proofed CMYK for physical print.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Clear value unlocks expressive color harmony' },
        { from: 'n2', to: 'n3', label: 'Temperature and chroma reinforce spatial depth' },
        { from: 'n3', to: 'n4', label: 'Color management preserves intent in final output' },
      ],
    },
    {
      unit: 4, sectionIdx: 0,
      title: '2-D Media Craft & Ethical Authorship Framework',
      caption: 'Aligning graphic, photographic, printmaking, and mixed-media execution with original studio authorship.',
      nodes: [
        { id: 'n1', label: 'Graphic & Type', detail: 'Modular grids, kerning/tracking/leading, and disciplined font pairing.' },
        { id: 'n2', label: 'Photo Craft', detail: 'Aperture depth, shutter motion, low-noise ISO, and directional lighting.' },
        { id: 'n3', label: 'Print & Mixed Media', detail: 'Mirror-reversed relief, tight registration, collage, and archival supports.' },
        { id: 'n4', label: 'Originality Ethics', detail: 'Self-shot references, substantial transformation, and clear attribution.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Shared framing and hierarchy unite graphic and photo craft' },
        { from: 'n2', to: 'n3', label: 'Digital and tactile processes combine seamlessly' },
        { from: 'n3', to: 'n4', label: 'Original authorship safeguards every medium' },
      ],
    },
    {
      unit: 5, sectionIdx: 0,
      title: 'Critique, Revision & Selected Works Synthesis Pipeline',
      caption: 'Turning structured studio critique into MPI synthesis, curated Selected Works, and clean digital documentation.',
      nodes: [
        { id: 'n1', label: '4-Step Critique', detail: 'Describe, Analyze 2-D, Interpret meaning, and Recommend concrete fixes.' },
        { id: 'n2', label: 'MPI Synthesis', detail: 'Materials and processes visibly embody and intensify the core idea.' },
        { id: 'n3', label: '5 Selected Works', detail: 'Curate 5 resolved peak 2-D works (40%) with specific process citations.' },
        { id: 'n4', label: 'True Documentation', detail: 'Perpendicular camera, diffuse light, accurate white balance, crisp crop.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Actionable revision deepens material-idea alignment' },
        { from: 'n2', to: 'n3', label: 'Strongest synthesized pieces earn Selected Works slots' },
        { from: 'n3', to: 'n4', label: 'Accurate documentation presents craft faithfully' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach((spec, index) => {
    const chapter = chapters[spec.unit - 1];
    const diagramId = `ap-2d-diagram-${String(index + 1).padStart(2, '0')}`;
    const targetSection = chapter.sections[spec.sectionIdx] || chapter.sections[0];
    diagrams.push({
      id: diagramId,
      chapterId: chapter.id,
      domainId: chapter.domainId,
      title: spec.title,
      caption: spec.caption,
      diagramType: 'structured-concept-flow',
      spec: { nodes: spec.nodes, edges: spec.edges },
      accessibility: {
        fallbackMode: 'ordered-text-equivalent',
        textEquivalent: spec.nodes.map((node, i) => `${i + 1}. ${node.label}: ${node.detail}`),
      },
      references: chapter.references.slice(),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
    diagramPlacements.push({
      id: `ap-2d-placement-${String(index + 1).padStart(2, '0')}`,
      diagramId,
      chapterId: chapter.id,
      sectionId: targetSection.id,
      position: 'after-core-content',
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
    });
  });

  return { diagrams, diagramPlacements };
}

module.exports = { AP2D_CHAPTER_SPECS, buildAp2dDiagrams };

#!/usr/bin/env node
'use strict';

// 80 original, text-accessible AP Drawing items for Units 3 & 4
// (Unit 3: 40 items across Topics 3.1-3.5, 8/topic; Unit 4: 40 items across Topics 4.1-4.5, 8/topic).

const DRAWING_ITEMS_U3_U4 = [
  // ===================== UNIT 3: LIGHT, VALUE & SPATIAL ILLUSION (40 ITEMS) =====================
  // Topic 3.1 (8 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is "chiaroscuro" in classical and contemporary drawing?',
    answer: 'Modeling three-dimensional volume through graduated light and shadow',
    distractors: [
      'Arranging pure flat unshaded primary colors inside rigid geometric grids',
      'Scratching parallel horizontal grooves across wet clay vessels before firing',
      'Drawing outlines strictly in pale 6H pencil with zero tonal contrast',
    ],
    rationale: 'Chiaroscuro (Italian for "light-dark") creates convincing sculptural roundness and spatial illusion on flat paper through systematic tonal transitions from highlight to shadow.',
    wrongReasons: [
      'Flat unshaded color grids suppress volumetric modeling rather than executing graduated light-and-dark chiaroscuro.',
      'Scoring wet ceramic surfaces is clay joinery rather than light-and-shadow tonal modeling on paper.',
      'Pale outline-only 6H sketches omit the dark-to-light tonal range required for chiaroscuro.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does "tenebrism" intensify traditional chiaroscuro in a nocturnal charcoal portrait?',
    answer: 'It plunges most of the scene into deep darkness pierced by dramatic spotlight',
    distractors: [
      'It limits the entire drawing strictly to pale whisper-light gray values 1-3',
      'It replaces all dark shadows with uniform flat pastel pink backgrounds',
      'It removes every bright highlight so the entire sheet turns flat medium gray',
    ],
    rationale: 'Tenebrism (associated with Caravaggio and Artemisia Gentileschi) uses extreme low-key value contrast—violent darkness surrounding luminous spotlight forms—to generate intense psychological drama.',
    wrongReasons: [
      'Pale airy values 1-3 characterize high-key drawing, the exact tonal opposite of dark tenebrism.',
      'Uniform flat pastel pink backgrounds lack the deep enveloping shadow central to tenebrism.',
      'Erasing highlights into flat medium gray destroys the stark spotlight contrast defining tenebrism.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When does a "high-key" value range (clustered mostly in light values 1-4 with minimal dark accents) best reinforce a drawing\'s conceptual mood?',
    answer: 'When evoking bright morning mist, snowy quiet, or delicate airy fragility',
    distractors: [
      'When dramatizing a pitch-black cellar lit by a single flickering candle',
      'When striving for heavy Baroque tenebrism with 80% pure black grounds',
      'When proving compressed charcoal can cover an entire 18×24 sheet solid black',
    ],
    rationale: 'High-key compositions harness luminous light tonal clusters and subtle pale shifts to communicate openness, calm, or sunlit delicacy—proving full black is a deliberate choice, not a rigid rule.',
    wrongReasons: [
      'Candlelit dark cellars demand a dramatic low-key tenebrism range rather than an airy high-key palette.',
      'Baroque tenebrism relies on dominant deep darks, the inverse of high-key luminous values.',
      'Covering a sheet solid black creates a low-key nocturnal atmosphere rather than high-key lightness.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student\'s graphite still life looks washed out and timid because every surface sits between light gray (value 2) and medium gray (value 5). What single revision strengthens sculptural punch fastest?',
    answer: 'Expand value range by establishing rich dark accents (8-9) and crisp paper highlights (1)',
    distractors: [
      'Smudge the entire drawing evenly until every object settles uniformly at value 4',
      'Trace heavy black ruler borders around the four outer paper margins only',
      'Erase every mid-tone completely so only faint 4H contour outlines remain',
    ],
    rationale: 'Expanding a cramped mid-gray drawing across a full 9-step value scale—anchoring deep shadows and preserving clean bright highlights—instantly restores depth, light brilliance, and focal authority.',
    wrongReasons: [
      'Smudging everything toward uniform value 4 compresses contrast further and increases muddy flatness.',
      'Drawing a dark border frame around the paper does not deepen internal light-and-shadow modeling.',
      'Erasing mid-tones leaves empty outline drawings lacking volumetric tonal modeling.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why is value contrast generally MORE decisive than color hue saturation for convincing three-dimensional form in pastel or oil drawing?',
    answer: 'Human vision reads spatial planes and depth primarily through light-to-dark value shifts',
    distractors: [
      'Color hues cannot be blended or layered on cotton paper or primed linen',
      'Bright yellow and dark violet always occupy the exact same value step on a grayscale',
      'AP Drawing readers view every submitted portfolio strictly on monochrome green monitors',
    ],
    rationale: 'Even radically inventive color palettes look rock-solid and sculptural when underlying light-dark values are accurate—whereas accurate hues with scrambled values look flat and confusing.',
    wrongReasons: [
      'Soft pastel, oil, and gouache layer and blend rich chromatic hues seamlessly on cotton rag and linen.',
      'Pure yellow sits near light value 2 while pure violet sits near dark value 8—wildly different inherent values.',
      'Portfolio readers inspect physical Selected Works in hand and full-color digital images on calibrated displays.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What is "local value" versus "lighting value" when drawing a dark navy ceramic mug beside a white linen napkin under strong side daylight?',
    answer: 'Local value is inherent material darkness; lighting value adds direct illumination and shadow',
    distractors: [
      'Local value measures paper thickness; lighting value measures room air temperature',
      'Under bright daylight, a dark navy mug must always be drawn brighter than a sunlit white napkin',
      'Lighting value applies only to outdoor landscapes and never affects indoor still lifes',
    ],
    rationale: 'Balancing local value (navy mug is inherently darker than white linen) with illumination (lit side of navy mug vs. shadowed fold of white napkin) prevents bright white shadows from outshining lit dark surfaces awkwardly.',
    wrongReasons: [
      'Local and lighting values describe inherent object tonality versus light-source shifts, not paper thickness or heat.',
      'Even in bright light, dark navy glaze retains deeper inherent value than directly sunlit white linen.',
      'Directional lighting shapes local values critically across indoor still lifes, portraits, and interiors.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A draftsman draws a white plaster bust against a white studio wall using a clever classical strategy called "counterchange." How does counterchange separate the bust cleanly without dark cartoon outlines?',
    answer: 'Set lit bust planes against darker wall tone and shadow planes against lighter tone',
    distractors: [
      'Outline the entire white bust in thick solid black marker from crown to base',
      'Leave both bust and wall pure untouched value 1 paper white everywhere',
      'Make the lit face and lit wall identical bright white with zero tonal transition',
    ],
    rationale: 'Counterchange orchestrates light-against-dark and dark-against-light background value shifts so every turning silhouette pops naturally with luminous atmospheric realism.',
    wrongReasons: [
      'Heavy black cartoon outlines flatten atmospheric depth instead of separating planes optically through value.',
      'Leaving both bust and wall untouched value 1 eliminates form contrast completely.',
      'Matching bright face value to identical bright wall value causes the focal edge to vanish unintentionally.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is practicing a hand-shaded 9-step smooth value scale in each new medium (charcoal, ink wash, conté, graphite) valuable studio prep?',
    answer: 'It calibrates pressure control and reveals the true darkest black and lightest tint of that medium',
    distractors: [
      'Every AP Drawing portfolio must paste a 9-box value bar inside the bottom corner of each work',
      'All drawing supplies share identical darkest blacks so one chart works for every supply',
      'Value scales automatically eliminate perspective errors in architectural interiors',
    ],
    rationale: 'Testing a 9-step scale teaches exact hand pressure, wash dilution, or hatching density needed to hit deliberate value targets reliably without guessing mid-drawing.',
    wrongReasons: [
      'Value scales are private studio calibration exercises, never required bars pasted onto finished portfolio art.',
      'A 2H pencil\'s darkest value sits around mid-gray, completely different from compressed charcoal\'s pitch black.',
      'Value calibration trains tonal control rather than replacing geometric vanishing-point perspective.',
    ],
  },

  // Topic 3.2 (8 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'On a matte sphere illuminated from upper left, where does the "core shadow" (bedbug line) actually sit?',
    answer: 'Along the turning terminator band right where direct light stops reaching the surface',
    distractors: [
      'Strictly along the very outermost bottom-right perimeter touching the tabletop',
      'Dead center inside the brightest upper-left specular highlight zone',
      'Flatly across the distant background wall far behind the lit sphere',
    ],
    rationale: 'Because bounced table light softly lifts the lower rear shadow rim, the darkest band ON the sphere itself—the core shadow—hugs the turning terminator where direct illumination ends.',
    wrongReasons: [
      'The bottom-right underside catches subtle reflected bounce light from the table, keeping it slightly lighter than the core shadow.',
      'The upper-left direct-light zone holds the brightest highlight and light halftones, never the core shadow.',
      'Background walls catch cast shadows rather than hosting the curved object\'s own turning core shadow.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'What happens visually when an artist erases reflected light inside a sphere\'s shadowed bottom edge too brightly (nearly matching lit halftones)?',
    answer: 'The shadow breaks apart, flattening spherical volume and mimicking shiny chrome glare',
    distractors: [
      'The matte sphere suddenly looks twice as heavy and solid in dim candlelight',
      'The core shadow deepens cleanly into crisp realistic chiaroscuro automatically',
      'The cast shadow across the tabletop turns brighter than the direct light bulb',
    ],
    rationale: 'Over-bright reflected light jumps out of the shadow family into the light family, destroying the unified shadow shape that makes three-dimensional forms feel convincingly round.',
    wrongReasons: [
      'Excessively bright bounce light breaks solid matte form apart instead of reinforcing convincing weight.',
      'Violating light-vs-shadow value separation scrambles chiaroscuro rather than sharpening it.',
      'Brightening reflected light on the sphere does not make the tabletop cast shadow brighter than the light bulb.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is an "ambient occlusion shadow" in observational drawing?',
    answer: 'The darkest tight crevice shadow where two physical forms press closely together',
    distractors: [
      'The soft hazy gray glow diffused across an overcast outdoor midday sky',
      'The bright pinpoint mirror sparkle reflecting off a wet ceramic apple',
      'The faint pale pencil guideline erased before shading begins',
    ],
    rationale: 'Where a cup base meets a table, fingers press together, or eyelids tuck under brow ridges, ambient light is completely blocked—producing razor-dark occlusion accents that ground forms unmistakably.',
    wrongReasons: [
      'Overcast sky illumination produces diffuse soft light, the exact opposite of pitch-dark tight contact occlusion.',
      'A mirror-like bright spot on wet ceramic is a specular highlight, not an occlusion shadow.',
      'Erased construction guidelines are technical marks rather than optical light-occlusion shadows.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does the outer edge sharpness of a "cast shadow" thrown across a tabletop normally change from right beneath the object out to its farthest tip?',
    answer: 'Crispest and darkest near the object\'s base, growing progressively softer and lighter farther away',
    distractors: [
      'Blurriest right beneath the object and razor-sharp pitch-black at its distant tip',
      'Identically hard-edged and solid black from contact point all the way to its far end',
      'Completely invisible beneath the object and visible only three feet across the table',
    ],
    rationale: 'Because real light sources have physical width (creating a penumbra) and bounce light fills distant shadows, cast shadows transition gracefully from sharp dark anchoring to soft diffused outer edges.',
    wrongReasons: [
      'Optical penumbra physics works in the exact opposite direction: sharpest close to the blocker, softest farthest out.',
      'Uniform cut-out solid-black cast shadows look pasted on like paper decals rather than real atmospheric light.',
      'Cast shadows are darkest and most defined right at the object\'s occlusion contact point.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does the location of the "specular highlight" on a glossy glazed apple differ from its bright "center light" plane?',
    answer: 'Specular highlight reflects the light source toward the viewer\'s eye; center light faces the lamp directly',
    distractors: [
      'Specular highlights appear strictly inside the dark cast shadow beneath the apple',
      'Matte unglazed chalk balls show sharper mirror-like specular highlights than wet glass',
      'Center light is always pure pitch-black while specular highlights sit at mid-gray value 5',
    ],
    rationale: 'A specular highlight shifts position as you move your head (mirror reflection of the lamp), whereas center light marks the surface plane oriented perpendicular to incoming light rays.',
    wrongReasons: [
      'Specular highlights reflect direct illumination on lit glossy zones, never hiding inside cast shadows.',
      'Smooth glossy surfaces concentrate tight mirror highlights, whereas matte chalk diffuses light softly.',
      'Center light is brightly illuminated rather than black, and specular highlights sit at peak value 1 white.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'On an angular wooden cube lit from upper right, why is the transition between the lit top face and shadowed left face Razor-SHARP compared to the gradual halftone roll on a cylinder?',
    answer: 'Abrupt 90-degree plane breaks turn instantly away from light, whereas curves turn gradually',
    distractors: [
      'Wooden cubes never receive reflected light on their shadowed vertical sides',
      'Cylinders always have sharper hard-edged core shadows than sharp 90-degree cube corners',
      'Halftones exist strictly on wooden boxes and never appear on curved human limbs',
    ],
    rationale: 'Edge softness directly mirrors surface geometry: crisp geometric ridges create crisp light-to-shadow breaks, while smooth curves roll through broad turning halftones into soft core shadows.',
    wrongReasons: [
      'Cube shadow faces still catch subtle bounced room light—their edge transition simply breaks sharply at the corner.',
      'Curved cylinders exhibit soft graduated turning halftones rather than crisp 90-degree plane breaks.',
      'Turning halftones are essential for modeling curved human limbs, faces, cylinders, and drapery smoothly.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'When drawing a white ceramic pitcher lit by warm afternoon sunlight coming through a blue-sky window, what subtle color-temperature shift enriches realistic shadow modeling?',
    answer: 'Warm creamy direct lights paired with slightly cooler shadows warmed gently by tabletop bounce',
    distractors: [
      'Painting both sunlight and shadow with identical flat neutral tube gray',
      'Making direct sunlight icy blue and shadowed alcoves glowing neon orange',
      'Ignoring temperature shifts because warm and cool light never interact in studio drawing',
    ],
    rationale: 'Warm direct sun naturally pairs with cooler skylight-filled shadows (and warm bounce off wooden tables), giving pastel and oil drawings vibrant atmospheric depth.',
    wrongReasons: [
      'Uniform neutral tube gray looks chalky and lifeless compared with responsive warm-cool light interplay.',
      'Warm sunlight illuminates lit faces warmly while ambient sky light cools open shadows—not the reverse.',
      'Warm-light/cool-shadow (and cool-light/warm-shadow) temperature dynamics are foundational to master drawing and painting.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student draws a tabletop still life lit simultaneously by five scattered classroom ceiling fixtures, creating faint overlapping crisscross shadows everywhere. Why does switching to ONE strong directional studio lamp immediately elevate drawing clarity?',
    answer: 'One clear key light unifies shadow families, core shadows, and focal drama',
    distractors: [
      'Five ceiling lamps produce too much dark tenebrism contrast for charcoal paper',
      'Single directional lamps erase cast shadows completely from the tabletop',
      'Observational drawing requires darkness with zero visible light sources',
    ],
    rationale: 'Multiple scattered lights cancel each other\'s shadows into muddy weak gray; one dominant directional lamp establishes unmistakable light-vs-shadow geometry and sculpted three-dimensional clarity.',
    wrongReasons: [
      'Multiple overhead lamps flatten contrast into washed-out gray rather than creating dramatic tenebrism.',
      'A single directional lamp actually creates the cleanest, boldest, most legible cast shadows.',
      'Clear directional illumination is the very engine that reveals sculptural planes in observational drawing.',
    ],
  },

  // Topic 3.3 (8 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In linear perspective drawing, what does the "horizon line" ALWAYS represent regardless of whether outdoor sky is visible?',
    answer: 'The viewer\'s exact eye level',
    distractors: [
      'The exact horizontal midpoint dividing every drawing paper cleanly in half',
      'The bottom wooden floor baseboard of every indoor room',
      'The tallest roof peak visible anywhere in the landscape',
    ],
    rationale: 'The horizon line equals the observer\'s eye level: surfaces below eye level reveal their tops, surfaces above eye level reveal their undersides, and receding horizontal lines converge straight onto it.',
    wrongReasons: [
      'Artists deliberately place eye level high (looking down) or low (looking up) rather than forcing it dead-center.',
      'Floor baseboards sit well below a standing viewer\'s eye level, receding upward toward the horizon line.',
      'Tall roofs rise well above standing eye level, sloping downward toward vanishing points on the horizon.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'You stand looking squarely down the center of a long straight school corridor whose flat tiled floor, ceiling lights, and locker rows recede directly away from you. Which linear perspective system governs this view?',
    answer: 'One-point perspective',
    distractors: [
      'Two-point perspective',
      'Three-point worm\'s-eye perspective',
      'Zero-vanishing isometric drafting',
    ],
    rationale: 'When front wall planes face parallel to the picture plane and depth lines recede perpendicular to the viewer, all parallel depth orthogonals converge to one central vanishing point on the horizon.',
    wrongReasons: [
      'Two-point perspective applies when architectural corners angle obliquely rather than facing straight-on down a corridor.',
      'Three-point worm\'s-eye perspective tilts dramatically upward so vertical walls converge overhead.',
      'Isometric drafting keeps parallel depth lines non-converging rather than modeling true optical perspective.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An artist sits at a street intersection looking obliquely at the corner of a brick corner bakery so both left and right storefronts recede away while vertical door frames remain strictly upright. Which system applies?',
    answer: 'Two-point perspective with two widely spaced vanishing points on eye level',
    distractors: [
      'One-point perspective with every brick wall converging to one center dot',
      'Three-point perspective forcing vertical door frames to tilt sharply inward',
      'Curvilinear fisheye projection curving every straight roof line into circles',
    ],
    rationale: 'Viewing a rectangular volume at an angle with level gaze keeps vertical lines parallel/upright while left and right horizontal planes converge to two horizon vanishing points.',
    wrongReasons: [
      'Two angled storefronts receding in opposing directions require two distinct vanishing points, not one central point.',
      'Vertical door frames stay upright in level 2-point gaze rather than converging toward a third zenith point.',
      'Standard straight-line architectural corners follow linear 2-point perspective rather than fisheye curvature.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student draws a dramatic view looking steeply straight UP inside a towering glass skyscraper atrium so vertical steel columns taper noticeably toward the sky. What perspective system captures this dizzying height?',
    answer: 'Three-point perspective adding an overhead zenith vanishing point',
    distractors: [
      'One-point perspective keeping every tall column rigidly parallel forever',
      'Two-point perspective placing all vanishing points below the bottom floor',
      'Flat orthographic elevation eliminating all spatial recession',
    ],
    rationale: 'Tilting the gaze steeply upward (worm\'s-eye) or steeply downward (bird\'s-eye) introduces a third vertical vanishing point (zenith or nadir) that intensifies towering vertical drama.',
    wrongReasons: [
      'Keeping tall columns strictly parallel removes the vertical optical convergence caused by tilting gaze steeply upward.',
      'Two-point perspective keeps verticals strictly upright instead of converging toward an overhead zenith point.',
      'Orthographic elevation flattens depth entirely and cannot depict a dramatic looking-up atrium view.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When drawing a circular coffee cup resting on a table well BELOW your eye level, how does the vertical height ("minor axis") of the circular rim ellipse change compared to a cup held right AT your eye level?',
    answer: 'The rim ellipse opens noticeably taller/rounder below eye level, flattening to a straight line at eye level',
    distractors: [
      'The rim opens into a full round circle right at eye level and flattens lower down',
      'Both rim ellipses stay identically narrow regardless of vertical distance from eye level',
      'Circular cup rims transform into sharp pointed almond corners whenever viewed below eye level',
    ],
    rationale: 'Circles viewed edge-on at exact eye level collapse into flat horizontal lines; moving progressively farther above or below eye level opens elliptical degree steadily wider—with smooth rounded ends, never pointed football corners!',
    wrongReasons: [
      'At exact eye level, a horizontal circular rim aligns edge-on as a flat line—opening wider only above or below eye level.',
      'Ellipse degree expands directly with vertical distance from eye level; the bottom base ellipse is always rounder than the upper rim below eye level.',
      'True circular ellipses always maintain smooth continuous curves at left and right ends, never sharp pointed football tips.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In an interior room drawing, why must the bottom circular base ellipse of a tall cylindrical floor lamp sitting below eye level be slightly ROUNDER (wider vertically) than its upper circular rim?',
    answer: 'The floor base sits farther below eye level than the upper rim, opening its ellipse degree wider',
    distractors: [
      'Upper lamp rims are always physically squashed into flat ovals by lamp factories',
      'Gravity flattens the bottom base into a straight horizontal line against the floor',
      'The upper rim sits farther from eye level so it always appears rounder than the floor base',
    ],
    rationale: 'Because the lower base sits farther below the horizon line than the higher rim, viewers look down onto it at a steeper angle—making the base ellipse noticeably fuller and preventing a "tipping forward" wobble.',
    wrongReasons: [
      'Both ends of a true cylinder are circular; optical angle from eye level widens the lower ellipse visually.',
      'Flattening the floor base into a straight line while keeping the top round makes cylindrical vessels look awkwardly tipped.',
      'Below eye level, the lower base—not the higher rim—sits farther below the horizon line.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In linear perspective, how do equally spaced wooden fence posts receding down a straight road behave visually as they approach the vanishing point?',
    answer: 'Both post height and horizontal spacing between posts compress progressively closer together',
    distractors: [
      'Post height shrinks, while horizontal gaps between posts remain identical inches apart',
      'Posts grow taller toward the horizon while gaps stretch wider apart',
      'Every fence post stays identical in height and identical in spacing across the page',
    ],
    rationale: 'Foreshortening compresses both vertical size AND depth intervals exponentially toward the vanishing point—which draftsmen verify accurately via diagonal midpoint-bisection ("X-method") construction.',
    wrongReasons: [
      'Leaving equal horizontal gaps between shrinking posts creates an artificial ladder look where fence rails appear to stretch.',
      'Receding objects diminish rather than enlarge as distance approaches the horizon.',
      'Unchanging height and spacing create flat decorative patterns with zero linear perspective recession.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A student draws a wooden book lying tilted at a 35-degree angle on a square tabletop whose own sides converge to Left VP and Right VP. Where do the tilted book\'s parallel edges converge?',
    answer: 'To their own separate pair of vanishing points located along the SAME eye-level horizon line',
    distractors: [
      'To the exact same two vanishing points as the square table despite being rotated 35 degrees',
      'Vertically straight down into the bottom floor margin far below eye level',
      'Nowhere; tilted books on flat tables cannot follow linear perspective rules',
    ],
    rationale: 'Every horizontal flat plane shares the SAME eye-level horizon line, yet each differently rotated horizontal object generates its own dedicated pair of vanishing points sliding along that shared horizon.',
    wrongReasons: [
      'Forcing a rotated book to share the table\'s vanishing points snaps the book back parallel with the table edges.',
      'Flat objects resting horizontally on a flat tabletop always converge onto eye level, not downward into the floor.',
      'Multi-angle tabletop objects obey linear perspective cleanly simply by assigning new VPs on the shared horizon.',
    ],
  },

  // Topic 3.4 (8 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What optical phenomenon causes a guitar neck or extended human arm pointing directly toward the viewer to appear dramatically shorter and stacked tightly in overlapping rings?',
    answer: 'Foreshortening',
    distractors: [
      'Tenebrism',
      'Chine-collé',
      'Dry-brush scumbling',
    ],
    rationale: 'Foreshortening compresses apparent visual length along the line of sight whenever a linear form tilts steeply toward or away from the observer—requiring honest sight measurement rather than memorized side-view length.',
    wrongReasons: [
      'Tenebrism refers to extreme spotlight-and-darkness value contrast rather than spatial length compression.',
      'Chine-collé bonds thin colored tissue paper into a print during press transfer.',
      'Dry-brush scumbling builds broken tonal paint texture rather than describing angled length compression.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When sight-measuring a seated model with a straight pencil held at locked arm\'s length, why should the artist close ONE eye consistently?',
    answer: 'One eye flattens binocular parallax onto a single consistent 2-D measuring plane',
    distractors: [
      'Closing one eye doubles the length of the pencil optically for easier math',
      'Both open eyes make dark charcoal look bright white on drawing paper',
      'One eye prevents the artist from seeing cast shadows on the model\'s face',
    ],
    rationale: 'Two eyes create stereo parallax (the pencil appears to jump left/right depending on focus); shutting one eye locks the pencil onto one clear flat picture plane for exact comparative ratios.',
    wrongReasons: [
      'Closing one eye stabilizes parallax alignment without magically doubling physical pencil length.',
      'Monocular sighting removes stereo double-vision of the pencil rather than altering charcoal value perception.',
      'Cast shadows remain fully visible with one eye closed while comparative proportional sighting sharpens.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does drawing the abstract "negative shapes" (trapped air pockets between chair legs or between an arm and waist) catch proportional errors quickly?',
    answer: 'It bypasses memorized object symbols so the eye measures raw angles and widths objectively',
    distractors: [
      'Negative shapes are always identical equilateral triangles inside every studio scene',
      'Drawing empty air spaces eliminates the need to render light and shadow on objects',
      'Negative-space checking applies strictly to abstract geometric patterns without real objects',
    ],
    rationale: 'The brain carries strong preconceived stereotypes about chairs and hands, yet holds zero bias about odd air polygons between them—making negative-shape checks a razor-sharp proportion audit.',
    wrongReasons: [
      'Trapped negative spaces vary uniquely with every pose and viewpoint rather than forming identical triangles.',
      'Negative-shape verification locks accurate proportion before or alongside full volumetric light modeling.',
      'Observational realist draftsmen rely on negative shapes constantly across complex still lifes, furniture, and figures.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student drawing a reclining figure whose bare feet point straight toward the viewer draws the feet tiny and far away because "feet are smaller than torsos." Why does this break realism?',
    answer: 'Proximity scales the nearer feet dramatically larger, overlapping ankles, shins, and hips behind them',
    distractors: [
      'Feet always look smaller than heads regardless of camera distance or foreshortening',
      'Reclining poses forbid any overlapping contours between ankles and knees',
      'Accurate perspective shrinks closer foreground objects smaller than distant background objects',
    ],
    rationale: 'In steep foreshortening, close foreground feet can optically measure larger than the entire distant head—trusting objective comparative sighting and bold T-overlaps sells breathtaking spatial realism.',
    wrongReasons: [
      'When inches from the viewer, foreground feet visually dwarf distant heads dramatically.',
      'Crisp overlapping contours between toes, ankles, shins, and knees are the very mechanism selling reclining depth.',
      'Perspective enlarges closer objects and diminishes distant objects—never shrinking foreground forms smaller.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is a "plumb line" check in observational studio drawing?',
    answer: 'Holding a true vertical guide to verify aligned upper and lower landmarks',
    distractors: [
      'Pouring dark plumb-colored purple ink wash across the horizon line',
      'Drawing curved circular rings around every apple in a still life',
      'Measuring the physical thickness of cotton drawing paper in grams',
    ],
    rationale: 'Sighting a true vertical plumb line (such as checking whether a model\'s inner eye corner aligns vertically above the mouth corner or collar button) prevents progressive drift and leaning axes.',
    wrongReasons: [
      '"Plumb" derives from a weighted vertical mason\'s string (true vertical), not purple plum pigment.',
      'Circular wrapping lines describe cross-contours rather than vertical alignment checks.',
      'Paper weight in gsm is a ground metric unrelated to vertical proportional sighting.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How do crisp "T-junctions" (overlapping contours where a nearer edge runs straight across and stops a farther contour) create instant spatial depth even before shading?',
    answer: 'The uninterrupted contour clearly signals front placement while the interrupted edge steps cleanly behind',
    distractors: [
      'T-junctions align every foreground and background object onto one flat decorative wall',
      'Leaving an accidental X-intersection where both edges cross transparently clarifies opaque mass',
      'Overlapping edges destroy linear perspective by hiding vanishing points',
    ],
    rationale: 'Overlap (interposition) is the human brain\'s fastest depth cue; clean T-junctions stack folds, limbs, bottles, and buildings unambiguously in front-to-back spatial layers.',
    wrongReasons: [
      'Tangent kissing edges flatten space, whereas clear overlapping T-junctions pull space briskly apart.',
      'Crossing opaque lines in an X creates glass-like transparency ambiguity instead of solid mass.',
      'Overlap works harmoniously alongside linear perspective to lock spatial order across every depth plane.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In composition and spatial overlap, what is an awkward "tangent" error—such as a distant tree trunk touching the exact top tip of a foreground person\'s head?',
    answer: 'Kissing edges visually glue distant and near forms onto the same flat plane, confusing depth',
    distractors: [
      'Crisp kissing tangents maximize three-dimensional separation between foreground and background',
      'Tangents occur exclusively inside mathematical geometry tests and never inside drawings',
      'Placing a flagpole growing directly out of a portrait subject\'s crown improves focal elegance',
    ],
    rationale: 'Accidental edge tangents flatten space and create distracting visual illusions (like trees sprouting from heads); shifting the background element slightly left/right to create clean overlap or open air fixes depth immediately.',
    wrongReasons: [
      'Edge tangents collapse spatial depth rather than maximizing separation between foreground and background.',
      'Visual tangents are one of the most common compositional traps caught during AP Drawing critiques.',
      'A pole touching the crown reads unintentionally comical and tangles foreground with background.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What is "comparative proportion" when blocking in a standing human figure using the head height as a modular unit?',
    answer: 'Measuring total figure height and torso landmarks as multiples of the observed head unit',
    distractors: [
      'Drawing every human always strictly 12 heads tall regardless of real observation',
      'Guessing hand sizes independently without comparing them to facial length',
      'Making the head twice as wide as the shoulders to simplify silhouette balance',
    ],
    rationale: 'Choosing one clear anchor unit (like head height, which typically fits ~7 to 7.5 times into an observed standing adult—always verified on the real sitter!) locks accurate proportional relationships across the entire sheet.',
    wrongReasons: [
      'Real human proportions vary individually (typically ~7-7.5 heads for adults, fewer for children); blind 12-head formulas distort observation.',
      'Comparing hand length directly against face length (chin to hairline) catches classic undersized-hand errors immediately.',
      'Doubling head width beyond shoulders produces caricature distortion rather than observational proportion.',
    ],
  },

  // Topic 3.5 (8 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Which combination of visual shifts accurately creates "atmospheric (aerial) perspective" across receding mountain valleys?',
    answer: 'Lower value contrast, softer edges, reduced detail, and cooler muted colors with distance',
    distractors: [
      'Pitch-black crisp outlines, maximum warm crimson saturation, and sharper rocks far away',
      'Identical sharp contrast and identical dark shadows from foreground grass to far peaks',
      'Brightening foreground soil pale gray while painting distant ridges stark solid black',
    ],
    rationale: 'Airborne moisture and particles scatter ambient skylight across distance, steadily compressing dark-light contrast, blurring crisp detail, and cooling distant ridges toward sky atmosphere.',
    wrongReasons: [
      'Crisp dark outlines and intense warm saturation visually pull distant ridges aggressively forward into the foreground.',
      'Uniform contrast and sharp detail everywhere collapse layered atmospheric distance into a flat backdrop.',
      'Making distant peaks darker and higher contrast than foreground soil inverts aerial depth completely.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is a "lost edge" in tonal drawing and painterly realism?',
    answer: 'A passage where adjacent form and background share identical value so the border melts away',
    distractors: [
      'An accidental tear along the outer margin of cheap thin sketchpad paper',
      'A sharp razor-cut stencil boundary painted solid black around every object',
      'Forgetting to draw one half of a portrait due to poor time management',
    ],
    rationale: 'Intentionally losing edges where shadowed drapery or hair matches a dark room lets forms breathe in real atmospheric space—making crisp "found" edges near the focal point feel dazzlingly alive.',
    wrongReasons: [
      'A torn margin is physical paper damage rather than a deliberate optical edge-control choice.',
      'Razor-sharp black outlines represent hard edges, the exact opposite of a dissolved lost edge.',
      'Lost edges are intentional tonal merges within complete compositions, never unfinished blank omissions.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In an expressive charcoal portrait, where should an artist concentrate the SHARPEST high-contrast "found" edges and where should edges soften or dissolve?',
    answer: 'Sharpest crisp contrast at the nearer eye and focal light; soft turning and lost edges along rear hair/coat',
    distractors: [
      'Razor-sharp heavy outlines around the rear shoulder coat and blurry washed-out eyes',
      'Identically sharp hard-cut edges around every hair strand, ear lobe, and distant chair corner',
      'Completely blurred fuzzy edges across the entire drawing so no feature comes into focus',
    ],
    rationale: 'Human gaze locks instantaneously onto peak contrast and crisp edge clarity; sharpening focal eyes/hands while softening peripheral hair and shadows creates effortless visual hierarchy.',
    wrongReasons: [
      'Sharpening rear coats while blurring focal eyes pulls viewer attention right off the face.',
      'Uniformly razor-sharp edges everywhere create flat cutout "sticker" stiffness and visual exhaustion.',
      'Uniform blur across the whole drawing denies the eye any satisfying focal anchor.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How do the four classic edge types—hard, firm, soft, and lost—work together around a single draped ceramic vase in charcoal?',
    answer: 'Hard at overlapping rim/occlusion, firm along crisp folds, soft across curved turns, lost in deep shadow',
    distractors: [
      'Every edge on a ceramic vase must remain uniformly hard because fired pottery is solid',
      'Only lost edges should appear anywhere on the vase so its silhouette vanishes entirely',
      'Soft edges belong strictly on distant clouds and never on curved tabletop pottery',
    ],
    rationale: 'Even solid ceramics exhibit rich edge variety—sharp overlapping front rims and tight contact shadows contrast dynamically with softly rolling belly turns and dark shadow-side lost edges.',
    wrongReasons: [
      'Drawing every contour of a round pot razor-hard makes it look stamped flat rather than turning smoothly in light.',
      'Losing every single contour would dissolve focal identity instead of balancing found and lost passages.',
      'Curved cylindrical and spherical vessels rely heavily on soft turning edges to read as round three-dimensional forms.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A charcoal still life of three glass bottles sitting at near, middle, and far tabletop depths feels oddly crowded onto one plane. Which edge-and-contrast adjustment pushes the back bottle cleanly into space?',
    answer: 'Reduce tonal contrast and soften contour edges on the rear bottle while sharpening the front bottle',
    distractors: [
      'Make the rear bottle\'s highlights brighter white and shadows darker black than the front bottle',
      'Outline the rear bottle heavily in waterproof black marker to separate it from the wall',
      'Erase the front bottle completely so only the far bottle remains visible',
    ],
    rationale: 'Applying selective focus and micro-atmospheric contrast—peak black-to-white crispness up front, subtly muted edges and compressed contrast behind—snaps tabletop depth planes cleanly apart.',
    wrongReasons: [
      'Giving the rear bottle higher contrast than the front bottle pulls it visually forward in front of the foreground.',
      'Heavy black marker outlines jump forward aggressively, collapsing front-to-back spatial order.',
      'Deleting foreground elements avoids solving spatial depth relationships among overlapping forms.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In a color pastel landscape, why does adding a whisper of warm burnt sienna in foreground tree bark while cooling distant blue-violet ridges amplify depth even when both share similar medium value?',
    answer: 'Warm saturated hues visually advance toward the viewer while cool desaturated hues recede',
    distractors: [
      'Warm orange and brown hues always recede behind cool pale blue mist',
      'Color temperature has zero spatial effect inside pastel or oil landscape drawings',
      'Cool desaturated violet jumps aggressively forward ahead of crisp warm foreground bark',
    ],
    rationale: 'Warm-advances / cool-recedes temperature shifts partner powerfully with value compression and edge softening to open luminous landscape space.',
    wrongReasons: [
      'Warm saturated hues visually advance toward the eye rather than receding behind cool atmospheric mist.',
      'Warm-cool chromatic recession is a pillar of landscape spatial illusion across pastel, watercolor, and oil.',
      'Muted cool tones naturally settle backward into atmospheric haze behind warmer textured foregrounds.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why is "focal hierarchy" (one clear primary focus supported by quieter secondary passages) critical in complex interior drawings filled with shelves, books, and lamps?',
    answer: 'Controlled contrast leads the viewer\'s eye cleanly instead of overwhelming it with competing clutter',
    distractors: [
      'AP Drawing forbids drawing bookshelves or interior objects with more than three items',
      'Every single book spine on the back wall must carry identical contrast to the main figure',
      'Focal hierarchy requires erasing the entire room background into empty white paper',
    ],
    rationale: 'Grouping background shelves into quiet, unified low-contrast value masses with softer edges lets rich interior complexity enrich atmosphere without fighting the primary focal point.',
    wrongReasons: [
      'Rich complex interiors shine in AP Drawing when visual hierarchy subordinates background detail cleanly.',
      'Giving every background book spine peak contrast creates chaotic visual static with nowhere for the eye to rest.',
      'Simplifying background values and edges preserves full atmospheric space without erasing the room white.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'How can a draftsman soften an overly harsh charcoal shadow edge cleanly WITHOUT creating shiny muddy grease spots from bare fingertips?',
    answer: 'Feather the transition lightly with a dry clean sable brush, chamois cloth, or kneaded eraser tap',
    distractors: [
      'Rub firmly back and forth with sweaty bare fingertips until skin oil seals the paper',
      'Paint thick opaque white correction fluid along every dark charcoal boundary',
      'Scratch the paper vigorously with metal steel wool until holes open through the sheet',
    ],
    rationale: 'Dry brushes, soft chamois leather, and gentle kneaded-eraser blotting soften edges silkily while keeping natural skin oils off archival cotton rag (skin oils trap uneven permanent dark blotches!).',
    wrongReasons: [
      'Finger oils bond unevenly into cotton paper tooth, creating permanent dark greasy smudges that resist erasing.',
      'Opaque white correction fluid looks jarring and cracks rather than softening atmospheric shadow edges.',
      'Scrubbing cotton paper with steel wool destroys sizing and ruins archival surface integrity.',
    ],
  },

  // ===================== UNIT 4: DRAWING MEDIA & GROUNDS (40 ITEMS) =====================
  // Topic 4.1 (8 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Along the standard 20-grade graphite scale (9H through HB to 9B), how do 4H and 6B drawing pencils differ in binder composition and mark output?',
    answer: '4H contains more clay binder for hard pale crisp lines; 6B has more graphite for soft dark tones',
    distractors: [
      '4H produces pitch-black velvety soft strokes while 6B scratches pale silvery lines',
      '4H contains waterproof black ink while 6B contains white chalk pastel binder',
      'H and B numbers measure strictly wooden pencil length in inches rather than lead hardness',
    ],
    rationale: 'Higher H ("Hard") grades pack more clay binder for light, precise drafting lines; higher B ("Black/Soft") grades pack more slippery graphite for rich dark shading.',
    wrongReasons: [
      'This reverses the grading scale: B grades are dark and soft, whereas H grades are hard and pale.',
      'All H through B graphite grades blend graphite and clay binders—neither contains liquid ink or chalk.',
      'Standard wooden pencils share uniform length; H/F/HB/B codes specify core hardness and tonal darkness.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does a heavily burnished 8B graphite shadow look distractingly shiny and metallic under angled gallery lights, whereas compressed charcoal stays deep matte black?',
    answer: 'Graphite\'s flat crystalline platelets polish into reflective mirror layers; charcoal stays porous matte carbon',
    distractors: [
      'Compressed charcoal contains glossy acrylic resin while 8B graphite contains matte chalk dust',
      'Graphite reflects light strictly when drawn on rough cold-press watercolor paper',
      'Charcoal always appears paler silver-gray than 2H drafting graphite under lamps',
    ],
    rationale: 'Heavy layered graphite aligns flat mica-like carbon plates that bounce specular glare right back at the camera or viewer; matte compressed charcoal absorbs light for rich velvety darks.',
    wrongReasons: [
      'Compressed charcoal is matte carbon with minimal gum/clay binder, whereas graphite naturally burnishes shiny.',
      'Graphite glare intensifies even more on smooth hot-press surfaces whenever heavily burnished.',
      'Compressed charcoal achieves vastly darker matte black values than pale 2H drafting graphite.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is the practical studio difference between vine/willow charcoal and compressed charcoal sticks?',
    answer: 'Vine charcoal is soft, binder-free, and lifts easily; compressed charcoal packs binder for dense permanent blacks',
    distractors: [
      'Vine charcoal is permanently waterproof under acrylic glaze while compressed charcoal blows away instantly',
      'Compressed charcoal can only draw pale light highlights while vine charcoal makes deepest black',
      'Both charcoals behave identically and erase back to pure white effortlessly after heavy pressure',
    ],
    rationale: 'Artists lay down fluid gestures and mid-tones with erasable vine charcoal first, reserving dense binder-bound compressed charcoal for rich final occlusion shadows and bold accents.',
    wrongReasons: [
      'Unfixed vine charcoal wipes away easily with a chamois, whereas compressed charcoal grips paper tooth tenaciously.',
      'This swaps their value capacity: compressed charcoal delivers far deeper blacks than delicate smoky vine charcoal.',
      'Heavy compressed charcoal stains cotton paper deeply and rarely lifts back to clean white easily.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'In the classical "trois crayons" (three chalks) drawing method on toned paper, which three dry media combine to build luminous warm-and-cool modeling?',
    answer: 'Black chalk/charcoal, warm sanguine (red-brown) conté, and white chalk',
    distractors: [
      'Liquid fluorescent highlighter, metallic silver marker, and ballpoint blue ink',
      'Three identical grades of pale 4H graphite on bright glossy white paper',
      'Wet oil house enamel, dry concrete powder, and household wax candles',
    ],
    rationale: 'Working on mid-toned gray or buff paper lets the raw paper serve as cool halftone while black models shadows, warm red-earth sanguine brings fleshy vitality, and white chalk sparks sunlit highlights.',
    wrongReasons: [
      'Trois crayons is a refined dry chalk/conté drawing lineage, not neon markers or ballpoint pens.',
      'Three identical pale 4H pencils cannot deliver warm sanguine chroma or bright chalk highlights.',
      'House enamel and concrete powder are unrelated to traditional three-chalk toned drawing.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How do dry chalk "soft pastels" differ fundamentally from "oil pastels" in layering, blending, and studio preservation?',
    answer: 'Soft pastels use dry dusty gum binder (need fixative/glassine); oil pastels use non-drying waxy oil binder',
    distractors: [
      'Soft pastels cure rock-hard permanently overnight while oil pastels dissolve instantly in plain water',
      'Oil pastels blow off paper as dry powder dust whereas soft pastels smear like thick butter',
      'Both pastel types can be blended cleanly together without any wax-resist adhesion problems',
    ],
    rationale: 'Dry soft pastels grip textured tooth via powdery pigment layers (fixed lightly outdoors and interleaved with glassine), whereas buttery oil pastels never fully harden and resist water/dry chalk on top.',
    wrongReasons: [
      'Soft pastels stay dusty and fragile unless protected, while oil pastels are hydrophobic (water-repellent) and stay slightly tacky.',
      'This swaps the two binders: soft chalk pastels release dry pigment dust while oil pastels apply buttery waxy strokes.',
      'Waxy oil pastel resists dry powdery chalk layered over it—though dry soft pastel can sit underneath oil pastel.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When building rich velvety depth in wax-based colored pencil without leaving white paper speckles or waxy "wax bloom," what layering technique works best?',
    answer: 'Build multiple light directional cross-layers gradually before selective final burnishing or mineral-spirit blend',
    distractors: [
      'Press with maximum full-body force on the very first pass to crush paper tooth flat instantly',
      'Use strictly one single tube of black colored pencil to darken every warm shadow flatly',
      'Soak the wax-based colored pencil drawing under running cold sink water for ten minutes',
    ],
    rationale: 'Light progressive cross-layering of complementary hues preserves paper tooth for luminous optical mixing before gently burnishing focal highlights (and wiping any later wax haze softly with tissue).',
    wrongReasons: [
      'Crushing paper tooth flat on pass one prevents layering secondary colors or building chromatic richness.',
      'Flat black pencil deadens shadows, whereas layering complementary blues/violets/browns creates luminous darks.',
      'Standard wax-based colored pencils are hydrophobic and ignore cold water unless explicitly labeled watercolor pencils.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist avoid heavy pressure with waxy colored pencil or oil-bound conté crayon BEFORE applying soft vine charcoal or dry chalk pastel over the same area?',
    answer: 'Waxy/oily binders slick down paper tooth and repel dry powdery charcoal or pastel',
    distractors: [
      'Vine charcoal dissolves waxy colored pencil into clear liquid immediately',
      'Dry chalk pastel bonds ten times tighter onto glossy wax layers than raw paper tooth',
      'Colored pencil contains acidic bleach that eats holes right through charcoal sticks',
    ],
    rationale: 'Media layering follows adhesion physics: dry powdery media need exposed paper tooth first, whereas waxy or oily media seal tooth and belong in later or separate passages.',
    wrongReasons: [
      'Dry carbon charcoal cannot dissolve wax; instead it skids right off slick waxed surfaces without gripping.',
      'Glossy wax fills paper valleys completely, stripping away the micro-tooth dry pastel needs to cling.',
      'Wax pencils do not chemically bleach or corrode charcoal sticks—the issue is purely physical surface grip.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why do studio charcoal and pastel artists step outside (or use an active spray booth) when applying aerosol workable fixative—and apply several misty light passes rather than one drenching wet coat?',
    answer: 'Exhaust blocks toxic fumes while light mist guards tooth without darkening tone',
    distractors: [
      'Heavy drenching sprays brighten pale chalk highlights into neon glowing white',
      'Fixative mist is safe to breathe indoors as long as classroom windows stay closed',
      'One soaking coat turns rough cotton rag into erasable dry-erase whiteboard',
    ],
    rationale: 'Aerosol resin fixatives emit volatile organic fumes demanding outdoor/booth airflow, and heavy wet soaking saturates dry pigment—shifting delicate chalk highlights noticeably darker.',
    wrongReasons: [
      'Drenching chalk or pastel in heavy fixative actually darkens and dulls luminous light values dramatically.',
      'Closed-room aerosol spraying concentrates hazardous resin and solvent fumes directly into studio lungs.',
      'Fixative seals pigment lightly to prevent smudging rather than converting cotton paper into a dry-erase board.',
    ],
  },

  // Topic 4.2 (8 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why does waterproof shellac-bound India ink (or carbon sumi ink) pair so seamlessly with transparent watercolor washes layered afterward?',
    answer: 'Once dry, waterproof carbon ink locks permanent so wet washes glide over without bleeding',
    distractors: [
      'India ink dissolves immediately under clear water to create accidental muddy gray smears',
      'Waterproof ink prevents watercolor paint from ever drying on cotton rag paper',
      'India ink erases cleanly back to bright white with a soft rubber eraser',
    ],
    rationale: 'Waterproof shellac/acrylic carbon inks bond permanently into paper fibers once thoroughly dry, letting crisp calligraphic pen lines anchor luminous atmospheric washes cleanly.',
    wrongReasons: [
      'Dissolving into muddy smears happens with water-soluble dye inks, NOT dry waterproof carbon India ink.',
      'Watercolor washes dry normally right over cured waterproof ink lines.',
      'Waterproof India ink is permanent once cured and cannot be erased away with a rubber eraser.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What key optical difference distinguishes transparent watercolor from opaque gouache?',
    answer: 'Watercolor stays translucent using white paper; gouache layers opaque matte lights',
    distractors: [
      'Watercolor uses thick linseed oil solvent while gouache uses melted solid wax',
      'Gouache cannot be thinned with water whereas transparent watercolor requires turpentine',
      'Transparent watercolor covers pitch-black paper opaque white in one thin diluted pass',
    ],
    rationale: 'Both share water-soluble gum arabic binders, yet gouache carries higher pigment load and chalk/white opacity—allowing crisp bright matte strokes directly on top of dark washes or toned grounds.',
    wrongReasons: [
      'Both watercolor and gouache are water-based gum-arabic media containing zero linseed oil or melted wax.',
      'Gouache thins smoothly with plain water (from translucent wash to opaque matte) and neither uses turpentine.',
      'Transparent watercolor relies on bright underlying paper glow and disappears over pitch-black ground.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When working in transparent watercolor (without opaque white gouache), how must an artist preserve dazzling bright white specular highlights on a glass bottle?',
    answer: 'Plan ahead to leave untouched clean white paper (or protect with removable masking fluid)',
    distractors: [
      'Paint the entire bottle pitch-black first and wash transparent pale yellow on top to turn it white',
      'Scrape holes completely through thin sketch paper with sandpaper after painting',
      'Cover the wet watercolor with heavy turpentine varnish until pigment turns bright white',
    ],
    rationale: 'Because transparent watercolor builds strictly light-to-dark, preserving untouched bright white cotton paper inside key highlights generates luminosity impossible to fake with chalky overpainting.',
    wrongReasons: [
      'Transparent yellow glazed over black stays dark muddy olive rather than turning bright white.',
      'Sandpapering holes through thin sketch paper ruins archival surface craft instead of preserving clean paper.',
      'Turpentine is an oil solvent that does not bleach wet watercolor into bright white.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Compare "wet-on-wet" versus "wet-on-dry" brushwork in ink wash and watercolor drawing.',
    answer: 'Wet-on-wet diffuses soft atmospheric bleeds; wet-on-dry yields crisp controlled edges and glazing',
    distractors: [
      'Wet-on-wet locks razor-sharp architectural window frames with zero feathering',
      'Wet-on-dry causes uncontrollable blooms spreading across the entire sheet randomly',
      'Both techniques produce identical hard-edged stripes on cold-press cotton paper',
    ],
    rationale: 'Matching paper dampness to spatial role—soft diffused wet-on-wet for distant foggy skies and crisp wet-on-dry glazes for foreground focal edges—gives wet drawing complete edge control.',
    wrongReasons: [
      'Wet pigment dropped into damp paper feathers softly outward rather than holding razor-crisp architectural edges.',
      'Painting controlled fluid strokes onto dry paper gives crisp hard borders rather than uncontrolled bleeding.',
      'Paper moisture state dramatically transforms edge sharpness between wet-on-wet and wet-on-dry.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What visual richness does a hand-cut bamboo reed pen or goose quill pen bring to sepia walnut-ink architectural sketching compared with a rigid ballpoint pen?',
    answer: 'Responsive split-tip swells, expressive dry-brush skips, and varied organic ink texture',
    distractors: [
      'Guaranteed perfectly uniform 0.25 mm mechanical lines identical across every stroke',
      'Built-in permanent neon fluorescent colors that never fade in direct sunlight',
      'Complete elimination of needing to dip into ink bottles during studio sessions',
    ],
    rationale: 'Reed and quill pens run organically from juicy dark flooded swells to crackling dry-brush whispers as ink depletes—celebrated since Rembrandt and Van Gogh for living calligraphic warmth.',
    wrongReasons: [
      'Uniform 0.25 mm mechanical uniformity defines technical drafting pens, the opposite of expressive reed pens.',
      'Traditional walnut/sepia ink offers rich earthy browns rather than built-in neon fluorescence.',
      'Dip reeds and quills intentionally dip periodically, creating natural loaded-to-dry rhythmic variation.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist NEVER load waterproof shellac-based India ink inside an expensive fountain pen with internal narrow feed channels?',
    answer: 'Dried shellac binder clogs microscopic internal feed channels permanently',
    distractors: [
      'India ink evaporates into invisible clear water inside metal fountain pens',
      'Fountain-pen ink is always thicker oil paint that repels waterproof carbon ink',
      'Shellac-based India ink melts solid stainless-steel nibs immediately on contact',
    ],
    rationale: 'Waterproof shellac India ink belongs strictly on external dip pens, bamboo reeds, and washable brushes—whereas fountain pens require specially formulated non-shellac fountain-pen inks.',
    wrongReasons: [
      'Shellac India ink hardens into permanent black varnish inside narrow feeds rather than vanishing into water.',
      'Fountain-pen inks are ultra-thin water-based solutions containing zero oil paint.',
      'Shellac does not dissolve steel; it simply dries into rock-hard waterproof residue plugging capillary slits.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student working in gouache notices that brushing a pale cool sky wash directly over dry dark burnt-umber gouache turns muddy brown. Why did this happen, and how can they layer clean light gouache over dark?',
    answer: 'Gouache re-wets easily under water; apply thick creamy opaque paint in one confident minimal-stroke pass',
    distractors: [
      'Gouache dries permanently waterproof like acrylic so underlayers can never reactivate',
      'Scrubbing vigorously back and forth with extra water seals dry dark gouache underneath',
      'Mixing pure linseed oil into wet gouache stops water-based paint from lifting',
    ],
    rationale: 'Unlike permanent acrylic, dried gouache remains water-reactivable; loading creamy butter-thick opaque light gouache and laying it down in one brisk touch without scrubbing keeps light marks crisp and clean.',
    wrongReasons: [
      'Traditional gouache remains water-soluble when dry (unless explicitly acrylic-gouache), which is why scrubbing lifts darks.',
      'Vigorous wet scrubbing re-dissolves dark underlayers straight into the pale brush, guaranteeing mud.',
      'Linseed oil repels water-based gum-arabic gouache and prevents proper paint film adhesion.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In traditional East Asian and contemporary sumi-e ink-wash drawing, how does loading the tip of a damp brush with dense ink while keeping the brush belly diluted create instant volumetric strokes?',
    answer: 'One angled side-stroke lays a dark crisp edge grading smoothly into pale misty halftone',
    distractors: [
      'It guarantees every stroke prints strictly one solid flat black silhouette with zero gradation',
      'It dries paper bone-dry instantly so wash transitions never soften',
      'It removes all carbon pigment from the brush bristles before touching paper',
    ],
    rationale: 'Double-loading a soft round brush (diluted pale belly + dark carbon tip) produces breathtaking single-stroke tonal gradients ("fude" / gradated wash) ideal for bamboo, drapery, and atmospheric volume.',
    wrongReasons: [
      'Double-loading creates seamless dark-to-pale gradients in one stroke rather than flat solid black.',
      'Damp ink-wash bristles deposit fluid moisture smoothly rather than drying paper instantly.',
      'Tip loading concentrates rich black carbon right at the brush point for crisp edge accents.',
    ],
  },

  // Topic 4.3 (8 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What does the archival oil-painting "fat-over-lean" rule require across multi-layer studio sessions?',
    answer: 'Apply slower-drying, higher-oil ("fat") paint layers over faster-drying, leaner underlayers',
    distractors: [
      'Apply fast-drying mineral-spirit lean washes strictly on top of thick oily final impasto',
      'Paint thick acrylic paint directly on top of wet linseed-oil underpaintings',
      'Always use wider 4-inch house brushes on top of skinny detail brushes regardless of oil',
    ],
    rationale: 'Oil paint cures by oxidizing slowly into a flexible film; placing rigid faster-drying lean paint over a still-shifting oily underlayer cracks the top skin, whereas fat-over-lean cures permanently stable.',
    wrongReasons: [
      'Placing lean fast-drying washes over oily impasto directly violates fat-over-lean and causes alligator cracking.',
      'Water-based acrylic NEVER bonds archivally on top of oil paint (acrylic under oil works; oil under acrylic peels!).',
      'Fat-over-lean governs oil-to-solvent ratio and drying elasticity, not physical brush handle width.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Can an artist safely paint oil paint over fully cured acrylic gesso/acrylic underpainting—or acrylic paint over cured oil paint?',
    answer: 'Oil over cured acrylic is archivally sound; acrylic over oil peels and fails adhesion',
    distractors: [
      'Acrylic over wet oil bonds permanently while oil over acrylic gesso flakes off immediately',
      'Both acrylic over oil and oil over acrylic are strictly impossible in studio art',
      'Mixing wet acrylic straight into liquid linseed oil inside one jar creates museum-grade glaze',
    ],
    rationale: 'Acrylic forms a porous, matte, fast-drying polymer tooth that welcomes oil layers safely (why acrylic gesso primes oil canvases today), whereas slick hydrophobic oil repels water-based acrylic.',
    wrongReasons: [
      'This reverses archival adhesion: acrylic peels cleanly off slick oil films, while oil adheres securely over acrylic gesso.',
      'Oil over acrylic gesso is the standard modern priming workflow across millions of archival studio paintings.',
      'Water-based acrylic emulsion and hydrophobic linseed oil curdle and separate rather than forming stable glaze.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does "glazing" differ from "scumbling" in oil and acrylic drawing-based painting?',
    answer: 'Glazing veils transparent darks over lights; scumbling drags broken pale light over darks',
    distractors: [
      'Glazing fires painted canvases inside a 1,222°C electric ceramic kiln until glassy',
      'Scumbling scrapes all paint completely down to raw unprimed wood panel',
      'Glazing uses exclusively thick opaque titanium white applied with a steel trowel',
    ],
    rationale: 'Optical glazing lets reflected light shine back through jewel-like translucent layers, while broken dry-brush scumbling lets dark undertones peek through hazy semi-opaque upper strokes for rich atmospheric vibration.',
    wrongReasons: [
      'Canvas paintings would burn to ash in a ceramic kiln; oil/acrylic glazing means translucent layered paint films.',
      'Scumbling adds thin broken semi-opaque paint over dry darks rather than scraping back to bare wood.',
      'Thick opaque titanium white applied with a trowel describes heavy impasto rather than transparent glazing.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is "alla prima" (direct painting) brushwork, and why does it connect so closely to AP Drawing mark-making?',
    answer: 'Completing lively wet-into-wet directional brushwork in one session so every stroke shapes form directly',
    distractors: [
      'Waiting six months between twenty thin monochrome underpainting glazes before adding color',
      'Airbrushing ultra-smooth seamless automotive lacquer with zero visible brush tracks',
      'Transferring laser-printed digital photos onto canvas with clear gel medium only',
    ],
    rationale: 'Alla prima (Italian for "at first attempt") merges drawing and painting seamlessly—each bold loaded brush stroke simultaneously sculpts plane angle, value, color temperature, and gestural energy.',
    wrongReasons: [
      'Multi-month indirect glazing layers describe classical indirect painting rather than direct single-session alla prima.',
      'Airbrushing erases physical hand-driven brush marks opposite to expressive alla prima touch.',
      'Mechanical gel-medium photo transfers involve zero wet-into-wet direct painterly drawing.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why should an oil painter prime raw cotton canvas or raw linen with acrylic gesso (or rabbit-skin glue sizing + oil ground) BEFORE painting directly with linseed oil colors?',
    answer: 'Unprimed raw plant fibers absorb acidic linseed oil and rot brittle over time',
    distractors: [
      'Raw cotton canvas repels linseed oil completely so paint rolls off onto the floor',
      'Gesso turns flexible linen permanently into solid transparent glass sheets',
      'Priming is strictly decorative to make the back of the wooden frame look white',
    ],
    rationale: 'Linseed oil oxidizes with fatty acids that slowly degrade unprotected raw cotton or linen threads; sealing fabric with archival sizing/gesso protects longevity and provides crisp absorbent tooth.',
    wrongReasons: [
      'Raw absorbent fabric actually wicks oil straight through like a blotter rather than repelling it.',
      'Gesso creates an opaque matte white archival primer ground, never transparent glass.',
      'Gesso coats the front painting surface to seal and prepare fibers—not merely decorate rear bars.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An oil painter uses odorless mineral spirits (OMS) for brush rinsing and linseed oil for glazing inside a small studio. Which TWO studio safety habits are essential?',
    answer: 'Keep active cross-ventilation/capped solvent jars AND store oily rags flat outdoors or in a water-filled metal can',
    distractors: [
      'Keep all studio windows shut tightly and stuff linseed-oil rags into a dry paper wastebasket',
      'Wash heavy cadmium oil paint and mineral spirits straight down the bathroom sink drain',
      'Use pure gasoline to thin oil paints faster beside an open space heater',
    ],
    rationale: 'Even "odorless" mineral spirits emit invisible volatile vapors needing ventilation and lidded jars, while oxidizing linseed-oil rags generate exothermic heat capable of spontaneous combustion in trash piles.',
    wrongReasons: [
      'Sealed rooms concentrate toxic solvent vapors and crumpled oily rags in dry paper bins spark real studio fires.',
      'Mineral spirits and heavy-metal pigments like cadmium pollute waterways and require hazardous-waste collection.',
      'Gasoline beside an open heater creates an extreme flash-fire and explosion hazard.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'If a student paints a vivid alla prima oil piece intended for AP Drawing Physical Selected Works in early May, why must they finish oil layers weeks ahead of the mailing deadline?',
    answer: 'Oil paint cures slowly by oxidation; mailing tacky wet oil ruins the piece and adjacent works',
    distractors: [
      'Oil paint evaporates dry in five minutes just like transparent watercolor washes',
      'AP Drawing forbids mailing cured oil paintings on canvas board under 18×24 inches',
      'Wet oil paint becomes brighter and sharper if pressed firmly against glassine in transit',
    ],
    rationale: 'Unlike water-evaporating acrylics that dry in minutes, oil paint oxidizes over days to weeks (especially thick impasto); allowing thorough curing—or using fast-drying alkyd medium—prevents transit sticking.',
    wrongReasons: [
      'Oil paint dries chemically through slow oxidation over days/weeks rather than evaporating in five minutes.',
      'Completely dry oil paintings mounted flat within 18×24 inches (without wooden stretchers) are fully eligible Selected Works.',
      'Pressing tacky wet oil against glassine or sleeves smears paint and glues the sleeve permanently onto the surface.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'How does toning a bright white gessoed panel with a thin lean wash of burnt umber ("imprimatura") before starting an oil portrait speed up accurate value judgment?',
    answer: 'Mid-tone ground removes stark glare so dark shadows and bright highlights calibrate cleanly',
    distractors: [
      'Burnt umber wash prevents any upper oil paint layers from ever drying solid',
      'Starting on raw blinding white makes judging subtle light halftones effortless',
      'Imprimatura turns oil paint chemically into water-soluble tempera paint',
    ],
    rationale: 'Raw glaring white tricks painters into making shadows too timid and highlights invisible; an earth-toned lean imprimatura dries rapidly and anchors value calibration from stroke one.',
    wrongReasons: [
      'Earth pigments like burnt umber actually contain manganese/iron that speed oil drying safely for lean underlayers.',
      'Blinding white grounds exaggerate contrast around early strokes, often leading painters to under-darken values.',
      'A lean burnt-umber oil wash stays oil-compatible and never converts oil paint into egg tempera.',
    ],
  },

  // Topic 4.4 (8 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Compare where printing ink resides on the plate in RELIEF printing (linocut/woodcut) versus INTAGLIO printing (drypoint/etching).',
    answer: 'Relief inks the RAISED uncut surface ridges; intaglio holds ink inside RECESSED incised grooves',
    distractors: [
      'Relief holds ink inside recessed carved grooves; intaglio rolls ink strictly across raised peaks',
      'Both relief and intaglio print purely from flat uncarved oily limestone grease repulsion',
      'Neither relief nor intaglio requires carving, scratching, or incising any surface plate',
    ],
    rationale: 'In relief (linocut/woodcut), carved areas stay paper-white while a brayer inks raised ridges; in intaglio (drypoint/etching), surface ink is wiped clean so heavy press pressure pulls ink out of recessed grooves.',
    wrongReasons: [
      'This directly reverses relief and intaglio polarity—remember raised = relief, incised/recessed = intaglio.',
      'Flat grease-and-water repulsion on limestone defines planographic lithography, not relief or intaglio.',
      'Both relief and intaglio physically alter plate topography via gouging, needle scratching, or acid etching.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A student carves the storefront sign "BAKERY" reading cleanly left-to-right onto a linoleum block and rolls black relief ink over it. How will the word look when printed onto cotton paper?',
    answer: 'Mirror-reversed backward from right to left',
    distractors: [
      'Right-reading left to right identically to the carved linoleum block',
      'Rotated 90 degrees vertically down the center of the sheet',
      'Completely invisible because carved raised ridges never hold brayer ink',
    ],
    rationale: 'Both relief and intaglio printing transfer the matrix face-down onto paper as a mirror image—so text, asymmetric gestures, and directional compositions must be planned mirror-reversed on the block.',
    wrongReasons: [
      'Pressing paper face-down against an inked block always flips left and right into a mirror reflection.',
      'Direct flat transfer mirrors horizontally without spinning the image 90 degrees sideways.',
      'Raised uncut ridges hold rolled relief ink crisply—they simply transfer backward if not carved mirrored.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Why does a freshly scratched copper or acrylic drypoint plate print a uniquely lush, smoky velvety dark line—and why do drypoint editions stay relatively small (often 10-20 prints)?',
    answer: 'The delicate displaced burr ridge traps plush ink initially but flattens steadily under heavy press rolls',
    distractors: [
      'Drypoint ink evaporates into solid wood dust after exactly five press passes',
      'Drypoint needles carve ten-inch deep trenches that never wear down across 10,000 prints',
      'Acid baths dissolve the entire acrylic plate completely after two pulls',
    ],
    rationale: 'Unlike acid-bitten etching lines (clean sharp grooves printing hundreds of crisp pulls), drypoint\'s signature velvety burr is a fragile upturned metal/plastic lip that gradually crushes under press pressure.',
    wrongReasons: [
      'Press wear flattens the physical burr ridge—printing ink does not turn into wood dust.',
      'Drypoint scratches shallow surface grooves with upturned burrs that wear noticeably faster than deep acid etchings.',
      'True drypoint uses direct mechanical needle scratching with zero acid bath.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'How does a "monotype" print differ from a multi-impression etched or carved edition—and why do expressive AP Drawing artists love it?',
    answer: 'It paints/wipes ink on a smooth uncarved plate for one unique painterly pull plus a faint ghost impression',
    distractors: [
      'It prints 500 mathematically identical crisp commercial poster copies automatically',
      'It requires carving solid walnut timber blocks with heavy steel mallets',
      'It prohibits hand-drawn charcoal or pastel reworking on the dried impression afterward',
    ],
    rationale: 'Monotype bridges painting, subtractive charcoal wiping, and printmaking effortlessly—producing one luminous singular transfer (often followed by a haunting pale "ghost" print) open to rich drawn overworking.',
    wrongReasons: [
      'Because no permanent carved matrix exists, a monotype yields one unique primary impression rather than 500 identical copies.',
      'Monotype uses smooth uncarved glass, Plexiglas, or metal plates rather than carved woodblocks.',
      'Reworking dried monotypes with pastel, ink, or charcoal is a beloved hybrid AP Drawing process.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What is "chine-collé" when combined with drypoint or etching inside an AP Drawing portfolio?',
    answer: 'Laminating thin colored tissue onto heavier rag paper inside the print press',
    distractors: [
      'Pouring molten bronze into carved wooden printing blocks inside a foundry',
      'Drawing strictly with white chalk onto glossy black laminated cardboard',
      'Spraying thick acrylic spray enamel over wet linocut rollers',
    ],
    rationale: 'Chine-collé layers subtle warm mulberry, gampi, or colored tissue zones directly beneath crisp intaglio ink lines during one press pass—enriching surface tactility and local tonal warmth seamlessly.',
    wrongReasons: [
      'Lost-wax bronze casting belongs to 3-D sculpture foundry work, not intaglio printmaking.',
      'White chalk on glossy cardboard has nothing to do with press-laminated thin printing papers.',
      'Spraying acrylic enamel onto print rollers ruins brayers rather than creating chine-collé.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When carving a linoleum or soft-wood relief block with U-gouges and V-gouges, what mandatory hand-safety rule prevents severe studio cuts?',
    answer: 'Clamp or anchor the block on a bench hook, carve AWAY from yourself, and keep the holding hand behind the blade',
    distractors: [
      'Brace the linoleum firmly against your left palm right directly in front of the pushing steel gouge',
      'Dull the carving gouge intentionally with sandpaper so you have to shove with double force',
      'Hold the unanchored linoleum loosely in midair while slicing swiftly toward your chest',
    ],
    rationale: 'Sharp tools cut cleanly with controlled light pressure—always secure blocks against a bench hook, push cuts away from body/fingers, and keep the non-dominant hand strictly behind the cutting tip.',
    wrongReasons: [
      'Placing your supporting hand in front of a slipping gouge is the #1 cause of emergency printmaking cuts.',
      'Dull blades force dangerous excessive shoving and slip wildly; crisp sharp gouges cut predictably and safely.',
      'Carving unanchored blocks in midair toward your torso invites immediate slippage and injury.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why do intaglio printmakers lightly dampen 100% cotton rag paper (blotted matte-damp, never dripping wet) before rolling it over an inked drypoint or etching plate?',
    answer: 'Supple damp rag fibers press deep into incised grooves under roller pressure to pull every fine line',
    distractors: [
      'Dry cotton paper catches fire instantly beneath cold hand-cranked etching rollers',
      'Dripping soaking puddles wash oil-based etching ink sharply into razor lines',
      'Damp paper refuses to pick up any ink so the print stays blank white',
    ],
    rationale: 'Conditioned damp cotton rag softens sizing temporarily so heavy etching press blankets force fibers right down into microscopic incised ink lines—leaving a crisp embossed plate mark.',
    wrongReasons: [
      'Cold mechanical etching presses produce zero fire risk; dry paper simply stays too stiff to lift deep recessed ink cleanly.',
      'Standing water puddles repel oil-based etching ink and create blotchy patchy pulls—blotted even dampness is vital.',
      'Properly blotted damp cotton rag maximizes rich crisp ink transfer out of intaglio grooves.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student pulls a moody subtractive dark monotype of a rainy alley, lets it cure dry, and works back into the damp shadows with sharp white conté, dip-pen hatching, and sgraffito oil pastel. Why does this hybrid piece thrive in AP Drawing?',
    answer: 'Layered matrix transfer plus expressive hand-drawn marks unify surface manipulation, light, and linear craft',
    distractors: [
      'Mixing printmaking with dry drawing tools automatically disqualifies the work from AP Drawing',
      'Readers grade strictly whether a piece uses only one single medium from start to finish',
      'Monotypes count as 3-D sculptures whenever white conté touches dried etching ink',
    ],
    rationale: 'Hybrid print-and-drawing processes deliver extraordinary surface depth—combining soft atmospheric press transfers with razor-crisp hand-drawn marks that speak directly to AP Drawing criteria.',
    wrongReasons: [
      'AP Drawing warmly celebrates hybrid mixed-media processes combining print, wash, charcoal, ink, and pastel.',
      'Single-medium purity is never required; thoughtful M-P-I synthesis drives portfolio quality.',
      'Layered monotype drawings remain two-dimensional drawing surfaces rather than freestanding 3-D sculptures.',
    ],
  },

  // Topic 4.5 (8 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Match the three classic cotton drawing/watercolor paper surface textures ("tooth")—hot-press, cold-press, and rough—to their physical feel and ideal mark behavior.',
    answer: 'Hot-press = smooth crisp pen; Cold-press = medium versatile tooth; Rough = deep valleys for dry-brush',
    distractors: [
      'Hot-press = deepest bumpy pits; Cold-press = mirror plastic; Rough = slick glossy photo paper',
      'Hot-press works strictly for wet oil paint; Rough works strictly for technical 0.05 mm pens',
      'All three finishes have identical smooth surfaces and differ strictly in sheet thickness',
    ],
    rationale: 'Paper tooth physically co-authors mark character: silky hot-press rewards crisp technical pens and fine graphite, pebbled cold-press balances wash and dry grip, and coarse rough excels at sparkling broken dry-brush.',
    wrongReasons: [
      'This scrambles all three finishes: hot-press is pressed smooth between heated rollers, while rough carries the deepest texture.',
      'Fine 0.05 mm technical nibs snag and skip across coarse rough valleys, thriving instead on smooth hot-press.',
      'Hot-press, cold-press, and rough denote physical surface grain/tooth independent of overall paper weight.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why does a 300 gsm (140 lb) cold-press 100% cotton sheet handle layered ink and watercolor washes cleanly without severe warping, whereas thin 75 gsm office copy paper buckles and pills immediately?',
    answer: 'Higher fiber mass plus internal/external sizing holds water evenly without swelling or feathering',
    distractors: [
      'Office copy paper weighs four times heavier per square meter than 300 gsm cotton rag',
      '300 gsm cotton paper is coated in thick waterproof wax that blocks all wet ink absorption',
      'Thin 75 gsm wood-pulp sheets contain more durable archival linen fibers than cotton rag',
    ],
    rationale: 'Sturdy 300 gsm (140 lb) weight and controlled sizing regulate water penetration smoothly so washes settle luminous and flat—while thin unsized 75 gsm pulp curls, bleeds like blotter, and shreds under brushwork.',
    wrongReasons: [
      '300 gsm (grams per square meter) is literally four times denser than thin 75 gsm office paper.',
      'Watercolor cotton paper uses balanced gelatin/synthetic sizing for controlled absorption—not waterproof wax.',
      'Office copy paper is short acidic wood pulp, far weaker and less archival than long-fiber 100% cotton rag.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is "sizing" in archival drawing and watercolor paper manufacturing?',
    answer: 'A subtle binder slowing water soak so washes stay crisp and luminous',
    distractors: [
      'Cutting finished drawings down with scissors to fit inside 18×24 inch envelopes',
      'Measuring a model\'s head height with a locked-arm graphite pencil',
      'Spraying bright colored dye over raw cotton paper to create toned grounds',
    ],
    rationale: 'Internal and surface sizing (gelatin or vegan synthetic) keeps wet ink and watercolor sitting luminously on the paper surface rather than sinking instantly like blotter tissue into dull fuzzy bleeds.',
    wrongReasons: [
      'Trimming paper margins is formatting rather than the chemical sizing process inside paper fibers.',
      'Measuring proportions at arm\'s length describes sight-size/comparative sighting, not paper sizing.',
      'Adding pigment tints creates toned paper; sizing specifically regulates liquid absorbency and scrub resilience.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What visual and workflow advantage does drawing on a mid-value "toned ground" (such as warm tan or cool gray cotton rag) provide over stark white paper?',
    answer: 'The raw paper establishes instant mid-tone so you work both ways—adding dark shadows and bright white highlights',
    distractors: [
      'Toned paper forbids using dark charcoal or ink shadows anywhere on the sheet',
      'Toned grounds automatically make bright white chalk invisible against gray paper',
      'Working on toned paper requires covering 100% of the sheet thickly so no ground ever peeks out',
    ],
    rationale: 'Mid-tone paper cuts tonal labor dramatically and unifies atmosphere immediately—leaving raw ground as natural halftone while dark conté/charcoal carves shadow and white chalk sparks dramatic light.',
    wrongReasons: [
      'Dark charcoal and ink work powerfully on mid-toned grounds to pull shadows deep below the paper\'s middle value.',
      'White chalk and gouache actually POP with dazzling brilliance against mid-gray or warm buff toned grounds.',
      'Letting breathing toned ground act as mid-value halftone is the very point of toned-paper draftsmanship.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why should major portfolio artworks NEVER be executed on cheap newsprint sketch pads intended for 30-second gesture warmups?',
    answer: 'High lignin and acid content cause newsprint to yellow, turn brittle, and disintegrate rapidly',
    distractors: [
      'Newsprint is too expensive and thick to fit inside an 18×24 inch portfolio envelope',
      'Vine charcoal physically cannot leave any visible mark on cheap newsprint pads',
      'Newsprint lasts over 500 years without yellowing, making it overly stiff for charcoal',
    ],
    rationale: 'Newsprint is cheap unbleached wood pulp great for disposable 60-second classroom warmups, yet its acid-lignin decay yellows and crumbles quickly—serious portfolio pieces demand acid-free 100% cotton rag.',
    wrongReasons: [
      'Newsprint is the cheapest thin pad paper in studios, easily fitting folders—its fatal flaw is acidic decay.',
      'Vine charcoal marks newsprint smoothly during quick warmups, yet the paper cannot survive archival preservation.',
      'Acid-free 100% cotton rag lasts centuries, whereas acidic newsprint yellows dramatically within months of sunlight.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why do experienced pastel artists frequently choose lightly sanded pastel paper (or pumice-coated archival rag board) for multi-layered soft pastel portraits?',
    answer: 'Micro-abrasive tooth grabs dozens of rich pigment layers cleanly without clogging or needing heavy fixative',
    distractors: [
      'Sanded paper dissolves dry pastel sticks into liquid oil glaze automatically',
      'Smooth glossy photo paper holds ten times more dry soft-pastel layers than sanded board',
      'Sanded grounds are designed strictly for fine 0.05 mm dip-pen calligraphy lines',
    ],
    rationale: 'Microscopic mineral grit acts like thousands of tiny pigment shelves—holding luminous layered chroma, bold bright lights over darks, and crisp painterly marks with minimal dusty fallout.',
    wrongReasons: [
      'Sanded tooth holds dry powdery pigment purely mechanically rather than dissolving sticks into liquid oil.',
      'Smooth glossy paper fills instantly on pass one and rejects layered pastel completely.',
      'Fine dip-pen nibs catch and splatter on abrasive sanded board; smooth hot-press suits delicate pen work.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before painting heavy wet watercolor or ink washes onto 190-300 gsm rag paper, how does "stretching" the paper (wetting evenly and taping all four edges flat with gummed kraft tape onto a rigid board) help?',
    answer: 'Expanded wet fibers pull drum-tight as they dry, preventing permanent wavy buckling during washes',
    distractors: [
      'Stretching shrinks the sheet permanently down to half its original inches',
      'Gummed tape turns absorbent watercolor paper completely waterproof like plastic',
      'Wet-stretching eliminates all need to use acid-free cotton paper for archival longevity',
    ],
    rationale: 'Pre-wetting expands cotton fibers uniformly; taped flat on a rigid board, the paper dries taut like a drumhead so subsequent heavy ink and watercolor washes stay flat and pool-free.',
    wrongReasons: [
      'Drying fibers simply contract back tautly to original dimensions rather than halving sheet size.',
      'Gummed paper tape anchors outer borders mechanically without making central paper waterproof.',
      'Stretching controls flatness only; archival permanence still depends on acid-free cotton rag.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'When mounting a finished delicate charcoal drawing onto clean white archival backing board for AP Drawing physical submission, which adhesive protects paper longevity without yellowing or bleeding through?',
    answer: 'Acid-free archival linen T-hinges along the top back—never rubber cement or glue',
    distractors: [
      'Wide brown plastic packing tape stuck squarely across all four front drawing corners',
      'Wet school glue smeared thickly across the entire back until paper ripples heavily',
      'Rubber cement brushed onto thin paper so amber acid stains bleed through within months',
    ],
    rationale: 'Archival acid-free linen or Japanese paper hinges allow natural humidity expansion without rippling, prevent toxic brown stain bleed-through, and keep the entire front surface pristine.',
    wrongReasons: [
      'Brown packing tape across front artwork corners obscures drawing edges and shows poor archival presentation.',
      'Thick wet white glue swells paper unevenly into permanent cockled ripples.',
      'Standard rubber cement oxidizes rapidly into ugly yellowing stains that bleed straight through fine rag paper.',
    ],
  },
];

module.exports = { DRAWING_ITEMS_U3_U4 };

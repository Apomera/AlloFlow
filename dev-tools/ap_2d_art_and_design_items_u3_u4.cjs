#!/usr/bin/env node
'use strict';

// 80 original, text-accessible AP 2-D Art and Design studio decision items:
// Unit 3 (Color Theory, Light, Value & Atmospheric Systems, 3.1-3.5): 40 items [8,8,8,8,8]
// Unit 4 (2-D Media, Processes & Digital/Photographic Craft, 4.1-4.5): 40 items [8,8,8,8,8]

const AP2D_ITEMS_U3_U4 = [
  // ===================== UNIT 3: COLOR THEORY, LIGHT & VALUE (40 items) =====================
  // Topic 3.1 (8 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In color theory terminology, what distinguishes a color’s "tint", "tone", and "shade"?',
    answer: 'Tint adds white, tone adds neutral gray, and shade adds black',
    distractors: [
      'Tint adds black, tone adds yellow, and shade adds pure white',
      'All three words describe increasing saturation to maximum chroma',
      'Tint refers only to digital RGB while shade applies only to pencil',
    ],
    rationale: 'Adjusting a pure hue’s value and chroma follows exact terms: mixing white raises value (tint), mixing black lowers value (shade), and mixing gray softens saturation into a muted tone.',
    wrongReasons: [
      'mixing white lightens into a tint while mixing black darkens into a shade—the reverse of that statement.',
      'adding white, gray, or black actually lowers pure chromatic intensity rather than maximizing saturation.',
      'tint, tone, and shade apply universally across pigment painting, printmaking, and digital 2-D media.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student places vivid cyan typography over a vivid coral-orange photograph, both sitting at 50% luminance value. When printed in black and white, the headline vanishes almost completely. What caused the failure?',
    answer: 'Insufficient value contrast despite high opposite-hue saturation',
    distractors: [
      'Cyan and coral-orange are identical hues on the color wheel',
      'Black-and-white printers cannot print text smaller than 72 points',
      'High chroma automatically prevents type from appearing on screen',
    ],
    rationale: 'Hue contrast cannot substitute for value separation: when text and background share identical 50% mid-value luminance, edges blur visually and disappear completely in grayscale.',
    wrongReasons: [
      'cyan and coral-orange sit opposite each other as complements rather than being identical hues.',
      'printers render small typography cleanly whenever dark-light luminance separation is strong.',
      'chroma works well on screen once paired with clear light-dark value difference.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does a small dot of pure vermilion red glow with striking energy when placed inside a composition dominated by muted olive-grays and warm browns?',
    answer: 'Restrained low-chroma surroundings amplify the high saturation of the single accent',
    distractors: [
      'Olive-grays have higher saturation than pure vermilion red pigment',
      'Muted earth tones make red appear completely colorless and gray',
      'Every element in a strong composition must match the exact same chroma',
    ],
    rationale: 'Chroma operates comparatively: reserving 80% of a 2-D surface for nuanced desaturated tones makes a compact high-chroma accent read luminous without overwhelming viewer eyes.',
    wrongReasons: [
      'muted olive-grays are desaturated tones with far lower chroma than pure vermilion.',
      'neutral muted surroundings enhance—rather than erase—the vividness of a pure hue accent.',
      'uniform chroma across every shape destroys chromatic hierarchy and visual rest.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which pure color sits naturally at the LIGHTEST inherent value on a standard 12-hue color wheel?',
    answer: 'Pure yellow',
    distractors: [
      'Pure ultramarine violet',
      'Pure Prussian blue',
      'Pure crimson-violet',
    ],
    rationale: 'Each pure hue has an inherent natural value before white or black is added: pure yellow reflects the most light (highest natural value), while pure violet sits near the darkest end.',
    wrongReasons: [
      'pure ultramarine violet sits naturally at the darkest end of the color wheel’s value spectrum.',
      'pure Prussian blue has a very dark inherent value compared with luminous yellow.',
      'crimson-violet reflects much less light naturally than pure yellow.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A painter wants to lower the saturation (chroma) of a bright cobalt blue without making it feel flat or chalky with straight black or white. What classic studio mixing method keeps the muted blue rich and luminous?',
    answer: 'Add a tiny touch of its complement (warm orange) to neutralize chroma organically',
    distractors: [
      'Add equal parts pure white until the blue turns pale pastel baby blue',
      'Cover the entire blue shape with opaque solid jet black ink',
      'Leave the cobalt blue at 100% tube purity across the whole background',
    ],
    rationale: 'Mixing a subtle amount of a hue’s complement lowers chromatic intensity while retaining lively atmospheric depth and natural temperature nuance, avoiding the lifeless deadness of heavy tube black.',
    wrongReasons: [
      'adding heavy white raises value into a chalky pale tint rather than richly muting mid-value blue.',
      'opaque black obliterates the blue hue into flat darkness instead of toning it gracefully.',
      'leaving cobalt at full tube purity fails to lower chroma as requested.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A digital designer checks a poster in grayscale and sees three clear value tiers (90% deep charcoal ground, 45% muted sage illustration, 10% crisp cream title). What does this grayscale audit confirm?',
    answer: 'Strong luminance hierarchy ensuring crisp legibility and instant focal reading',
    distractors: [
      'The poster must be submitted in black and white because color will ruin it',
      'All three visual elements are competing at identical mid-tone luminance',
      'The design lacks sufficient contrast between title and background',
    ],
    rationale: 'Clear separation across dark (90%), mid-tone (45%), and light (10%) tiers confirms an architecturally sound value structure that will stay legible for all viewers, including color-vision-deficient audiences.',
    wrongReasons: [
      'a strong grayscale skeleton actually empowers confident color choices rather than forbidding color.',
      '90%, 45%, and 10% represent three widely separated value steps, not identical mid-tones.',
      'pairing a 10% light cream title against a 90% deep charcoal ground achieves very high contrast.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A classmate calls a pale baby-pink watercolor wash "super saturated because it looks so bright and cheerful." What misconception needs gentle correction?',
    answer: 'Baby pink is high in value (light tint) yet low in chroma versus pure crimson',
    distractors: [
      'Baby pink has both the darkest value and the highest chroma possible',
      'Watercolor washes cannot possess value or saturation properties',
      'Saturation and value are exact synonyms measuring overall brightness',
    ],
    rationale: 'Mixing water or white into crimson raises lightness (high value) while diluting pigment purity (lower chroma), so pastel tints are light in value yet restrained in saturation.',
    wrongReasons: [
      'pale pink sits near the top of the light-dark scale (high value) and has diluted chroma.',
      'every painted or digital hue exhibits all three dimensions: hue, value, and saturation.',
      'value measures light-to-dark luminance independently of saturation (chromatic purity).',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which term describes a color’s pure named identity on the spectrum—such as teal, scarlet, or amber—before accounting for lightness or grayness?',
    answer: 'Hue',
    distractors: [
      'Value',
      'Leading',
      'Aperture',
    ],
    rationale: 'Hue is the spectral identity of a color family (red, yellow-green, blue-violet), independent of whether it appears as a pale tint, muted tone, or deep shade.',
    wrongReasons: [
      'value measures lightness or darkness rather than spectral color identity.',
      'leading refers to vertical line spacing in typography, not color properties.',
      'aperture is the lens opening controlling light and depth of field in photography.',
    ],
  },

  // Topic 3.2 (8 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A quiet botanical illustration uses blue-green, blue, and blue-violet in varied values to evoke calm early-morning mist. Which color harmony is being applied?',
    answer: 'Analogous harmony built from adjacent neighbors on the color wheel',
    distractors: [
      'Direct complementary harmony opposing colors across the wheel',
      'Triadic harmony spacing three hues 120 degrees apart',
      'Achromatic palette eliminating all color hues completely',
    ],
    rationale: 'Analogous schemes combine neighboring hues that share a common base color (here blue), naturally generating smooth transitions, visual unity, and serene emotional atmosphere.',
    wrongReasons: [
      'direct complements sit directly opposite one another (like blue and orange), not side by side.',
      'triadic schemes form an equilateral triangle across the wheel rather than three immediate neighbors.',
      'achromatic palettes contain only neutral blacks, grays, and whites with zero blue or violet.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why do many 2-D graphic designers choose a split-complementary palette (for example, deep indigo paired with warm yellow-orange and red-orange) over a raw 50/50 direct complementary pair?',
    answer: 'It delivers lively chromatic tension with richer nuance and gentler balance',
    distractors: [
      'Split-complementary palettes forbid any contrast between warm and cool hues',
      'Direct complements cannot be printed using standard graphic inks',
      'Split-complementary schemes eliminate the need to vary value or proportion',
    ],
    rationale: 'Splitting the complement into its two adjacent hues preserves vivid warm-cool energy while softening raw visual jarringness and providing a naturally richer three-hue hierarchy.',
    wrongReasons: [
      'indigo paired with yellow-orange and red-orange explicitly builds dynamic warm-cool contrast.',
      'direct complements print cleanly when balanced by value and dominance; splitting is an aesthetic refinement.',
      'every color scheme still benefits from intentional dominance (e.g., 70/20/10) and value separation.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A monochromatic poster built entirely from deep Prussian blue, mid denim blue, and pale ice blue succeeds visually without looking boring. What prevents monotony in a monochromatic scheme?',
    answer: 'Broad value contrast, varied saturation, and crisp figure-ground texture',
    distractors: [
      'Keeping every blue shape locked at the exact same mid-value brightness',
      'Adding random bright neon orange and green patches across the corners',
      'Removing all white negative space so dark ink saturates 100% of paper',
    ],
    rationale: 'Because hue stays constant in a monochromatic work, wide light-to-dark value steps, chroma restraint, and tactile contrast carry all focal energy while preserving seamless unity.',
    wrongReasons: [
      'locking every blue at one mid-value flattens the poster into unreadable dullness.',
      'introducing bright orange and green converts the scheme away from monochromatic harmony.',
      'eliminating light values removes the contrast that makes a single-hue composition sing.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Which set of three hues forms a classic triadic color harmony evenly spaced around the 12-part color wheel?',
    answer: 'Orange, green, and violet',
    distractors: [
      'Red, red-orange, and orange',
      'Blue and its direct opposite orange only',
      'Charcoal gray, silver gray, and ivory white',
    ],
    rationale: 'Triadic harmonies select three hues positioned 120 degrees apart (such as primary red/yellow/blue or secondary orange/green/violet), delivering playful vibrancy when one hue dominates and two accent.',
    wrongReasons: [
      'red, red-orange, and orange sit consecutively as an analogous group rather than 120 degrees apart.',
      'two opposite hues alone constitute a complementary dyad rather than a three-hue triad.',
      'grays and white form a neutral achromatic scheme containing no chromatic triad.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A poster uses an equal 50% area of full-chroma crimson and 50% full-chroma emerald green. Viewers complain that their eyes feel exhausted and unsure where to look first. What proportion rule resolves the clash while keeping the complementary palette?',
    answer: 'Make one muted hue dominant (~70–80%) and reserve high-chroma complement for a focal accent',
    distractors: [
      'Boost both red and green saturation even higher at an exact 50/50 split',
      'Add equal 25% blocks of full-chroma yellow and violet to create four competing zones',
      'Convert both halves to identical medium gray so neither hue survives',
    ],
    rationale: 'Applying proportional dominance (such as the 70/20/10 rule) and softening the dominant background lets the complementary accent shine powerfully without painful optical fighting.',
    wrongReasons: [
      'increasing saturation on an equal 50/50 split intensifies visual fatigue instead of resolving it.',
      'adding two more full-chroma equal blocks multiplies competition and collapses hierarchy.',
      'turning everything identical medium gray discards both the complementary concept and value contrast.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An editorial illustrator depicting a tense confrontation between urban machinery and fragile wild flora chooses desaturated steel-blue for the structures and sharp acid-amber for the sprouts. How does this palette serve the concept?',
    answer: 'Cool muted industrial blues recede while warm complementary amber accents leap forward',
    distractors: [
      'Warm amber visually retreats behind cool muted steel-blue structures',
      'Using muted blue and amber removes all emotional mood from the illustration',
      'Both hues belong to an achromatic grayscale scheme without temperature',
    ],
    rationale: 'Pairing a dominant cool desaturated neutral-blue ground with vibrant warm complementary accents naturally draws attention straight to the resilient sprouts and dramatizes the conceptual tension.',
    wrongReasons: [
      'warm saturated hues advance visually while cool muted tones recede, not the reverse.',
      'temperature contrast between cold steel and living warm amber directly intensifies emotional resonance.',
      'steel-blue and acid-amber are distinct chromatic temperatures rather than colorless grayscale.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is testing a restricted 3-to-4-color limited palette often a powerful strategy across an AP 2-D Sustained Investigation series?',
    answer: 'Restrained palettes unify a series while encouraging inventive value and mixing craft',
    distractors: [
      'Limited palettes prevent artists from creating any tints, tones, or shades',
      'Using only three inks violates AP Art and Design portfolio diversity rules',
      'Full 64-color rainbow palettes always produce stronger compositional unity',
    ],
    rationale: 'Limiting hues—as in classic screenprinting or risograph zines—forces disciplined value planning, encourages rich optical mixing, and unifies all 15 portfolio slides with a recognizable visual signature.',
    wrongReasons: [
      'just three pigments or inks yield dozens of tints, tones, shades, and rich mixed neutrals.',
      'College Board welcomes purposeful limited palettes across printmaking, graphic design, and painting.',
      'unrestrained rainbow palettes frequently fracture unity unless tightly controlled by value.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What is a "tetradic" (double-complementary) color scheme, and what primary risk must a 2-D designer manage when using it?',
    answer: 'Two complementary pairs (four hues); risks chaos unless one hue clearly dominates',
    distractors: [
      'A single hue mixed with white; risk of excessive chromatic clash',
      'Four shades of pure black ink; risk of overly bright neon vibration',
      'Two neighboring hues only; risk of lacking any shared color family',
    ],
    rationale: 'Tetradic palettes offer immense chromatic richness across two complementary pairs, but balancing four competing hues demands strict area dominance and neutral breathing room so hierarchy holds.',
    wrongReasons: [
      'one hue mixed with white is a monochromatic tint range, not a four-hue tetradic scheme.',
      'shades of pure black are achromatic neutrals with zero neon chroma.',
      'two neighboring hues form a narrow analogous pair rather than two complementary pairs.',
    ],
  },

  // Topic 3.3 (8 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In Josef Albers’s classic studio exercises on color interaction, identical small gray rectangles placed inside two different colored backgrounds appear to look like two completely different colors. What principle explains this perceptual shift?',
    answer: 'Simultaneous contrast, where surrounding colors alter perceived hue and value',
    distractors: [
      'Pigment decay caused by sunlight fading one gray square faster',
      'Linear perspective converging parallel gray edges toward a horizon',
      'Printer misalignment shifting cyan ink onto one of the rectangles',
    ],
    rationale: 'Simultaneous contrast demonstrates that color perception is relational: the human visual cortex shifts an enclosed swatch toward the complement and opposite lightness of whatever hue surrounds it.',
    wrongReasons: [
      'the shift happens instantly in human perception even when both center squares use identical ink or pixels.',
      'linear perspective concerns spatial recession of lines rather than adjacent chromatic perception.',
      'Albers proved the exact same physical pigment or pixel value looks different purely due to surrounding context.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A graphic designer places an identical medium-value ochre square inside a dark charcoal field on Panel A and inside a bright white field on Panel B. How will the ochre square appear on Panel A compared with Panel B?',
    answer: 'Lighter and more luminous against the dark charcoal than against bright white',
    distractors: [
      'Much darker against the dark charcoal than against the bright white field',
      'Identical in apparent lightness on both panels because pixels did not change',
      'Completely invisible against charcoal while glowing neon against white',
    ],
    rationale: 'Simultaneous value contrast pushes enclosed shapes in the opposite direction of their surround: a dark surround makes the mid-value ochre look noticeably brighter, while a bright white surround makes it read darker.',
    wrongReasons: [
      'value contrast shifts apparent lightness away from the surround—brighter on dark, darker on light.',
      'human perception evaluates luminance relative to neighboring values rather than reading raw RGB numbers.',
      'mid-value ochre contrasts crisply against dark charcoal rather than disappearing.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why do color theorists emphasize that color temperature (warm vs. cool) is relative rather than absolute?',
    answer: 'A single hue like greenish-yellow reads cool beside fiery red-orange yet warm beside icy blue',
    distractors: [
      'Because digital monitors swap warm reds and cool blues every ten minutes',
      'Because blue pigments physically heat up under studio gallery spotlights',
      'Because only pure primary yellow possesses any measurable color temperature',
    ],
    rationale: 'Every color family contains warmer and cooler leans (e.g., warm ultramarine vs. cool phthalo blue, or warm cadmium red vs. cool alizarin crimson), shifting perception depending on neighboring hues.',
    wrongReasons: [
      'calibrated monitors remain stable; the relativity of warm and cool occurs in human color comparison.',
      'color temperature describes visual psychological warmth/coolness, not physical thermal heat of paint.',
      'all chromatic hues—including greens, violets, reds, and blues—exhibit relative warm and cool biases.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When does intense optical vibration (chromostereopsis) between adjacent pure complementary colors of equal value become a purposeful studio tool rather than an error?',
    answer: 'When intentionally evoking psychedelic energy, sensory overload, or optical-art shimmer',
    distractors: [
      'When setting 9-point body paragraphs in a dense museum research catalog',
      'When designing accessible emergency exit signs meant for effortless reading',
      'When aiming for serene, soothing bedtime illustration calmness',
    ],
    rationale: 'While equal-value vibrating complements harm long-form readability, Op Art and expressive poster designers occasionally harness optical shimmer deliberately to embody electric tension or visual disorientation.',
    wrongReasons: [
      'small catalog body copy demands calm high-value legibility rather than eye-straining vibration.',
      'emergency wayfinding requires instant accessible contrast, never vibrating optical fatigue.',
      'vibrating complementary borders feel jarring and electric, the opposite of serene calm.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In screenprinting and halftone graphic design, tiny side-by-side dots of pure cyan and yellow ink blend in the viewer’s eye at normal viewing distance to read as luminous green. What is this phenomenon called?',
    answer: 'Optical color mixing',
    distractors: [
      'Physical opaque glazing',
      'Keystone compression',
      'Monochromatic value flattening',
    ],
    rationale: 'Optical mixing (seen in Pointillism, risograph/CMYK halftones, and woven textiles) lets the viewer’s eye fuse adjacent unmixed dots of pure pigment, creating vibrant luminosity distinct from palette mixing.',
    wrongReasons: [
      'opaque glazing layers physical paint films directly atop one another rather than juxtaposing side-by-side dots.',
      'keystone compression refers to geometric perspective skew, not dot-based color blending.',
      'blending cyan and yellow dots produces vibrant green rather than flat monochrome.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In general spatial color perception on a flat 2-D surface, how do warm saturated hues behave compared with cool desaturated hues?',
    answer: 'Warm saturated hues visually advance forward; cool desaturated hues visually recede',
    distractors: [
      'Cool pale blues leap aggressively forward while bright reds sink into shadow',
      'Color temperature creates zero illusion of foreground-to-background depth',
      'Only black and white ink can ever create spatial depth on paper',
    ],
    rationale: 'Because warm, high-chroma accents draw strong focal focus and atmospheric light scatters distant scenes cooler and grayer, warm hues tend to step forward while cool muted tones settle back.',
    wrongReasons: [
      'pale cool tones naturally recede like distant sky and mountains, whereas warm chroma advances.',
      'warm-cool temperature contrast is one of the primary drivers of spatial illusion in 2-D art.',
      'chromatic temperature works hand in hand with value and overlapping to build rich spatial depth.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student paints a portrait bathed in warm golden sunset light and mixes neutral black directly into the skin tone for shadows, resulting in dull, muddy shadows. Applying color temperature theory, what produces far more luminous natural shadows?',
    answer: 'Cool the shadow tones slightly (toward muted violet-blue) to contrast the warm golden light',
    distractors: [
      'Paint the shadows brighter pure neon orange than the sunlit highlights',
      'Use identical warm golden-yellow everywhere eliminating all shadow planes',
      'Outline every shadow border with thick jet-black marker lines',
    ],
    rationale: 'Under warm sunlight, shadows pick up cool ambient sky bounce and read richer when shifted slightly cooler (warm light -> cool shadow, cool light -> warm shadow) instead of deadening with flat black.',
    wrongReasons: [
      'making shadows brighter neon orange destroys tonal form and breaks warm-light realism.',
      'eliminating shadow planes altogether flattens dimensional modeling on the face.',
      'thick black marker outlines flatten tonal light transitions into cartoon contours.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist evaluate mixed gouache or digital swatches directly touching each other on the planned paper tone rather than testing each color separately on bright white scrap paper?',
    answer: 'Simultaneous contrast and paper warmth shift how colors interact once placed together',
    distractors: [
      'Scrap paper physically alters the chemical formula of dry acrylic polymers',
      'White paper prevents any color from showing its true hue name',
      'Testing colors separately is prohibited under studio safety guidelines',
    ],
    rationale: 'Because surrounding hues and toned grounds immediately shift apparent value and temperature, judging swatches side by side on the actual substrate prevents unpleasant surprises in the finished artwork.',
    wrongReasons: [
      'the change is optical perception in context rather than a chemical alteration of paint polymers.',
      'colors look clear on white paper, yet their perceived brightness and warmth shift once surrounded by neighbors.',
      'color-swatch arrangement is a studio craft decision unrelated to safety regulations.',
    ],
  },

  // Topic 3.4 (8 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A minimalist winter photography series keeps nearly 85% of tones in pale whites, silvers, and soft dove grays with only tiny dark accents for tree twigs. Which tonal key defines this series?',
    answer: 'High-key value range emphasizing airy lightness and delicacy',
    distractors: [
      'Low-key nocturnal range dominated by deep blacks and shadows',
      'Full-chroma neon range excluding neutral grays completely',
      'Broken keystone range caused by tilted architectural framing',
    ],
    rationale: 'High-key compositions cluster predominantly in the lightest third of the value scale, conveying atmosphere, quiet purity, frostiness, or stark openness.',
    wrongReasons: [
      'low-key compositions cluster in deep dark shadows, the opposite of pale silver winter light.',
      'silvers and dove grays are low-chroma neutrals rather than full-chroma neon hues.',
      'keystone distortion is a perspective tilt artifact, not a tonal value register.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A studio photographer shoots an intimate portrait inside a darkened room illuminated solely by a narrow shaft of side window light, leaving 80% of the frame in deep velvet shadows. What emotional tone does this low-key chiaroscuro structure create?',
    answer: 'Heightened drama, introspection, and intense focus on the illuminated planes',
    distractors: [
      'Breezy pastel lightness typical of a bright mid-day beach postcard',
      'Flat shadowless documentation hiding all sculptural face contours',
      'Accidental underexposure showing zero control of studio light',
    ],
    rationale: 'Intentional low-key chiaroscuro concentrates light strictly where emotional attention belongs, using expansive dark negative space to evoke mystery, solitude, and sculptural depth.',
    wrongReasons: [
      'deep velvet shadows and dramatic side light evoke moody intensity rather than breezy pastel brightness.',
      'directional side light carves strong sculptural contours rather than flattening the face.',
      'a controlled lit focal plane against rich shadows demonstrates purposeful low-key mastery, not an accident.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In a layered cut-paper collage showing five receding city street planes, why does the artist place crisp jet-black silhouettes in the foreground and progressively lighter, cooler gray-blue paper toward the horizon?',
    answer: 'To build convincing spatial depth through atmospheric perspective and value recession',
    distractors: [
      'Because dark paper is too heavy to glue onto the upper half of the board',
      'To make distant skyscrapers appear closer than foreground streetlamps',
      'To flatten all five layers into one indistinguishable decorative pattern',
    ],
    rationale: 'Stepping values lighter, cooler, and lower-contrast as planes move back imitates natural atmospheric haze, creating unmistakable depth across purely flat 2-D paper layers.',
    wrongReasons: [
      'archival adhesive holds dark or light paper anywhere; the tonal gradient is an intentional depth illusion.',
      'high-contrast dark silhouettes advance to the foreground while pale gray-blues recede.',
      'graduated value steps clearly separate the five layers spatially rather than flattening them.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How does "edge quality" (hard sharp edges vs. soft lost edges) interact with value contrast to guide a viewer’s eye across a 2-D painting or photograph?',
    answer: 'Hard edges paired with high value contrast pull immediate focus; soft low-contrast edges recede',
    distractors: [
      'Blurry low-contrast corners always capture attention faster than sharp focal highlights',
      'Every contour in a strong 2-D work must be equally razor-sharp from edge to edge',
      'Edge sharpness affects only 3-D carved marble and has no impact in 2-D art',
    ],
    rationale: 'Human vision locks naturally onto sharp edges with strong luminance jumps while gliding effortlessly across soft, diffused transitions—making edge control a subtle powerhouse of visual hierarchy.',
    wrongReasons: [
      'soft low-contrast zones purposefully step back so sharp focal zones dominate.',
      'uniform razor-sharp outlines everywhere flatten depth and create visual stiffness.',
      'edge control is fundamental across photography (bokeh), painting, digital illustration, and printmaking.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student’s digital landscape looks mysteriously flat even though distant mountains are drawn smaller than foreground rocks. Inspecting the file reveals the distant mountain ridge has deep black shadows and fiery orange highlights identical to the foreground. What fix restores convincing depth?',
    answer: 'Lift distant shadows lighter, mute saturation, cool the hue, and soften mountain ridge edges',
    distractors: [
      'Outline the distant mountains in thicker pure black lines to clarify their silhouette',
      'Increase contrast and neon orange saturation on the far horizon',
      'Make the foreground rocks pale low-contrast gray while keeping mountains jet black',
    ],
    rationale: 'Scale diminution alone fails when deep darks and fiery chroma yank the background forward; applying atmospheric perspective (lighter shadows, cooler muted chroma, softer edges) instantly pushes the mountains back.',
    wrongReasons: [
      'thick jet-black outlines pull the distant horizon forward into the foreground plane.',
      'boosting horizon contrast and orange saturation worsens the flattening problem.',
      'inverting foreground pale and background jet black contradicts natural atmospheric depth cues.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What is a "notan" study in 2-D visual design preparation?',
    answer: 'A stark two-value black-and-white study testing balance of light and dark masses',
    distractors: [
      'A twelve-hue color wheel painted exclusively in neon watercolors',
      'A high-speed shutter photograph freezing splashing water droplets',
      'A legal attribution checklist for licensing commercial fonts',
    ],
    rationale: 'Originating from Japanese design principles ("light-dark harmony"), a notan distills a composition into pure black and pure white shapes so the designer verifies bold underlying structure before adding mid-tones or color.',
    wrongReasons: [
      'notan strips away color completely to isolate pure two-value light-dark harmony.',
      'freezing splashing water describes fast photographic shutter speed rather than a two-value layout study.',
      'font licensing is a legal graphic-craft check unrelated to notan value composition.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When an entire 2-D artwork hovers within 40%–60% middle grays without intentional high-key or low-key purpose, what visual problem typically results?',
    answer: 'Muddy mid-tone monotony lacking focal punch and tonal clarity',
    distractors: [
      'Dramatic chiaroscuro contrast evoking theatrical spotlighting',
      'Crisp silhouette legibility readable from fifty feet away',
      'Vibrant simultaneous contrast between pure primary hues',
    ],
    rationale: 'Unintentional mid-value clustering robs a work of dark anchors and bright highlights, making forms merge weakly; deliberately pushing lights lighter and darks darker restores sculptural energy.',
    wrongReasons: [
      'chiaroscuro demands sweeping contrast between deep darks and bright lights, not narrow mid-grays.',
      'narrow 40%–60% contrast blurs silhouettes at a distance rather than reading crisply.',
      'narrow mid-grays lack intense pure chromatic energy.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In photographic post-processing, inspecting a tonal "histogram" helps a 2-D artist catch which technical flaw before printing or uploading?',
    answer: 'Clipped white highlights or crushed dark shadows losing essential texture detail',
    distractors: [
      'Misspelled words inside the Sustained Investigation written evidence',
      'Whether a camera tripod was aligned strictly parallel to a flat painting',
      'How many fonts are installed in the studio computer’s system library',
    ],
    rationale: 'A histogram graphs pixel distribution from pure black (left) to pure white (right), letting photographers verify intentional tonal key while preventing unintended blown highlights or blocked-up shadow detail.',
    wrongReasons: [
      'histograms analyze pixel luminance distribution, not spelling in written text.',
      'keystone geometry requires checking grid alignment rather than a luminance histogram.',
      'installed system font count is unrelated to image exposure and tonal distribution.',
    ],
  },

  // Topic 3.5 (8 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'How do additive RGB (screen) and subtractive CMYK (print) color models fundamentally differ?',
    answer: 'RGB mixes emitted light toward white; CMYK mixes light-absorbing inks toward dark neutral',
    distractors: [
      'RGB is used strictly for oil painting while CMYK controls phone OLED displays',
      'Mixing full Red, Green, and Blue light produces pure jet black on a monitor',
      'CMYK prints a wider range of glowing neon hues than backlit RGB monitors',
    ],
    rationale: 'Digital displays emit Red, Green, and Blue light (additive -> full combination creates white), whereas printed inks (Cyan, Magenta, Yellow, plus Black/Key) subtract reflected wavelengths from white paper.',
    wrongReasons: [
      'the roles are reversed: RGB powers illuminated displays while CMYK powers physical ink printing.',
      'combining maximum Red, Green, and Blue light creates bright white, not jet black.',
      'backlit RGB displays exhibit a noticeably wider vibrant gamut than physical CMYK inks on paper.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does commercial four-color printing add "K" (Key/Black) ink instead of relying solely on mixing Cyan, Magenta, and Yellow (CMY) for deep blacks and crisp body typography?',
    answer: 'Real CMY inks mix to muddy dark brown and waste heavy ink; K ensures crisp, true black',
    distractors: [
      'Cyan, Magenta, and Yellow inks cannot touch each other on coated paper',
      'K stands for "Kerning" and adjusts letter spacing inside the printer driver',
      'Adding K ink converts a physical paper sheet into a backlit RGB monitor',
    ],
    rationale: 'Because physical pigments are imperfect absorbers, stacking 100% C+M+Y yields muddy brownish gray, saturates paper wetly, and misregisters tiny text—so dedicated K (Key/Black) ink guarantees razor-sharp blacks.',
    wrongReasons: [
      'C, M, and Y overprint continually to build full-color photographic halftones on paper.',
      'K stands for "Key" (the black registration key plate), not typographic kerning.',
      'paper remains reflective subtractive media regardless of adding black ink.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What resolution standard is recommended when setting up a raster digital canvas intended for a crisp 18×24-inch printed poster?',
    answer: '300 PPI (pixels per inch) at the full 18×24-inch physical print dimensions',
    distractors: [
      '72 PPI at 3×4 inches, then stretched 600% larger right before printing',
      '10 PPI so the image file size stays tiny for email attachment',
      'Resolution does not matter because printers invent missing fine detail automatically',
    ],
    rationale: 'Working at 300 PPI at final physical dimensions (5400 × 7200 pixels for 18×24 inches) keeps photographic textures and rasterized edges razor-sharp under close exhibition viewing.',
    wrongReasons: [
      'stretching a tiny 72 PPI file sixfold produces severe pixelation, blur, and stair-stepped edges.',
      '10 PPI reduces a poster into giant blocky squares completely unsuitable for print craft.',
      'printers cannot recover genuine sharp detail missing from an under-resolved raster file.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What is "soft-proofing" in a digital design workflow, and when should a 2-D artist use it?',
    answer: 'Previewing a target printer/paper CMYK profile on screen to catch dull gamut shifts',
    distractors: [
      'Blurring sharp vector outlines softly so printed posters look out of focus',
      'Lowering monitor brightness to zero while sketching rough thumbnails',
      'Skipping physical test prints completely because screens match paper 100%',
    ],
    rationale: 'Soft-proofing previews out-of-gamut colors (especially electric blues, cyans, and bright oranges) inside the target printer/paper ICC profile so designers can rebalance hues proactively before wasting ink and paper.',
    wrongReasons: [
      'soft-proofing checks color accuracy without blurring vector sharpness.',
      'darkening a screen hides tonal detail rather than simulating print ICC profiles.',
      'soft-proofing narrows surprises before running a quick physical proof strip, though paper texture still merits testing.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why should AP 2-D Art and Design students export their final uploaded digital portfolio JPEGs in the sRGB color space rather than raw CMYK?',
    answer: 'sRGB renders reliably across standard web browsers and monitors used by portfolio readers',
    distractors: [
      'CMYK files automatically delete all typography when uploaded online',
      'sRGB converts color illustrations into black-and-white notan diagrams',
      'Web browsers can display only physical paper scans, never digital illustrations',
    ],
    rationale: 'AP digital portfolios are evaluated on calibrated displays via web portals where sRGB is the universal standard; uploading raw CMYK or untagged wide-gamut files risks jarring color shifts on screen.',
    wrongReasons: [
      'CMYK does not delete typography, yet browsers frequently display raw CMYK colors inaccurately or overly bright.',
      'sRGB is a full-color RGB profile, not a black-and-white conversion.',
      'digital illustrations and photography display cleanly online when properly saved in sRGB.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A designer builds a poster on uncoated warm cream cotton paper and wonders why printed bright white highlights look cream-tinted instead of stark snow white. What print principle explains this?',
    answer: 'Standard CMYK printers lack opaque white ink, so "white" is the bare paper tone',
    distractors: [
      'The printer ran out of white liquid toner inside its fifth cartridge',
      'Uncoated cotton paper automatically converts white ink into yellow dye',
      'Cream paper can only be printed in grayscale without cyan or magenta',
    ],
    rationale: 'Because conventional CMYK inks are translucent and omit white ink, the lightest value of any print equals the uninked surface of the chosen paper—making substrate tone an integral part of color planning.',
    wrongReasons: [
      'standard four-color CMYK printers have no white ink cartridge at all.',
      'paper tone shows directly wherever zero ink is laid down rather than chemically yellowing white ink.',
      'full-color CMYK prints richly on warm cotton paper, with the warm paper harmonizing all highlights.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When preparing a full-bleed 2-D poster for commercial trimming, why do graphic designers extend background colors or photos 0.125 inches beyond the final trim line ("bleed")?',
    answer: 'To prevent accidental thin white paper slivers along edges if the cutter shifts slightly',
    distractors: [
      'To add an extra decorative white frame around the outer perimeter',
      'Because ink naturally evaporates from the center toward the outer corners',
      'To reduce the final pixel resolution before converting to sRGB',
    ],
    rationale: 'Mechanical paper guillotines have tiny sub-millimeter tolerances; extending edge-to-edge artwork into a 1/8-inch bleed ensures crisp full-bleed borders with zero unintended white slivers.',
    wrongReasons: [
      'bleed specifically eliminates unintended white slivers rather than creating a white frame.',
      'bleed compensates for mechanical paper-trimming tolerances, not ink evaporation.',
      'bleed adds canvas area around the trim edge without lowering print PPI resolution.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What advantage do vector graphics (built from mathematical curves in Illustrator or Inkscape) hold over raster pixel files for logos and typographic posters?',
    answer: 'Vector paths scale infinitely to banner or stamp size with crisp edges and no blur',
    distractors: [
      'Vector files automatically capture natural lens bokeh inside a darkroom',
      'Vector paths blur softly whenever scaled larger than 8×10 inches',
      'Vector software forbids using CMYK or Pantone spot color profiles',
    ],
    rationale: 'Because vector artwork stores mathematical Bézier paths rather than fixed pixel grids, logos and type remain infinitely crisp across business cards, gallery posters, and giant banners.',
    wrongReasons: [
      'optical lens bokeh belongs to camera photography (raster capture), not mathematical vector paths.',
      'blurring on enlargement is a raster limitation; vectors remain completely razor-sharp at any scale.',
      'vector design tools fully support CMYK, sRGB, and spot-color printing workflows.',
    ],
  },

  // ===================== UNIT 4: 2-D MEDIA, PROCESSES & ETHICS (40 items) =====================
  // Topic 4.1 (8 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In typography, what is the exact difference between "leading" and "tracking"?',
    answer: 'Leading sets vertical baseline-to-baseline line spacing; tracking sets uniform horizontal letter spacing',
    distractors: [
      'Leading adjusts space between just two letters while tracking sets page margin width',
      'Leading applies only to serif fonts while tracking applies only to photography',
      'Both terms describe stretching letters horizontally to fill a wider column',
    ],
    rationale: 'Named after lead strips once placed between metal type lines, leading controls vertical breathing room between stacked lines, whereas tracking uniformly tightens or loosens horizontal spacing across a text span.',
    wrongReasons: [
      'adjusting space between one specific pair of letters is kerning, not leading.',
      'both leading and tracking apply universally across serif, sans-serif, and display typography.',
      'distorting glyph proportions horizontally is poor typographic craft distinct from clean spacing controls.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student designing an exhibition poster uses six unrelated novelty fonts (comic script, gothic blackletter, grunge stencil, futuristic techno, hand-drawn brush, and thin serif) on one 11×17 sheet. How does this affect graphic craft?',
    answer: 'Competing font personalities fracture tone and destroy clear typographic hierarchy',
    distractors: [
      'Six novelty fonts automatically signal advanced versatility and calm unity',
      'Mixing decorative fonts guarantees effortless legibility at twenty feet',
      'AP 2-D graphic design requires at least five different fonts per poster',
    ],
    rationale: 'Disciplined graphic design generally limits a layout to 2–3 complementary typefaces (or varied weights of one superfamily), letting scale, weight, and spacing establish hierarchy without stylistic chaos.',
    wrongReasons: [
      'clashing novelty fonts create visual noise rather than calm unity or craft control.',
      'combining decorative script, blackletter, and grunge styles harms distance legibility severely.',
      'strong editorial and poster design favors restraint (often 1–2 font families) rather than a five-font quota.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why do professional graphic designers avoid grabbing the side handle of a text box to horizontally stretch or squash a typeface by 140%?',
    answer: 'Arbitrary scaling distorts carefully engineered thick-thin stroke weights and optical balance',
    distractors: [
      'Stretched fonts cannot be saved inside PDF or JPEG digital files',
      'True condensed or extended font weights do not exist in modern typography',
      'Horizontal stretching automatically improves serif legibility on small captions',
    ],
    rationale: 'Type designers calibrate vertical stems, horizontal crossbars, and curved bowls optically; mechanically squashing or stretching type warps those proportions, whereas genuine Condensed or Extended weights preserve craft.',
    wrongReasons: [
      'software will export distorted type, making visual craft vigilance the designer’s own responsibility.',
      'high-quality type families specifically include optically engineered Condensed, Regular, and Extended styles.',
      'distorting letter proportions degrades rather than improves caption readability.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student needs to place white informational text across a detailed, high-contrast city photograph on an event flyer. Which technique preserves both crisp readability and strong 2-D visual design?',
    answer: 'Position type inside a quiet dark negative zone or add a subtle translucent dark tonal scrim',
    distractors: [
      'Place thin light-gray script directly over bright sunlit windows and dark shadows',
      'Wrap every single letter in a harsh thick neon-green drop shadow over bright clutter',
      'Reduce the text size to 6 points so readers focus strictly on the photograph',
    ],
    rationale: 'Placing type within natural low-detail dark negative space—or subtly darkening the region behind the text with a gentle gradient scrim—guarantees accessible luminance contrast cleanly.',
    wrongReasons: [
      'light-gray script crossing bright sunlit highlights vanishes and becomes unreadable.',
      'clunky neon drop shadows add amateur visual noise instead of integrating text cleanly.',
      'shrinking essential flyer details to 6 points defeats graphic communication.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In typographic anatomy, what visual feature distinguishes a "serif" typeface (like Garamond) from a "sans-serif" typeface (like Helvetica)?',
    answer: 'Small finishing strokes (feet/brackets) projecting from the ends of main letter stems',
    distractors: [
      'Serifs can be printed only in bold red ink while sans-serifs print only in black',
      'Sans-serif letters always lean diagonally like handwritten calligraphy',
      'Serif fonts contain only uppercase letters with zero lowercase alphabet',
    ],
    rationale: 'Serifs are the tiny decorative or structural terminal strokes at letter ends that guide horizontal eye tracking in print, while "sans-serif" (literally "without serif") omits them for clean geometric modernity.',
    wrongReasons: [
      'both serif and sans-serif families can be rendered in any color or ink.',
      'italic leaning styles exist inside both serif and sans-serif families.',
      'classic serif typefaces like Garamond feature full uppercase, lowercase, and italic sets.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'When designing a multi-panel zine about botanical taxonomy, a student aligns all body paragraphs cleanly along a shared baseline grid and flush-left rag, leaving generous outer thumb margins. What graphic-craft benefits result?',
    answer: 'Effortless reading rhythm, clean vertical anchors, and cohesive editorial polish',
    distractors: [
      'Wasted empty paper edges that signal incomplete design execution',
      'Forced awkward rivers of stretched word gaps common in narrow justified columns',
      'Confusion about where each new paragraph starts on every spread',
    ],
    rationale: 'Flush-left alignment avoids the awkward stretched word-spacing "rivers" of narrow full justification, while shared baseline grids and generous thumb margins create comfortable, publication-grade elegance.',
    wrongReasons: [
      'generous outer margins give hands space to hold a printed zine without covering text and frame the layout gracefully.',
      'rivers of uneven whitespace happen in narrow forced-justified text, whereas flush-left rag prevents them.',
      'consistent flush-left edges establish crystal-clear vertical starting anchors for every paragraph.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In expressive 2-D poster art ("type as image"), how can letterforms function as both linguistic message and primary visual illustration?',
    answer: 'Using letter scale, cropping, overlap, and negative counters to enact the concept',
    distractors: [
      'By hiding tiny unreadable words inside a random unrelated floral border',
      'By pasting a dense unformatted essay page onto a poster with zero hierarchy',
      'By removing all contrast so letters blend invisibly into the background',
    ],
    rationale: 'Treating typography as active 2-D form—fracturing letters to evoke earthquake tremors, or towering condensed capitals to echo skyscrapers—fuses verbal meaning and visual architecture seamlessly.',
    wrongReasons: [
      'burying tiny words inside an unrelated border treats text as an afterthought rather than primary visual form.',
      'an unformatted wall of text lacks visual hierarchy and expressive spatial structure.',
      'invisible low-contrast letters fail both visually and communicatively.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does setting an entire 150-word museum wall paragraph in ALL CAPS with tight negative tracking generally harm readability?',
    answer: 'Uniform rectangular block heights erase distinctive lowercase ascenders and descenders',
    distractors: [
      'Uppercase letters cannot be printed cleanly at 300 PPI resolution',
      'All-caps text uses too much open whitespace between individual words',
      'Readers recognize words faster when every letter touches tightly without spacing',
    ],
    rationale: 'Fluent readers recognize word silhouettes rapidly via lowercase ascenders (b, d, h) and descenders (g, p, y); long blocks of tightly tracked all-caps flatten those shapes into taxing uniform bricks.',
    wrongReasons: [
      'the problem is human reading cognition, not a technical printing resolution flaw.',
      'tight negative tracking crowds letters together rather than adding excessive word whitespace.',
      'cramping letters tightly without optical breathing room slows word recognition considerably.',
    ],
  },

  // Topic 4.2 (8 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What three camera controls form the photographic "exposure triangle" governing image brightness and visual craft?',
    answer: 'Aperture (f-stop), shutter speed, and ISO sensitivity',
    distractors: [
      'Kerning, tracking, and leading',
      'Hue, pigment binder, and paper tooth',
      'Trim bleed, halftone screen, and brayer pressure',
    ],
    rationale: 'Aperture controls lens opening and depth of field, shutter speed controls exposure time and motion capture, and ISO controls sensor light sensitivity and grain/noise—balancing together for every exposure.',
    wrongReasons: [
      'kerning, tracking, and leading are typographic spacing controls in graphic design.',
      'hue, binder, and paper tooth belong to painting and pigment materials.',
      'bleed, halftones, and brayer pressure relate to printmaking and commercial print production.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student photographing a rushing urban train platform wants the speeding commuter train to streak into luminous ghostlike motion blur while a solitary waiting passenger stands tack-sharp. Which technical setup achieves this effect?',
    answer: 'Mount the camera on a steady tripod and shoot at a slow shutter speed such as 1/4 second',
    distractors: [
      'Hand-hold the camera at a very fast 1/2000-second shutter speed in harsh flash',
      'Shake the camera vigorously on purpose during a 1/1000-second exposure',
      'Set ISO to maximum 25,600 at noon so digital noise blurs the entire frame',
    ],
    rationale: 'Locking the camera on a tripod keeps stationary architecture and the still commuter razor-sharp while a slow shutter speed (e.g., 1/4s–1/2s) records the moving train as expressive directional motion streaks.',
    wrongReasons: [
      'a 1/2000-second shutter freezes the moving train completely solid rather than creating motion blur.',
      'shaking the camera blurs both the standing passenger and the platform indiscriminately.',
      'extreme noon ISO overexposes or fills the whole image with digital noise instead of directional motion blur.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An architectural photographer wants both crisp cobblestone texture three feet in front of the lens AND sharp historic facades two blocks away in the same image. Which aperture choice best achieves this deep depth of field?',
    answer: 'A narrow aperture such as f/11 or f/16 paired with appropriate shutter/tripod support',
    distractors: [
      'A wide-open aperture such as f/1.4 focused strictly on the nearest stone',
      'Direct pop-up on-camera flash fired from two blocks away',
      'Removing the lens entirely to blur foreground and background alike',
    ],
    rationale: 'Stopping down to a narrow aperture (larger f-number like f/11 or f/16) expands the zone of sharp focus from near foreground to distant background, ideal for sweeping architectural or environmental storytelling.',
    wrongReasons: [
      'wide-open f/1.4 yields razor-thin shallow depth of field that melts distant facades into heavy blur.',
      'small on-camera flash reaches only a few yards and does not expand optical depth of field.',
      'removing the lens eliminates focused image projection altogether.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How does "raking side light" (light striking a subject from nearly 90 degrees to the side) transform a 2-D photograph of weathered wooden doors compared with flat frontal light?',
    answer: 'Side light casts micro-shadows across grain and peeling paint, emphasizing tactile texture and depth',
    distractors: [
      'Side light erases every shadow so the wood looks smooth like flat plastic',
      'Frontal camera flash always reveals deeper surface relief than angled window light',
      'Lighting angle changes only color temperature and never affects perceived texture',
    ],
    rationale: 'Because light skimming across a surface illuminates raised ridges while leaving recessed grooves in shadow, side lighting dramatically sculpts physical texture and dimensional relief on a 2-D image.',
    wrongReasons: [
      'flattening shadows is the result of frontal direct light, whereas side light intensifies tactile shadows.',
      'direct on-axis flash fills in micro-shadows and hides surface relief rather than revealing it.',
      'lighting direction is one of the strongest determinants of visible surface texture and form modeling.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In photographic lighting, what visual effect does "rim lighting" (backlighting positioned behind a dark-toned subject) create?',
    answer: 'A crisp luminous edge halo separating the subject’s silhouette cleanly from a dark background',
    distractors: [
      'Even bright illumination flooding the front of the subject with zero shadows',
      'Complete erasure of the subject’s outline into the dark background',
      'Automatic conversion of a digital file into a cyanotype print',
    ],
    rationale: 'Rim lighting traces bright highlights along hair, shoulders, or object contours, carving dramatic figure-ground separation in low-key photography without brightening the moody background.',
    wrongReasons: [
      'even shadowless front illumination describes flat broad lighting rather than backlighting.',
      'rim light specifically prevents a dark subject from merging invisibly into a dark ground.',
      'cyanotype is a UV iron-salt contact printing process, not a studio backlighting effect.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student’s indoor twilight portrait shot at ISO 12,800 looks blotchy with distracting colored digital speckles across the shadows, undermining their quiet minimalist theme. What technical adjustment on a reshoot fixes the noise cleanly?',
    answer: 'Lower ISO (200–400), steady on a tripod, and widen aperture or slow shutter slightly',
    distractors: [
      'Push ISO even higher to 51,200 so the speckles become larger and brighter',
      'Turn off the room light completely and keep the exact same 1/1000-second shutter',
      'Crop tightly into a tiny 10% corner of the noisy image and enlarge it',
    ],
    rationale: 'High ISO amplifies electronic sensor signal along with unwanted chroma/luminance noise; gathering more real light via wider aperture or tripod-supported slower shutter lets you shoot cleanly at low ISO.',
    wrongReasons: [
      'pushing ISO higher intensifies digital grain and color blotching even further.',
      'removing light while holding a fast 1/1000s shutter severely underexposes the image.',
      'heavy cropping magnifies sensor noise and degrades print/screen clarity.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How does choosing a low camera angle looking upward at a subject change conceptual narrative compared with a high angle looking downward?',
    answer: 'Low angle conveys monumentality or power; high angle signals vulnerability or overview',
    distractors: [
      'Camera height never alters psychological power dynamics in photography',
      'High angle always makes a subject look towering and heroic',
      'Low angle is exclusively reserved for photographing tabletop food flat-lays',
    ],
    rationale: 'Camera elevation directly engages human spatial psychology: looking up elevates a figure against sky or ceilings, while looking down compresses scale and frames a subject within surrounding patterns.',
    wrongReasons: [
      'vantage point is one of the primary narrative levers of photographic composition.',
      'looking down compresses a subject and tends to diminish—rather than tower—their perceived dominance.',
      'tabletop food flat-lays are photographed from directly overhead (high angle), not low upward angles.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is shooting in RAW format (when available on a DSLR or mirrorless camera) advantageous over compressed JPEG for serious AP 2-D photographic work?',
    answer: 'RAW retains far greater highlight, shadow, and white-balance data for non-destructive tonal editing',
    distractors: [
      'RAW files automatically compose strong Rule-of-Thirds framing inside the lens',
      'RAW eliminates the need to focus sharply or set proper shutter speed',
      'RAW files can be uploaded directly to the AP portal without exporting sRGB JPEGs',
    ],
    rationale: 'Uncompressed RAW sensor data preserves 12-to-14-bit tonal depth, allowing subtle recovery of bright skies, rich shadow gradients, and clean white-balance shifts before exporting final sRGB JPEGs.',
    wrongReasons: [
      'file format records sensor light data and never replaces the photographer’s compositional framing.',
      'optical misfocus and unintended motion blur cannot be fixed simply by shooting RAW.',
      'final AP digital submissions still require exporting finished work to standard sRGB JPEG files.',
    ],
  },

  // Topic 4.3 (8 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In relief printmaking (such as linocut or woodcut), which portion of the carved block actually transfers ink onto the paper?',
    answer: 'The uncut raised surface areas remaining after surrounding sections are carved away',
    distractors: [
      'Only the deep recessed grooves carved down into the bottom of the block',
      'A porous silk mesh stretched tightly over a wooden frame with stencil film',
      'A smooth flat limestone slab treated with water-repelling greasy crayon',
    ],
    rationale: 'In relief printing, a brayer rolls ink strictly across the raised uncarved surface, leaving carved-out troughs white (paper color) and yielding bold graphic positive-negative contrast.',
    wrongReasons: [
      'ink held inside incised recessed grooves defines intaglio printmaking (etching/drypoint), not relief.',
      'pushing ink through a stenciled mesh defines screenprinting (serigraphy), not relief carving.',
      'grease-and-water repulsion on flat limestone defines lithography rather than relief.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is "screenprinting" (serigraphy) especially prized by 2-D poster artists creating vibrant multi-layer graphic editions?',
    answer: 'Squeegee-pulled opaque inks lay down crisp, flat saturated color planes and clean halftones',
    distractors: [
      'Screenprinting produces only faint pencil-like tonal grays without color',
      'Each screen can print strictly one single impression before dissolving',
      'Screenprinting automatically mirrors every letter backward onto the paper',
    ],
    rationale: 'Pushing rich pigment through finely meshed stencils allows bold solid color fields, crisp typography, intentional overprint blending, and consistent multi-copy poster editions—and prints right-reading without mirror reversal.',
    wrongReasons: [
      'screenprinting is celebrated specifically for intense, opaque, saturated flat ink layers.',
      'a properly exposed screen prints dozens or hundreds of consistent edition pulls rather than one monotype.',
      'unlike relief carving, screenprinting transfers ink directly through the stencil in right-reading orientation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What is a "reduction linocut" (suicide print), and why does it demand disciplined color-layer planning from lightest to darkest?',
    answer: 'Carving and printing progressively from one single block, permanently removing earlier color areas',
    distractors: [
      'Shrinking a finished digital poster down to postage-stamp size on a photocopier',
      'Using five separate untouched blocks so any earlier layer can be reprinted anytime',
      'Printing black ink first and hoping translucent yellow ink covers solid black completely',
    ],
    rationale: 'In reduction printing, one block is printed in the lightest color, carved further to preserve those light areas, inked in the next darker hue, and repeated—so earlier layers cannot be re-run once carved away.',
    wrongReasons: [
      'reduction printmaking is a carved block-printing technique, not digital size scaling.',
      'using separate preserved blocks for each color is multi-block registration rather than single-block reduction.',
      'translucent light colors struggle to cover solid dark black, so reduction editions work light-to-dark.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'How does a "monotype" differ fundamentally from relief, intaglio, or screenprint editions?',
    answer: 'It yields one unique single impression painted or rolled onto a smooth unetched plate',
    distractors: [
      'It requires carving permanent metal plates with acid for 500 identical copies',
      'It restricts artists strictly to black ink on glossy plastic sheets',
      'It is a digital vector file printed solely on commercial offset presses',
    ],
    rationale: 'Monotype combines painterly spontaneity with printmaking texture by rolling or painting ink onto a smooth glass or plexiglass plate and transferring one singular impression (plus a fainter ghost print) onto paper.',
    wrongReasons: [
      'acid-etched plates yielding large identical editions describe intaglio etching, not unique monotypes.',
      'monotypes welcome full color palettes, stencils, and textured paper overlays freely.',
      'monotype is a hands-on physical print transfer process rather than a digital offset workflow.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In tactile 2-D collage, how does combining torn deckle-edge paper beside razor-cut geometric strips enhance visual communication?',
    answer: 'Contrasting organic frayed edges against crisp machined edges enriches texture and conceptual tension',
    distractors: [
      'Using two edge qualities automatically makes the collage look accidental and messy',
      'Torn edges prevent archival adhesive from bonding paper to mat board',
      'Crisp geometric strips cannot appear in the same artwork as handmade paper',
    ],
    rationale: 'Deliberate edge contrast—soft feathery fibers beside knife-sharp diagonals—acts as a powerful tactile metaphor (e.g., human fragility juxtaposed against rigid urban grids).',
    wrongReasons: [
      'intentional contrast between organic torn edges and razor cuts signals refined material control.',
      'pH-neutral PVA glue bonds torn cotton rag fibers securely and cleanly onto heavy supports.',
      'juxtaposing contrasting materials and edge profiles is one of collage’s greatest strengths.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student’s two-color linocut edition shows accidental 1/4-inch white gaps on the left and overlapping dark smears on the right because the two blocks shifted differently on every pull. Which printmaking tool solves this immediately?',
    answer: 'A taped corner registration jig or pins locking paper and blocks identically',
    distractors: [
      'Pressing harder with a dry wooden spoon without aligning paper corners',
      'Carving both blocks smaller by half without measuring margins',
      'Diluting relief ink with plain water until it runs off the paper',
    ],
    rationale: 'A simple L-shaped registration jig (or Ternes Burton pins) seats each block and paper sheet in the exact same coordinates every time, delivering razor-clean color alignment across the edition.',
    wrongReasons: [
      'extra spoon pressure transfers more ink but cannot correct shifting block-to-paper alignment.',
      'shrinking the blocks leaves alignment uncontrolled and produces the same erratic gaps.',
      'thinning ink excessively causes runny smudges without fixing physical registration drift.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What creates the signature Prussian-blue silhouettes in a "cyanotype" sun print used frequently in AP 2-D mixed-media portfolios?',
    answer: 'UV sunlight exposing paper coated with light-sensitive iron salts, washed clean in water',
    distractors: [
      'Melting blue wax crayons with a hair dryer over photocopy paper',
      'Spraying blue aerosol paint directly through a plastic stencil',
      'Running cyan-only ink cartridges through a standard office inkjet printer',
    ],
    rationale: 'Invented in 1842, cyanotype is a camera-less photographic contact process: objects or digital negatives block UV rays on ferric-salt-coated rag paper, washing away unexposed areas to leave luminous white-on-Prussian-blue forms.',
    wrongReasons: [
      'melted wax creates encaustic-like texture rather than photographic UV cyanotype exposure.',
      'aerosol stencil spraying is a paint technique distinct from light-sensitive iron-salt chemistry.',
      'office inkjet cyan prints mimic color digitally without the authentic archival cyanotype photogram process.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'During critique of a mixed-media collage, reviewers remark that cut-out photographic figures look "pasted on top like stickers" disconnected from the painted architectural background. Which craft revision integrates figure and ground seamlessly?',
    answer: 'Unify lighting direction, glaze subtle shared color washes over seams, and echo background edges',
    distractors: [
      'Outline every pasted figure in bright white glue beads so the cut borders stand out higher',
      'Leave harsh cast shadows pointing left on the figure while background light comes from left',
      'Switch to glossy magazine cutouts with completely conflicting color temperature',
    ],
    rationale: 'Bridging disparate collage elements into one believable 2-D world requires aligning directional light, linking shared tonal washes or paper textures across edges, and resolving value transitions cleanly.',
    wrongReasons: [
      'thick visible glue beads worsen the "pasted sticker" separation and weaken studio craftsmanship.',
      'conflicting shadow directions break visual coherence instead of uniting the scene.',
      'clashing glossy finishes and mismatched color temperatures heighten disconnection.',
    ],
  },

  // Topic 4.4 (8 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Why should an artist executing wet acrylic washes, gouache, and layered paper collage choose 300 gsm (140 lb) cotton rag or heavyweight bristol board instead of 20 lb office copy paper?',
    answer: 'Heavyweight acid-free supports resist warping, tearing, and long-term yellowing',
    distractors: [
      'Thin office copy paper absorbs ten times more wet collage glue without buckling',
      'Cotton rag paper cannot hold pencil marks, ink, or acrylic pigment',
      'Heavyweight paper eliminates any need to plan composition or balance',
    ],
    rationale: 'Substrate selection is core studio craft: sturdy acid-free rag, heavyweight bristol, or primed panels keep wet mixed media flat, crisp, and archival—preventing distracting ripples during documentation.',
    wrongReasons: [
      'thin 20 lb copy paper buckles severely, wrinkles, and tears under wet washes and adhesives.',
      'cotton rag paper is specifically prized across drawing, printmaking, gouache, and collage for accepting media richly.',
      'strong archival materials support craftsmanship alongside, never instead of, strong 2-D composition.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which adhesive choice best ensures clean, non-yellowing, ripple-free bonding in archival paper collage?',
    answer: 'Thin, even coats of pH-neutral PVA glue or acrylic matte medium smoothed under wax paper',
    distractors: [
      'Thick globs of ordinary school glue squeezed only in the center so edges curl up',
      'Rubber cement or clear household office tape that yellows and peels brittlely over time',
      'Hot glue gun beads creating lumpy uneven bumps beneath flat thin paper',
    ],
    rationale: 'Acid-free PVA or archival acrylic matte medium applied evenly edge-to-edge and burnished smoothly beneath clean wax/parchment paper lays collage flat without bubbles, curling corners, or future yellowing.',
    wrongReasons: [
      'wet glue blobs placed only at the center leave edges lifting and ripple thin paper unevenly.',
      'rubber cement and standard office tape oxidize, turn amber-brown, and lose adhesion quickly.',
      'bulky hot-glue ridges distort flat 2-D paper surfaces and cast distracting shadows in photos.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How does layering translucent Japanese kozo (mulberry) paper or drafting vellum over ink drawings or photographs expand 2-D expressive possibilities?',
    answer: 'Physical translucency creates subtle atmospheric softening, visual depth, and veiled memory effects',
    distractors: [
      'Translucent paper blocks 100% of underlying imagery so nothing beneath stays visible',
      'Vellum turns flat 2-D collages automatically into freestanding 3-D sculptures',
      'Translucent layers remove all ability to control value contrast or edge clarity',
    ],
    rationale: 'Semi-transparent sheets physically veil selected zones—muting contrast and softening edges underneath—while leaving uncovered zones razor-sharp, creating nuanced real-surface hierarchy.',
    wrongReasons: [
      'blocking 100% of underlying imagery describes opaque stock, whereas kozo and vellum let tones glow through.',
      'thin layered papers mounted flat remain classic two-dimensional surface craft.',
      'strategically veiling background zones actually enhances focal contrast against crisp uncovered foregrounds.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Before painting fluid acrylic or gouache over a raw wooden panel for a 2-D graphic work, why do studio artists apply two thin sanded coats of acrylic gesso?',
    answer: 'Gesso seals wood tannins, prevents uneven absorption, and creates a uniform luminous surface',
    distractors: [
      'Gesso makes the wooden panel flexible enough to roll tightly into a tube',
      'Gesso turns matte gouache automatically into glossy photographic film',
      'Gesso is applied only after finishing the artwork to erase unwanted pencil lines',
    ],
    rationale: 'Priming raw wood with acrylic gesso prevents acidic wood oils from staining pigments yellow over time and provides consistent tooth so edges and flat color blocks paint cleanly.',
    wrongReasons: [
      'wooden panels remain rigid before and after gesso priming rather than rolling into tubes.',
      'gesso is an under-primer preparing the ground, not a glossy photo-emulsion topcoat.',
      'gesso is applied before painting begins, never after completion to erase marks.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'What practical step prevents smudged fingerprint marks and smeared charcoal or soft pastel across finished dry mixed-media 2-D works?',
    answer: 'Apply light archival fixative with proper ventilation and interleave glassine sheets',
    distractors: [
      'Stack wet paintings face-to-face tightly inside a humid backpack',
      'Coat raw charcoal heavily with thick wet school glue using bare fingers',
      'Scrub dry pastel surfaces briskly with a damp kitchen sponge',
    ],
    rationale: 'Light archival fixative applied safely with ventilation anchors powdery dry pigment, while acid-free glassine interleaving sheets protect finished surfaces during storage and studio transport.',
    wrongReasons: [
      'stacking unprotected works face-to-face transfers smears and sticks wet paint together.',
      'smearing wet glue across charcoal turns crisp drawings into muddy gray streaks.',
      'rubbing pastel with a wet sponge lifts and smears the dry pigment off the support.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student combines hand-stitched red cotton thread directly through a printed black-and-white family photograph on heavy rag paper to trace migration routes. Why does this mixed-media choice excel in AP 2-D craft?',
    answer: 'Tactile stitching embodies conceptual connection while maintaining flat 2-D elegance',
    distractors: [
      'Thread automatically disqualifies any photograph from AP 2-D Art and Design',
      'Mixing fiber and photography hides poor composition regardless of alignment',
      'Hand stitching is permitted only in AP 3-D textile sculpture portfolios',
    ],
    rationale: 'Purposeful hand-stitching across photographic paper introduces directional linear rhythm, warm chromatic focus, and rich material metaphor (mending, mapping, lineage) while operating squarely on a 2-D plane.',
    wrongReasons: [
      'textile/fiber-integrated surface art and stitched photography are well-established AP 2-D media.',
      'stitched lines still demand disciplined compositional alignment, balance, and hierarchy.',
      'flat embroidered or stitched paper works focus on 2-D surface design rather than 3-D volume.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why should an artist mixing opaque gouache and water-based ink over a glossy laser print test adhesion on a scrap strip first?',
    answer: 'Water-based media often bead up and flake off slick toner coatings without matte prep',
    distractors: [
      'Laser prints explode chemically when touched by ordinary tap water',
      'Gouache sticks permanently only to glossy glass and never to matte cotton paper',
      'Testing scraps slows studio work with zero technical benefit',
    ],
    rationale: 'Glossy toner and resin-coated photo papers repel water-based gouache or ink, causing beading and chipping; testing on a scrap reveals whether matte absorbent paper or a clear matte ground is needed.',
    wrongReasons: [
      'the issue is surface repulsion and flaking of paint off slick toner, not a chemical explosion.',
      'gouache adheres best to matte absorbent papers and resists slick glossy coatings.',
      'a two-minute scrap test saves hours of ruined final mixed-media craft.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When cutting crisp geometric collage pieces with a craft knife, what studio habit ensures clean straight edges and personal safety?',
    answer: 'Use a fresh sharp blade against a cork-backed metal ruler on a self-healing mat, cutting away from fingers',
    distractors: [
      'Force a dull rusted blade freehand over a bare wooden desk without a straightedge',
      'Pull the knife directly toward your supporting thumb while pressing against a plastic ruler',
      'Tear thick mat board roughly by hand whenever precision geometric corners are required',
    ],
    rationale: 'A sharp blade glides cleanly with light controlled passes against a slip-resistant cork-backed metal straightedge, preventing jagged torn paper fibers and protecting fingers from slips.',
    wrongReasons: [
      'dull blades require dangerous heavy force and tear ragged paper edges.',
      'plastic rulers let sharp blades slice right into the edge and pulling toward fingers risks severe injury.',
      'hand-tearing thick mat board produces fuzzy bevels rather than crisp geometric precision.',
    ],
  },

  // Topic 4.5 (8 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'A student finds a dramatic wildlife photograph online, prints it out, and faithfully repaints the exact same pose, framing, and lighting in gouache without altering the image. Under AP Art and Design ethics, how is this work classified?',
    answer: 'Plagiarism; transferring a copyrighted photograph into paint without transformation is disallowed',
    distractors: [
      'Fully original artwork because switching from photography to gouache changes ownership',
      'Acceptable fair use whenever the artist forgets who took the original photo',
      'Encouraged practice for Selected Works to prove accurate copying ability',
    ],
    rationale: 'College Board explicitly states that copying another person’s published photograph—even by repainting, drawing, or vector-tracing it by hand—constitutes plagiarism and risks score cancellation.',
    wrongReasons: [
      'merely changing medium from camera photo to gouache or vector does not create original visual authorship.',
      'forgetting or omitting the photographer’s name compounds rather than excuses copyright infringement.',
      'Selected Works evaluates original artistic synthesis, never uncredited copying of published photographs.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What is the most reliable, ethically bulletproof way for an AP 2-D student to obtain photographic references for portraits, urban architecture, or still-life illustrations?',
    answer: 'Stage, light, and shoot their own original reference photographs directly',
    distractors: [
      'Download trending images from social media feeds and crop off the photographer’s watermark',
      'Use copyrighted movie stills untouched behind a translucent text overlay',
      'Buy a stock photo bundle and submit the raw stock photos unchanged',
    ],
    rationale: 'Shooting your own original studio and location reference photographs guarantees 100% ethical ownership while giving you total control over angle, lighting direction, expression, and negative space.',
    wrongReasons: [
      'cropping off a photographer’s watermark is deliberate copyright violation and plagiarism.',
      'placing translucent text over an untouched copyrighted film still lacks substantial visual transformation.',
      'submitting untouched stock photography violates AP authorship requirements completely.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under U.S. fair-use principles and AP Art and Design guidelines, what separates genuine "transformative appropriation" from simple copying in a 2-D collage?',
    answer: 'Substantially altering form, context, and conceptual meaning into a distinctly new visual statement',
    distractors: [
      'Flipping a copyrighted illustration horizontally and changing its background hue slightly',
      'Pasting a famous brand photograph dead-center with zero modification or commentary',
      'Tracing an entire comic panel line-for-line in black ink on heavyweight paper',
    ],
    rationale: 'Transformative use reworks limited source material profoundly—combining it with original imagery, altered structure, and fresh critical commentary so the resulting work conveys unmistakably new meaning.',
    wrongReasons: [
      'mirror-flipping and tinting an image leaves the original artist’s composition essentially copied.',
      'reproducing an unmodified photograph provides neither visual transformation nor new artistic voice.',
      'line-for-line tracing in ink is literal duplication rather than transformative reinterpretation.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A student researching 19th-century botany incorporates scans of verified 1840 public-domain botanical engravings into an original multi-layered digital collage with their own macro photographs and hand-drawn diagrams. What ethical step completes best practice?',
    answer: 'Transform the archival material thoughtfully and cite the public-domain archive transparently',
    distractors: [
      'Claim in metadata that the student personally engraved the 1840 copper plates',
      'Conceal the archival source completely so readers think every line is self-drawn',
      'Discard public-domain archives because historic open-access museum images are illegal',
    ],
    rationale: 'Public-domain open-access museum collections (such as Smithsonian Open Access or National Gallery of Art) may be legally and ethically integrated when meaningfully transformed and transparently credited.',
    wrongReasons: [
      'falsely claiming authorship of 1840 engravings violates academic honesty and transparent attribution.',
      'ethical studio practice explicitly credits external archival sources rather than hiding them.',
      'verified public-domain works have expired copyright and are freely available for creative transformation.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Why is submitting an image generated primarily by an automated prompt-to-image tool incompatible with College Board AP Art and Design portfolio policy?',
    answer: 'AP policy prohibits submitting generated imagery as original student studio authorship',
    distractors: [
      'Automated tools can produce only low-resolution black-and-white thumbnails',
      'Digital computers of any kind are prohibited in AP 2-D Art and Design',
      'Portfolio readers grade solely on how quickly software renders an image',
    ],
    rationale: 'College Board AP Art and Design policies explicitly mandate authentic human artistic authorship—students must create all visual work themselves rather than submitting automated generated images.',
    wrongReasons: [
      'the restriction is grounded in human authorship and academic integrity, not file resolution.',
      'student-controlled digital tools (Photoshop, Illustrator, photography, vector craft) are fully welcomed in AP 2-D.',
      'evaluators assess authentic student inquiry, practice, experimentation, revision, and craft.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student wants to draw a complex leaping snow leopard for a conservation poster but cannot photograph one in the wild. Which studio research workflow remains 100% original and ethical?',
    answer: 'Study multiple anatomy references, sketch original thumbnails, and invent a fresh pose and layout',
    distractors: [
      'Trace one iconic National Geographic photograph directly onto transfer paper',
      'Copy another contemporary illustrator’s snow leopard poster changing only the headline text',
      'Print a copyrighted zoo photograph and paint directly over the entire surface',
    ],
    rationale: 'Synthesizing anatomical knowledge from multiple observational references to design an original pose, lighting scheme, and 2-D layout develops authentic visual authorship without copying any single protected photograph.',
    wrongReasons: [
      'tracing one protected magazine photograph reproduces another photographer’s creative composition directly.',
      'borrowing another illustrator’s poster layout while changing only text constitutes clear plagiarism.',
      'painting directly over a copyrighted photo copies its exact framing and structure without original authorship.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When using fonts inside an AP 2-D graphic design poster, what licensing awareness reflects professional design ethics?',
    answer: 'Use open-license (e.g., SIL OFL), properly licensed, or original hand-lettered typefaces',
    distractors: [
      'Pirate paid commercial display fonts from unauthorized download sites',
      'Assume every font visible on a website is free to copy without checking terms',
      'Avoid using any typography in graphic design posters altogether',
    ],
    rationale: 'Professional graphic designers respect typeface creators by using legitimately licensed studio fonts, open-source fonts (like SIL Open Font License), or custom hand-drawn lettering.',
    wrongReasons: [
      'pirating commercial fonts infringes type designers’ intellectual property rights.',
      'web display does not make a commercial typeface free for unrestricted local download.',
      'typography is a core expressive pillar of 2-D graphic design when ethically sourced.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ART2D1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why is keeping a dated archive of raw self-shot contact sheets, studio setup photos, and thumbnail progressions valuable beyond artistic planning?',
    answer: 'It provides clear, verifiable proof of authentic original authorship if questions ever arise',
    distractors: [
      'It allows students to submit 400 raw unedited photos instead of 15 curated slides',
      'It replaces the need to submit five Selected Works in May',
      'It proves the student copied references cleanly from online search engines',
    ],
    rationale: 'Retaining original raw camera files, staging shots, and early sketches both enriches your Sustained Investigation process slides and documents undeniable personal authorship.',
    wrongReasons: [
      'Sustained Investigation remains strictly capped at 15 curated digital images.',
      'archival documentation supports authorship and process rather than replacing Selected Works.',
      'contact sheets prove self-shot originality rather than online search copying.',
    ],
  },
];

module.exports = { AP2D_ITEMS_U3_U4 };

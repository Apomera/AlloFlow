#!/usr/bin/env node
'use strict';

// 40 Original Text-Accessible AP Music Theory Items: Unit 7 (25 items, Topics 7.1-7.5) & Unit 8 (15 items, Topics 8.1-8.3).
// Every secondary dominant, secondary leading-tone chord, modulation pivot, church mode, sentence, and binary/ternary form matches ap_music_theory_blueprint.cjs.

const MUSIC_THEORY_ITEMS_U7_U8 = [
  // ===================== UNIT 7: HARMONY IV — SECONDARY FUNCTION & MODULATION (25 items: 5 each for 7.1-7.5) =====================
  // Topic 7.1 (5 items)
  {
    unit: 7, topicId: '7.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In the key of C major, what exact chord tones spell V7/ii?',
    answer: 'A - C# - E - G',
    distractors: ['A - C - E - G', 'D - F# - A - C', 'E - G# - B - D'],
    rationale: 'In C major, ii is D minor; the dominant seventh chord built a perfect fifth above D is A7 (A - C# - E - G), introducing raised scale degree 1 (C#) as secondary leading tone to D.',
    wrongReasons: [
      'A - C - E - G is diatonic minor vi7 and lacks the raised leading tone C# needed to tonicize ii.',
      'D - F# - A - C spells V7/V (tonicizing dominant G) rather than V7/ii.',
      'E - G# - B - D spells V7/vi (tonicizing A minor) rather than V7/ii.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In the key of G major (one sharp, F#), a chord is spelled G - B - D - F-natural resolving directly to C major (IV). What exact Roman numeral analyzes this chord?',
    answer: 'V7/IV',
    distractors: ['I7', 'V7/V', 'V7/ii'],
    rationale: 'Lowering scale degree 7 from F# to F-natural turns tonic G into dominant seventh G7 (G-B-D-F-natural), which pulls forcefully into C major (IV) as V7/IV.',
    wrongReasons: [
      'Diatonic I7 in G major uses F# (GM7 = G-B-D-F#), not lowered F-natural.',
      'V7/V in G major spells A - C# - E - G (tonicizing D major), not G7.',
      'V7/ii in G major spells E - G# - B - D (tonicizing A minor), not G7.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Eb major (three flats), which chromatic pitch distinguishes V/vi from a diatonic chord?',
    answer: 'B-natural (raised scale degree 5, leading into C minor)',
    distractors: [
      'A-natural (raised scale degree 4, leading into Bb major)',
      'E-natural (raised scale degree 1, leading into F minor)',
      'Db (lowered scale degree 7, leading into Ab major)',
    ],
    rationale: 'In Eb major, vi is C minor; V/vi is G major (G - B-natural - D), which cancels key-signature Bb to raised B-natural (scale degree #5) pulling into C.',
    wrongReasons: [
      'A-natural (#4) belongs to V/V (F-A-natural-C) targeting dominant Bb major.',
      'E-natural (#1) belongs to V/ii (C-E-natural-G) targeting supertonic F minor.',
      'Db (b7) belongs to V7/IV (Eb-G-Bb-Db) targeting subdominant Ab major.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In D major, why does common-practice harmony NOT permit a secondary dominant labeled V/viio?',
    answer: 'Diminished triads (viio) are unstable and cannot function as temporary tonicized local tonics',
    distractors: [
      'Because C# sits outside the twelve-tone chromatic scale',
      'Because secondary dominants can only target dominant V and never any other chord',
      'Because V/viio would contain zero chromatic accidentals in D major',
    ],
    rationale: 'Only diatonic MAJOR and MINOR triads possess the consonant root-fifth stability required to be tonicized; diminished triads (viio in major, iio and viio in minor) cannot be tonicized.',
    wrongReasons: [
      'Every pitch class exists in twelve-tone music; the restriction is harmonic stability, not pitch availability.',
      'Secondary dominants routinely target ii, iii, IV, V, and vi in major keys (and III, iv, V, VI in minor).',
      'G# major (V/viio) would require three sharps outside D major, yet fails because C# diminished cannot act as a tonic.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In A minor, a phrase contains the progression i -> V6/5/III -> III. What exact chord tones and bass pitch spell V6/5/III?',
    answer: 'G - B - D - F with bass note B (G7/B resolving to C major)',
    distractors: [
      'B - D# - F# - A with bass note D# (V6/5/V resolving to E major)',
      'A - C# - E - G with bass note C# (V6/5/iv resolving to D minor)',
      'E - G# - B - D with bass note G# (primary V6/5 resolving to A minor)',
    ],
    rationale: 'In A minor, mediant III is C major (relative major); V7 of C major is G-B-D-F (completely diatonic in A natural minor!), and first inversion 6/5 places leading tone B in the bass stepping up to C.',
    wrongReasons: [
      'B-D#-F#-A over D# is V6/5/V targeting dominant E rather than relative major C.',
      'A-C#-E-G over C# is V6/5/iv targeting subdominant D minor.',
      'E-G#-B-D over G# is primary dominant V6/5 targeting tonic A minor.',
    ],
  },

  // Topic 7.2 (5 items)
  {
    unit: 7, topicId: '7.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'When part-writing V6/5/V -> V in C major (D-F#-A-C over bass F#3 resolving to G-B-D over bass G3), what two mandatory tendency-tone resolutions must occur?',
    answer: 'Bass F#3 resolves UP to G3 and chordal seventh C resolves DOWN to B',
    distractors: [
      'Bass F#3 resolves DOWN to F-natural3 and C resolves UP to D',
      'Bass F#3 leaps down to D3 and chordal seventh C holds as a common tone',
      'Bass F#3 is doubled in Soprano so both voices step up to G',
    ],
    rationale: 'In V6/5/V, F# is the secondary leading tone (must step up to G) and C is the chordal seventh (must step down to B in G-B-D), obeying standard dominant seventh resolution.',
    wrongReasons: [
      'Sliding F# down to F-natural occurs only when resolving directly to V7, whereas here the target is triad V (G-B-D).',
      'Leaping F#3 down to D3 leaves the secondary leading tone unresolved and breaks the V6/5 -> V bass line.',
      'Doubling chromatic leading tone F# creates forbidden parallel octaves into G.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In F major, V7/V (G-B-natural-D-F) resolves directly to primary V7 (C-E-G-Bb) instead of triad V. How does the secondary leading tone B-natural idiomatically resolve?',
    answer: 'B-natural slides chromatically DOWN by half step to Bb (the chordal seventh of V7)',
    distractors: [
      'B-natural leaps upward a fourth to E to double the leading tone of F major',
      'B-natural stays frozen as B-natural inside C-E-G-Bb creating a major seventh',
      'B-natural drops a diminished fifth to E-natural in parallel fifths',
    ],
    rationale: 'When one dominant seventh resolves directly into another dominant seventh along the circle of fifths (V7/V -> V7), the third (B-natural) smoothly slides chromatically down a half step into the next chordal seventh (Bb).',
    wrongReasons: [
      'Doubling primary leading tone E in V7 violates tendency-tone doubling rules.',
      'Holding B-natural turns V7 into CM7, destroying the Bb chordal seventh of C7.',
      'Leaping B-natural down a diminished fifth to E creates awkward voice leading and misses Bb.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In G major, V4/2/IV (G-B-D-F-natural over bass F-natural3) moves to subdominant IV. Which inversion of IV MUST follow?',
    answer: 'IV6 (C major over bass E3)',
    distractors: ['Root-position IV (bass C3)', 'IV6/4 (bass G3)', 'Root-position ii (bass A3)'],
    rationale: 'In V4/2/IV, lowered F-natural3 is the chordal seventh sitting in the bass and MUST resolve downward by half step to E3, producing first-inversion IV6 (C/E).',
    wrongReasons: [
      'Leaping bass F-natural3 down to C3 fails to resolve the chordal seventh stepwise.',
      'Stepping bass F-natural3 upward to G3 moves the chordal seventh in the wrong direction.',
      'Moving bass F-natural3 up to A3 skips stepwise resolution and misses subdominant IV.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In D major, a student harmonizes V/V -> V6/4 -> V5/3 -> I (E-G#-B -> A-D-F# over A -> A-C#-E -> D). What happens to chromatic G# across the cadential six-four?',
    answer: 'G# resolves UP by half step to A on V6/4 before 6/4 steps to V5/3',
    distractors: [
      'G# must remain sounding throughout V6/4 as a dissonant seventh',
      'G# resolves downward by whole step to F# creating an augmented second',
      'V/V can never precede a cadential six-four in tonal harmony',
    ],
    rationale: 'Resolving G# up to A on the cadential six-four (V/V -> V6/4 -> V5/3) is one of the most idiomatic Classical cadence intensifiers because V6/4 carries dominant function over bass A.',
    wrongReasons: [
      'G# is not part of V6/4 (A-D-F#) and resolves directly into A on the strong beat.',
      'G# to F# is a whole step (not an augmented second), and G# pulls UP to tonicized root A.',
      'V/V -> V6/4 -> V5/3 -> I is a staple Classical predominant-to-dominant expansion.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When moving from I (C-E-G) directly to V/V (D-F#-A) in C major, why should you avoid placing F-natural in Alto on beat 1 and F# in Soprano on beat 2 (in IV -> V/V)?',
    answer: 'Splitting chromatic F -> F# across two voices creates a jarring cross-relation',
    distractors: [
      'Keeping F -> F# in the exact same voice always creates parallel octaves',
      'F-natural cannot precede F# anywhere in a major-key progression',
      'Cross-relations are mandatory whenever a secondary dominant enters',
    ],
    rationale: 'Whenever a diatonic pitch becomes chromatically altered (such as F -> F# in IV -> V/V), keep the chromatic half step within the SAME voice to avoid a harsh cross-relation between voices.',
    wrongReasons: [
      'A single voice stepping F -> F# moves by chromatic half step and does not by itself create parallel octaves.',
      'IV -> V/V (F-A-C -> D-F#-A) is a smooth, common predominant intensification when F -> F# stays in one voice.',
      'Common-practice part-writing specifically avoids cross-relations wherever voice leading permits.',
    ],
  },

  // Topic 7.3 (5 items)
  {
    unit: 7, topicId: '7.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In C major, which exact chord tones spell fully diminished viio7/V?',
    answer: 'F# - A - C - Eb',
    distractors: ['F# - A - C - E-natural', 'D - F# - A - C', 'C# - E - G - Bb'],
    rationale: 'In C major, dominant V is G; a minor second below G is F#, and stacking three minor thirds above F# builds F# - A - C - Eb (fully diminished viio7/V).',
    wrongReasons: [
      'F# - A - C - E-natural has a minor seventh (F# to E), spelling half-diminished viihalf-dim7/V.',
      'D - F# - A - C spells secondary dominant V7/V rather than secondary leading-tone viio7/V.',
      'C# - E - G - Bb spells viio7/ii targeting D minor rather than dominant G.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In F major (one flat, Bb), a chord reads C# - E - G - Bb resolving to D minor (vi). What exact Roman numeral identifies this chord?',
    answer: 'viio7/vi',
    distractors: ['V7/vi', 'viihalf-dim7/vi', 'viio7/V'],
    rationale: 'In F major, vi is D minor; C# sits a half step below D, and C#-E-G-Bb stacks three minor thirds (diminished triad + diminished 7th), identifying fully diminished viio7/vi.',
    wrongReasons: [
      'V7/vi in F major is A7 (A - C# - E - G) rather than C#o7.',
      'Half-diminished on C# would require B-natural (minor 7th) instead of Bb.',
      'viio7/V in F major targets dominant C and spells B-natural - D - F - Ab.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why can half-diminished viihalf-dim7/x resolve idiomatically ONLY to a MAJOR target triad, whereas fully diminished viio7/x resolves cleanly to BOTH major and minor target triads?',
    answer: 'Half-diminished uses the target\'s major natural-6, clashing with a minor target\'s b6',
    distractors: [
      'Half-diminished seventh chords contain no tritone and cannot resolve to minor chords',
      'Fully diminished seventh chords contain a major triad inside their lower three notes',
      'Minor triads can never be tonicized by any secondary leading-tone chord',
    ],
    rationale: 'viihalf-dim7/x uses the major-mode diatonic seventh (e.g., F#-A-C-E -> G major, where E belongs to G major), whereas fully diminished viio7/x uses lowered b6 (Eb) borrowed freely into both major and minor.',
    wrongReasons: [
      'Half-diminished seventh chords DO contain a strong tritone between root and fifth (e.g., F#-C).',
      'Fully diminished seventh chords stack a diminished triad plus a diminished seventh, never a major triad.',
      'Minor triads (ii, iii, vi) are routinely tonicized by viio6/x and fully diminished viio7/x.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In G major, which exact pitches spell viio6/ii (first-inversion secondary leading-tone triad targeting A minor)?',
    answer: 'G# - B - D with bass note B',
    distractors: ['G# - B - D with bass note G#', 'E - G# - B with bass note G#', 'C# - E - G with bass note E'],
    rationale: 'In G major, ii is A minor; its leading-tone triad is G#-B-D, and first inversion (6) places the chord third B in the bass.',
    wrongReasons: [
      'Placing G# in the bass gives root-position viio/ii rather than first-inversion viio6/ii.',
      'E-G#-B over G# spells first-inversion secondary dominant V6/ii rather than viio6/ii.',
      'C#-E-G over E spells viio6/V targeting dominant D major.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Bb major (two flats), a chromatic seventh chord is spelled E-natural - G - Bb - Db and resolves immediately to dominant F major. What exact Roman numeral analyzes this chord?',
    answer: 'viio7/V (fully diminished seventh targeting dominant F)',
    distractors: [
      'V7/V (dominant seventh C - E-natural - G - Bb)',
      'viihalf-dim7/V (E-natural - G - Bb - D-natural)',
      'viio7/ii (B-natural - D - F - Ab targeting C minor)',
    ],
    rationale: 'In Bb major, V is F major; E-natural sits a half step below F, and E-G-Bb-Db stacks three minor thirds (diminished triad + diminished seventh), analyzing cleanly as viio7/V.',
    wrongReasons: [
      'V7/V in Bb major has root C (C-E-G-Bb) rather than root E-natural with Db.',
      'Half-diminished viihalf-dim7/V uses D-natural (minor 7th above E) instead of Db.',
      'viio7/ii targets C minor using leading tone B-natural rather than E-natural.',
    ],
  },

  // Topic 7.4 (5 items)
  {
    unit: 7, topicId: '7.4', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'When voice-leading viio7/V (F# - A - C - Eb) to V (G - B - D) in C major, how must BOTH diminished intervals (tritone F#-C and diminished 7th F#-Eb) resolve?',
    answer: 'F# steps UP to G, Eb steps DOWN to D, and C steps DOWN to B',
    distractors: [
      'F# steps DOWN to F-natural, Eb leaps UP to G, and C holds into V',
      'F# steps UP to G and Eb steps UP to F-natural forming V7',
      'All four voices step UP together by half step to G-B-D',
    ],
    rationale: 'In viio7/V -> V, secondary leading tone F# resolves UP by half step to G, chordal 7th Eb resolves DOWN by half step to D, and tritone partner C resolves DOWN by half step to B.',
    wrongReasons: [
      'F# must step UP into triad V, and C is non-harmonic over G-B-D.',
      'Stepping Eb upward violates the downward half-step resolution of the diminished seventh.',
      'Moving all four voices upward in parallel violates downward resolutions of both C and Eb.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In C major, viio7/V is voiced Bass F#3, Tenor C4, Alto A4, Soprano Eb5 (placing chordal 7th Eb5 ABOVE chord third A4 to form an upper diminished fifth A4-Eb5). When resolving to V (G-B-D), why should Alto A4 step UP to B4 (doubling third B)?',
    answer: 'Stepping A4 -> G4 with Eb5 -> D5 creates unequal fifths (d5 -> P5) in upper voices',
    distractors: [
      'Alto A4 is the secondary leading tone and must resolve up by half step',
      'The fifth D of dominant V is legally forbidden in root-position chords',
      'Stepping A4 up to B4 creates intentional parallel octaves with Tenor C4 -> B3',
    ],
    rationale: 'When chordal 7th Eb sits ABOVE chord third A (forming a d5 A4-Eb5), moving A4 -> G4 alongside Eb5 -> D5 produces d5 -> P5 in similar motion; stepping A4 UP to B4 (doubling B) eliminates the fifths cleanly.',
    wrongReasons: [
      'F#3 is the secondary leading tone of viio7/V in C major, not chord third A4.',
      'Chord fifth D5 is completely standard and is supplied directly by Soprano Eb5 -> D5.',
      'Tenor C4 -> B3 moves DOWN while Alto A4 -> B4 moves UP — contrary motion into an octave, not parallel octaves.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When writing viio6/V (F# - A - C over bass A) -> V (G - B - D) in C major, which chord member of viio6/V should be doubled in SATB?',
    answer: 'The bass pitch A (the chord third of viio6/V)',
    distractors: [
      'The chromatic root F# (secondary leading tone)',
      'The diminished fifth C in outer voices',
      'Neither A nor C — omit the third and triple the root F#',
    ],
    rationale: 'Just like primary viio6, secondary viio6/x doubles the consonant bass pitch (third A), allowing one A to step up to B and the other to step down to G without doubling active tendency tones F# or C.',
    wrongReasons: [
      'Doubling chromatic leading tone F# creates parallel octaves when both F# voices resolve up to G.',
      'Doubling chord fifth C risks parallel octaves as both C voices resolve down to B.',
      'Tripling the leading tone destroys the chord and guarantees severe voice-leading violations.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In A minor, viio6/5/V (D# - F# - A - C over bass F#3) moves toward dominant E major. Why does viio6/5/V idiomatically resolve to V6 (bass G#3) or V6/4 (bass E3) rather than dropping Bass F#3 -> E3 directly with C4 -> B3?',
    answer: 'Bass F#3 -> E3 with upper C4 -> B3 creates forbidden unequal fifths (d5 -> P5)',
    distractors: [
      'Secondary leading tone D# cannot resolve upward by half step into E in A minor',
      'Pitch F# is not a valid chord tone of viio7/V in A minor',
      'Root-position dominant V in A minor omits raised leading tone G#',
    ],
    rationale: 'Because F#3-C4 forms a diminished fifth against the BASS, stepping both voices down to E3-B3 creates harsh d5 -> P5 unequal fifths with the bass; resolving viio6/5/V -> V6 (F#->G#) or cadential V6/4 avoids it cleanly.',
    wrongReasons: [
      'D# sits a diatonic half step below E and resolves cleanly upward into E in A minor.',
      'D#-F#-A-C is the exact pitch spelling of viio7/V in A minor, with F# as its third.',
      'Functional dominant V in A minor always raises G to G# (E-G#-B).',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In F major, what exact voice-leading principle prevents both a cross-relation and an augmented second when approaching viio7/V (B-natural - D - F - Ab) from tonic I (F - A - C)?',
    answer: 'Step A -> Ab in the same voice while holding common tone F cleanly',
    distractors: [
      'Leap A upward to B-natural in parallel fifths with bass F -> D',
      'Skip Ab completely and replace it with A-natural inside viio7/V',
      'Move bass F downward to B-natural across two octaves creating voice crossing',
    ],
    rationale: 'Keeping the chromatic half step A -> Ab inside the same voice while holding common tone F and moving C smoothly by step prevents both cross-relations and awkward melodic augmented seconds.',
    wrongReasons: [
      'Moving A -> B-natural in parallel fifths violates core SATB contrapuntal rules.',
      'Replacing Ab with A-natural destroys the diminished seventh chord (producing a dissonant non-triadic cluster).',
      'Voice crossing and extreme bass leaps violate SATB range and voice-order invariants.',
    ],
  },

  // Topic 7.5 (5 items)
  {
    unit: 7, topicId: '7.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What single musical event reliably distinguishes a genuine MODULATION to the dominant key (V) from a brief TONICIZATION of V?',
    answer: 'Persistent #4 accidentals confirmed by a structural cadence in the new key V',
    distractors: [
      'A single isolated appearance of V/V lasting one quarter-note beat',
      'Repeating tonic I three times in the opening measure',
      'Using a brief passing tone on #4 that resolves back to home-key V7 -> I',
    ],
    rationale: 'Modulation establishes a new tonal center confirmed by sustained accidentals and a cadence in the new key, whereas tonicization briefly colors V for 1-3 chords before returning home.',
    wrongReasons: [
      'A single beat of V/V without a confirming cadence is textbook tonicization, not modulation.',
      'Repeating home tonic I reinforces the original key rather than modulating.',
      'Returning immediately to home-key V7 -> I confirms the home tonic remained intact.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A chorale in F major (one flat) modulates smoothly to its relative minor, D minor, via the progression F -> Bb -> Gm -> A7 -> Dm. Which chord is the optimal diatonic PIVOT chord?',
    answer: 'G minor (ii in F major = iv in D minor)',
    distractors: [
      'A7 (V7 in D minor, non-diatonic chromatic V7/vi in F major)',
      'D minor (the final cadence chord after A7 already entered)',
      'C7 (dominant seventh of F major, non-diatonic in D minor)',
    ],
    rationale: 'Locate the first chord carrying the new key\'s leading tone (A7 with C#) and step ONE chord backward: G minor (G-Bb-D) is diatonic in BOTH F major (ii) and D minor (iv predominant).',
    wrongReasons: [
      'A7 contains C#, which is chromatic in F major, disqualifying it as a diatonic common pivot chord.',
      'D minor arrives after the modulation is already confirmed by A7 -> Dm.',
      'C7 is not part of the given progression and is not diatonic in D minor.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Phrase 1 closes firmly with a PAC in Bb major on measure 4; measure 5 immediately begins a new theme in G minor with an F# leading tone and NO shared pivot chord bridging measures 4 and 5. What modulation type is this?',
    answer: 'Direct (phrase) modulation',
    distractors: ['Common-chord (pivot) modulation', 'Enharmonic diminished-seventh modulation', 'Brief tonicization without key change'],
    rationale: 'Shifting immediately into a new key right across a phrase boundary without a common pivot chord linking the two keys defines a direct (phrase) modulation.',
    wrongReasons: [
      'Common-chord modulation requires an active pivot chord belonging diatonically to both keys.',
      'Enharmonic modulation reinterprets a single diminished seventh or augmented sixth chord across distant keys.',
      'Establishing G minor with a new phrase and F# leading tone goes beyond brief tonicization.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In minor-key Baroque and Classical movements (such as a sonata in C minor), what is the single most common closely related destination key for the first modulation?',
    answer: 'Relative major III (Eb major)',
    distractors: ['Parallel major I (C major)', 'Leading-tone major VII (B major)', 'Neapolitan major bII (Db major)'],
    rationale: 'Just as major-key movements overwhelmingly modulate first to dominant V, minor-key movements overwhelmingly modulate first to their bright relative major III (Eb major in C minor).',
    wrongReasons: [
      'Parallel C major differs by three accidentals and is not a closely related key.',
      'B major (five sharps) is a distant key eight steps away from C minor.',
      'Db major (five flats) differs by two accidentals from C minor and is not closely related.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When modulating from D major (2 sharps) to A major (3 sharps), how many diatonic triads are shared in common between the two keys?',
    answer: 'Four shared diatonic triads (D, f#m, A, bm)',
    distractors: [
      'Only one shared diatonic triad (A major)',
      'Zero shared diatonic triads because G# alters every chord',
      'All seven diatonic triads are identical in both keys',
    ],
    rationale: 'D major and A major differ by only one pitch (G vs. G#); every triad omitting G/G# is shared: D (I=IV), F#m (iii=vi), A (V=I), and Bm (vi=ii) — exactly four common chords.',
    wrongReasons: [
      'D major, F# minor, and B minor also avoid G/G# and belong diatonically to both keys.',
      'Only the three chords containing G/G# (Em, G, C#o vs. E, G#o, C#m) differ between the two keys.',
      'Because G becomes G#, three triads change, leaving four shared triads rather than all seven.',
    ],
  },

  // ===================== UNIT 8: MODES AND FORM (15 items: 5 each for 8.1-8.3) =====================
  // Topic 8.1 (5 items)
  {
    unit: 8, topicId: '8.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which exact pitch sequence spells the E Phrygian mode from final to final?',
    answer: 'E - F - G - A - B - C - D - E',
    distractors: [
      'E - F# - G - A - B - C - D - E',
      'E - F# - G - A - B - C# - D - E',
      'E - F - G - A - Bb - C - D - E',
    ],
    rationale: 'Phrygian matches natural minor with a lowered second scale degree (b2); on white-key anchor E, E-F-G-A-B-C-D-E uses zero sharps or flats with a signature half step from E to F.',
    wrongReasons: [
      'E - F# - G - A - B - C - D - E is E natural minor (Aeolian) rather than Phrygian.',
      'E - F# - G - A - B - C# - D - E raises scale degree 6 to C#, spelling E Dorian.',
      'Lowering B to Bb adds a lowered fifth (b5), converting E Phrygian into E Locrian.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A melody centered clearly on tonic A uses the exact pitch collection A - B - C# - D - E - F# - G-natural - A. Which church mode is used?',
    answer: 'A Mixolydian',
    distractors: ['A Ionian (major)', 'A Dorian', 'A Lydian'],
    rationale: 'Comparing the collection to A major (F#, C#, G#) reveals a major third (C#) paired with a lowered seventh scale degree (G-natural = b7), which uniquely defines A Mixolydian.',
    wrongReasons: [
      'A Ionian (A major) requires raised leading tone G# rather than G-natural.',
      'A Dorian is a minor-quality mode requiring C-natural (b3) rather than C#.',
      'A Lydian requires both G# and raised fourth D# rather than G-natural.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which key signature and characteristic pitch spell C Lydian?',
    answer: 'One sharp (F#): C - D - E - F# - G - A - B - C',
    distractors: [
      'One flat (Bb): C - D - E - F - G - A - Bb - C',
      'Two flats (Bb, Eb): C - D - Eb - F - G - A - Bb - C',
      'Four flats (Bb, Eb, Ab, Db): C - Db - Eb - F - G - Ab - Bb - C',
    ],
    rationale: 'Lydian is a major-quality mode with a raised fourth scale degree (#4); raising F to F# in C major yields C-D-E-F#-G-A-B-C (matching G major\'s one-sharp collection).',
    wrongReasons: [
      'Lowering B to Bb spells C Mixolydian rather than C Lydian.',
      'Using Bb and Eb with natural A spells C Dorian rather than C Lydian.',
      'Using four flats spells C Phrygian (natural minor with b2 Db) rather than C Lydian.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which church mode is uniquely characterized by having a DIMINISHED tonic triad (scale degrees 1 - b3 - b5)?',
    answer: 'Locrian (white keys B to B)',
    distractors: ['Phrygian (white keys E to E)', 'Dorian (white keys D to D)', 'Lydian (white keys F to F)'],
    rationale: 'Locrian lowers BOTH scale degree 2 (b2) and scale degree 5 (b5) relative to natural minor (B-C-D-E-F-G-A-B), producing diminished tonic triad B-D-F.',
    wrongReasons: [
      'Phrygian retains a perfect fifth above tonic (E-G-B), yielding a minor tonic triad.',
      'Dorian retains a perfect fifth above tonic (D-F-A), yielding a minor tonic triad.',
      'Lydian retains a major third and perfect fifth (F-A-C), yielding a major tonic triad.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'skill-2', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'A folk tune centered on tonic F uses the pitch collection F - G - Ab - Bb - C - D-natural - Eb - F. Which mode is this?',
    answer: 'F Dorian',
    distractors: ['F Aeolian (natural minor)', 'F Phrygian', 'F Mixolydian'],
    rationale: 'F natural minor carries four flats (Bb, Eb, Ab, Db); raising scale degree 6 from Db to D-natural converts F natural minor into F Dorian (matching Eb major\'s 3-flat signature).',
    wrongReasons: [
      'F Aeolian (natural minor) requires Db (lowered 6) rather than D-natural.',
      'F Phrygian requires BOTH Db and Gb (lowered 2) rather than G-natural and D-natural.',
      'F Mixolydian is a major-quality mode requiring A-natural rather than Ab.',
    ],
  },

  // Topic 8.2 (5 items)
  {
    unit: 8, topicId: '8.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What exact measure-by-measure proportion defines the standard 8-measure Classical Musical Sentence?',
    answer: '2m basic idea + 2m repeat (Presentation) + 4m fragmentation and cadence (Continuation)',
    distractors: [
      '4m antecedent ending on HC + 4m consequent repeating opening and ending on PAC',
      '4m tonic exposition + 4m unrelated contrasting coda without repetition',
      '8m continuous melody with zero repeated rhythmic or melodic motives',
    ],
    rationale: 'A Sentence divides 2+2 (4-measure Presentation stating and repeating a basic idea) plus 4 (Continuation fragmenting the idea and accelerating toward a single cadence in measure 8).',
    wrongReasons: [
      'A 4m antecedent (HC) + 4m consequent (PAC) with matching openings defines a Parallel Period, not a Sentence.',
      'An unrelated four-bar coda omits the defining fragmentation and cadential continuation.',
      'Continuous non-repeating material characterizes through-composed prose rather than a Classical sentence.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In measure 8 beat 1, Phrase 1 reaches its concluding tonic chord while the violins simultaneously launch the downbeat melody of Phrase 2 on that exact same beat. What phrasing technique is this?',
    answer: 'Phrase elision (phrase overlap)',
    distractors: ['Deceptive cadential extension', 'Internal phrase interpolation', 'Hemiola cadential shift'],
    rationale: 'Phrase elision (overlap) fuses the closing arrival beat of one phrase with the initiating downbeat of the next phrase so musical flow continues uninterrupted.',
    wrongReasons: [
      'Deceptive cadential extension avoids tonic via V -> vi to lengthen a single phrase before its real cadence.',
      'Internal phrase interpolation inserts extra measures inside the middle of a single phrase prior to its cadence.',
      'Hemiola shifts metric pulse grouping (3:2) rather than overlapping two phrase boundaries.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A 4-measure phrase expects a PAC in measure 4, but lands instead on V -> vi (Deceptive Cadence), forcing two extra measures (mm. 5-6) of ii6 -> V7 -> I to finish the phrase cleanly. What device expanded the phrase to 6 measures?',
    answer: 'Deceptive cadential extension',
    distractors: ['Phrase elision', 'Asymmetrical meter change', 'Strophic repetition'],
    rationale: 'Evading closure on beat 1 of measure 4 with a deceptive cadence (V -> vi) stretches the cadence zone across measures 5-6 until the true PAC arrives — a textbook cadential extension.',
    wrongReasons: [
      'Phrase elision shortens total measure count by overlapping two phrases rather than lengthening one phrase.',
      'No time-signature change occurred; the extension is purely harmonic and phrase-structural.',
      'Strophic repetition repeats entire musical stanzas for new song lyrics.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Compare an 8-measure Parallel Period with an 8-measure Musical Sentence. Which diagnostic check at Measure 4 separates them immediately?',
    answer: 'A Period pauses at Measure 4 with a weak cadence; a Sentence continues without a cadence into fragmentation',
    distractors: [
      'A Sentence ALWAYS modulates at Measure 4, whereas a Period NEVER modulates',
      'A Period uses only two-measure basic ideas, whereas a Sentence uses six-measure phrases',
      'A Sentence always ends on a Plagal Cadence at Measure 8, whereas a Period ends on a Half Cadence',
    ],
    rationale: 'The decisive structural divider is Measure 4: a Period pauses at a medial cadence dividing antecedent from consequent, while a Sentence completes its 2+2 Presentation without a cadence and accelerates into Continuation.',
    wrongReasons: [
      'Both Periods (modulating period) and Sentences may stay in the home key or modulate.',
      'It is the SENTENCE that opens with a 2+2 basic idea pair, while a Period pairs two 4-measure phrases.',
      'Both Periods and Sentences routinely conclude on strong PACs or HCs at Measure 8.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'A 10-measure theme divides into a 4-measure antecedent (mm. 1-4, HC) and a 6-measure consequent (mm. 5-10, PAC) caused by a 2-measure internal sequence in measures 7-8. How is this period described?',
    answer: 'Asymmetrical period',
    distractors: ['Symmetrical double period', 'Balanced binary form', 'Simple rounded binary'],
    rationale: 'Because the antecedent (4 mm.) and consequent (6 mm.) have unequal measure lengths due to internal sequential expansion, the structure is an asymmetrical period.',
    wrongReasons: [
      'A double period requires four distinct phrases rather than two unequal phrases.',
      'Binary forms divide into two repeated reprises rather than one single antecedent-consequent pair.',
      'Rounded binary requires a contrasting B digression followed by thematic return inside a second reprise.',
    ],
  },

  // Topic 8.3 (5 items)
  {
    unit: 8, topicId: '8.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In a two-reprise Baroque keyboard movement (||: A :||: B :||), Section A closes with a PAC in the home tonic (I), and Section B contrasts melodically without ever bringing back Section A\'s opening or closing cadence. What exact binary subtype is this?',
    answer: 'Sectional simple binary',
    distractors: ['Continuous rounded binary', 'Continuous balanced binary', 'Compound ternary (ABA)'],
    rationale: 'Closing Section A on a tonic PAC makes the binary form SECTIONAL, and omitting any return of A\'s opening or closing cadence in Section B makes it SIMPLE binary.',
    wrongReasons: [
      'Continuous binary requires Section A to end harmonically open (away from tonic I), and rounded binary brings back A\'s opening.',
      'Balanced binary restates A\'s closing cadence transposed into tonic at the end of B.',
      'Ternary form requires a full independent return of the complete A section (A - B - A).',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In a Scarlatti keyboard sonata in D major (||: A :||: B :||), Section A modulates and ends on a distinctive 4-measure closing cadence in A major (V); Section B never brings back A\'s opening theme, but concludes by transposing A\'s exact 4-measure closing cadence into D major (I). What exact form is this?',
    answer: 'Continuous balanced binary',
    distractors: ['Sectional rounded binary', 'Continuous simple binary', 'Through-composed form'],
    rationale: 'Section A ending in dominant V makes it CONTINUOUS, and restating ONLY Section A\'s closing cadential material in the home tonic at the end of Section B uniquely defines BALANCED binary.',
    wrongReasons: [
      'Rounded binary brings back the OPENING melody of A midway through the second reprise, not just the closing cadence.',
      'Simple binary never restates A\'s cadential tail at the close of B.',
      'Through-composed form avoids structural section repeats and matching cadential rhymes.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A Schubert art song sets five poetic stanzas using the EXACT same melody and piano accompaniment for stanzas 1, 2, 3, 4, and 5. What vocal form is this?',
    answer: 'Strophic form (A A A A A)',
    distractors: ['Through-composed form', 'Ternary form (A B A)', 'Rounded binary form'],
    rationale: 'Repeating identical music for every consecutive verse of a poem defines strophic form (whereas altering one or two stanzas for dramatic shifts creates modified strophic form).',
    wrongReasons: [
      'Through-composed songs write continuously new music following shifting poetic drama without repeating stanzas.',
      'Ternary form requires a contrasting middle section B flanked by closed A sections.',
      'Rounded binary is a two-reprise instrumental dance archetype (||: A :||: B A\' :||).',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In Schubert\'s dramatic ballade style, the music progresses continuously through changing keys, textures, and motives to mirror an unfolding narrative without ever returning to an earlier large formal section. What form is this?',
    answer: 'Through-composed form',
    distractors: ['Strophic form', 'Sectional ternary form', 'Balanced binary form'],
    rationale: 'Through-composed (durchkomponiert) form supplies fresh, non-repeating music throughout a piece to track dramatic text progression continuously.',
    wrongReasons: [
      'Strophic form reuses the same music across every stanza.',
      'Ternary form returns fully to Section A after a contrasting Section B.',
      'Balanced binary repeats two reprises and rhymes the closing cadence in tonic.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does a full Ternary movement (A - B - A, such as a Da Capo Aria or Chopin Nocturne) differ structurally from a Continuous Rounded Binary movement (||: A :||: B A\' :||)?',
    answer: 'Ternary uses a closed A and independent B; Continuous Rounded Binary leaves A open and pairs B+A\' in one reprise',
    distractors: [
      'In Ternary, Section A never returns; in Rounded Binary, Section A returns three times',
      'In Ternary, all three sections stay locked in the dominant key; in Rounded Binary, all stay in tonic',
      'Ternary occurs exclusively in vocal music and never in keyboard or orchestral works',
    ],
    rationale: 'Both share a three-part melodic outline (A-B-A), but Ternary relies on autonomous, harmonically closed sections (A closes in I, B is self-standing), whereas Continuous Rounded Binary leaves A harmonically open and binds B+A\' inside one structural reprise.',
    wrongReasons: [
      'Ternary form by definition returns to Section A after B (A-B-A).',
      'Ternary A sections begin and close in the home tonic I, not the dominant key.',
      'Ternary form is abundant across both instrumental (Nocturnes, Minuet-Trio-Minuet) and vocal repertoire.',
    ],
  },
];

module.exports = { MUSIC_THEORY_ITEMS_U7_U8 };

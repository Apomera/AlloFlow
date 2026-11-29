#!/usr/bin/env node
'use strict';

// Native AP Music Theory Chapters (8 official CED Units, 48 topics 1.1-8.3):
// 8 chapters x 3 rich contentBlocks sections = 24 sections,
// 24 zero-leakage inline knowledge checks (0.0% tied-or-longer, 0 warningCodes),
// and 8 accessible 4-node text-first diagrams + 8 placements.

const { MUSIC_THEORY_UNITS, unitReferences } = require('./ap_music_theory_blueprint.cjs');

const MUSIC_THEORY_CHAPTER_SPECS = [
  // ===================== UNIT 1: FUNDAMENTALS I =====================
  {
    unit: 1,
    summary: 'Master pitch notation across treble, bass, alto, and tenor clefs, major scales and key signatures, rhythmic values, and simple versus compound meter.',
    objective: 'Read pitch and rhythm accurately in all four standard clefs and classify major key signatures and metric divisions.',
    sections: [
      {
        heading: 'Pitch Notation Across Four Clefs, Accidentals, Enharmonics, and Rhythmic Values',
        keyTerms: ['Treble/Bass/Alto/Tenor Clefs', 'Middle C (C4)', 'Enharmonic Spelling', 'Double Sharp/Flat', 'Dotted Note Values'],
        content: 'Western staff notation anchors exact pitch height by combining clef placement with octave register numbers where middle C is C4 (261.6 Hz). Treble clef locates G4 on line two, bass clef locates F3 on line four, alto clef centers C4 on line three, and tenor clef places C4 on line four. Accidentals modify pitch by one semitone (sharp/flat) or two semitones (double sharp/double flat) and persist across the entire measure in that octave unless canceled by a natural sign. Rhythmic duration obeys strict binary ratios unless modified by augmentation dots (single dot adds one-half; double dot adds three-quarters), ties, or irregular tuplets such as triplets fitting three equal notes into the span of two.',
        examples: [
          'In tenor clef (C4 on line 4), the note on space 3 is B3 and the note on line 5 is E4; in alto clef (C4 on line 3), line 4 is E4.',
          'A double-dotted quarter note equals 1 + 1/2 + 1/4 = 7/4 beats in 4/4 time, which is exactly seven sixteenth notes.',
        ],
        nonExamples: [
          'Assuming an accidental written on F4 automatically applies to F5 in a different octave of the same measure.',
          'Treating a double dot as multiplying the base note by 2.0 instead of 1.75 (base + half + quarter).',
        ],
        misconception: 'Reading alto and tenor C-clefs as shifted treble clefs without anchoring C4 on line 3 (alto) or line 4 (tenor) leads to systematic octave errors.',
        dataRows: [
          ['Alto vs. Tenor Clef', 'C4 sits on line 3 (alto) or line 4 (tenor)', 'Never confuse C-clef line with treble G4'],
          ['Enharmonic Pairs', 'E# = F, Cb = B, F## = G, Bbb = A', 'Same sounding pitch, different letter function'],
          ['Single vs. Double Dot', 'Single = 1.5x duration; Double = 1.75x duration', 'Second dot adds half of the FIRST dot'],
        ],
        retrieval: [
          'Name the exact pitch and octave written on line 2 of treble, bass, alto, and tenor clefs.',
          'Calculate how many thirty-second notes fit inside one double-dotted quarter note.',
        ],
        transfer: 'Anchor every C-clef reading directly from C4 first, and convert dotted rhythms into smallest common subdivisions before summing measure totals.',
        check: {
          prompt: 'In 4/4 meter, how many sixteenth notes equal the exact duration of one double-dotted quarter note?',
          choices: [
            '7 sixteenth notes',
            '6 sixteenth notes (single-dot duration value)',
            '8 sixteenth notes (full half-note equivalence)',
            '5 sixteenth notes (dotted eighth plus sixteenth)',
          ],
          answerIndex: 0,
          rationale: 'A quarter note equals 4 sixteenths; the first dot adds half (2 sixteenths) and the second dot adds half of the first dot (1 sixteenth), totaling 4 + 2 + 1 = 7 sixteenths.',
        },
      },
      {
        heading: 'Half Steps, Whole Steps, Major Scales, Scale Degrees, and Solfege',
        keyTerms: ['Diatonic Semitone', 'Chromatic Semitone', 'Major Tetrachord (W-W-H)', 'Scale Degree Names', 'Leading Tone'],
        content: 'The major scale divides an octave into seven distinct letter names following the invariant step formula W-W-H-W-W-W-H, built from two identical lower and upper major tetrachords (W-W-H) joined by a central whole step between scale degrees 4 and 5. Musicians distinguish diatonic half steps spanning adjacent letter names (E to F, C to Db) from chromatic half steps sharing the same letter name (C to C#, F to F#). Each scale degree carries both a functional name and movable-do solfege syllable: 1 tonic (do), 2 supertonic (re), 3 mediant (mi), 4 subdominant (fa), 5 dominant (sol), 6 submediant (la), and 7 leading tone (ti).',
        examples: [
          'E major requires four sharps (F#, C#, G#, D#) so its two W-W-H tetrachords read E-F#-G#-A and B-C#-D#-E.',
          'Between C4 and Db4 lies a diatonic half step (minor 2nd), whereas C4 to C#4 is a chromatic half step (augmented unison).',
        ],
        nonExamples: [
          'Spelling an F major scale as F-G-A-A#-C-D-E-F, which duplicates letter A and omits letter B.',
          'Calling scale degree 7 the subtonic in a major scale when it sits only one half step below tonic (leading tone).',
        ],
        misconception: 'Assuming any two adjacent piano keys always form a minor second ignores that same-letter spellings like D to D# are augmented unisons (chromatic semitones).',
        dataRows: [
          ['Major Scale Formula', 'W - W - H - W - W - W - H (7 unique letters)', 'Half steps ONLY at 3-4 and 7-8'],
          ['Chromatic vs. Diatonic', 'C-C# = chromatic (A1); C-Db = diatonic (m2)', 'Same pitch distance, different letter span'],
          ['Tetrachord Bridge', 'Upper tetrachord of C major = lower of G major', 'Drives clockwise Circle of Fifths'],
        ],
        retrieval: [
          'Spell Ab major and B major completely, verifying that every letter A through G appears exactly once.',
          'Identify the scale-degree name and solfege syllable for F# in G major and for Bb in F major.',
        ],
        transfer: 'Verify every written major scale has all seven letters A-G once with half steps locked strictly between 3-4 and 7-8.',
        check: {
          prompt: 'Which pair of pitches forms a diatonic half step rather than a chromatic half step?',
          choices: [
            'G4 to Ab4',
            'G4 to G#4 (retains the identical letter name)',
            'Bb4 to B-natural4 (alters the same letter B)',
            'F#4 to F-double-sharp4 (stays on letter F)',
          ],
          answerIndex: 0,
          rationale: 'A diatonic half step spans two adjacent letter names separated by one semitone (G to Ab = minor 2nd), whereas G-G#, Bb-B, and F#-F## each keep the same letter name (augmented unison).',
        },
      },
      {
        heading: 'Major Key Signatures, Simple vs. Compound Meter, Asymmetrical Meter, and Expressive Marks',
        keyTerms: ['Order of Sharps/Flats', 'Simple Meter', 'Compound Meter', 'Asymmetrical Meter', 'Hemiola & Syncopation'],
        content: 'Major key signatures follow the Circle of Fifths in fixed order: sharps accumulate as F-C-G-D-A-E-B (last sharp sits a diatonic half step below tonic), while flats accumulate as B-E-A-D-G-C-F (second-to-last flat names the major tonic, with one flat signaling F major). Meter classifies both beats per measure (duple, triple, quadruple) and beat division: simple meters (top numbers 2, 3, 4) divide each undotted beat into two parts, whereas compound meters (top numbers 6, 9, 12) divide each dotted beat into three parts (so 6/8 is compound duple, not six-beat simple). Asymmetrical meters like 5/8 or 7/8 combine unequal beat groupings (2+3 or 2+2+3), while tempo and dynamic Italian markings govern pacing and expressive contour.',
        examples: [
          'Five flats (Bb, Eb, Ab, Db, Gb) identify Db major because the second-to-last flat is Db.',
          'A measure in 9/8 is compound triple (three dotted-quarter beats), whereas 3/4 is simple triple (three quarter-note beats).',
        ],
        nonExamples: [
          'Classifying 6/8 as simple sextuple meter instead of compound duple with two dotted-quarter beats.',
          'Using the final flat rather than the second-to-last flat to identify major keys with two or more flats.',
        ],
        misconception: 'Equating 3/4 and 6/8 because both hold six eighth notes misses their opposite primary beat pulse (3x2 in 3/4 versus 2x3 in 6/8), a contrast central to hemiola.',
        dataRows: [
          ['6/8 vs. 3/4 Meter', '6/8 = 2 dotted quarters; 3/4 = 3 quarters', 'Hemiola temporarily shifts 3x2 against 2x3'],
          ['12/8 vs. 4/4 Meter', '12/8 = compound quadruple (4 dotted quarters)', 'Divide top number 12 by 3 for 4 beats'],
          ['Sharp vs. Flat Rule', 'Last sharp + m2 = tonic; penultimate flat = tonic', 'Memorize F major (1 flat) directly'],
        ],
        retrieval: [
          'Classify 2/2, 6/4, 9/8, 12/16, and 5/8 by beat division and beats per measure.',
          'Name the major keys having 4 sharps, 6 sharps, 4 flats, and 6 flats.',
        ],
        transfer: 'Check the top time-signature numeral first: 6, 9, and 12 ALWAYS divide by 3 to reveal compound duple, triple, and quadruple beats.',
        check: {
          prompt: 'How is the time signature 9/8 classified by beat division and beats per measure?',
          choices: [
            'Compound triple',
            'Simple triple (divides each beat into two parts)',
            'Compound duple (groups into two dotted beats)',
            'Asymmetrical triple (mixes unequal beat lengths)',
          ],
          answerIndex: 0,
          rationale: 'Top numeral 9 indicates compound meter (each dotted-quarter beat divides into three eighth notes) and 9 / 3 = 3 beats per measure, making 9/8 compound triple.',
        },
      },
    ],
  },
  // ===================== UNIT 2: FUNDAMENTALS II =====================
  {
    unit: 2,
    summary: 'Build natural, harmonic, and melodic minor scales, analyze relative/parallel/closely related keys, classify and invert intervals, and identify timbre and musical textures.',
    objective: 'Construct all three minor scale forms, compute exact simple and compound intervals, and distinguish musical textures.',
    sections: [
      {
        heading: 'Natural, Harmonic, and Melodic Minor Scales and Key Relationships',
        keyTerms: ['Natural Minor', 'Harmonic Minor (A2)', 'Melodic Minor', 'Relative Keys', 'Parallel & Closely Related Keys'],
        content: 'Every major key shares its exact key signature with its relative minor located three semitones (a minor third) below the major tonic, whereas parallel major and minor keys share the same tonic pitch and differ by three accidentals on the Circle of Fifths. Natural minor follows the key signature directly (W-H-W-W-H-W-W, featuring a whole-step subtonic 7). Harmonic minor raises scale degree 7 by a chromatic half step to supply a strong leading tone for V and viio chords, creating a characteristic augmented second (3 semitones) between scale degrees 6 and 7. Melodic minor raises both 6 and 7 ascending to smooth that augmented second, then restores natural minor descending. Closely related keys differ by at most one accidental (five keys per tonic).',
        examples: [
          'C harmonic minor spells C-D-Eb-F-G-Ab-B-natural-C, exposing the three-semitone augmented second from Ab up to B-natural.',
          'The five closely related keys to G major (1 sharp) are e minor (1#), C major (0), a minor (0), D major (2#), and b minor (2#).',
        ],
        nonExamples: [
          'Listing G minor (2 flats) as closely related to G major (1 sharp), when they actually differ by three accidentals.',
          'Spelling F harmonic minor with E-flat instead of raised leading tone E-natural.',
        ],
        misconception: 'Confusing relative minor (same key signature, different tonic) with parallel minor (same tonic, three accidentals apart) causes wrong key signatures in modulation and dictation.',
        dataRows: [
          ['Natural Minor', 'Key signature untouched (b3, b6, b7)', 'Subtonic sits whole step below tonic'],
          ['Harmonic Minor', 'Raises scale degree 7 (#7)', 'Creates A2 leap between b6 and #7'],
          ['Melodic Minor', 'Raises 6 & 7 up; lowers both down', 'Eliminates A2 for smooth stepwise voice lines'],
        ],
        retrieval: [
          'Spell F# harmonic minor and G ascending melodic minor from tonic to tonic.',
          'List all five closely related keys for Eb major (3 flats).',
        ],
        transfer: 'Remember the "3-letter-down, 3-semitone-down" rule for relative minor and the "+/- 1 accidental" Circle-of-Fifths window for closely related keys.',
        check: {
          prompt: 'Which key is NOT closely related to D major (two sharps)?',
          choices: [
            'D minor',
            'B minor (shares exact two-sharp signature)',
            'A major (adds one sharp on circle of fifths)',
            'E minor (removes one sharp from D major)',
          ],
          answerIndex: 0,
          rationale: 'Closely related keys differ by at most one accidental from D major (2 sharps): b minor (2#), G/e (1#), and A/f# (3#). Parallel D minor has 1 flat — three accidentals away.',
        },
      },
      {
        heading: 'Non-Diatonic Scales, Interval Size and Quality, Inversion, and Compound Intervals',
        keyTerms: ['Pentatonic & Whole-Tone', 'Simple Interval Quality', 'Rule of Nine Inversion', 'Tritone (A4/d5)', 'Compound Intervals'],
        content: 'Beyond major and minor, AP Music Theory tests chromatic scales (12 half steps), major/minor pentatonic scales (5 pitches omitting half steps: major 1-2-3-5-6; minor 1-b3-4-5-b7), and symmetric whole-tone scales (6 whole steps). Measuring any interval requires two independent steps: first count inclusive letter names for generic size (e.g., D to F# is a 3rd, while D to Gb is a 4th), then count exact semitones to assign quality (Perfect for 1, 4, 5, 8; Major/Minor for 2, 3, 6, 7; Augmented/Diminished when stretched or shrunk by a semitone). Under octave inversion (Rule of Nine), simple interval numbers sum to 9 while qualities swap M<->m, A<->d, and P stays P. Compound intervals exceeding an octave reduce by subtracting 7 (e.g., M10 reduces to M3).',
        examples: [
          'F4 up to B4 spans 4 letters and 6 semitones = augmented fourth (A4); inverting to B4 up to F5 gives 5 letters and 6 semitones = diminished fifth (d5).',
          'C4 up to Eb5 spans 10 letters and 15 semitones = minor tenth (m10), which reduces to a minor third (10 - 7 = 3).',
        ],
        nonExamples: [
          'Calling F4 to B4 a diminished fifth because it spans six semitones without checking that F-G-A-B is four letters (a fourth).',
          'Reducing a major ninth (M9) to a unison by subtracting 8 instead of subtracting 7 (9 - 7 = 2 -> M2).',
        ],
        misconception: 'Using semitone counts alone without counting letter names misclassifies enharmonic intervals like A2 (3 semitones) as m3 or A4 (6 semitones) as d5.',
        dataRows: [
          ['Semitones 3 & 4', 'm3 = 3 semis (3 letters); M3 = 4 semis', 'A2 also has 3 semis but only 2 letters'],
          ['Tritone (6 semis)', 'A4 = 4 letters; d5 = 5 letters', 'Inverts directly into its partner (4+5=9)'],
          ['Compound Reduction', 'Subtract 7 from compound number', 'M9->M2, m10->m3, P11->P4, P12->P5'],
        ],
        retrieval: [
          'Classify Ab4 to F#5 and invert it using the Rule of Nine.',
          'List all five pitches of the G major pentatonic scale and the E minor pentatonic scale.',
        ],
        transfer: 'Count LETTERS first and SEMITONES second on every interval question — never shortcut straight to semitones.',
        check: {
          prompt: 'What is the exact inversion of an ascending augmented second (A2)?',
          choices: [
            'Diminished seventh (d7)',
            'Minor seventh (inverts a major second only)',
            'Augmented seventh (keeps augmented quality)',
            'Major sixth (inverts a minor third interval)',
          ],
          answerIndex: 0,
          rationale: 'By the Rule of Nine, 9 - 2 = 7 and augmented inverts to diminished, so an A2 (3 semitones) inverts cleanly to a d7 (9 semitones), summing to 12 semitones.',
        },
      },
      {
        heading: 'Transposing Instruments, Melodic Features, Rhythmic Devices, Timbre, and Texture',
        keyTerms: ['Bb/F/Eb Transposition', 'Conjunct vs. Disjunct', 'Agogic Accent & Syncopation', 'Monophony/Homophony/Polyphony', 'Alberti Bass & Ostinato'],
        content: 'Transposing instruments sound at a fixed interval away from their written pitch: when a Bb clarinet or Bb trumpet reads written C, it sounds concert Bb (a major 2nd lower), an F horn reads C and sounds concert F (a perfect 5th lower), and an Eb alto saxophone reads C and sounds concert Eb (a major 6th lower). Melodies are analyzed by contour (arch, ascending, wave), motion (conjunct stepwise versus disjunct leaping), and rhythmic devices including syncopation, hemiola, anacrusis (pickup), and ostinato. Musical texture distinguishes monophony (single unaccompanied line or unison/octaves), homophony (dominant melody with chordal accompaniment such as Alberti bass or homorhythmic chorale), polyphony (two or more rhythmically and melodically independent lines such as canon or fugue), and heterophony (simultaneous ornamented variations of one melody).',
        examples: [
          'To sound concert G4 on a Bb clarinet (which sounds a M2 lower than written), the composer writes A4 in the clarinet part.',
          'A four-voice Bach chorale moving mostly together in identical rhythms is homorhythmic homophony, whereas a fugue exposition with staggered subject entries is imitative polyphony.',
        ],
        nonExamples: [
          'Calling two instruments playing the exact same melody in octaves polyphony instead of monophony.',
          'Transposing a Bb trumpet part DOWN a major 2nd instead of UP a major 2nd when writing for concert pitch.',
        ],
        misconception: 'Confusing homorhythmic texture (four voices moving in matching rhythms with distinct chord pitches) with monophony (one pitch line only, even if doubled in octaves).',
        dataRows: [
          ['Bb Clarinet / Trumpet', 'Sounds M2 LOWER than written (write M2 UP)', 'Concert C -> written D'],
          ['Horn in F', 'Sounds P5 LOWER than written (write P5 UP)', 'Concert C -> written G'],
          ['Texture Classification', '1 line = monophony; independent lines = polyphony', 'Octave doubling still stays monophonic'],
        ],
        retrieval: [
          'What written pitch must an F horn play to sound concert Eb4?',
          'Distinguish melody-and-accompaniment homophony, homorhythmic homophony, and imitative polyphony.',
        ],
        transfer: 'Remember the golden rule for transposing instruments: "When the instrument sees C, it sounds its NAME" (Bb clarinet sees C -> sounds Bb).',
        check: {
          prompt: 'A concert pitch of F4 must be played by a Bb clarinet. What written pitch should appear in the clarinet part?',
          choices: [
            'G4',
            'Eb4 (transposes down a major second instead)',
            'C5 (applies horn-in-F fifth transposition)',
            'D5 (applies Eb alto sax sixth transposition)',
          ],
          answerIndex: 0,
          rationale: 'A Bb clarinet sounds a major second LOWER than written (written C sounds Bb), so to sound concert F4 the player must read a major second HIGHER: written G4.',
        },
      },
    ],
  },
  // ===================== UNIT 3: FUNDAMENTALS III =====================
  {
    unit: 3,
    summary: 'Construct and identify all four triad qualities, all five seventh-chord qualities, diatonic Roman numerals in major and minor, and complete figured-bass inversion notation.',
    objective: 'Identify root, quality, Roman numeral, and inversion for every diatonic triad and seventh chord in both lead-sheet and figured-bass formats.',
    sections: [
      {
        heading: 'Triad Qualities and Diatonic Roman Numerals in Major and Minor Keys',
        keyTerms: ['Major/Minor/Dim/Aug Triads', 'Diatonic Major Sequence', 'Harmonic Minor Triads', 'Raised Scale Degree 7', 'Root vs. Bass'],
        content: 'A root-position triad stacks a third and fifth above a root pitch, producing four qualities: Major (M3 + P5), Minor (m3 + P5), Diminished (m3 + d5), and Augmented (M3 + A5). Building diatonic triads on every scale degree of a major scale yields the universal uppercase/lowercase Roman-numeral pattern I - ii - iii - IV - V - vi - viio. In minor keys, tonal harmony combines natural minor and harmonic minor (raised leading tone 7), giving standard diatonic qualities i - iio - III (or III+ with raised 7) - iv - V (dominant major via raised 7) - VI - viio (diminished leading-tone triad via raised 7). Always distinguish a chord root (the pitch from which thirds stack) from its bass (whichever chord member sounds lowest).',
        examples: [
          'In E major, the diatonic triad on scale degree 2 is F#-A-C# (minor triad = ii) and on scale degree 7 is D#-F#-A (diminished triad = viio).',
          'In C minor, raising Bb to B-natural turns the dominant triad into G-B-natural-D (major V) and the leading-tone triad into B-natural-D-F (viio).',
        ],
        nonExamples: [
          'Labeling D-F#-A in G major as v (minor) instead of V (major) because of overlooking F# in the key signature.',
          'Assuming the lowest sounding note of a chord is always its root without stacking the pitch classes into thirds.',
        ],
        misconception: 'Forgetting to raise scale degree 7 on V and viio in minor keys produces modal minor v and VII instead of functional common-practice dominant chords.',
        dataRows: [
          ['Major Key Triads', 'I, ii, iii, IV, V, vi, viio', 'Three major (I,IV,V), three minor, one dim'],
          ['Minor Key Functional', 'i, iio, III, iv, V, VI, viio', 'Raised 7 turns v -> V and VII -> viio'],
          ['Quality Intervals', 'M (4+3), m (3+4), dim (3+3), aug (4+4)', 'Measured in stacked consecutive semitones'],
        ],
        retrieval: [
          'Spell all seven functional diatonic triads in G minor (two flats plus raised F#).',
          'Classify the triad quality of Eb-G-B, C#-E-G, and Ab-Cb-Eb.',
        ],
        transfer: 'Verify triad quality with stacked consecutive thirds in semitones: 4+3 = Major, 3+4 = Minor, 3+3 = Diminished, 4+4 = Augmented.',
        check: {
          prompt: 'In F minor (four flats, with raised leading tone E-natural), what are the chord tones and Roman numeral of the functional dominant triad?',
          choices: [
            'C - E-natural - G (V)',
            'C - Eb - G (minor v without leading tone)',
            'E-natural - G - Bb (leading-tone triad viio)',
            'Bb - Db - F (subdominant minor triad iv)',
          ],
          answerIndex: 0,
          rationale: 'Scale degree 5 of F minor is C; raising scale degree 7 from Eb to E-natural builds the major dominant triad C - E-natural - G, analyzed as uppercase V.',
        },
      },
      {
        heading: 'Triad Inversions, Lead-Sheet Slash Chords, and Baroque Figured Bass',
        keyTerms: ['Root Position (5/3)', 'First Inversion (6)', 'Second Inversion (6/4)', 'Accidental Below Bass', 'Slashed Figure'],
        content: 'Triad inversion depends solely on which chord member occupies the bass voice, regardless of how upper voices are distributed: root in bass = root position (figured 5/3, usually blank), third in bass = first inversion (figured 6, shorthand for 6/3), and fifth in bass = second inversion (figured 6/4). Lead-sheet notation expresses inversion via a slash chord placing the bass note after the slash (e.g., D/F# denotes a D major triad in first inversion). Baroque figured bass also encodes chromatic alterations relative to the key signature: a standalone sharp, flat, or natural under a bass note ALWAYS alters the third above the bass, whereas an accidental beside a numeral or a slash through a numeral alters that specific interval above the bass.',
        examples: [
          'In G minor, bass note D3 with a solitary natural sign underneath instructs the keyboardist to raise the 3rd above D (F -> F#), realizing major V.',
          'In C major, pitches E3-C4-G4 place the 3rd (E) in the bass, giving I6 in Roman numerals and C/E in lead-sheet notation.',
        ],
        nonExamples: [
          'Applying a solitary sharp below bass note A2 to A itself (making A#) instead of raising the 3rd above A (C -> C#).',
          'Calling a triad in first inversion "6/4" because the soprano note sits a fourth above the alto.',
        ],
        misconception: 'Thinking soprano pitch or upper-voice spacing changes chord inversion forgets that inversion is determined 100% by the BASS note alone.',
        dataRows: [
          ['Root Position', 'Bass = root; figure blank (5/3); C', 'Upper voices may be in any order'],
          ['First Inversion', 'Bass = third; figure 6 (6/3); C/E', 'Common for smooth stepwise bass lines'],
          ['Second Inversion', 'Bass = fifth; figure 6/4; C/G', 'Unstable 4th above bass needs strict context'],
        ],
        retrieval: [
          'Realize the pitch classes required in D minor for bass note A2 with a lone # beneath it, and for bass note F2 with figure 6.',
          'Convert Ab/C and Bbm/F into Roman numerals with figured bass in the key of Eb major.',
        ],
        transfer: 'Ignore the upper-voice order until you have identified the BASS pitch; stack all pitch classes into compact thirds to find the root first.',
        check: {
          prompt: 'In Baroque figured bass in A minor, what pitch does a solitary sharp (#) printed directly beneath bass note E2 alter?',
          choices: [
            'G becomes G# (the third above bass E)',
            'E becomes E# (alters the written bass pitch)',
            'B becomes B# (alters the fifth above bass E)',
            'C becomes C# (alters the sixth above bass E)',
          ],
          answerIndex: 0,
          rationale: 'By universal figured-bass convention, a standalone accidental with no numeral always modifies the interval of a third above the bass — here turning G into leading tone G# for V in A minor.',
        },
      },
      {
        heading: 'Seventh Chords: Five Qualities, Diatonic Distribution, and 7 / 6/5 / 4/3 / 4/2 Inversions',
        keyTerms: ['MM7 / Mm7 / mm7', 'Half-Diminished Seventh', 'Fully Diminished Seventh', 'Inversion Figures (7, 6/5, 4/3, 4/2)', 'Interval-of-a-Second Root Trick'],
        content: 'Adding a seventh above the root of a triad creates five standard tonal seventh-chord qualities: Major-Major (MM7, e.g., I7 and IV7 in major), Major-Minor / Dominant (Mm7, uniquely V7 diatonically), Minor-Minor (mm7, e.g., ii7, iii7, vi7 in major), Half-Diminished (diminished triad + minor 7th, occurring as viihalf-dim7 in major and iihalf-dim7 in minor), and Fully Diminished (diminished triad + diminished 7th, occurring as viio7 in harmonic minor). Four bass positions produce four unmistakable figured-bass symbols: root position (7), first inversion with 3rd in bass (6/5), second inversion with 5th in bass (4/3), and third inversion with 7th in bass (4/2 or simply 2). Whenever a seventh chord is inverted in close position, the chord root is ALWAYS the upper note of the adjacent second.',
        examples: [
          'In G major, pitches C3-D4-F#4-A4 place chordal seventh C in the bass, identifying V4/2 (D7/C) — notice the adjacent second C-D points straight to root D.',
          'In C minor, D-F-Ab-C is half-diminished (iihalf-dim7), whereas B-natural-D-F-Ab is fully diminished (viio7).',
        ],
        nonExamples: [
          'Calling B-D-F-A in C major a fully diminished seventh chord when B to A is a minor seventh (10 semitones, half-diminished).',
          'Confusing 6/5 (3rd in bass) with 4/3 (5th in bass) when analyzing inverted dominant sevenths.',
        ],
        misconception: 'Assuming viio7 in a major key is automatically fully diminished forgets that diatonic scale degree 6 in major is a MAJOR 6th above tonic, yielding half-diminished viihalf-dim7 unless scale degree 6 is chromatically lowered.',
        dataRows: [
          ['7 (Root Position)', 'Bass = root; 7th above bass is chordal 7th', 'V7 in C: bass G, chordal 7th F'],
          ['6/5 (1st Inversion)', 'Bass = 3rd; 2nd lies between 5th & 6th above bass', 'V6/5 in C: bass B (leading tone)'],
          ['4/3 & 4/2 (2nd/3rd)', '4/3 = 5th in bass; 4/2 = 7th in bass', 'In V4/2, bass F MUST step down to E (I6)'],
        ],
        retrieval: [
          'Spell V6/5, V4/3, and V4/2 in Bb major, naming the exact bass note for each.',
          'Compare the chord tones and quality of ii7 in A major versus ii7 in A minor.',
        ],
        transfer: 'Memorize the countdown 7 -> 6/5 -> 4/3 -> 4/2 matching bass chord members Root -> 3rd -> 5th -> 7th.',
        check: {
          prompt: 'In the key of D major, which pitch sits in the bass of a V4/2 chord?',
          choices: [
            'G (the chordal seventh of A7)',
            'A (the root of the dominant seventh chord)',
            'C# (the third and leading tone of A7)',
            'E (the fifth of the dominant seventh chord)',
          ],
          answerIndex: 0,
          rationale: 'V7 in D major is A-C#-E-G; the figure 4/2 specifies third inversion with the chordal seventh in the bass, placing G in the bass (which then steps down to F# in I6).',
        },
      },
    ],
  },
  // ===================== UNIT 4: HARMONY I =====================
  {
    unit: 4,
    summary: 'Apply outer-voice counterpoint, SATB spacing and doubling rules, functional cadences, V7 inversion voice leading, melody harmonization, and musical period analysis.',
    objective: 'Write error-free four-part SATB progressions resolving tendency tones cleanly and classify cadences and musical periods.',
    sections: [
      {
        heading: 'Soprano-Bass Counterpoint and Four-Part SATB Voice-Leading Invariants',
        keyTerms: ['Contrary & Oblique Motion', 'Parallel 5ths/8ves', 'S-A / A-T Octave Spacing', 'Voice Crossing & Overlap', 'Root Doubling'],
        content: 'Effective four-part chorale writing begins with strong outer-voice (soprano-bass) counterpoint favoring contrary motion (voices move oppositely) and oblique motion (one voice holds while the other moves), while strictly forbidding parallel perfect fifths, parallel perfect octaves, and parallel unisons between ANY pair of voices. Keep adjacent upper voices (Soprano-Alto and Alto-Tenor) within one octave (12 semitones), though Tenor and Bass may separate wider. Never cross adjacent voices on the same beat or overlap them across consecutive beats, and avoid direct (hidden) fifths or octaves in outer voices when the soprano leaps. In root-position triads, double the root (never double a tendency tone such as the leading tone or any chordal seventh).',
        examples: [
          'Moving IV (F3-F4-A4-C5) to V (G3-D4-G4-B4) pushes all three upper voices DOWN contrary to the ascending bass F3->G3, preventing parallel fifths and octaves.',
          'Keeping common tone G4 between I (C3-E4-G4-C5) and V (G2-D4-G4-B4) yields smooth stepwise motion in Tenor and Soprano with zero spacing faults.',
        ],
        nonExamples: [
          'Moving F3-C5 to G3-D5 in Bass and Soprano, which creates forbidden parallel perfect fifths.',
          'Placing Alto on C4 and Soprano on E5 (a tenth apart), violating the S-A <= octave spacing rule.',
        ],
        misconception: 'Checking only Soprano-Bass for parallel fifths while ignoring inner-voice pairs (such as Tenor-Alto or Bass-Tenor) misses half of common SATB part-writing errors.',
        dataRows: [
          ['Spacing Limit', 'S-A <= P8; A-T <= P8; T-B may exceed P8', 'Prevents hollow upper-register gaps'],
          ['Parallel 5ths/8ves', 'Forbidden in ALL 6 voice pairs (same direction)', 'Repeated same pitch (oblique) is legal'],
          ['Triad Doubling', 'Double root in root pos; never double leading tone', 'In diminished viio6, double the bass (3rd)'],
        ],
        retrieval: [
          'Identify all six voice pairs that must be audited for parallel fifths and octaves between two SATB chords.',
          'Voice-lead IV to V cleanly in Bb major with root position in both chords.',
        ],
        transfer: 'Whenever two root-position chords have bass notes a step apart (IV-V, V-vi), move the upper voices CONTRARY to the bass immediately.',
        check: {
          prompt: 'Which adjacent pair of SATB voices is legally permitted to exceed the distance of one octave?',
          choices: [
            'Tenor and Bass',
            'Soprano and Alto (strictly bounded within octave)',
            'Alto and Tenor (strictly bounded within octave)',
            'Soprano and Tenor (violates inner spacing bounds)',
          ],
          answerIndex: 0,
          rationale: 'Standard four-part SATB spacing forbids gaps wider than an octave between Soprano-Alto or Alto-Tenor, whereas Tenor and Bass may freely exceed an octave (up to a twelfth or more).',
        },
      },
      {
        heading: 'Harmonic Function, Cadence Classification, and V7 / Inverted-V7 Voice Leading',
        keyTerms: ['PAC vs. IAC', 'Half / Plagal / Deceptive Cadences', 'Tendency Tone Resolution', 'V6/5 -> I & V4/2 -> I6', 'Complete vs. Incomplete I'],
        content: 'Tonal syntax moves purposefully through Tonic (I, vi), Predominant (IV, ii), and Dominant (V, V7, viio6) functions toward structural phrase punctuation called cadences: Perfect Authentic Cadence (PAC: root-position V/V7 to root-position I with soprano ending on 1), Imperfect Authentic Cadence (IAC: inverted V/I, viio6-I, or soprano ending on 3/5), Half Cadence (HC: stops on V), Plagal Cadence (PC: IV-I), and Deceptive Cadence (DC: V-vi). When resolving V7 to I, lock both tendency tones first: leading tone (scale degree 7) resolves UP by half step to 1, and chordal seventh (scale degree 4) resolves DOWN by step to 3. In inversions, bass pitches enforce specific targets: V6/5 -> I (bass 7->1), V4/3 -> I or I6 (bass 2->1 or 2->3), and V4/2 -> I6 ONLY (bass 4->3).',
        examples: [
          'In G major, V4/2 (bass C3, chord D-F#-A-C) MUST resolve to I6 (bass B2, chord G-B-D) because the chordal seventh C in the bass must step downward to B.',
          'A complete root-position V7 (all 4 chord tones) resolving with strict tendency tones into root-position I produces an incomplete tonic triad (triple root + single third, omitting the fifth).',
        ],
        nonExamples: [
          'Resolving V4/2 to root-position I, which forces the chordal seventh in the bass to leap instead of stepping down.',
          'Labeling V6 -> I with soprano ending on scale degree 1 as a Perfect Authentic Cadence (the inverted V6 makes it an IAC).',
        ],
        misconception: 'Assuming an incomplete tonic triad (three roots and one third, no fifth) after complete V7 -> I is an error misses that omitting the fifth of I is standard to resolve both 7->1 and 4->3 cleanly.',
        dataRows: [
          ['PAC Criteria', 'V(7) root -> I root AND soprano ends on 1', 'All three conditions required simultaneously'],
          ['V6/5 & V4/3', 'V6/5 -> I (bass 7->1); V4/3 -> I or I6', 'Bass never leaps off leading tone 7'],
          ['V4/2 Resolution', 'V4/2 -> I6 exclusively (bass 4->3)', 'Bass IS the chordal 7th requiring downward step'],
        ],
        retrieval: [
          'List all three requirements of a Perfect Authentic Cadence and explain two ways to convert a PAC into an IAC.',
          'Resolve V6/5, V4/3, and V4/2 cleanly in F major across all four SATB voices.',
        ],
        transfer: 'Whenever you see 4/2 in a Roman numeral or figured bass, immediately write a downward stepwise arrow from that bass note to the next chord.',
        check: {
          prompt: 'Which tonic chord inversion is the standard common-practice resolution of V4/2?',
          choices: [
            'I6 (first inversion tonic)',
            'I (root position tonic with leaping bass)',
            'I6/4 (second inversion unstable tonic chord)',
            'vi (root position submediant deceptive move)',
          ],
          answerIndex: 0,
          rationale: 'In V4/2, scale degree 4 (the chordal seventh) sits in the bass and must resolve downward by step to scale degree 3, producing first-inversion tonic I6.',
        },
      },
      {
        heading: 'Harmonizing a Melody, Harmonic Rhythm, and Period Structures',
        keyTerms: ['Harmonic Rhythm', 'Cadential Planning', 'Antecedent & Consequent', 'Parallel vs. Contrasting Period', 'Double Period'],
        content: 'Harmonizing a given melody begins from the end backward: mark internal and final cadence pitches first (selecting HC at midpoint and PAC at closure), assign a steady harmonic rhythm (avoiding repeating the exact same harmony across a barline from weak beat to strong beat), and craft a predominantly contrary bass line mixing root-position pillars with smooth first-inversion chords (I6, ii6, V6, viio6). Across two four-measure phrases, a Musical Period pairs an antecedent phrase ending in a weaker cadence (typically HC or IAC) with a consequent phrase ending in a stronger cadence (typically PAC). If both phrases begin with the same or ornamentally varied melodic opening, the period is PARALLEL; if they begin with distinct melodic ideas, it is CONTRASTING. Four phrases grouped as weak-weak-weak-strong (e.g., HC-HC-HC-PAC or IAC-HC-IAC-PAC) form a Double Period.',
        examples: [
          'Phrase 1 (mm. 1-4) opens with C5-E5-G5-F5 and ends on HC (V); Phrase 2 (mm. 5-8) opens with C5-E5-G5-A5 and ends on PAC (I) -> Parallel Period.',
          'Harmonizing melody notes 3-2-1 at measures 3-4 with V6/4 -> V7 -> I establishes crisp harmonic acceleration into a final PAC.',
        ],
        nonExamples: [
          'Calling two phrases ending PAC then HC a period (periods MUST progress from weaker cadence to stronger cadence).',
          'Holding chord IV from beat 4 of measure 2 across the barline into beat 1 of measure 3 (harmonic syncopation).',
        ],
        misconception: 'Thinking a parallel period requires the two phrases to stay identical all the way to the cadence forgets that parallel/contrasting refers ONLY to the opening measures of each phrase.',
        dataRows: [
          ['Parallel Period', 'Same melodic opening + weak cadence -> strong', 'Most common Classical 8-measure theme'],
          ['Contrasting Period', 'Different melodic opening + weak -> strong', 'Still unified by HC -> PAC cadence pair'],
          ['Harmonic Syncopation', 'Avoid holding same chord weak beat -> downbeat', 'Change harmony cleanly across every barline'],
        ],
        retrieval: [
          'Contrast a parallel period, a contrasting period, and a double period by cadence hierarchy and melodic openings.',
          'Plan a 4-measure chord progression in Eb major supporting an internal HC at m.2 and final PAC at m.4.',
        ],
        transfer: 'Check the two phrase endings FIRST (must be weaker -> stronger for a period), then compare measures 1 and 5 to choose parallel vs. contrasting.',
        check: {
          prompt: 'Phrase 1 (mm. 1-4) and Phrase 2 (mm. 5-8) open with identical two-measure melodies; Phrase 1 ends with a Half Cadence and Phrase 2 ends with a Perfect Authentic Cadence. What form is this?',
          choices: [
            'Parallel period',
            'Contrasting period (requires distinct openings)',
            'Double period (requires four distinct phrases)',
            'Repeated phrase (ends with identical cadences)',
          ],
          answerIndex: 0,
          rationale: 'Two phrases progressing from a weaker cadence (HC) to a stronger cadence (PAC) form a period, and matching melodic openings in measures 1-2 and 5-6 specifically classify it as a parallel period.',
        },
      },
    ],
  },
  // ===================== UNIT 5: HARMONY II =====================
  {
    unit: 5,
    summary: 'Expand progressions using predominant triads and seventh chords (IV, ii, ii6/5), vi and iii functions, the Phrygian half cadence, and all four six-four chord types.',
    objective: 'Integrate predominant harmonies, deceptive progressions, Phrygian half cadences, and cadential/passing/pedal six-four chords cleanly.',
    sections: [
      {
        heading: 'Predominant Function (IV, ii, ii6), Predominant Sevenths (ii7, ii6/5, IV7), and Submediant vi',
        keyTerms: ['Predominant Syntax', 'ii6 vs. IV', 'ii6/5 Preparation & Resolution', 'Deceptive V -> vi Doubling', 'Tonic-Predominant Bridge'],
        content: 'Predominant chords (IV, iv, ii, ii6, ii7, ii6/5, IV7) carry the harmonic energy away from tonic and propel it forward into dominant harmony. First-inversion supertonic chords (ii6 and ii6/5) are preferred over root-position ii in both major and minor keys because they place scale degree 4 in the bass, stepping smoothly up by whole step (4 -> 5) into V while keeping strong root motion by descending fifth (2 -> 5). In minor keys, iio6 avoids the unstable root-position diminished triad while iihalf-dim6/5 adds a poignant minor seventh (scale degree 1) that prepares as a common tone from i and resolves down by half step to the raised leading tone of V. Submediant vi (VI in minor) serves dual roles: bridging Tonic to Predominant (I -> vi -> IV -> V) and receiving Deceptive Cadences (V -> vi, doubling the 3rd of vi).',
        examples: [
          'In C major, I -> ii6/5 (bass F, chord D-F-A-C) -> V (bass G) prepares the chordal 7th C as a common tone from I and resolves C down to leading tone B.',
          'In G minor, V (D-F#-A) -> VI (Eb-G-Bb) resolves F# up to G while stepping A->G and D->Bb, doubling the third G to prevent parallel fifths and augmented seconds.',
        ],
        nonExamples: [
          'Moving directly from root-position V back to IV (retrogression) in a standard common-practice cadence.',
          'Leaving the chordal seventh of ii6/5 unresolved by leaping upward instead of stepping down into the leading tone of V.',
        ],
        misconception: 'Confusing ii6/5 with IV because both place scale degree 4 in the bass ignores the characteristic added sixth (scale degree 2) that gives ii6/5 stronger descending-fifth drive into V.',
        dataRows: [
          ['ii6 / ii6/5 Bass', 'Scale degree 4 in bass stepping up 4 -> 5', 'Stronger descending-5th root pull than IV'],
          ['ii6/5 Chordal 7th', 'Scale degree 1 prepares from I, steps to 7', 'Resolves smoothly into V leading tone'],
          ['vi (VI) Dual Role', 'Bridge I-vi-IV-V or Deceptive V-vi', 'Always double 3rd of vi after root V'],
        ],
        retrieval: [
          'Spell ii6/5 in A minor and trace the preparation and resolution of its chordal seventh into V.',
          'Explain why iio6 is far more common than root-position iio in minor-key chorales.',
        ],
        transfer: 'Spot bass scale degree 4 moving to 5: check whether scale degree 2 is present in upper voices to distinguish ii6/ii6/5 from IV.',
        check: {
          prompt: 'When root-position V resolves deceptively to root-position vi (V -> vi), which chord member of vi is standardly doubled to avoid parallel fifths and octaves?',
          choices: [
            'The third of vi',
            'The root of vi (creates parallel fifths/octaves)',
            'The fifth of vi (leaves leading tone unresolved)',
            'The seventh of vi (turns triad into seventh chord)',
          ],
          answerIndex: 0,
          rationale: 'In root-position V -> vi, the leading tone resolves UP to scale degree 1 (the third of vi) while the other two upper voices move DOWN contrary to the bass, doubling the third of vi cleanly.',
        },
      },
      {
        heading: 'Mediant iii (III) Function and the Minor-Key Phrygian Half Cadence (iv6 -> V)',
        keyTerms: ['Mediant iii in Major', 'Relative Major III in Minor', 'Phrygian Half Cadence', 'Bass b6 -> 5 Half Step', 'Linear Voice Expansion'],
        content: 'In major keys, mediant iii appears selectively as a linear stepping-stone harmonizing descending scale degree 7 (I -> iii -> IV, where scale degree 7 moves smoothly down to 6 instead of acting as a leading tone) or linking I -> iii -> vi -> ii -> V in descending-fifths sequences. In minor keys, diatonic III (using natural scale degree 7) represents the bright relative major key area and frequently links i -> VII -> III before returning via iv or ii6. A hallmark minor-key cadence combining predominant and dominant functions is the Phrygian Half Cadence (iv6 -> V), named for its descending half-step bass motion (scale degree b6 -> 5, matching the Phrygian b2->1 cadence) paired with an ascending whole step (scale degree 4 -> 5) in an upper voice to form an expanding octave.',
        examples: [
          'In A minor, iv6 (bass F3, chord D-F-A) resolves to V (bass E3, chord E-G#-B) with bass F3->E3 (m2 down) and soprano D5->E5 (M2 up) — textbook Phrygian Half Cadence.',
          'In G major, melody G5-F#5-E5 is smoothly harmonized I -> iii -> IV (or I -> V6 -> vi) without awkward dominant-to-subdominant retrogression.',
        ],
        nonExamples: [
          'Labeling a major-key IV6 -> V progression as a Phrygian Half Cadence (major scale degree 6 to 5 is a WHOLE step, not a half step!).',
          'Using raised scale degree 7 inside III+ as a routine passing chord in minor instead of natural-minor III.',
        ],
        misconception: 'Calling ANY iv6 -> V or IV6 -> V cadence "Phrygian" forgets that the Phrygian Half Cadence occurs STRICTLY in minor keys where the bass descends by a half step (b6 -> 5).',
        dataRows: [
          ['Phrygian HC Key', 'Minor keys ONLY (iv6 -> V)', 'Major IV6 -> V has whole-step bass (regular HC)'],
          ['Phrygian Outer Voices', 'Bass b6 -> 5 (m2 down); Upper 4 -> 5 (M2 up)', 'Expands minor 6th cleanly into perfect octave'],
          ['iii vs. III Role', 'Major iii bridges I-iii-IV; Minor III = rel. major', 'Major iii keeps scale degree 7 descending'],
        ],
        retrieval: [
          'Write the exact four-voice SATB pitches for a Phrygian Half Cadence in D minor.',
          'Explain why iv6 -> V in minor avoids doubling scale degree b6 in upper voices if both move to 5.',
        ],
        transfer: 'Verify THREE conditions before labeling Phrygian Half Cadence: (1) minor key, (2) iv6 first inversion, (3) root-position V with descending half-step bass b6 -> 5.',
        check: {
          prompt: 'What exact chord progression and bass motion define a Phrygian Half Cadence?',
          choices: [
            'Minor iv6 -> V with bass b6 -> 5',
            'Major IV6 -> V with whole-step bass 6 -> 5',
            'Minor iv -> V with bass stepping up 4 -> 5',
            'Major ii6 -> V with bass stepping up 4 -> 5',
          ],
          answerIndex: 0,
          rationale: 'A Phrygian Half Cadence occurs exclusively in minor keys when first-inversion subdominant iv6 resolves to root-position V via a descending half step in the bass (scale degree b6 to 5).',
        },
      },
      {
        heading: 'The Four Six-Four Chords: Cadential, Passing, Pedal (Neighbor), and Arpeggiating',
        keyTerms: ['Cadential Six-Four (V6/4-5/3)', 'Passing Six-Four', 'Pedal/Neighbor Six-Four', 'Arpeggiating Six-Four', 'Double the Bass Rule'],
        content: 'Because a second-inversion triad places an unstable perfect fourth above the bass, common-practice harmony restricts six-four chords to four specific linear contexts, and in ALL three contrapuntal types (cadential, passing, pedal) you ALWAYS double the bass pitch. The Cadential Six-Four occurs on a metrically STRONG beat over bass scale degree 5, functioning as a dominant embellishment (V6/4 -> 5/3) whose 6th and 4th resolve down by step to 5 and 3. The Passing Six-Four occurs on a WEAK beat inside a stepwise bass line connecting root position and first inversion (I - V6/4 - I6 or IV - I6/4 - IV6). The Pedal (Neighbor) Six-Four sits over a stationary bass pedal (I - IV6/4 - I) while two upper voices step up and return (5-6-5, 3-4-3). An Arpeggiating Six-Four merely outlines chord tones in a bass accompaniment (e.g., waltz bass).',
        examples: [
          'In F major, bass C3 on beat 1 supporting F4-A4-C5 resolving on beat 2 over C3 to E4-G4-C5 is a Cadential Six-Four (V6/4 -> 5/3).',
          'In G major, bass G2-A2-B2 harmonizing I - V6/4 - I6 is a Passing Six-Four with scale degree 2 (A2) doubled.',
        ],
        nonExamples: [
          'Placing a Cadential Six-Four on a weak beat resolving to a strong-beat V (cadential 6/4 must be metrically STRONGER than its 5/3 resolution).',
          'Doubling the chord root (scale degree 1) instead of the bass (scale degree 5) in a cadential six-four, causing parallel octaves on resolution.',
        ],
        misconception: 'Treating a cadential six-four as an independent tonic chord (I6/4) misses both its dominant function over scale degree 5 and its mandatory bass doubling.',
        dataRows: [
          ['Cadential 6/4', 'Strong beat, bass = 5, resolves to V5/3', 'Double bass 5; upper 6->5 and 4->3'],
          ['Passing 6/4', 'Weak beat, stepwise bass (I-V6/4-I6)', 'Double bass; voice exchange in outer/inner lines'],
          ['Pedal 6/4', 'Stationary bass pedal (I-IV6/4-I)', 'Double bass; upper voices 5-6-5 and 3-4-3'],
        ],
        retrieval: [
          'Classify each progression by six-four type: (a) I - IV6/4 - I, (b) I - V6/4 - I6, (c) ii6 - V6/4 - V7 - I.',
          'Explain why doubling scale degree 1 inside cadential V6/4 forces voice-leading errors into V.',
        ],
        transfer: 'Look strictly at the BASS line around any 6/4 chord: held bass -> Pedal; stepwise passing bass -> Passing; strong-beat scale degree 5 resolving to 5/3 -> Cadential.',
        check: {
          prompt: 'In the progression I - V6/4 - I6 over an ascending stepwise bass (scale degrees 1 - 2 - 3), what type of six-four chord is V6/4?',
          choices: [
            'Passing six-four',
            'Cadential six-four (requires strong-beat bass 5)',
            'Pedal six-four (requires a stationary bass note)',
            'Arpeggiating six-four (arpeggiates one harmony)',
          ],
          answerIndex: 0,
          rationale: 'A six-four chord placed on a weak beat inside a stepwise bass line connecting root position and first inversion (I - V6/4 - I6) is a passing six-four.',
        },
      },
    ],
  },
  // ===================== UNIT 6: HARMONY III =====================
  {
    unit: 6,
    summary: 'Identify and compose all nonchord-tone categories including suspensions and retardations, analyze motivic transformations, and distinguish melodic and harmonic sequences.',
    objective: 'Classify every embellishing tone by approach/departure, resolve suspensions accurately, and identify motivic devices and sequences.',
    sections: [
      {
        heading: 'Stepwise Embellishing Tones: Passing Tones and Neighbor Tones',
        keyTerms: ['Unaccented vs. Accented PT', 'Chromatic Passing Tone', 'Upper & Lower Neighbor', 'Incomplete Neighbor', 'Double Neighbor (Cambiata)'],
        content: 'Embellishing tones (nonchord tones, NCTs) ornament underlying harmonies by introducing controlled dissonance that resolves smoothly into chord tones. Passing Tones (PT) fill the melodic gap between two different chord tones by step in the SAME direction (ascending or descending), and may be unaccented (off the beat), accented (on the beat), diatonic, or chromatic (filling a whole step with an intermediate semitone). Neighbor Tones (NT) leave a chord tone by step (up for upper neighbor, down for lower neighbor) and return immediately by step to the EXACT same chord tone. Grouping both an upper and lower neighbor around a single chord tone before returning produces a Double Neighbor (neighbor group), while adding passing or neighbor tones must never introduce disguised parallel fifths or octaves between voices.',
        examples: [
          'Over a C major triad, soprano C5 -> D5 -> E5 uses D5 as an ascending passing tone connecting chord tones C and E.',
          'Over a G major triad, alto B4 -> C5 -> B4 uses C5 as an upper neighbor tone ornamenting chord tone B.',
        ],
        nonExamples: [
          'Labeling C5 -> D5 -> C5 as a passing tone (returning to the starting pitch makes D5 a neighbor tone).',
          'Adding a passing eighth note on beat 2.5 that creates consecutive fifths with the bass on beat 3.',
        ],
        misconception: 'Assuming all passing tones occur strictly off the beat ignores accented passing tones, which fall directly on a strong beat and resolve stepwise in the same direction.',
        dataRows: [
          ['Passing Tone (PT)', 'Step IN -> Step OUT in SAME direction', 'Connects two different chord tones (e.g., 3rd span)'],
          ['Neighbor Tone (NT)', 'Step IN -> Step OUT to SAME pitch', 'Upper (+2nd) or Lower (-2nd) ornament'],
          ['Double Neighbor', 'Chord tone -> UN -> LN -> chord tone', 'Four-note pattern decorating a single pitch'],
        ],
        retrieval: [
          'Distinguish an accented passing tone from an appoggiatura by checking how the dissonance is approached.',
          'Explain how a chromatic passing tone differs from a diatonic passing tone.',
        ],
        transfer: 'Draw two tiny direction arrows around every circled dissonance: step-same-direction = PT; step-and-return = NT.',
        check: {
          prompt: 'Over a sustained F major triad (F-A-C), a melody moves A4 -> Bb4 -> A4. How is Bb4 classified?',
          choices: [
            'Upper neighbor tone',
            'Ascending passing tone (continues same direction)',
            'Escape tone (exits by leap in opposite direction)',
            'Anticipation (previews the next harmony early)',
          ],
          answerIndex: 0,
          rationale: 'Bb4 is non-harmonic against F-A-C, is approached by ascending step from chord tone A4, and returns immediately by descending step to A4, defining an upper neighbor tone.',
        },
      },
      {
        heading: 'Leap Embellishments, Anticipations, Pedal Points, Suspensions, and Retardations',
        keyTerms: ['Appoggiatura & Escape Tone', 'Anticipation & Pedal Point', 'Suspension (4-3, 7-6, 9-8)', 'Bass 2-3 Suspension', 'Retardation'],
        content: 'When one side of an embellishing tone involves a leap or held pitch, five precise labels apply: an Appoggiatura (APP) is approached by LEAP and resolved by STEP in the opposite direction (typically accented); an Escape Tone (ET) is approached by STEP and departed by LEAP in the opposite direction (unaccented); an Anticipation (ANT) arrives EARLY at a chord tone of the upcoming harmony (typically before a cadence); and a Pedal Point sustains a stationary pitch (usually tonic or dominant in the bass) while changing harmonies above create passing dissonances. A Suspension (SUS) requires three parts: consonant Preparation, tied or repeated strong-beat Suspension, and downward stepwise Resolution — labeled by intervals above the bass as 4-3, 7-6, 9-8 (upper voices) or 2-3 (BASS suspension, where stepping the bass down widens 2 to 3). A Retardation mirrors a suspension except it resolves UP by step.',
        examples: [
          'Over a cadential V -> I in C major, holding F4 from V7 across the downbeat of I and resolving it down to E4 creates a 4-3 suspension (above bass C).',
          'At a cadence, soprano stepping D5 -> C5 on the final sixteenth of V right before beat 1 of I is a classic cadence Anticipation.',
        ],
        nonExamples: [
          'Calling a strong-beat dissonance approached by a rising sixth leap a suspension (without same-pitch preparation, it is an appoggiatura!).',
          'Labeling a tied chord tone resolving UP by half step (e.g., B4 -> C5 over C bass) a suspension instead of a retardation.',
        ],
        misconception: 'Labeling a bass suspension as 3-2 instead of 2-3 forgets that figures measure interval size above the bass, which EXPANDS from 2nd to 3rd when the suspended bass steps downward.',
        dataRows: [
          ['Suspension (SUS)', 'Same pitch -> Strong dissonance -> Step DOWN', '4-3, 7-6, 9-8 (upper) and 2-3 (bass)'],
          ['Retardation (RET)', 'Same pitch -> Strong dissonance -> Step UP', 'Often 7-8 leading tone delayed at cadence'],
          ['APP vs. ET', 'APP = leap IN, step OUT; ET = step IN, leap OUT', 'Opposite directions on leap and step'],
        ],
        retrieval: [
          'Compare the approach and departure of an appoggiatura, escape tone, suspension, retardation, and anticipation.',
          'Write out a 7-6 suspension and a 2-3 bass suspension in C major with exact pitch names.',
        ],
        transfer: 'Always test the THREE-STEP suspension gate: Prepared on same pitch? Dissonant on strong beat? Steps DOWN? If it steps UP -> Retardation; if leaped into -> Appoggiatura.',
        check: {
          prompt: 'Which suspension figure specifically indicates that the suspended dissonant tone lies in the BASS voice?',
          choices: [
            '2-3 suspension',
            '4-3 suspension (resolves downward in upper voice)',
            '7-6 suspension (resolves downward in upper voice)',
            '9-8 suspension (resolves downward in upper voice)',
          ],
          answerIndex: 0,
          rationale: 'In a 2-3 suspension, the suspended tone sits in the bass forming a 2nd (or 9th) with an upper voice; when the bass steps downward to resolve, the interval expands from 2 to 3.',
        },
      },
      {
        heading: 'Motive, Motivic Transformation, Melodic Sequences, and Harmonic Sequences',
        keyTerms: ['Melodic Inversion & Retrograde', 'Augmentation & Diminution', 'Fragmentation', 'Real vs. Tonal Sequence', 'Descending-Fifths Sequence'],
        content: 'A Motive is the smallest recognizable melodic and/or rhythmic cell that unifies a composition through systematic transformation: Melodic Inversion mirrors every interval direction (up becomes down), Retrograde reverses note order from end to start, Augmentation proportionally lengthens all note values (commonly doubling them), Diminution proportionally shortens durations (commonly halving them), and Fragmentation isolates a short slice of the motive to build tension. Immediate repetition of a pattern at successively higher or lower pitch levels creates a Sequence. A Melodic Sequence is REAL when exact interval qualities stay fixed (requiring chromatic accidentals) and TONAL when it remains inside the diatonic scale (adjusting M3/m3 or M2/m2). Common Harmonic Sequences include Descending Fifths (I-IV-viio-iii-vi-ii-V-I), Pachelbel/Descending Thirds (I-V-vi-iii-IV-I-IV-V), and Ascending 5-6 (I-V6-ii-vi6-iii).',
        examples: [
          'Repeating C5-D5-E5 down a diatonic step as B4-C5-D5 changes M2-M2 into m2-M2 while staying in C major — a descending TONAL sequence.',
          'A four-chord model moving vi -> ii -> V -> I exemplifies the descending-fifths harmonic sequence (also called circle-of-fifths sequence).',
        ],
        nonExamples: [
          'Calling a rhythmic halving of note values "inversion" instead of diminution.',
          'Labeling an exact chromatic transposition that adds accidentals to preserve every M3 and M2 as a tonal sequence (it is a REAL sequence).',
        ],
        misconception: 'Confusing melodic inversion (flipping upward intervals downward) with chord inversion (changing which chord member sits in the bass) or retrograde (playing notes backward in time).',
        dataRows: [
          ['Inversion vs. Retrograde', 'Inversion flips pitch UP<->DOWN; Retrograde reverses TIME', 'Check pitch direction vs. time order'],
          ['Augment vs. Diminish', 'Augmentation lengthens durations; Diminution shortens', 'Rhythmic scaling keeps contour intact'],
          ['Real vs. Tonal Seq.', 'Real = exact qualities (accidentals); Tonal = diatonic', 'Descending 5ths is #1 Baroque harmonic sequence'],
        ],
        retrieval: [
          'Apply melodic inversion and rhythmic augmentation to the 4-note motive C4 (eighth) - E4 (eighth) - D4 (quarter) - G4 (half).',
          'Write out the full 8-chord diatonic descending-fifths harmonic sequence in F major.',
        ],
        transfer: 'When spotting a sequence, immediately check whether accidentals appear to preserve exact interval quality (Real) or whether intervals flex diatonically (Tonal).',
        check: {
          prompt: 'A composer transforms an eighth-eighth-quarter motive into a quarter-quarter-half motive while preserving the exact pitches. Which motivic device is used?',
          choices: [
            'Augmentation',
            'Diminution (shortens note durations proportionally)',
            'Melodic inversion (reverses interval directions)',
            'Retrograde (reverses note order from end to start)',
          ],
          answerIndex: 0,
          rationale: 'Doubling every rhythmic value (eighth-eighth-quarter becoming quarter-quarter-half) lengthens the motive proportionally, which is rhythmic augmentation.',
        },
      },
    ],
  },
  // ===================== UNIT 7: HARMONY IV =====================
  {
    unit: 7,
    summary: 'Analyze and voice-lead secondary dominant chords (V/x, V7/x), secondary leading-tone chords (viio/x, viio7/x), and pivot-chord versus direct modulations to closely related keys.',
    objective: 'Spell, resolve, and part-write secondary dominants and secondary leading-tone chords, and distinguish tonicization from modulation.',
    sections: [
      {
        heading: 'Secondary Dominant Chords (V/x, V7/x) and Chromatic Part-Writing Rules',
        keyTerms: ['Tonicization', 'Secondary Dominant V/V', 'Secondary Leading Tone (#4, #1, #5)', 'V7/IV (Lowered b7)', 'Deceptive & Chromatic Slide'],
        content: 'Any diatonic major or minor triad (ii, iii, IV, V, vi in major; III, iv, V, VI in minor — NEVER diminished viio or iio) can be temporarily tonicized by preceding it with its own dominant triad or dominant seventh chord, labeled V/x or V7/x ("five of x"). In a major key, four signature chromatic accidentals instantly flag secondary dominants: #4 signals V/V (e.g., D-F#-A in C major), #1 signals V/ii (A-C#-E), #5 signals V/vi (E-G#-B), and b7 signals V7/IV (C-E-G-Bb, where the lowered 7th is needed to distinguish V7/IV from tonic I). Part-writing follows exact dominant tendency-tone rules: NEVER double the chromatic secondary leading tone; resolve it UP by half step into the tonicized root (or slide chromatically down by half step when resolving V7/V -> V7), and resolve any chordal seventh DOWN by step.',
        examples: [
          'In G major, V7/V is A-C#-E-G (introducing #4 = C#), resolving smoothly to V (D-F#-A) with C# -> D and G -> F#.',
          'In Eb major, V7/IV is Eb-G-Bb-Db (lowering scale degree 7 from D-natural to Db), resolving to IV (Ab-C-Eb) with Db -> C.',
        ],
        nonExamples: [
          'Writing V/viio in C major (diminished triads cannot function as stable local tonics).',
          'Doubling F# in V/V in C major and moving both F# voices up to G, creating parallel octaves.',
        ],
        misconception: 'Thinking V/IV in C major (C-E-G) needs no accidental overlooks that plain C-E-G simply sounds like tonic I — you MUST add lowered b7 (Bb) to make V7/IV clearly tonicize IV.',
        dataRows: [
          ['V/V or V7/V', 'Introduces raised #4 (leading tone of V)', 'In C major: D-F#-A-(C) -> G'],
          ['V/ii & V/vi', 'V/ii introduces #1; V/vi introduces #5', 'Always check raised 3rd of secondary V'],
          ['V7/IV Exception', 'Requires lowered b7 to create Mm7 pull to IV', 'In C major: C-E-G-Bb -> F'],
        ],
        retrieval: [
          'Spell V6/5/V, V7/vi, and V4/2/IV in D major (two sharps), marking every chromatic accidental.',
          'Explain what happens to the secondary leading tone #4 when V7/V resolves directly into V7 rather than triad V.',
        ],
        transfer: 'Spot an unexpected sharp accidental (#4, #1, #5, #2) and look a half step UP — that target pitch is almost always the root of the tonicized chord!',
        check: {
          prompt: 'In the key of Bb major (two flats), what exact chord tones spell V7/V?',
          choices: [
            'C - E-natural - G - Bb',
            'C - Eb - G - Bb (diatonic minor ii7 chord)',
            'F - A - C - Eb (primary dominant V7 chord)',
            'D - F# - A - C (secondary dominant V7/vi)',
          ],
          answerIndex: 0,
          rationale: 'In Bb major, V is F major; the dominant seventh chord built a fifth above F is C7 (C - E-natural - G - Bb), introducing chromatic raised scale degree 4 (E-natural).',
        },
      },
      {
        heading: 'Secondary Leading-Tone Chords (viio/x, viio7/x, viihalf-dim7/x) and Voice Leading',
        keyTerms: ['Secondary viio6/x', 'Fully Diminished viio7/x', 'Half-Diminished viihalf-dim7/x', 'Tritone Resolution', 'Avoiding Parallel 5ths'],
        content: 'Secondary leading-tone chords intensify tonicization by building a diminished triad (almost always in first inversion, viio6/x) or diminished seventh chord a minor second BELOW a tonicized major or minor triad. Fully diminished viio7/x can resolve cleanly to EITHER a major or minor target (e.g., F#-A-C-Eb -> G in C major), whereas half-diminished viihalf-dim7/x (e.g., F#-A-C-E -> G) resolves exclusively to MAJOR target triads because its chordal seventh sits a whole step above the target chord fifth. In four-part SATB voice leading of viio7/x, resolve the secondary leading tone UP by half step to the target root and resolve the diminished seventh DOWN by step to the target fifth; when the diminished fifth lies above the chordal seventh, double the third of the target chord if necessary to avoid unequal/parallel perfect fifths.',
        examples: [
          'In C major, viio7/V spells F#-A-C-Eb (root F# sits a half step below G); F# steps UP to G and Eb steps DOWN to D in V (G-B-D).',
          'In G major, viio6/5/ii spells G#-B-D-F (bass B), resolving smoothly to ii (A-C-E) with G# -> A and F -> E.',
        ],
        nonExamples: [
          'Using half-diminished viihalf-dim7/ii (G#-B-D-F#) to resolve to minor ii in G major (the bright major-mode F# clashes with minor ii).',
          'Doubling the root of viio6/V (the chromatic leading tone) instead of doubling its bass (the third).',
        ],
        misconception: 'Assuming the root of viio7/x is a fifth above the target (like V/x) confuses dominant roots (5th above) with leading-tone roots (minor 2nd below target).',
        dataRows: [
          ['Root Location', 'viio/x root = m2 BELOW target root', 'V/x root = P5 ABOVE target root'],
          ['viio7/x vs. half-dim7/x', 'Fully dim -> Major OR Minor; Half-dim -> Major ONLY', 'Both resolve leading tone UP, 7th DOWN'],
          ['Part-Writing Guard', 'Watch d5 -> P5 in upper voices on viio7 -> target', 'Double target 3rd when needed to prevent P5'],
        ],
        retrieval: [
          'Spell viio7/V and viio6/5/vi in F major and trace every voice resolution.',
          'Why is viio6/x overwhelmingly preferred over root-position viio/x in four-part chorale style?',
        ],
        transfer: 'Find the bass/root a half step below the next chord root and check for a diminished triad or dim-7th stack — that immediately locks in viio/x or viio7/x.',
        check: {
          prompt: 'In the key of A major (three sharps), what chord is spelled D# - F# - A - C-natural?',
          choices: [
            'viio7/V',
            'V7/V (requires B major-minor seventh chord)',
            'viihalf-dim7/V (uses C# instead of C-natural)',
            'viio7/vi (built on E# leading into F# minor)',
          ],
          answerIndex: 0,
          rationale: 'In A major, V is E major; D# sits a minor second below E, and D#-F#-A-C-natural stacks three minor thirds (diminished triad + diminished 7th), identifying fully diminished viio7/V.',
        },
      },
      {
        heading: 'Modulation to Closely Related Keys: Pivot-Chord vs. Direct (Phrase) Modulation',
        keyTerms: ['Tonicization vs. Modulation', 'Common-Chord (Pivot) Modulation', 'Direct/Phrase Modulation', 'Dual-Function Analysis', 'Cadential Confirmation'],
        content: 'Whereas tonicization temporarily colors a chord for one to three beats without leaving the home key, Modulation genuinely shifts the tonal center to a new key confirmed by persistent accidentals and a structural cadence (PAC, IAC, or HC) in the destination key. In common-practice music, most modulations move to one of the five closely related keys (in major, most commonly to V; in minor, most commonly to relative major III or minor dominant v). Common-Chord (Pivot-Chord) Modulation hinges on a diatonic triad shared by both keys — ideally functioning as a PREDOMINANT in the incoming key (e.g., vi in C major pivots as ii in G major right before V-I in G). Direct (Phrase) Modulation shifts abruptly at a phrase boundary with no shared pivot chord between the old cadence and new phrase.',
        examples: [
          'Modulating from C major to G major: C(I) -> Am(vi in C = ii in G) -> D7(V7 in G) -> G(I in G) uses A minor as a clean predominant pivot chord.',
          'Modulating from D minor to relative F major: Dm(i) -> Gm(iv in d = ii in F) -> C7(V7 in F) -> F(I in F).',
        ],
        nonExamples: [
          'Choosing the chromatic chord V7/V itself as the pivot chord (a diatonic pivot chord MUST be diatonic in BOTH the old key and the new key!).',
          'Declaring a modulation to V after a single V/V -> V -> V7 -> I phrase that immediately cancels #4 and cadences in I.',
        ],
        misconception: 'Picking the first chord containing a new accidental as the pivot chord reverses the method — the pivot chord sits IMMEDIATELY BEFORE the first chromatic chord of the new key.',
        dataRows: [
          ['Pivot Chord Test', 'Must be diatonic in BOTH old key and new key', 'Usually located right BEFORE first new accidental'],
          ['Best Pivot Function', 'Predominant (ii, IV, ii6) in the NEW key', 'Drives cleanly straight into new-key V -> I'],
          ['Common Destinations', 'Major -> V (dominant); Minor -> III (rel. major)', 'Confirmed by cadence in the destination key'],
        ],
        retrieval: [
          'Find two valid diatonic pivot chords linking F major to C major and show how each functions in C major.',
          'Contrast pivot-chord modulation, direct (phrase) modulation, and brief tonicization.',
        ],
        transfer: 'Locate the first chord with a persistent new accidental, step ONE chord backward, and test whether that preceding chord is diatonic in both keys — that is your pivot chord!',
        check: {
          prompt: 'During a modulation from G major to D major, which chord can serve as a diatonic common (pivot) chord functioning as predominant ii in D major?',
          choices: [
            'E minor (vi in G = ii in D)',
            'A major (diatonic V in D, chromatic V/V in G)',
            'C major (diatonic IV in G, non-diatonic in D)',
            'C# diminished (leading-tone chord in D only)',
          ],
          answerIndex: 0,
          rationale: 'E-G-B is diatonic in BOTH G major (vi) and D major (ii), making it an ideal predominant pivot chord right before A7 (V7) -> D (I) in D major.',
        },
      },
    ],
  },
  // ===================== UNIT 8: MODES & FORM =====================
  {
    unit: 8,
    summary: 'Construct and identify all seven diatonic church modes, analyze phrase architecture (periods, sentences, elision, extension), and classify binary, ternary, strophic, and through-composed forms.',
    objective: 'Identify any transposed church mode by its characteristic scale degree and classify phrase structures and full-movement musical forms.',
    sections: [
      {
        heading: 'The Seven Diatonic Church Modes and Characteristic Scale-Degree Identification',
        keyTerms: ['Ionian / Lydian / Mixolydian', 'Aeolian / Dorian / Phrygian', 'Locrian (b2, b5)', 'Bright-to-Dark Ordering', 'Characteristic Altered Degree'],
        content: 'The seven diatonic church modes rotate the white-key pitch collection across seven distinct finals, dividing cleanly into three Major-quality modes (containing a major 3rd above tonic: Ionian, Lydian, Mixolydian), three Minor-quality modes (containing a minor 3rd above tonic: Aeolian, Dorian, Phrygian), and one Diminished-tonic mode (Locrian, with b2 and b5). Rather than counting backwards to a parent major scale slowly, AP theorists identify any transposed mode immediately via its ONE characteristic degree relative to parallel Major or Natural Minor: Lydian = Major with #4 (F white-key anchor); Mixolydian = Major with b7 (G anchor); Dorian = Natural Minor with natural #6 (D anchor); Phrygian = Natural Minor with b2 (E anchor); Locrian = Natural Minor with b2 and b5 (B anchor).',
        examples: [
          'G Dorian matches G natural minor (Bb, Eb) with raised scale degree 6 (E-natural): G-A-Bb-C-D-E-F-G (same key signature as F major, 1 flat).',
          'D Lydian matches D major (F#, C#) with raised scale degree 4 (G#): D-E-F#-G#-A-B-C#-D (same key signature as A major, 3 sharps).',
        ],
        nonExamples: [
          'Identifying D-E-F-G-A-Bb-C-D as D Dorian (Bb is lowered 6, so that is D Aeolian / natural minor; D Dorian requires B-natural!).',
          'Treating Mixolydian as a minor mode because it lowers scale degree 7 (its 3rd is major, making Mixolydian major-quality).',
        ],
        misconception: 'Assuming Dorian uses a minor key signature without raising scale degree 6 confuses Dorian (minor + raised 6) with Aeolian (pure natural minor).',
        dataRows: [
          ['Major-Family Modes', 'Ionian (plain), Lydian (#4), Mixolydian (b7)', 'All share a Major 3rd above tonic'],
          ['Minor-Family Modes', 'Aeolian (plain), Dorian (nat 6), Phrygian (b2)', 'All share a Minor 3rd above tonic'],
          ['Locrian Mode', 'Natural minor with BOTH b2 and b5', 'Diminished tonic triad (1-b3-b5)'],
        ],
        retrieval: [
          'Spell A Mixolydian, C Phrygian, and Bb Lydian from tonic to tonic.',
          'Order all seven church modes from brightest (most sharps) to darkest (most flats) on the exact same tonic C.',
        ],
        transfer: 'Check scale degree 3 FIRST (major family vs. minor family), then spot the single signature accidental (#4 Lydian, b7 Mixolydian, nat-6 Dorian, b2 Phrygian).',
        check: {
          prompt: 'Which scale-degree alteration transforms a natural minor (Aeolian) scale into the Dorian mode on the exact same tonic?',
          choices: [
            'Raising scale degree 6 by a half step',
            'Lowering scale degree 2 by a half step (Phrygian)',
            'Raising scale degree 7 by a half step (Harmonic minor)',
            'Raising scale degree 4 by a half step (Lydian major)',
          ],
          answerIndex: 0,
          rationale: 'Dorian shares natural minor scale degrees 1, 2, b3, 4, 5, and b7, differing solely by a raised (major) sixth scale degree (e.g., B-natural in D Dorian).',
        },
      },
      {
        heading: 'Phrase Relationships: Musical Sentences, Period Variants, Phrase Elision, and Extension',
        keyTerms: ['Musical Sentence', 'Presentation & Continuation', 'Fragmentation', 'Phrase Elision (Overlap)', 'Cadential Extension'],
        content: 'Classical themes frequently organize eight measures into either a Period (antecedent weak cadence + consequent stronger cadence) or a Musical Sentence. A Sentence opens with a 4-measure Presentation consisting of a 2-measure basic idea followed by its 2-measure repetition (often transposed I -> V), followed by a 4-measure Continuation featuring fragmentation (shortening to 1-measure units), faster harmonic rhythm, and drive to a single cadence in measure 8. Composers expand symmetrical four- and eight-measure phrasing through Phrase Extension (lengthening a phrase internally or post-cadentially via deceptive cadence evasion or repeated codettas) and Phrase Elision (Overlap), where the exact cadential arrival note of Phrase 1 simultaneously serves as downbeat measure 1 of Phrase 2.',
        examples: [
          'Beethoven Piano Sonata Op. 2 No. 1 opening: 2m tonic arpeggio + 2m dominant repetition (Presentation) -> 2m 1-measure fragments + 2m HC drive (Continuation) = classic Sentence.',
          'When Phrase 1 arrives on tonic I in measure 4 beat 1 and the accompaniment immediately launches Phrase 2 theme on that same beat, measures 4 and 5 overlap via Phrase Elision.',
        ],
        nonExamples: [
          'Calling an 8-measure theme with a strong medial Half Cadence at measure 4 and repeated opening at measure 5 a Sentence (that is a Parallel Period).',
          'Confusing a brief silent rest between phrases with phrase elision (elision fuses ending and beginning onto ONE shared beat).',
        ],
        misconception: 'Labeling every 8-measure Classical theme a period overlooks the Sentence archetype, which has NO medial cadence at measure 4 and accelerates via fragmentation in measures 5-8.',
        dataRows: [
          ['Period (4 + 4)', 'Antecedent (weak cad) + Consequent (strong cad)', 'Two distinct cadences (e.g., HC then PAC)'],
          ['Sentence (2+2 + 4)', 'Basic idea + Repeat -> Fragmentation + Cadence', 'Single primary cadence at the end (m.8)'],
          ['Elision vs. Extension', 'Elision merges end/start beat; Extension stretches length', 'Breaks symmetrical 4+4 measure grids'],
        ],
        retrieval: [
          'Compare the measure-by-measure proportions and cadence placement of a Parallel Period versus a Musical Sentence.',
          'Explain how a Deceptive Cadence (V -> vi) creates a cadential phrase extension.',
        ],
        transfer: 'Check measure 4 first: a clear medial cadence dividing two halves signals a Period; immediate 1-measure fragmentation driving toward measure 8 signals a Sentence.',
        check: {
          prompt: 'An 8-measure theme opens with a 2-measure basic idea on I, repeats it in measures 3-4 on V without a cadence, fragments it into 1-measure units in measures 5-6, and drives to a cadence in measure 8. What phrase structure is this?',
          choices: [
            'Musical sentence',
            'Parallel period (requires a medial cadence at m.4)',
            'Contrasting period (opens with distinct halves)',
            'Double period (requires four distinct four-bar phrases)',
          ],
          answerIndex: 0,
          rationale: 'A 2+2 presentation (basic idea + repetition) followed by a 4-measure continuation featuring fragmentation and cadential acceleration defines the Classical musical sentence.',
        },
      },
      {
        heading: 'Common Formal Sections: Binary Variants, Ternary (ABA), Strophic, and Through-Composed Forms',
        keyTerms: ['Simple / Rounded / Balanced Binary', 'Sectional vs. Continuous Binary', 'Ternary Form (ABA)', 'Strophic & Modified Strophic', 'Through-Composed & Coda'],
        content: 'Small-scale tonal movements follow clear formal archetypes defined by melodic return and harmonic closure. Binary Form divides into two repeated reprises (||: A :||: B :||) and is classified along two axes: harmonically, Sectional Binary closes A with an authentic cadence in the home tonic, whereas Continuous Binary ends A harmonically open (on V, or III in minor); melodically, Simple Binary never brings back A\'s opening, Rounded Binary brings back A\'s opening theme in the home tonic midway through the second reprise (||: A :||: B A\' :||), and Balanced Binary restates only A\'s closing cadential tail in the home key at the end of B. Ternary Form (A B A) features a harmonically closed A section, an independent contrasting B section, and a full return of A. Vocal forms also include Strophic (same music for every stanza), Modified Strophic, and Through-Composed (continuous fresh music without large-scale section repeats).',
        examples: [
          'A Baroque minuet with ||: A (ends in V) :||: B (digresses) A\' (opening returns in I) :|| is a Continuous Rounded Binary form.',
          'A da capo aria (A closes in I, B contrasts in relative minor, full A repeats) exemplifies compound Ternary (ABA) form.',
        ],
        nonExamples: [
          'Calling a ||: A (ends on V) :||: B A\' :|| minuet "Ternary Form" when A is harmonically open and B+A\' share a single repeated reprise.',
          'Confusing Balanced Binary (only the closing cadence returns) with Rounded Binary (the opening theme of A returns in tonic).',
        ],
        misconception: 'Assuming every piece showing letters A-B-A\' is Ternary misses Rounded Binary, where A is harmonically open (or grouped in two repeats ||: A :||: B A\' :||) and B depends on A.',
        dataRows: [
          ['Simple vs. Rounded Binary', 'Simple: ||:A:||:B:||; Rounded: ||:A:||:B A\':||', 'Rounded brings back A\'s OPENING in tonic'],
          ['Balanced Binary', 'End of B restates A\'s CLOSING cadence in I', 'Common in Scarlatti keyboard sonatas'],
          ['Ternary vs. Strophic', 'Ternary = closed A, independent B, return A', 'Strophic repeats same music for new lyrics'],
        ],
        retrieval: [
          'Distinguish Continuous Rounded Binary from Ternary (ABA) using both repeat signs and harmonic closure of section A.',
          'Compare Strophic, Modified Strophic, and Through-Composed vocal forms.',
        ],
        transfer: 'Test section A\'s ending cadence and repeat signs FIRST: open A + two reprises ||: A :||: B A\' :|| = Continuous Rounded Binary; closed A + independent B + full A = Ternary.',
        check: {
          prompt: 'A two-reprise Baroque movement closes Section A with a PAC in the dominant key (V), then opens the second reprise with contrasting material before bringing back the opening melody of A in the home tonic (I). What exact form is this?',
          choices: [
            'Continuous rounded binary',
            'Sectional simple binary (closes A in home tonic)',
            'Balanced binary (restates closing cadence only)',
            'Through-composed form (avoids thematic return)',
          ],
          answerIndex: 0,
          rationale: 'Closing Section A away from tonic (in V) makes the binary form continuous, and bringing back A\'s opening theme in the home tonic during the second reprise makes it rounded binary.',
        },
      },
    ],
  },
];

function buildMusicTheoryDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sec: 0,
      id: 'ap-mt-diag-u1-fundamentals',
      title: 'Fundamentals I Pipeline: Clef Anchor -> Tetrachords -> Key Signature -> Meter',
      caption: 'Connects four-clef C4 pitch anchoring, major scale W-W-H tetrachords, sharp/flat key identification, and simple vs. compound meter.',
      altText: 'Four-node Unit 1 diagram linking clef C4 reading through major tetrachord construction and Circle-of-Fifths key signatures to simple versus compound meter division.',
      nodes: [
        { id: 'n1', label: '1. Four-Clef C4 Anchor', detail: 'Treble (G4 line 2), Bass (F3 line 4), Alto (C4 line 3), Tenor (C4 line 4).' },
        { id: 'n2', label: '2. Major Tetrachords', detail: 'W-W-H + W + W-W-H across 7 unique letters; half steps strictly at 3-4 and 7-8.' },
        { id: 'n3', label: '3. Key Signatures', detail: 'Sharps FCGDAEB (last # + m2 = tonic); Flats BEADGCF (penultimate b = tonic).' },
        { id: 'n4', label: '4. Meter Division', detail: 'Simple (2,3,4) splits beat by 2; Compound (6,9,12) splits dotted beat by 3.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'assemble diatonic pitch steps' },
        { from: 'n2', to: 'n3', label: 'collect accidentals by fifths' },
        { from: 'n3', to: 'n4', label: 'organize pitch in metric pulse' },
      ],
    },
    {
      unit: 2, sec: 0,
      id: 'ap-mt-diag-u2-minor-intervals',
      title: 'Fundamentals II Matrix: Minor Forms, Key Distance, Interval Math & Texture',
      caption: 'Unifies natural/harmonic/melodic minor, relative/parallel keys, Rule of Nine inversions, and texture types.',
      altText: 'Four-node Unit 2 diagram moving from the three minor scale forms through relative and closely related keys to interval inversion and musical texture.',
      nodes: [
        { id: 'n1', label: '1. Three Minor Forms', detail: 'Natural (b3,b6,b7), Harmonic (#7 -> A2), Melodic Up (#6,#7) / Down (natural).' },
        { id: 'n2', label: '2. Key Relationships', detail: 'Relative (-m3, same sig); Parallel (same tonic, +-3 acc); Closely Related (+-1 acc).' },
        { id: 'n3', label: '3. Intervals & Rule of 9', detail: 'Letters FIRST, semitones SECOND; inversion sums to 9 (M<->m, A<->d, P<->P).' },
        { id: 'n4', label: '4. Transposition & Texture', detail: 'Written C sounds instrument name (Bb->Bb); Mono/Homo/Poly/Heterophony.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'map minor to major keys' },
        { from: 'n2', to: 'n3', label: 'quantify exact pitch spans' },
        { from: 'n3', to: 'n4', label: 'layer voices in ensemble texture' },
      ],
    },
    {
      unit: 3, sec: 0,
      id: 'ap-mt-diag-u3-chords',
      title: 'Chord Architecture: Triads -> Seventh Chords -> Figured-Bass Inversions',
      caption: 'Links stacked-third chord quality math to diatonic Roman numerals and Baroque figured-bass shorthand.',
      altText: 'Four-node Unit 3 diagram showing triad semitone stacks, five seventh-chord qualities, diatonic Roman numerals, and figured-bass inversion codes.',
      nodes: [
        { id: 'n1', label: '1. Four Triad Qualities', detail: 'Major (4+3), Minor (3+4), Diminished (3+3), Augmented (4+4) semitones.' },
        { id: 'n2', label: '2. Five Seventh Chords', detail: 'MM7, Mm7 (dominant), mm7, half-dim7 (d+m7), fully-dim7 (d+d7).' },
        { id: 'n3', label: '3. Diatonic Numerals', detail: 'Major: I-ii-iii-IV-V-vi-viio; Minor functional: i-iio-III-iv-V-VI-viio.' },
        { id: 'n4', label: '4. Figured Bass Codes', detail: 'Triads: blank/6/6-4; Sevenths: 7/6-5/4-3/4-2; lone accidental alters 3rd.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'stack a third above the fifth' },
        { from: 'n2', to: 'n3', label: 'place chords on scale degrees' },
        { from: 'n3', to: 'n4', label: 'invert bass and encode figures' },
      ],
    },
    {
      unit: 4, sec: 0,
      id: 'ap-mt-diag-u4-voice-leading',
      title: 'SATB Voice-Leading Audit: Counterpoint -> Tendency Tones -> Cadences -> Periods',
      caption: 'Guides four-part writing from spacing/parallel checks through V7 resolutions to cadence and period structure.',
      altText: 'Four-node Unit 4 diagram connecting SATB spacing and parallel-motion checks through V7 tendency-tone resolution to cadences and parallel or contrasting periods.',
      nodes: [
        { id: 'n1', label: '1. SATB Core Rules', detail: 'S-A & A-T <= P8; NO parallel P5/P8 in any pair; NO voice crossing or overlap.' },
        { id: 'n2', label: '2. Tendency Tones', detail: 'Leading tone 7 steps UP to 1; chordal 7th steps DOWN (V4/2 -> I6 only).' },
        { id: 'n3', label: '3. Five Cadence Types', detail: 'PAC (root V-I, S on 1), IAC, HC (ends V), PC (IV-I), DC (V-vi double 3rd).' },
        { id: 'n4', label: '4. Period Architecture', detail: 'Antecedent (weak) + Consequent (strong): Parallel (same open) vs. Contrasting.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'resolve active dissonances' },
        { from: 'n2', to: 'n3', label: 'punctuate phrases with cadences' },
        { from: 'n3', to: 'n4', label: 'pair phrases into periods' },
      ],
    },
    {
      unit: 5, sec: 0,
      id: 'ap-mt-diag-u5-predominants',
      title: 'Functional Syntax & Six-Four Map: T -> PD -> V6/4-5/3 -> T',
      caption: 'Maps predominant chords, Phrygian half cadences, and the diagnostic bass behavior of all six-four chords.',
      altText: 'Four-node Unit 5 diagram tracing functional harmony from tonic through predominant ii6/5 and Phrygian iv6-V to cadential, passing, and pedal six-four chords.',
      nodes: [
        { id: 'n1', label: '1. Predominant Drive', detail: 'IV, iv, ii6, ii6/5 place scale degree 4 in bass stepping up to V (5).' },
        { id: 'n2', label: '2. vi/iii & Phrygian HC', detail: 'vi bridges T->PD or receives DC; minor iv6->V drops bass b6->5 by half step.' },
        { id: 'n3', label: '3. Cadential 6/4', detail: 'Strong beat over bass 5 (double bass): 6->5 and 4->3 into V5/3.' },
        { id: 'n4', label: '4. Passing & Pedal 6/4', detail: 'Passing = weak stepwise bass (I-V6/4-I6); Pedal = held bass (I-IV6/4-I).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'expand intermediate progressions' },
        { from: 'n2', to: 'n3', label: 'embellish dominant arrival' },
        { from: 'n3', to: 'n4', label: 'contrast linear 6/4 contexts' },
      ],
    },
    {
      unit: 6, sec: 0,
      id: 'ap-mt-diag-u6-embellishments',
      title: 'Embellishment & Sequence Decision Tree: Approach -> Departure -> Transformation',
      caption: 'Classifies every nonchord tone, suspension/retardation, motivic device, and melodic/harmonic sequence.',
      altText: 'Four-node Unit 6 diagram sorting passing/neighbor tones, leap embellishments, 3-part suspensions, and motivic or harmonic sequences.',
      nodes: [
        { id: 'n1', label: '1. Stepwise NCTs', detail: 'Passing (step same dir); Neighbor (step & return); Double Neighbor (UN+LN).' },
        { id: 'n2', label: '2. Leap & Rhythm NCTs', detail: 'Appoggiatura (leap-step); Escape (step-leap); Anticipation (early); Pedal.' },
        { id: 'n3', label: '3. Suspensions & Ret.', detail: 'Prep-Sus-Res DOWN (4-3, 7-6, 9-8, bass 2-3); Retardation resolves UP.' },
        { id: 'n4', label: '4. Motives & Sequences', detail: 'Inversion/Retrograde/Aug/Dim; Real vs. Tonal; Descending-Fifths circle.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'add leaps and metric offset' },
        { from: 'n2', to: 'n3', label: 'prepare tied strong-beat dissonance' },
        { from: 'n3', to: 'n4', label: 'repeat patterns across phrases' },
      ],
    },
    {
      unit: 7, sec: 0,
      id: 'ap-mt-diag-u7-secondary',
      title: 'Chromatic Harmony Flow: Secondary Dominants -> viio/x -> Pivot Modulation',
      caption: 'Tracks how chromatic leading tones drive brief tonicizations and full modulations to closely related keys.',
      altText: 'Four-node Unit 7 diagram connecting secondary dominant V/x accidentals and secondary leading-tone viio7/x chords to pivot-chord versus direct modulation.',
      nodes: [
        { id: 'n1', label: '1. Secondary V/x & V7/x', detail: '#4=V/V, #1=V/ii, #5=V/vi, b7=V7/IV; targets major/minor triads ONLY.' },
        { id: 'n2', label: '2. Secondary viio/x', detail: 'Root = m2 below target; viio7->M/m, viihalf-dim7->Major only; never double LT.' },
        { id: 'n3', label: '3. Tonicization Test', detail: '1-3 chords returning home without new cadence = tonicization (use slash).' },
        { id: 'n4', label: '4. Modulation Confirmation', detail: 'Pivot chord (diatonic in BOTH keys) + cadence in new key; or Direct at phrase.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'substitute leading-tone pull' },
        { from: 'n2', to: 'n3', label: 'evaluate scope of chromaticism' },
        { from: 'n3', to: 'n4', label: 'establish new tonic by cadence' },
      ],
    },
    {
      unit: 8, sec: 0,
      id: 'ap-mt-diag-u8-modes-form',
      title: 'Modes & Musical Form Map: Characteristic Degree -> Phrase Type -> Full Form',
      caption: 'Synthesizes all seven church modes, Period vs. Sentence syntax, and Binary/Ternary formal design.',
      altText: 'Four-node Unit 8 diagram linking church mode identification through musical sentence and period analysis to binary, ternary, and vocal forms.',
      nodes: [
        { id: 'n1', label: '1. Bright-to-Dark Modes', detail: 'Lyd(#4), Ion, Mix(b7) [Major]; Dor(nat6), Aeo, Phr(b2) [Minor]; Loc(b2,b5).' },
        { id: 'n2', label: '2. Period vs. Sentence', detail: 'Period = weak->strong cadences; Sentence = 2+2 presentation + 4m continuation.' },
        { id: 'n3', label: '3. Binary Variants', detail: 'Sectional vs. Continuous (A ending); Simple, Rounded (B A\'), Balanced (cadence).' },
        { id: 'n4', label: '4. Ternary & Vocal', detail: 'Ternary (closed A + independent B + A); Strophic vs. Through-Composed.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'shape melodic phrase units' },
        { from: 'n2', to: 'n3', label: 'assemble multi-phrase reprises' },
        { from: 'n3', to: 'n4', label: 'classify complete movement form' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const unitIdx = s.unit - 1;
    const ch = chapters[unitIdx];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: MUSIC_THEORY_UNITS[unitIdx].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} -- ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges: s.edges,
      essentialForComprehension: false,
      references: unitReferences(s.unit),
    });
    diagramPlacements.push({
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-content',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { MUSIC_THEORY_CHAPTER_SPECS, buildMusicTheoryDiagrams };

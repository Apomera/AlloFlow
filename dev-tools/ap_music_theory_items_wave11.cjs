#!/usr/bin/env node
'use strict';

// 80 Original Text-Accessible AP Music Theory Deepening Items (Wave 11: 220 -> 300).
// Exact distribution bringing all 8 CED units to [38, 50, 32, 44, 44, 42, 32, 18] and all 48 topics to >= 6/topic:
//   U1 (+8 -> 38): 1.1:1, 1.2:1, 1.3:1, 1.4:2, 1.5:2, 1.6:1
//   U2 (+15 -> 50): 2.1:1, 2.2:2, 2.3:2, 2.4:2, 2.5:2, 2.6:2, 2.7:2, 2.8:2
//   U3 (+7 -> 32): 3.1:1, 3.2:2, 3.3:1, 3.4:2, 3.5:1
//   U4 (+14 -> 44): 4.1:2, 4.2:2, 4.3:2, 4.4:2, 4.5:2, 4.6:2, 4.7:2
//   U5 (+14 -> 44): 5.1:2, 5.2:2, 5.3:2, 5.4:2, 5.5:2, 5.6:2, 5.7:2
//   U6 (+12 -> 42): 6.1:2, 6.2:2, 6.3:1, 6.4:1, 6.5:2, 6.6:2, 6.7:2
//   U7 (+7 -> 32): 7.1:2, 7.2:1, 7.3:1, 7.4:1, 7.5:2
//   U8 (+3 -> 18): 8.1:1, 8.2:1, 8.3:1
// Every computational pitch/interval/chord/SATB/meter/mode item is verified by Node routines in ap_music_theory_blueprint.cjs.

const MUSIC_THEORY_ITEMS_WAVE11 = [
  // ===================== UNIT 1: MUSIC FUNDAMENTALS I (+8 -> 38) =====================
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In tenor clef (C clef placing middle C4 on the fourth line from the bottom), what pitch sits on the top (fifth) line of the staff?',
    answer: 'E4 (a major third above middle C4)',
    distractors: [
      'A4 (a major sixth above middle C4)',
      'G4 (a perfect fifth above middle C4)',
      'B3 (a minor second below middle C4)',
    ],
    rationale: 'Because tenor clef assigns C4 to line 4, the space above it is D4 and the fifth (top) line is E4, two diatonic steps (a major third) above C4.',
    wrongReasons: [
      'A4 sits two ledger lines above the tenor staff rather than on the fifth line.',
      'G4 sits on the ledger line directly above the top space F4 in tenor clef.',
      'B3 sits in the third space directly below the fourth-line C4 in tenor clef.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In 4/4 time, how many thirty-second notes equal the exact total duration of a single double-dotted quarter note?',
    answer: '14 thirty-second notes (8 + 4 + 2)',
    distractors: [
      '12 thirty-second notes (8 + 4)',
      '16 thirty-second notes (half note)',
      '10 thirty-second notes (8 + 2)',
    ],
    rationale: 'A quarter note equals 8 thirty-second notes; the first dot adds half (4) and the second dot adds half of the first dot (2), totaling 8 + 4 + 2 = 14 thirty-second notes.',
    wrongReasons: [
      'Twelve thirty-second notes equals a single-dotted quarter note rather than a double-dotted quarter note.',
      'Sixteen thirty-second notes equals a full half note, exceeding a double-dotted quarter by two thirty-seconds.',
      'Ten thirty-second notes omits the first dot value of four thirty-second notes completely.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which pair of pitches forms a diatonic half step (minor second) rather than a chromatic half step (augmented unison)?',
    answer: 'F#4 up to G4 (adjacent letter names, 1 semitone)',
    distractors: [
      'F4 up to F#4 (same letter name, 1 semitone)',
      'Bb4 down to Bbb4 (same letter name, 1 semitone)',
      'E4 up to F#4 (adjacent letter names, 2 semitones)',
    ],
    rationale: 'A diatonic half step uses two adjacent letter names separated by 1 semitone (such as F#4 to G4), whereas a chromatic half step alters the same letter name by 1 semitone.',
    wrongReasons: [
      'F4 to F#4 keeps the letter F unchanged, making it a chromatic half step (augmented unison).',
      'Bb4 down to Bbb4 retains the same letter B, classifying it as a chromatic half step.',
      'E4 up to F#4 spans two semitones (a whole step or major second) rather than a half step.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the B major scale (B-C#-D#-E-F#-G#-A#-B), which pitch serves as the submediant (scale degree 6 / movable-do "la")?',
    answer: 'G# (six diatonic steps above tonic B)',
    distractors: [
      'F# (five diatonic steps above tonic B)',
      'A# (seven diatonic steps above tonic B)',
      'E (four diatonic steps above tonic B)',
    ],
    rationale: 'Counting scale degrees in B major (1=B, 2=C#, 3=D#, 4=E, 5=F#, 6=G#, 7=A#), scale degree 6 (the submediant or movable-do "la") is G#.',
    wrongReasons: [
      'F# is scale degree 5 (dominant / "sol") in B major rather than the submediant.',
      'A# is scale degree 7 (leading tone / "ti") one half step below tonic B.',
      'E is scale degree 4 (subdominant / "fa") in B major rather than scale degree 6.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'The upper tetrachord of G major (D-E-F#-G) serves as the lower tetrachord of which adjacent major scale on the circle of fifths?',
    answer: 'D major (one sharp added: C#)',
    distractors: [
      'C major (one sharp removed: F natural)',
      'A major (two sharps added: C# and G#)',
      'F major (one flat added: Bb)',
    ],
    rationale: 'Every major scale divides into two W-W-H tetrachords; reusing G major\'s upper tetrachord (D-E-F#-G) as the lower tetrachord generates D major (D-E-F#-G-A-B-C#-D), adding C#.',
    wrongReasons: [
      'C major\'s upper tetrachord (G-A-B-C) forms G major\'s lower tetrachord, moving backward around the circle.',
      'A major starts on A (two fifths above G), skipping D major along the circle of fifths.',
      'F major lies on the flat side of the circle and does not contain F# in its tonic tetrachord.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A major key signature displays five flats (Bb, Eb, Ab, Db, Gb). Using the standard flat-key rule, what is the tonic and what is the leading tone?',
    answer: 'Db major, with leading tone C natural',
    distractors: [
      'Gb major, with leading tone F natural',
      'Ab major, with leading tone G natural',
      'Bb major, with leading tone A natural',
    ],
    rationale: 'For flat major key signatures, the penultimate (second-to-last) flat names the tonic: with Bb-Eb-Ab-Db-Gb, the tonic is Db major, and its leading tone one semitone below Db is C natural.',
    wrongReasons: [
      'Gb major requires six flats (adding Cb) rather than five flats in its key signature.',
      'Ab major has four flats (Bb, Eb, Ab, Db), omitting Gb from the signature.',
      'Bb major carries only two flats (Bb and Eb), far fewer than five flats.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which major key signature is enharmonically equivalent to F# major (6 sharps) and carries 6 flats (Bb, Eb, Ab, Db, Gb, Cb)?',
    answer: 'Gb major (6 flats, pitch class 6)',
    distractors: [
      'Db major (5 flats, pitch class 1)',
      'Cb major (7 flats, pitch class 11)',
      'Ab major (4 flats, pitch class 8)',
    ],
    rationale: 'F# major (6 sharps) and Gb major (6 flats) occupy the 6-o\'clock enharmonic overlap on the circle of fifths (6 + 6 = 12 accidentals), sharing pitch class 6.',
    wrongReasons: [
      'Db major (5 flats) is the enharmonic partner of C# major (7 sharps), not F# major.',
      'Cb major (7 flats) is the enharmonic partner of B major (5 sharps), not F# major.',
      'Ab major (4 flats) has no standard sharp-key enharmonic counterpart (G# major would need a double sharp).',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A brisk orchestral scherzo is notated in 12/8 meter. How is this meter classified, and what note value receives one full beat?',
    answer: 'Compound quadruple meter, with the dotted quarter note as the beat',
    distractors: [
      'Simple quadruple meter, with the eighth note as the main beat',
      'Compound triple meter, with the dotted half note as the beat',
      'Asymmetric meter, dividing twelve eighths unevenly as 5 + 7',
    ],
    rationale: 'A top number of 12 divides by 3 into 4 beats per measure (compound quadruple), and each beat groups three eighth notes into one dotted quarter note.',
    wrongReasons: [
      'Simple quadruple meter is 4/4 or 4/8 with binary beat subdivisions rather than 12/8 triplet subdivisions.',
      'Compound triple meter has 9 on top (9/8 or 9/4) for three dotted beats rather than four.',
      'Standard 12/8 groups symmetrically as 3 + 3 + 3 + 3 rather than uneven 5 + 7 divisions.',
    ],
  },

  // ===================== UNIT 2: MUSIC FUNDAMENTALS II (+15 -> 50) =====================
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In F# melodic minor ascending (F#-G#-A-B-C#-D#-E#-F#), which two scale degrees are raised relative to F# natural minor?',
    answer: 'Scale degrees 6 (D#) and 7 (E#)',
    distractors: [
      'Scale degrees 3 (A#) and 7 (E#)',
      'Scale degrees 2 (G##) and 6 (D#)',
      'Scale degrees 4 (B#) and 5 (C##)',
    ],
    rationale: 'Ascending melodic minor raises both the submediant (6: D natural -> D#) and subtonic (7: E natural -> E#) by one semitone to smooth out the augmented second of harmonic minor.',
    wrongReasons: [
      'Raising scale degree 3 from A to A# would turn the scale into F# major rather than melodic minor.',
      'Scale degree 2 remains diatonic G# in all three forms of F# minor without double sharps.',
      'Scale degrees 4 (B) and 5 (C#) stay unaltered across natural, harmonic, and melodic minor.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A Baroque fugue has a key signature of three flats (Bb, Eb, Ab) and repeatedly features B natural leading to C at cadences. What key is the fugue in?',
    answer: 'C minor (relative minor of Eb major)',
    distractors: [
      'Eb major (relative major with three flats)',
      'F minor (minor key with four flats)',
      'G minor (minor key with two flats)',
    ],
    rationale: 'Three flats match Eb major or its relative minor C minor; persistent B natural (raised scale degree 7 resolving to C) confirms the tonic is C minor.',
    wrongReasons: [
      'Eb major does not require B natural resolving to C as a cadential leading tone.',
      'F minor carries four flats (including Db) and uses E natural as its raised leading tone.',
      'G minor carries only two flats (Bb, Eb) and uses F# as its leading tone.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A Romantic nocturne displays five sharps (F#, C#, G#, D#, A#) and cadences persistently on a minor tonic. Which minor key pairs as the relative partner of B major?',
    answer: 'G# minor (a minor third below B)',
    distractors: [
      'C# minor (four sharps, relative to E major)',
      'D# minor (six sharps, relative to F# major)',
      'F# minor (three sharps, relative to A major)',
    ],
    rationale: 'The relative minor sits a minor third (3 semitones) below the major tonic (scale degree 6): a minor third below B is G#, so G# minor shares B major\'s five sharps.',
    wrongReasons: [
      'C# minor has four sharps as the relative minor of E major rather than B major.',
      'D# minor has six sharps as the relative minor of F# major rather than five sharps.',
      'F# minor has three sharps as the relative minor of A major rather than five sharps.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Starting from G major (1 sharp), which set lists all five closely related keys (differing by at most one accidental in the key signature)?',
    answer: 'e minor, D major, b minor, C major, and a minor',
    distractors: [
      'g minor, D major, A major, F major, and d minor',
      'e minor, A major, E major, F major, and Bb major',
      'c minor, Eb major, Bb major, g minor, and d minor',
    ],
    rationale: 'Closely related keys share the home key signature (e minor) or sit one accidental sharper (D major, b minor: 2 sharps) or flatter (C major, a minor: 0 sharps)—matching G major\'s diatonic major/minor triads.',
    wrongReasons: [
      'Parallel g minor has two flats (three fifths away from G major), making it distantly related.',
      'E major (4 sharps) and Bb major (2 flats) differ by three accidentals from G major.',
      'Eb major (3 flats) and c minor (3 flats) lie four steps away on the flat side of the circle.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'How do the key signatures of any parallel major and minor pair (such as A major and A minor) always relate on the circle of fifths?',
    answer: 'The parallel minor always sits three fifths flatter (3 fewer sharps or 3 more flats)',
    distractors: [
      'The parallel minor always shares the exact same key signature as the major',
      'The parallel minor always adds three extra sharps to the major key signature',
      'The parallel minor sits one semitone higher with six altered pitches',
    ],
    rationale: 'Lowering scale degrees 3, 6, and 7 to convert major into parallel natural minor shifts the key signature exactly three steps counterclockwise (flatter), e.g. A major (3 sharps) -> a minor (0 sharps).',
    wrongReasons: [
      'Relative keys—not parallel keys—share the exact same key signature while having different tonics.',
      'Adding three sharps moves from minor to parallel major rather than from major to parallel minor.',
      'Parallel keys share the exact same tonic pitch class rather than shifting one semitone higher.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'An Impressionist melody uses only the pitches C-D-E-F#-G#-A#-C, where every adjacent step spans exactly two semitones. What scale is this?',
    answer: 'Whole-tone scale (symmetric hexatonic collection)',
    distractors: [
      'Major pentatonic scale (five-note gapped scale)',
      'Chromatic scale (twelve adjacent semitones)',
      'Octatonic scale (alternating whole and half steps)',
    ],
    rationale: 'Six pitch classes separated exclusively by whole steps (2 semitones each: C-D-E-F#-G#-A#) define the symmetric whole-tone scale, erasing traditional leading-tone pull.',
    wrongReasons: [
      'Major pentatonic has only five pitch classes (C-D-E-G-A) containing minor thirds rather than all whole steps.',
      'A chromatic scale uses twelve semitones per octave rather than six whole steps.',
      'An octatonic (diminished) scale has eight notes alternating whole and half steps rather than uniform whole steps.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which five pitch classes form the G major pentatonic scale (major scale degrees 1, 2, 3, 5, and 6)?',
    answer: 'G, A, B, D, and E (omitting scale degrees 4 and 7)',
    distractors: [
      'G, A, Bb, C, and D (omitting scale degrees 6 and 7)',
      'G, Bb, C, D, and F (minor pentatonic on G)',
      'G, A, B, C, and F# (retaining the tritone C-F#)',
    ],
    rationale: 'Removing the tritone-forming semitone degrees 4 (C) and 7 (F#) from G major leaves G-A-B-D-E, the classic anhemitonic G major pentatonic scale.',
    wrongReasons: [
      'Including Bb and C creates a minor-mode fragment rather than the major pentatonic collection.',
      'G-Bb-C-D-F is G minor pentatonic (1-b3-4-5-b7), not G major pentatonic.',
      'Keeping C and F# reintroduces the exact tritone and half steps that major pentatonic omits.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the exact size and quality of the ascending melodic interval from E4 up to C#5?',
    answer: 'Major sixth (M6, 9 semitones across 6 letter names)',
    distractors: [
      'Minor sixth (m6, 8 semitones across 6 letter names)',
      'Augmented fifth (A5, 8 semitones across 5 letter names)',
      'Diminished seventh (d7, 9 semitones across 7 letter names)',
    ],
    rationale: 'Counting letters E-F-G-A-B-C gives a 6th; measuring semitones from E4 (MIDI 64) to C#5 (MIDI 73) gives 9 semitones, which is a Major sixth (M6).',
    wrongReasons: [
      'A minor sixth above E4 is C natural (8 semitones), one half step lower than C#5.',
      'An augmented fifth above E4 must be spelled B#4 (five letter names) rather than C#5.',
      'A diminished seventh above E4 would be spelled Db5 (seven letter names), enharmonic to C#5.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Classify the ascending interval from Ab4 up to F#5, paying close attention to both letter-name spelling and semitone span.',
    answer: 'Augmented sixth (A6, 10 semitones across 6 letters)',
    distractors: [
      'Minor seventh (m7, 10 semitones across 7 letters)',
      'Major sixth (M6, 9 semitones across 6 letters)',
      'Diminished seventh (d7, 9 semitones across 7 letters)',
    ],
    rationale: 'A to F spans 6 diatonic letter names, and Ab4 (MIDI 68) to F#5 (MIDI 78) spans 10 semitones—one semitone wider than a Major sixth (9), making it an Augmented sixth (A6).',
    wrongReasons: [
      'A minor seventh above Ab4 must be spelled Gb5 (seven letter names), not F#5.',
      'A major sixth above Ab4 is F natural (9 semitones), one semitone narrower than F#5.',
      'A diminished seventh spans 9 semitones across seven letters (e.g., G#4 to F5), not 10 semitones.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Using the Rule of Nine, what simple interval results from inverting a diminished seventh (d7, such as B4 up to Ab5)?',
    answer: 'Augmented second (A2, Ab4 up to B4)',
    distractors: [
      'Major second (M2, Ab4 up to Bb4)',
      'Minor second (m2, A4 up to Bb4)',
      'Diminished second (d2, B4 up to Cb5)',
    ],
    rationale: 'Inversion subtracts the interval number from 9 (9 - 7 = 2) and flips quality (diminished <-> augmented), turning d7 (9 semitones) into A2 (3 semitones, Ab4 to B4).',
    wrongReasons: [
      'A major second inverts to a minor seventh (m7) rather than a diminished seventh.',
      'A minor second inverts to a major seventh (M7), not a diminished seventh.',
      'Diminished intervals always invert to augmented intervals rather than remaining diminished.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A cello plays D3 while a violin simultaneously plays F#4 (an octave plus a major third higher). What is the compound interval name?',
    answer: 'Major tenth (M10, 16 semitones)',
    distractors: [
      'Minor tenth (m10, 15 semitones)',
      'Major ninth (M9, 14 semitones)',
      'Perfect eleventh (P11, 17 semitones)',
    ],
    rationale: 'Reducing D3-F#4 by one octave yields D4-F#4 (M3, 4 semitones); adding 7 diatonic steps gives 3 + 7 = 10 and 4 + 12 = 16 semitones, a Major tenth (M10).',
    wrongReasons: [
      'A minor tenth above D3 is F natural 4 (15 semitones) rather than F#4.',
      'A major ninth above D3 is E4 (14 semitones), one whole step below F#4.',
      'A perfect eleventh above D3 is G4 (17 semitones), one half step above F#4.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A Bb clarinet sounds a major second lower than written. If the composer wants the clarinet to sound concert G4, what pitch must be written in the clarinet part?',
    answer: 'Written A4 (a major second above concert G4)',
    distractors: [
      'Written F4 (a major second below concert G4)',
      'Written D5 (a perfect fifth above concert G4)',
      'Written C4 (a perfect fifth below concert G4)',
    ],
    rationale: 'Because a Bb instrument sounds down a major second (written C sounds Bb), the part must be transposed UP a major second from concert pitch: concert G4 + M2 = written A4.',
    wrongReasons: [
      'Writing F4 would make a Bb clarinet sound concert Eb4, a major third too low.',
      'Transposing up a perfect fifth applies to an F horn rather than a Bb clarinet.',
      'Transposing down a perfect fifth produces the wrong register and transposition ratio for Bb instruments.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A horn in F sounds a perfect fifth lower than written. When the horn player reads a written C5, what concert pitch is heard?',
    answer: 'Concert F4 (a perfect fifth below written C5)',
    distractors: [
      'Concert G5 (a perfect fifth above written C5)',
      'Concert Bb4 (a major second below written C5)',
      'Concert Eb4 (a major sixth below written C5)',
    ],
    rationale: 'By rule of thumb, a transposing instrument sounds its own key name when playing written C: an F horn reading written C5 sounds concert F4, a perfect fifth lower.',
    wrongReasons: [
      'Horn in F sounds lower than written rather than a perfect fifth higher.',
      'Sounding concert Bb4 on written C5 characterizes a Bb trumpet or Bb clarinet, not an F horn.',
      'Sounding concert Eb4 on written C5 characterizes an Eb alto saxophone rather than an F horn.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In an orchestral passage, a solo flute plays an ornamented version of a folk tune simultaneously while violins play the plain, unornamented version of the exact same melody. What texture is this?',
    answer: 'Heterophony (simultaneous variants of one melody)',
    distractors: [
      'Homophony (melody supported by distinct block chords)',
      'Monophony (strictly identical pitches in unison)',
      'Fugal polyphony (independent imitative subjects)',
    ],
    rationale: 'Heterophony occurs when two or more performers sound simultaneous variations—one plain and one ornamented—of the same underlying melodic line.',
    wrongReasons: [
      'Homophony pairs a melody with chordal accompaniment rather than a simultaneous embellished variant of the same tune.',
      'Monophony requires identical pitches in unison or octaves without independent simultaneous ornamentation.',
      'Fugal polyphony weaves independent contrapuntal lines entering staggered in time rather than one ornamented tune.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a 3/4 Baroque courante, accents shift across two measures so that six quarter-note beats temporarily feel like three half-note beats (3/2). What rhythmic device is occurring?',
    answer: 'Hemiola (temporary 3-against-2 metric regrouping)',
    distractors: [
      'Ostinato (unchanged repeating bass figure)',
      'Augmentation (doubling every melodic note value)',
      'Syncopation by anticipation (early arrival of one note)',
    ],
    rationale: 'Hemiola temporarily regroups two bars of triple meter (two groups of three beats) into three groups of two beats, a signature Baroque cadential device.',
    wrongReasons: [
      'An ostinato repeats a fixed musical pattern persistently rather than regrouping meter across two bars.',
      'Augmentation stretches a melodic motive proportionally without necessarily shifting 3/4 metric grouping into 3/2.',
      'A single anticipated note creates local syncopation rather than a systematic two-bar 3:2 metric shift.',
    ],
  },

  // ===================== UNIT 3: MUSIC FUNDAMENTALS III (+7 -> 32) =====================
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Identify the exact triad quality built on the pitches F4-Ab4-Cb5.',
    answer: 'F diminished triad (m3 + d5 from root F)',
    distractors: [
      'F minor triad (m3 + P5 from root F)',
      'F major triad (M3 + P5 from root F)',
      'F augmented triad (M3 + A5 from root F)',
    ],
    rationale: 'F4 to Ab4 is a minor third (3 semitones) and F4 to Cb5 is a diminished fifth (6 semitones), stacking two minor thirds to form an F diminished triad.',
    wrongReasons: [
      'An F minor triad requires C natural (perfect fifth, 7 semitones) rather than Cb5.',
      'An F major triad is spelled F-A-C with a major third and perfect fifth.',
      'An F augmented triad is spelled F-A-C# with a major third and augmented fifth (8 semitones).',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In harmonic minor (such as E harmonic minor: E-F#-G-A-B-C-D#-E), what is the exact triad quality built on scale degree 3 (mediant)?',
    answer: 'Augmented triad (III+: G-B-D#)',
    distractors: [
      'Major triad (III: G-B-D)',
      'Minor triad (iii: G-Bb-D)',
      'Diminished triad (iiio: G-Bb-Db)',
    ],
    rationale: 'Raising scale degree 7 to D# in E harmonic minor turns the natural minor mediant G-B-D into G-B-D#, which has a major third (G-B) and augmented fifth (G-D#): III+.',
    wrongReasons: [
      'G-B-D is the natural minor mediant (III) using lowered scale degree 7 (D natural).',
      'G-Bb-D alters the fifth of E minor (B -> Bb), which is not diatonic to E minor.',
      'A diminished mediant triad does not occur in any standard major or minor key.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In any major key, which three diatonic triads are naturally minor in quality?',
    answer: 'ii, iii, and vi (supertonic, mediant, and submediant)',
    distractors: [
      'I, IV, and V (tonic, subdominant, and dominant)',
      'ii, IV, and viio (supertonic, subdominant, leading-tone)',
      'iii, V, and viio (mediant, dominant, leading-tone)',
    ],
    rationale: 'In major keys, diatonic triad qualities follow I-ii-iii-IV-V-vi-viio, making ii, iii, and vi the three minor triads (while I, IV, V are major and viio is diminished).',
    wrongReasons: [
      'I, IV, and V are the three primary major triads in a major key rather than minor triads.',
      'IV is major and viio is diminished, leaving only ii as minor in that group.',
      'V is major and viio is diminished, leaving only iii as minor in that group.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In D major, a bass note of F#3 carries a single Arabic numeral "6" beneath it. What complete Roman numeral and pitch collection are indicated?',
    answer: 'I6 (D major triad in first inversion: F#3-A3-D4)',
    distractors: [
      'iii (F# minor triad in root position: F#3-A3-C#4)',
      'IV6/4 (G major triad in second inversion: D3-G3-B3)',
      'vi6 (B minor triad in first inversion: D3-F#3-B3)',
    ],
    rationale: 'Figured bass "6" specifies a first-inversion triad (intervals of a 6th and 3rd above the bass): a sixth above F#3 is the root D, yielding D-F#-A in first inversion (I6).',
    wrongReasons: [
      'Root-position iii would carry no figure (or 5/3) and uses C# rather than D a sixth above F#.',
      'IV6/4 in D major has bass note D (not F#) and requires explicit 6/4 figures.',
      'vi6 in D major places the third (D) in the bass rather than F#.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Determine the exact seventh-chord quality of the four-note stack E4-G4-Bb4-D5.',
    answer: 'E half-diminished seventh (diminished triad + minor 7th)',
    distractors: [
      'E fully diminished seventh (diminished triad + diminished 7th)',
      'E minor seventh (minor triad + minor 7th)',
      'E dominant seventh (major triad + minor 7th)',
    ],
    rationale: 'E-G-Bb forms a diminished triad (m3 + d5) and E4 to D5 is a minor seventh (10 semitones), creating an E half-diminished seventh chord (Eø7, diatonic as iiø7 in D minor or viiø7 in F major).',
    wrongReasons: [
      'An E fully diminished seventh requires Db5 (9 semitones above E4) rather than D natural 5.',
      'An E minor seventh requires B natural (perfect fifth above E) rather than Bb.',
      'An E dominant seventh requires G# and B natural (major triad) rather than G and Bb.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In F minor (using harmonic minor raised leading tone E natural), what seventh-chord quality is formed diatonically on scale degree 7 (E-G-Bb-Db)?',
    answer: 'Fully diminished seventh (viio7: diminished triad + d7)',
    distractors: [
      'Half-diminished seventh (viiø7: diminished triad + m7)',
      'Major-minor seventh (Mm7: major triad + m7)',
      'Minor-minor seventh (mm7: minor triad + m7)',
    ],
    rationale: 'In harmonic minor, building a seventh chord on raised scale degree 7 (E) uses scale degree 6 (Db), yielding E-G-Bb-Db—a diminished triad plus diminished seventh (E to Db = 9 semitones, viio7).',
    wrongReasons: [
      'Half-diminished viiø7 occurs diatonically in major keys (using natural scale degree 6) rather than harmonic minor.',
      'A major-minor (dominant) seventh occurs on scale degree 5 (C-E-G-Bb), not scale degree 7.',
      'A minor-minor seventh requires a minor triad with a perfect fifth rather than a diminished fifth.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Bb major, the dominant seventh chord F-A-C-Eb appears with C3 in the bass. Which inversion and figured bass symbol represent this chord?',
    answer: 'Second inversion, labeled V4/3',
    distractors: [
      'First inversion, labeled V6/5',
      'Third inversion, labeled V4/2',
      'Root position, labeled V7',
    ],
    rationale: 'In F-A-C-Eb, C is the chordal fifth: placing the fifth in the bass gives second inversion, whose shorthand figured bass is 4/3 (from complete 6/4/3: A=6th, F=4th, Eb=3rd above C).',
    wrongReasons: [
      'First inversion (V6/5) places the chordal third (A) in the bass rather than the fifth (C).',
      'Third inversion (V4/2) places the chordal seventh (Eb) in the bass rather than C.',
      'Root position (V7) places the root (F) in the bass rather than the fifth (C).',
    ],
  },

  // ===================== UNIT 4: HARMONY & VOICE LEADING I (+14 -> 44) =====================
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In two-voice soprano-bass counterpoint, the bass holds G3 as a sustained half note while the soprano steps down from D5 to C5. What type of contrapuntal motion occurs?',
    answer: 'Oblique motion (one voice stationary, one voice moving)',
    distractors: [
      'Contrary motion (both voices moving in opposite directions)',
      'Similar motion (both voices moving in the same direction by different sizes)',
      'Parallel motion (both voices moving in the same direction keeping the same interval)',
    ],
    rationale: 'Oblique motion occurs whenever one voice remains on the same pitch (bass G3 held) while the other voice ascends or descends (soprano D5 to C5).',
    wrongReasons: [
      'Contrary motion requires both voices to move actively in opposite pitch directions.',
      'Similar motion requires both voices to ascend together or descend together by unequal intervals.',
      'Parallel motion requires both voices to move in the same direction preserving the same generic interval.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When moving from bass C3 / soprano G4 to bass D3 / soprano A4 in outer voices, why is this progression rejected in common-practice part writing?',
    answer: 'It creates objectionable parallel perfect fifths between outer voices',
    distractors: [
      'It creates an illegal augmented second in the soprano line',
      'It exceeds the maximum octave spacing between soprano and bass',
      'It produces forbidden contrary motion away from the tonic',
    ],
    rationale: 'C3 to G4 is a compound perfect fifth (P12) and D3 to A4 is another compound perfect fifth reached in parallel motion, undermining voice independence in exposed outer voices.',
    wrongReasons: [
      'G4 to A4 is a smooth diatonic major second rather than an augmented second.',
      'The one-octave spacing limit applies to S-A and A-T, never between bass and soprano.',
      'Contrary motion is strongly encouraged in counterpoint, and both voices here move upward in parallel.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Evaluate the SATB chord voicing (from bottom to top): Bass C3, Tenor G3, Alto C4, Soprano E5. Which part-writing rule is violated?',
    answer: 'Upper-voice spacing error (soprano and alto are more than an octave apart)',
    distractors: [
      'Voice crossing (alto is pitched lower than the tenor voice)',
      'Doubled leading tone (scale degree 7 appears twice)',
      'Missing chordal third (the pitch E is absent from the triad)',
    ],
    rationale: 'In SATB chorale style, adjacent upper voices (S-A and A-T) must stay within an octave (<= 12 semitones); here C4 to E5 is a major tenth (16 semitones), breaking spacing.',
    wrongReasons: [
      'The four voices stay in strictly ascending order (C3 < G3 < C4 < E5), so no voice crossing occurs.',
      'The chord is C major (C-E-G) containing no leading tone (B) at all.',
      'The chordal third E5 is clearly present in the soprano voice.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In an SATB transition from Chord 1 (B: G2, T: D4, A: G4, S: B4) to Chord 2 (B: E3, T: B3, A: E4, S: G4), notice that Bass E3 stays below Tenor D4 and Tenor B3 stays below Alto G4. What if Bass instead jumped up to E4 while Tenor was previously D4?',
    answer: 'It would create upward voice overlap as Bass exceeds prior Tenor',
    distractors: [
      'It would form a valid cadential six-four over the dominant bass',
      'It would resolve a 4-3 suspension cleanly in the bass voice',
      'It would double the tonic root in open keyboard spacing',
    ],
    rationale: 'Voice overlap occurs when a lower voice moves higher than the immediately preceding pitch of an adjacent upper voice (Bass moving to E4 above prior Tenor D4).',
    wrongReasons: [
      'A cadential six-four requires scale degree 5 in the bass with upper voices moving 6-5 and 4-3.',
      'Suspensions require a prepared tied dissonance resolving down by step rather than a wide bass leap.',
      'Jumping the bass above the prior tenor pitch breaks vocal independence regardless of doubling.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A phrase in F major ends with root-position V (C-E-G) moving to root-position I (F-A-C), with the soprano stepping up from E5 to F5. Which exact cadence is this?',
    answer: 'Perfect Authentic Cadence (PAC)',
    distractors: [
      'Imperfect Authentic Cadence (IAC)',
      'Half Cadence (HC)',
      'Plagal Cadence (PC)',
    ],
    rationale: 'A PAC satisfies all three strict conditions: (1) V (or V7) to I, (2) both chords in root position, and (3) the soprano finishes on tonic scale degree 1 (F5).',
    wrongReasons: [
      'An IAC uses an inverted V or I chord or ends with scale degree 3 or 5 in the soprano instead of tonic.',
      'A Half Cadence terminates on the dominant V rather than resolving home to tonic I.',
      'A Plagal Cadence moves IV to I ("Amen" cadence) rather than V to I.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In G major, a phrase concludes on V6 (bass F#3) moving to I (bass G3) with soprano B4 stepping down to G4. Why is this an Imperfect Authentic Cadence (IAC) rather than a PAC?',
    answer: 'The dominant chord is inverted (V6) instead of root-position V',
    distractors: [
      'The soprano ends on tonic G4 instead of the mediant B4',
      'The cadence resolves to vi instead of tonic I',
      'The phrase ends on a predominant IV chord instead of tonic',
    ],
    rationale: 'Even though the soprano finishes on tonic G4, using an inverted dominant (V6) violates the root-position requirement for a PAC, making this an inverted IAC.',
    wrongReasons: [
      'Ending on tonic G4 in the soprano actually satisfies the melodic condition for a PAC.',
      'V to vi defines a Deceptive Cadence, whereas this progression resolves directly to tonic I.',
      'A predominant IV chord does not appear in this V6-I authentic progression.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In A major, a complete root-position V7 chord (E-G#-B-D) resolves to a root-position I chord (A-C#-E) with strict tendency-tone resolution (G# -> A, D -> C#, B -> A). What happens to the resulting I chord?',
    answer: 'An incomplete tonic triad (tripled root A, third C#, no fifth)',
    distractors: [
      'It becomes a complete triad with doubled leading tone G#',
      'It becomes a first-inversion I6 triad with C# in the bass',
      'It becomes a diminished tonic triad with C natural',
    ],
    rationale: 'When a complete root-position V7 resolves strictly (outer/inner leading tone up to tonic, 7th down to 3rd, 5th down to tonic), the tonic chord naturally omits its fifth and triples the root.',
    wrongReasons: [
      'Leading tone G# must resolve to A and should never be doubled or left lingering in the tonic chord.',
      'The question specifies root-position I (bass A), not first-inversion I6 (bass C#).',
      'A major\'s tonic triad contains major third C# rather than C natural.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'How can a composer resolve root-position V7 to a COMPLETE root-position I triad without parallel fifths or frustrated outer-voice leading tones?',
    answer: 'Omit the fifth of V7 (doubling its root) or drop an inner leading tone to 5',
    distractors: [
      'Resolve the chordal seventh upward by leap to scale degree 5',
      'Move both the bass and soprano down in parallel fifths to tonic',
      'Double the chordal seventh of V7 so one resolves up and one resolves down',
    ],
    rationale: 'Using an incomplete V7 (omitting the 5th and doubling the root to hold as a common tone) or dropping an inner-voice leading tone to scale degree 5 yields a complete root-position I cleanly.',
    wrongReasons: [
      'The chordal seventh of V7 is a strict tendency tone that must resolve downward by step to scale degree 3.',
      'Parallel fifths between outer voices are strictly avoided in common-practice chorale writing.',
      'Tendency tones (leading tone and chordal seventh) are never doubled in standard SATB voice leading.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Eb major, a V4/2 chord (bass Ab2, upper voices Bb3, D4, F4) must resolve normatively. What is the required bass motion and target chord?',
    answer: 'Bass Ab2 resolves down by half step to G2, forming I6',
    distractors: [
      'Bass Ab2 leaps up a fifth to Eb3, forming root-position I',
      'Bass Ab2 resolves up a whole step to Bb2, forming V',
      'Bass Ab2 holds steady while upper voices move to IV',
    ],
    rationale: 'In V4/2, the chordal seventh (scale degree 4 = Ab2) lies in the bass and must resolve downward by step to scale degree 3 (G2), automatically producing first-inversion tonic I6.',
    wrongReasons: [
      'Leaping the chordal seventh in the bass leaves a dissonance unresolved instead of stepping down to G2.',
      'Stepping upward from Ab2 to Bb2 violates the mandatory downward resolution of the chordal seventh.',
      'Holding Ab2 turns the chord into a subdominant IV (retrogression) rather than resolving dominant tension.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In D major, a V6/5 chord has C#3 in the bass. Where must the bass voice resolve next?',
    answer: 'Up by half step to D3, forming root-position I',
    distractors: [
      'Down by whole step to B2, forming vi',
      'Up by minor third to E3, forming ii',
      'Down by half step to C natural 3, forming V4/2 of IV',
    ],
    rationale: 'In V6/5, the leading tone (C#3) is in the bass and acts as an active tendency tone resolving up by semitone to tonic D3, yielding root-position I.',
    wrongReasons: [
      'Moving a bass leading tone downward to B2 frustrates its strong upward pull to tonic D3.',
      'Leaping from C#3 to E3 creates a dominant-to-predominant retrogression.',
      'Chromatic descent from C#3 to C natural is a secondary tonicization rather than normative V6/5 resolution.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When harmonizing a 4-bar Classical melody in 4/4 time, a student changes chords on every single eighth note in measure 1, holds one chord for all of measures 2-3, and places a root-position I on beat 4 going to V on beat 1. What musical flaw weakens this plan?',
    answer: 'Erratic harmonic rhythm and weak-to-strong barline syncopation',
    distractors: [
      'Using tonic and dominant chords within a tonal melody',
      'Ending a four-bar phrase with a recognizable cadence',
      'Keeping the bass voice in a comfortable vocal range',
    ],
    rationale: 'Effective melody harmonization maintains a steady, purposeful harmonic rhythm (typically accelerating gently toward the cadence) and avoids repeating the exact same harmony across the barline.',
    wrongReasons: [
      'Tonic and dominant pillars are the essential foundation of Classical tonal melody harmonization.',
      'Planning a clear cadence at measure 4 is a core strength rather than a structural flaw.',
      'Keeping the bass comfortable and singable improves rather than harms chorale part writing.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'While harmonizing an ascending melodic line moving scale degrees 1-2-3 in C major (C5-D5-E5), which bass line provides smooth contrary voice-exchange motion expanding tonic harmony?',
    answer: 'Bass E3-D3-C3 (harmonized as I6 - V4/3 - I in contrary motion)',
    distractors: [
      'Bass G3-G3-G3 (holding a dominant pedal directly under scale degree 1)',
      'Bass C3-F3-G3 (forcing an abrupt cadential progression on beat 2)',
      'Bass C3-D3-E3 (creating consecutive parallel octaves with the soprano)',
    ],
    rationale: 'Pairing ascending soprano C5-D5-E5 with descending bass E3-D3-C3 (I6 - V4/3 - I) creates a textbook tonic voice exchange in clean contrary motion without parallel octaves.',
    wrongReasons: [
      'A dominant pedal under opening scale degree 1 creates premature cadential tension rather than tonic expansion.',
      'Jumping straight to IV-V cuts short tonic establishment at the opening of a melodic phrase.',
      'Moving bass C3-D3-E3 directly under soprano C5-D5-E5 creates forbidden consecutive parallel octaves.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Two 4-bar phrases form an 8-bar unit: Phrase 1 starts with Melody X and ends with a Half Cadence (HC); Phrase 2 starts with Melody Y (completely new material) and ends with a Perfect Authentic Cadence (PAC). What form is this?',
    answer: 'Contrasting period (antecedent HC + contrasting consequent PAC)',
    distractors: [
      'Parallel period (both phrases begin with the same melodic material)',
      'Phrase group (two phrases ending with identical half cadences)',
      'Classical sentence (presentation + continuation without medial HC)',
    ],
    rationale: 'A period requires a weaker-to-stronger cadence pair (HC -> PAC); because Phrase 2 begins with completely different melodic material (Y vs. X), it is a contrasting period.',
    wrongReasons: [
      'A parallel period opens both the antecedent and consequent phrases with the same or nearly identical melody.',
      'A phrase group lacks the conclusive authentic cadence needed to complete a true period.',
      'A Classical sentence uses a 2+2 presentation followed by a 4-bar continuation without a mid-phrase half cadence.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A 16-bar theme consists of four 4-bar phrases with cadences: IAC (m. 4), HC (m. 8), IAC (m. 12), and PAC (m. 16), with measures 1-2 returning at measures 9-10. How is this structure labeled?',
    answer: 'Parallel double period (four phrases forming two larger halves)',
    distractors: [
      'Single contrasting period (only eight measures total)',
      'Through-composed binary form (no thematic return)',
      'Three-phrase asymmetric period (twelve measures total)',
    ],
    rationale: 'Four 4-bar phrases grouped into an 8-bar antecedent ending on HC (m. 8) and an 8-bar consequent ending on PAC (m. 16), sharing opening material at m. 1 and m. 9, define a parallel double period.',
    wrongReasons: [
      'A single period contains two phrases (typically 8 bars) rather than four phrases spanning 16 bars.',
      'Measures 9-10 bring back the opening theme directly, ruling out through-composed writing.',
      'An asymmetric three-phrase period has three phrases (e.g., 12 bars) rather than four balanced phrases.',
    ],
  },

  // ===================== UNIT 5: HARMONY & VOICE LEADING II (+14 -> 44) =====================
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In Bb major, which first-inversion predominant triad shares two common tones with IV (Eb-G-Bb) and places scale degree 4 (Eb) in the bass before moving smoothly up by step to V?',
    answer: 'ii6 (C-Eb-G with Eb in the bass)',
    distractors: [
      'vi6 (G-Bb-D with Bb in the bass)',
      'iii6 (D-F-A with F in the bass)',
      'I6 (Bb-D-F with D in the bass)',
    ],
    rationale: 'In Bb major, ii6 (C minor first inversion: bass Eb) shares Eb and G with IV while stepping cleanly up from scale degree 4 (Eb) to scale degree 5 (F) on V.',
    wrongReasons: [
      'vi6 places scale degree 1 (Bb) in the bass and functions as tonic expansion or pre-predominant rather than bass scale degree 4.',
      'iii6 places scale degree 5 (F) in the bass rather than scale degree 4 (Eb).',
      'I6 functions as tonic prolongation with scale degree 3 (D) in the bass rather than predominant.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In minor keys (such as G minor), why is the supertonic triad (ii°) almost always voiced in first inversion (ii°6, bass C) rather than root position (bass A)?',
    answer: 'First inversion removes the bass diminished fifth and doubles bass 4',
    distractors: [
      'Root-position ii° contains the raised leading tone F# in the bass',
      'First inversion converts the diminished triad into a major triad',
      'Root-position ii° lacks scale degree 2 in its pitch collection',
    ],
    rationale: 'In minor, ii° (A-C-Eb) is diminished: placing the third (C, scale degree 4) in the bass creates consonant thirds and sixths above the bass and prepares a strong stepwise bass to V (D).',
    wrongReasons: [
      'Root-position ii° has scale degree 2 (A) in the bass, not the leading tone F#.',
      'Inverting a diminished triad changes bass intervals without altering its diminished chord quality.',
      'Scale degree 2 (A) is the chord root of ii° and is present in every inversion.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During a deceptive cadence V to vi in F major (C-E-G to D-F-A), why do chorale writers characteristically double the third (F) of the vi chord?',
    answer: 'Leading tone E steps up to F while upper voices descend, avoiding parallels',
    distractors: [
      'Because the root D of vi is a dissonant tendency tone that cannot be doubled',
      'Because doubling the fifth A creates a dominant seventh quality',
      'Because vi in major keys is a diminished triad requiring a doubled third',
    ],
    rationale: 'When bass steps up from V (C) to vi (D), resolving leading tone E up to F while moving G->F and C->A (or G->F and C->D) cleanly avoids parallel fifths/octaves and naturally doubles the tonic pitch F (third of vi).',
    wrongReasons: [
      'Scale degree 6 (D) is not a tendency tone; doubling the third here is specifically a voice-leading solution.',
      'Doubling the fifth A does not add a chordal seventh; it risks parallel fifths with the rising bass.',
      'In major keys, vi (D-F-A) is a consonant minor triad rather than a diminished triad.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In minor keys (such as A minor), what special chromatic hazard arises if a composer writes V to VI (E-G#-B to F-A-C) without careful doubling of the third (A)?',
    answer: 'An augmented second (G# to F) or parallel fifths with the bass',
    distractors: [
      'A missing tonic pitch in the opening dominant triad',
      'An accidental modulation into the parallel major key',
      'A sudden drop into a Phrygian half cadence on iv6',
    ],
    rationale: 'In A minor, G# must step up to A (doubling VI\'s third) while B steps up to C and E moves to F/A; moving G# down to F would create a harsh melodic augmented second.',
    wrongReasons: [
      'The dominant triad E-G#-B never contains the tonic pitch A by definition.',
      'V to VI in minor stays firmly diatonic to A minor without modulating to A major.',
      'A Phrygian half cadence moves iv6 to V rather than V to VI.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C major, a ii6/5 chord (D-F-A-C with bass F3) moves directly to root-position V (G-B-D). How must the chordal seventh (C) be approached and resolved?',
    answer: 'Prepared by common tone or step and resolved down by half step to B',
    distractors: [
      'Approached by upward octave leap and resolved upward to D',
      'Held stationary across the V chord as a tonic pedal',
      'Doubled in both soprano and tenor so both leap to G',
    ],
    rationale: 'The chordal seventh of ii6/5 (scale degree 1 = C) is normally prepared smoothly as a common tone from I or vi and resolves strictly downward by step to the leading tone B in V.',
    wrongReasons: [
      'Approaching a seventh by large leap and resolving it upward violates strict dissonance treatment.',
      'Holding C against V creates a 4-3 suspension (not direct chordal resolution to B) unless resolved immediately after.',
      'Doubling a dissonant chordal seventh and leaping away produces parallel octaves and unresolved tension.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In E minor, what is the exact chord quality and pitch spelling of the predominant chord iiø6/5 (first inversion)?',
    answer: 'F# half-diminished seventh (F#-A-C-E) with A in the bass',
    distractors: [
      'F# minor seventh (F#-A-C#-E) with A in the bass',
      'F# fully diminished seventh (F#-A-C-Eb) with A in the bass',
      'A minor seventh (A-C-E-G) with C in the bass',
    ],
    rationale: 'In E minor (one sharp: F#), scale degrees 2-4-6-1 spell F#-A-C-E (diminished triad F#-A-C + minor seventh F#-E = half-diminished iiø7); first inversion 6/5 places the third (A) in the bass.',
    wrongReasons: [
      'C# is not diatonic to E natural/harmonic minor, so F#-A-C#-E does not form the diatonic iiø6/5.',
      'Eb is enharmonic to raised leading tone D# and is not part of the supertonic seventh chord.',
      'A-C-E-G is iv7 (subdominant seventh) rather than the supertonic iiø6/5.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Which harmonic progression demonstrates the most idiomatic linear use of the mediant triad (iii) in a major key?',
    answer: 'I - iii - IV (supporting a descending 1-7-6 soprano line)',
    distractors: [
      'V - iii - I (replacing dominant-to-tonic resolution)',
      'IV - iii - viio (reversing standard predominant motion)',
      'ii - iii - I (skipping dominant function altogether)',
    ],
    rationale: 'In major keys, iii commonly bridges I to IV (or vi), harmonizing scale degree 7 stepping down smoothly to scale degree 6 in a 1-7-6 melodic line.',
    wrongReasons: [
      'V moving to iii weakens dominant tension instead of resolving cleanly to I or vi.',
      'IV stepping down to iii creates a weak retrogression away from dominant preparation.',
      'Moving ii to iii to I bypasses V and undermines standard functional syntax.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In minor keys (such as D minor), why is the diatonic mediant triad III (F-A-C) far more common in Baroque and Classical pieces than iii is in major keys?',
    answer: 'Because III is the stable tonic triad of the relative major key (F major)',
    distractors: [
      'Because III contains the raised leading tone C# and functions as V',
      'Because III is a diminished triad used exclusively before cadences',
      'Because minor keys lack a diatonic subdominant iv chord',
    ],
    rationale: 'In minor keys, III built on natural scale degree 7 is a bright major triad representing the relative major key—making i-VII-III or i-III modulations ubiquitous in minor-mode repertoire.',
    wrongReasons: [
      'III uses the lowered subtonic (C natural in D minor), whereas raised C# turns it into the rare III+.',
      'III in natural minor is a consonant major triad, never a diminished triad.',
      'Minor keys have a prominent diatonic minor subdominant iv (G-Bb-D in D minor).',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'A slow Baroque movement in G minor ends its first section with bass Eb3 stepping down a half step to D3 while soprano C5 steps up a whole step to D5 (harmonized as iv6 - V). What specific cadence is this?',
    answer: 'Phrygian half cadence (minor-key iv6 to V)',
    distractors: [
      'Plagal cadence (IV to I in major)',
      'Deceptive cadence (V to VI in minor)',
      'Imperfect authentic cadence (V6 to i)',
    ],
    rationale: 'A Phrygian half cadence occurs exclusively in minor keys when first-inversion iv6 (bass b6) steps down by semitone to root-position V (bass 5) against an ascending 4-5 upper voice.',
    wrongReasons: [
      'A plagal cadence resolves IV to I rather than concluding open-ended on dominant V.',
      'A deceptive cadence moves from V to VI rather than ending on dominant V.',
      'An imperfect authentic cadence resolves from dominant to tonic i rather than pausing on V.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is the Phrygian half cadence (iv6 - V) possible ONLY in minor keys and not diatonically in major keys?',
    answer: 'Only minor keys have the bass half step from b6 down to 5',
    distractors: [
      'Major keys do not contain a first-inversion IV6 chord',
      'Major keys forbid ending any phrase on a dominant V triad',
      'Minor keys lack a dominant V chord with a major third',
    ],
    rationale: 'The hallmark "Phrygian" semitone in the bass (b6 -> 5, matching Phrygian mode\'s b2 -> 1 half step) exists diatonically in minor keys, whereas major keys have a whole step (6 -> 5).',
    wrongReasons: [
      'Major keys freely use IV6, though its bass descends by whole step rather than a Phrygian half step.',
      'Half cadences ending on V are equally common in both major and minor repertoire.',
      'Minor keys routinely raise scale degree 7 to build a major dominant V triad at cadences.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In F major, a cadential six-four chord resolves to V (V6/4 - 5/3) over a sustained bass note C3. Which voice should be doubled in the V6/4 chord, and how do the upper voices resolve?',
    answer: 'Double the bass C (scale degree 5); resolve 6->5 (A->G) and 4->3 (F->E)',
    distractors: [
      'Double the fourth F (scale degree 1); leap both Fs up to A',
      'Double the sixth A (scale degree 3); resolve both As up to Bb',
      'Omit the bass C and double the leading tone E',
    ],
    rationale: 'In every cadential 6/4, doubling the bass (scale degree 5) keeps the dominant root firm while the nonchord-like 6th and 4th resolve smoothly downward by step to the 5th and 3rd of V.',
    wrongReasons: [
      'Doubling the 4th (F) forces both voices to resolve to E, creating immediate parallel octaves.',
      'Doubling the 6th (A) causes parallel octaves when resolving down to G.',
      'The bass note C (scale degree 5) is the mandatory structural foundation of V6/4-5/3.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why is the cadential six-four chord placed on a stronger metric beat than its resolution to 5/3 (e.g., beat 1 -> beat 2 in 3/4, or beat 3 -> beat 4 in 4/4)?',
    answer: 'Because the 6th and 4th act as accented linear suspensions embellishing dominant V',
    distractors: [
      'Because six-four chords are more stable than root-position tonic triads',
      'Because placing V on a weak beat prevents any authentic cadence from following',
      'Because composers must always put predominant chords on beat 4',
    ],
    rationale: 'The cadential 6/4 behaves like an accented double appoggiatura/suspension delaying the 5th and 3rd of V, so strong-to-weak metric placement gives the resolution its unmistakable cadential weight.',
    wrongReasons: [
      'A second-inversion six-four contains a dissonant fourth above the bass, making it far less stable than root-position I.',
      'V5/3 on beat 2 or beat 4 resolves directly to root-position I on the next downbeat for a strong PAC.',
      'Predominant chords (ii6, IV) precede the cadential 6/4 rather than being restricted to beat 4.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Bb major, the bass stays fixed on tonic Bb2 across three beats while upper voices move I (Bb-D-F) -> IV6/4 (Bb-Eb-G) -> I (Bb-D-F). Which six-four chord type is this?',
    answer: 'Pedal (neighbor) six-four chord',
    distractors: [
      'Cadential six-four chord',
      'Passing six-four chord',
      'Arpeggiating six-four chord',
    ],
    rationale: 'When the bass sustains one stationary pitch (Bb2) while upper voices step up to the 6th and 4th (G and Eb) and return to 5/3 (F and D), the chord is a pedal (neighboring) six-four.',
    wrongReasons: [
      'A cadential six-four stands over scale degree 5 (F) resolving to V5/3 at a cadence, not over a tonic pedal.',
      'A passing six-four requires the bass itself to move stepwise (e.g., 1-2-3 or 3-2-1).',
      'An arpeggiating six-four arises when the bass leaps through chord tones of one sustained harmony.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In A major, the bass walks stepwise A2-B2-C#3 harmonizing I - V6/4 - I6, with upper voices exchanging C#4-B3-A3 against it. Which six-four category applies?',
    answer: 'Passing six-four chord (connecting I and I6 via stepwise bass)',
    distractors: [
      'Pedal six-four chord (stationary bass pedal)',
      'Cadential six-four chord (dominant preparation on scale degree 5)',
      'Deceptive six-four chord (resolving V to vi)',
    ],
    rationale: 'V6/4 on scale degree 2 (B2) bridging I (A2) and I6 (C#3) via stepwise passing motion in the bass and voice exchange in the upper parts is the textbook passing six-four.',
    wrongReasons: [
      'A pedal six-four holds one bass pitch motionless rather than walking stepwise 1-2-3.',
      'A cadential six-four sits on scale degree 5 (E) resolving to V5/3 rather than passing on scale degree 2.',
      'There is no standard "deceptive six-four" category in AP Music Theory six-four classification.',
    ],
  },

  // ===================== UNIT 6: HARMONY & VOICE LEADING III (+12 -> 42) =====================
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Over a C major triad (C-E-G), the soprano moves E5 -> F5 -> E5 on beats 1, 1.5, and 2. How is the nonchord tone F5 classified?',
    answer: 'Unaccented upper neighbor tone (UN)',
    distractors: [
      'Accented passing tone (PT)',
      'Incomplete lower neighbor (escape tone)',
      'Anticipation (ANT)',
    ],
    rationale: 'Approached by upward step from chord tone E5 and left by downward step back to E5 on a weak subdivision (beat 1.5), F5 is a classic unaccented upper neighbor tone.',
    wrongReasons: [
      'A passing tone moves in one continuous stepwise direction between two different chord tones (e.g., E-F-G).',
      'An escape tone is approached by step and left by leap in the opposite direction rather than returning to E5.',
      'An anticipation arrives early on a chord tone belonging to the immediately following harmony.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Over a G major triad (G-B-D), an alto voice moves B4 -> C#5 -> D5 on a weak subdivision. What specific type of nonchord tone is C#5?',
    answer: 'Chromatic passing tone (stepwise half-step bridge between B4 and D5)',
    distractors: [
      'Diatonic lower neighbor tone (stepping away and returning)',
      'Retardation (tied dissonance resolving upward)',
      'Appoggiatura (approached by leap and resolved by step)',
    ],
    rationale: 'Moving continuously upward in one direction between chord tones B4 and D5 via non-diatonic C#5 (not in G major) makes C#5 a chromatic passing tone.',
    wrongReasons: [
      'A lower neighbor tone steps downward from a chord tone and immediately returns to the same pitch.',
      'A retardation must be prepared on the same pitch as a chord tone before resolving upward by step.',
      'An appoggiatura is approached by leap rather than stepwise motion from B4.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When adding an eighth-note passing tone to an SATB tenor line moving from C4 to E4 while the bass already moves simultaneously from F3 to A3, what part-writing error must the composer verify is NOT introduced?',
    answer: 'Accidental parallel fifths (F-C -> G-D -> A-E) between bass and tenor',
    distractors: [
      'A sudden key-signature change into F# minor',
      'A forbidden root doubling on a root-position tonic triad',
      'An incomplete dominant seventh missing its leading tone',
    ],
    rationale: 'If bass moves F3-G3-A3 simultaneously with tenor C4-D4-E4, the passing tone G3/D4 creates consecutive parallel fifths (F-C, G-D, A-E); embellishing tones must never create forbidden parallels.',
    wrongReasons: [
      'Adding diatonic passing tone D4 in C major introduces no accidentals or key-signature changes.',
      'Root doubling on root-position tonic triads is standard and desirable rather than forbidden.',
      'No dominant seventh chord or leading tone is involved in this F-to-A / C-to-E contrapuntal motion.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'To ornament a static soprano half note A4 over an F major triad using a double neighbor figure (changing tones), which four-eighth-note contour correctly embellishes A4 before returning to A4?',
    answer: 'A4 - Bb4 - G4 - A4 (upper then lower neighbor return)',
    distractors: [
      'A4 - C5 - F5 - A4 (chordal triad arpeggiation)',
      'A4 - G4 - F4 - E4 (descending scalar passing line)',
      'A4 - A4 - A4 - G4 (repeated note plus anticipation)',
    ],
    rationale: 'A double neighbor (cambiata/neighbor group) encircles a main pitch by stepping to one neighbor (Bb4), leaping a third across the main tone to the opposite neighbor (G4), and resolving back to A4.',
    wrongReasons: [
      'A4-C5-F5-A4 outlines consonant F major chord tones rather than nonchord neighbor tones.',
      'A4-G4-F4-E4 descends continuously by step without returning to enclose A4.',
      'Repeating A4 and ending on G4 does not encircle A4 with both upper and lower neighbors.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Approached by upward leap of a fifth from G4 to D5 on a strong downbeat over a C major triad, D5 immediately steps down to C5. Which embellishing tone is D5?',
    answer: 'Appoggiatura (accented leap in, step back opposite)',
    distractors: [
      'Escape tone (step in, leap out opposite)',
      'Anticipation (unaccented early chord tone)',
      'Suspension (prepared on same pitch, tied over)',
    ],
    rationale: 'An appoggiatura enters accented by leap (G4 up to dissonant D5 on the downbeat) and resolves smoothly by step in the opposite direction (D5 down to C5).',
    wrongReasons: [
      'An escape tone does the reverse: stepwise approach followed by a leap away in the opposite direction.',
      'An anticipation arrives early on a weak beat as a chord tone of the next chord rather than leaping accented.',
      'A suspension must be prepared on the exact same pitch D5 in the prior beat rather than leapt into.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Over a bass note E3 (I6 in C major), the soprano holds D5 tied over from the previous V chord before resolving down by whole step to C5. What exact suspension figure describes D5 -> C5 over bass E3?',
    answer: '7-6 suspension (D5 is a 7th above bass E3, resolving to 6th C5)',
    distractors: [
      '4-3 suspension (A4 resolving to G4 above bass E3)',
      '9-8 suspension (F5 resolving to E5 above bass E3)',
      '2-3 bass suspension (bass stepping down instead of soprano)',
    ],
    rationale: 'Suspension numerals always measure simple intervals above the sounding bass: D5 is a 7th above bass E3 and resolves downward by step to C5, a 6th above E3 -> 7-6 suspension.',
    wrongReasons: [
      'A 4-3 suspension above bass E3 would move from A4 (4th) down to G4 (3rd), not D5 to C5.',
      'A 9-8 suspension above bass E3 would move from F5 (9th) down to E5 (octave).',
      'A 2-3 suspension places the suspended dissonance in the bass voice rather than the soprano.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A Beethoven motive consists of three eighth notes followed by a half note (short-short-short-LONG). Later in the development, the same rhythm appears as three quarter notes followed by a whole note. What motivic transformation is this?',
    answer: 'Rhythmic augmentation (proportional doubling of note values)',
    distractors: [
      'Rhythmic diminution (proportional halving of note values)',
      'Melodic retrograde (playing pitches backward from end to start)',
      'Melodic inversion (flipping ascending intervals to descending)',
    ],
    rationale: 'Multiplying every rhythmic duration by a constant factor (eighths -> quarters, half -> whole = 2x) defines rhythmic augmentation.',
    wrongReasons: [
      'Diminution shortens note values proportionally (e.g., eighths to sixteenths) rather than doubling them.',
      'Retrograde reverses pitch/rhythm order back-to-front rather than doubling durations.',
      'Melodic inversion flips pitch contour upside down rather than lengthening rhythmic values.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A four-note motive rises C4-E4-D4-G4 (+M3, -M2, +P4). In the next phrase, the composer transforms it into C5-Ab4-Bb4-F4 (-M3, +M2, -P4). Which transformation occurred?',
    answer: 'Strict melodic inversion (mirroring each interval direction)',
    distractors: [
      'Retrograde (reversing pitch sequence to G4-D4-E4-C4)',
      'Fragmentation (repeating only the final two notes)',
      'Sequence (transposing the original rising contour unchanged)',
    ],
    rationale: 'Flipping every ascending interval downward and every descending interval upward while preserving exact interval sizes/qualities (+M3 -> -M3, -M2 -> +M2, +P4 -> -P4) is strict melodic inversion.',
    wrongReasons: [
      'Retrograde would play the original notes backward (G4-D4-E4-C4) rather than flipping interval directions.',
      'Fragmentation trims the motive into a shorter subset rather than preserving all four notes inverted.',
      'A sequence preserves the original upward/downward contour at a different pitch level.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In C major, a melodic model C5-E5-D5 (M3 up, M2 down) repeats one diatonic step higher as D5-F5-E5 (m3 up, m2 down) without adding accidentals. How is this sequence classified?',
    answer: 'Ascending tonal (diatonic) melodic sequence',
    distractors: [
      'Ascending real (exact) melodic sequence',
      'Descending tonal melodic sequence',
      'Exact chromatic retrograde sequence',
    ],
    rationale: 'Because the transposed copy moves upward by step while staying strictly inside C major (causing M3 -> m3 and M2 -> m2 quality adjustments), it is an ascending tonal (diatonic) sequence.',
    wrongReasons: [
      'A real sequence preserves exact interval qualities using accidentals (D5-F#5-E5), which is not done here.',
      'The copy shifts upward from C5 to D5 rather than descending to a lower pitch level.',
      'Neither chromatic accidentals nor retrograde pitch reversal occurs in D5-F5-E5.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What distinguishes a REAL melodic sequence from a TONAL (diatonic) melodic sequence when transposing a 1-bar motive?',
    answer: 'A real sequence preserves exact interval qualities using accidentals; a tonal sequence stays diatonic',
    distractors: [
      'A real sequence changes rhythm in every measure; a tonal sequence keeps the same pitch',
      'A real sequence occurs only in minor keys; a tonal sequence occurs only in major keys',
      'A real sequence moves strictly by octave; a tonal sequence moves strictly by tritone',
    ],
    rationale: 'Real sequences maintain exact semitone interval qualities in each statement (often causing brief tonicizations or modulations), whereas tonal sequences adjust major/minor qualities to stay within one key.',
    wrongReasons: [
      'Both real and tonal sequences preserve rhythmic contour while shifting pitch level across statements.',
      'Both sequence types appear freely in major and minor keys across Baroque and Romantic literature.',
      'Sequences typically shift by step or third rather than restricting real sequences to octaves or tonal ones to tritones.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Identify the famous harmonic sequence whose root progression in C major runs I - V - vi - iii - IV - I - IV - V (down a 4th, up a 2nd, down a 4th, up a 2nd).',
    answer: 'Pachelbel (descending-thirds / Romanesca) sequence',
    distractors: [
      'Descending-fifths (circle-of-fifths) sequence',
      'Ascending 5-6 sequence',
      'Omnibus chromatic wedge sequence',
    ],
    rationale: 'The alternating root motion down a 4th and up a step (I-V-vi-iii-IV-I) creates a descending-thirds outer framework classically nicknamed the Pachelbel (or Romanesca) sequence.',
    wrongReasons: [
      'A descending-fifths sequence moves roots steadily down by fifths (I-IV-viio-iii-vi-ii-V-I) without alternating up a step.',
      'An ascending 5-6 sequence rises stepwise (I-V6-ii-vi6-iii) rather than descending through vi and IV.',
      'The omnibus progression is a chromatic contrary-motion voice-leading wedge rather than a diatonic Baroque sequence.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In G major, a Baroque concerto launches a diatonic descending-fifths sequence starting I (G) -> IV (C) -> viio (F#o) -> iii (Bm) -> vi (Em). What are the next two chords completing the cycle back to tonic?',
    answer: 'ii (Am) -> V (D) -> I (G)',
    distractors: [
      'IV (C) -> viio (F#o) -> I (G)',
      'iii (Bm) -> IV (C) -> I (G)',
      'I6 (G/B) -> IV (C) -> vi (Em)',
    ],
    rationale: 'Continuing down diatonic fifths from E (vi) goes to A (ii), then D (V), and finally resolves home to G (I), completing the full diatonic circle-of-fifths sequence.',
    wrongReasons: [
      'Jumping from E minor to C major moves down a third instead of continuing the descending-fifths root chain.',
      'Moving from E minor up to B minor reverses direction by ascending a fifth instead of descending.',
      'Returning directly to I6 breaks the sequence before reaching supertonic ii and dominant V.',
    ],
  },

  // ===================== UNIT 7: HARMONY & VOICE LEADING IV (+7 -> 32) =====================
  {
    unit: 7, topicId: '7.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Eb major (3 flats: Bb, Eb, Ab), what pitch collection spells the secondary dominant seventh chord V7/V (five-seven of five)?',
    answer: 'F-A-C-Eb (F7, introducing chromatic A natural)',
    distractors: [
      'Bb-D-F-Ab (Bb7, diatonic dominant seventh V7)',
      'Eb-G-Bb-Db (Eb7, secondary dominant V7/IV)',
      'G-B-D-F (G7, secondary dominant V7/vi)',
    ],
    rationale: 'In Eb major, V is Bb major; the dominant seventh of Bb major is F7 (F-A-C-Eb), requiring chromatic A natural to serve as the temporary leading tone to Bb.',
    wrongReasons: [
      'Bb-D-F-Ab is the primary diatonic V7 of Eb major rather than the secondary dominant of V.',
      'Eb-G-Bb-Db introduces Db to tonicize Ab major (V7/IV) rather than Bb major (V).',
      'G-B-D-F introduces B natural to tonicize C minor (V7/vi) rather than V.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In G major (1 sharp: F#), a passage briefly introduces an F natural inside a G-B-D-F chord resolving immediately to C-E-G. What secondary function is occurring?',
    answer: 'V7/IV (tonicizing the subdominant C major)',
    distractors: [
      'V7/V (tonicizing the dominant D major)',
      'V7/ii (tonicizing the supertonic A minor)',
      'V7/vi (tonicizing the submediant E minor)',
    ],
    rationale: 'Lowering F# to F natural transforms tonic G major into a G dominant seventh chord (G-B-D-F), which functions as V7 of C major (scale degree 4 = IV in G major).',
    wrongReasons: [
      'V7/V in G major is A7 (A-C#-E-G), introducing C# rather than F natural.',
      'V7/ii in G major is E7 (E-G#-B-D), introducing G# to resolve to A minor.',
      'V7/vi in G major is B7 (B-D#-F#-A), introducing D# to resolve to E minor.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In F major, a V6/5/ii chord (A-C#-E-G with bass C#3) resolves to ii (D minor). Which two tendency-tone resolutions are mandatory?',
    answer: 'Bass C#3 steps up to D3, and chordal 7th G4 steps down to F4',
    distractors: [
      'Bass C#3 steps down to C3, and chordal 7th G4 leaps up to A4',
      'Bass C#3 leaps to A2, and chordal 7th G4 holds unchanged into ii',
      'Both C#3 and G4 move upward in parallel fifths to D3 and A4',
    ],
    rationale: 'Secondary dominants obey exact dominant seventh voice leading: the temporary leading tone C#3 (in the bass of 6/5) resolves up by half step to D3, while the chordal seventh G4 resolves down by step to F4.',
    wrongReasons: [
      'Stepping C# down to C natural cancels its leading-tone pull to D, and leaping G4 upward leaves the 7th unresolved.',
      'Holding G4 over a D minor triad leaves a dissonant 4th unless explicitly treated as a suspension.',
      'C#3 to G4 is a diminished fifth (not perfect fifth), and its tritone must contract inward to D3-F4.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In D major, what pitch spelling forms the secondary fully diminished seventh chord viio7/vi (leading-tone seventh of B minor)?',
    answer: 'A#-C#-E-G (built a half step below tonicized B)',
    distractors: [
      'G#-B-D-F (viio7/V, tonicizing A major)',
      'D#-F#-A-C (viio7/ii, tonicizing E minor)',
      'C#-E-G-Bb (viio7/I, borrowed leading-tone seventh)',
    ],
    rationale: 'In D major, vi is B minor; its leading tone is A#, and stacking minor thirds above A# yields A#-C#-E-G (fully diminished seventh chord resolving cleanly to B minor).',
    wrongReasons: [
      'G#-B-D-F is built a half step below A and therefore functions as viio7/V rather than viio7/vi.',
      'D#-F#-A-C is built a half step below E and functions as viio7/ii rather than viio7/vi.',
      'C#-E-G-Bb resolves to tonic D rather than tonicizing submediant B minor.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In C major, a composer resolves viio7/V (F#-A-C-Eb) to V (G-B-D) with A4 above Eb4 (an augmented fourth) and F#3 in the bass. How should the voices move to avoid unequal/parallel fifths?',
    answer: 'Resolve F#3->G3, Eb4->D4, C5->B4, and A4 up to B4 (doubling V\'s third)',
    distractors: [
      'Move all four voices upward in parallel motion to G-B-D-G',
      'Resolve Eb4 upward by augmented second to F#4',
      'Omit D completely and triple the leading tone F# in the dominant chord',
    ],
    rationale: 'In viio7/V (F#-A-C-Eb) -> V (G-B-D), both tritones resolve cleanly (F#->G, C->B, Eb->D); stepping A4 to B4 (doubling the 3rd when A sits above Eb, or A->G when Eb sits above A) avoids parallel fifths.',
    wrongReasons: [
      'Moving all four voices upward simultaneously produces multiple parallel fifths and octaves.',
      'Eb4 is the dissonant diminished seventh and must resolve downward by semitone to D4, never up to F#4.',
      'F# is the secondary leading tone and must resolve to G, never remaining tripled in V.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A Classical sonata exposition starts in Bb major (2 flats) and modulates to its dominant key F major (1 flat), confirmed by a PAC in F. Which chord serves as a clean common-chord pivot between Bb major and F major?',
    answer: 'G minor triad (vi in Bb major = ii in F major)',
    distractors: [
      'Eb major triad (IV in Bb major, non-diatonic in F major)',
      'E diminished triad (non-diatonic in Bb major, viio in F major)',
      'Ab major triad (non-diatonic in both Bb and F major)',
    ],
    rationale: 'A common-chord pivot must be diatonic in BOTH keys: G-Bb-D belongs to Bb major (as vi) and to F major (as predominant ii), seamlessly launching ii-V-I in F major.',
    wrongReasons: [
      'Eb major contains Eb, which is foreign to F major (whose key signature has only Bb).',
      'E natural in E diminished does not belong to Bb major, so it acts as a new-key chord rather than a pivot.',
      'Ab major is outside the diatonic pitch collections of both Bb major and F major.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What is the essential analytical difference between a brief TONICIZATION and a full MODULATION?',
    answer: 'Modulation confirms a new tonic with a cadence; tonicization briefly colors one chord',
    distractors: [
      'Tonicization requires changing the printed key signature, whereas modulation never does',
      'Modulation can only move to parallel minor, whereas tonicization moves only to V',
      'Tonicization lasts at least sixteen measures, whereas modulation lasts only two beats',
    ],
    rationale: 'Tonicization momentarily highlights a non-tonic chord with one or two secondary chords without uprooting the home key, whereas modulation confirms a new tonal center with a cadence in the new key.',
    wrongReasons: [
      'Modulations frequently occur through accidentals without changing the printed key signature, and tonicizations never change it.',
      'Both tonicization and modulation can target any closely related major or minor key area.',
      'Tonicization is brief (often 1-2 chords), while modulation governs an entire phrase or formal section.',
    ],
  },

  // ===================== UNIT 8: MODES AND FORM (+3 -> 18) =====================
  {
    unit: 8, topicId: '8.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A modal folk song centers on A and uses the pitch collection A-B-C#-D-E-F#-G-A (matching D major\'s key signature of 2 sharps). Which church mode is this?',
    answer: 'A Mixolydian (major scale with lowered scale degree 7: G natural)',
    distractors: [
      'A Dorian (minor scale with raised scale degree 6: F#)',
      'A Lydian (major scale with raised scale degree 4: D#)',
      'A Phrygian (minor scale with lowered scale degree 2: Bb)',
    ],
    rationale: 'Compared to A major (3 sharps: F#, C#, G#), A-B-C#-D-E-F#-G-A lowers scale degree 7 from G# to G natural—the exact defining trait of Mixolydian mode.',
    wrongReasons: [
      'A Dorian has a minor third (C natural, 1 sharp: F#), whereas this melody contains major third C#.',
      'A Lydian has raised scale degree 4 (D#, 4 sharps) and raised leading tone G#.',
      'A Phrygian is a minor mode with Bb and C natural (1 flat) rather than two sharps.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In an 8-bar Classical theme, measures 1-2 state a basic idea, measures 3-4 repeat that idea sequentially, and measures 5-8 accelerate via fragmentation and faster harmonic rhythm into a cadence. What phrase structure is this?',
    answer: 'Classical sentence (presentation + continuation)',
    distractors: [
      'Parallel period (antecedent ending on HC + consequent)',
      'Strophic refrain (identical chorus repeated unchanged)',
      'Phrase elision (overlapping ending and new beginning)',
    ],
    rationale: 'A Classical sentence (Satz) follows a 1:1:2 proportion: a 4-bar presentation (2-bar basic idea + 2-bar repetition) followed by a 4-bar continuation characterized by fragmentation and cadential drive.',
    wrongReasons: [
      'A parallel period splits into two 4-bar phrases with a clear medial cadence at m. 4 rather than a 2+2+4 sentence.',
      'Strophic form repeats an entire song stanza for multiple verses rather than describing an 8-bar sentence.',
      'Phrase elision occurs when the cadence of one phrase simultaneously serves as beat 1 of the next phrase.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A two-reprise Baroque keyboard dance has Section A (mm. 1-16, modulating I -> V) and Section B (mm. 17-32, opening with development in V, then bringing back the EXACT opening melody of Section A in the home key I at m. 25). What specific binary subtype is this?',
    answer: 'Rounded binary form (||: A :||: B A\' :||)',
    distractors: [
      'Simple binary form (no return of opening A material)',
      'Balanced binary form (only the cadence tail of A returns)',
      'Compound ternary form (independent self-contained Trio)',
    ],
    rationale: 'Rounded binary brings back the opening thematic material of Section A in the tonic key midway through Section B (A\'), framed inside two repeated halves.',
    wrongReasons: [
      'Simple binary never restates the opening melody of Section A in the tonic key during the second half.',
      'Balanced binary rhymes only the closing cadential measures of A at the end of B without restating A\'s opening.',
      'Compound ternary (like Minuet-Trio-Minuet) comprises three separate large sections rather than one two-reprise binary dance.',
    ],
  },
];

module.exports = { MUSIC_THEORY_ITEMS_WAVE11 };

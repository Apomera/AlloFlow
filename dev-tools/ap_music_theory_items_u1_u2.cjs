#!/usr/bin/env node
'use strict';

// 65 Original Text-Accessible AP Music Theory Items: Unit 1 (30 items, Topics 1.1-1.6) & Unit 2 (35 items, Topics 2.1-2.8).
// Every pitch, key signature, interval, transposition, and rhythm computation matches ap_music_theory_blueprint.cjs.

const MUSIC_THEORY_ITEMS_U1_U2 = [
  // ===================== UNIT 1: MUSIC FUNDAMENTALS I (30 items: 5 each for 1.1-1.6) =====================
  // Topic 1.1 (5 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In alto clef (where middle C4 sits on the third line), what exact pitch and octave is written on the fourth line of the staff?',
    answer: 'E4',
    distractors: ['D4', 'F4', 'B3'],
    rationale: 'Alto clef places middle C4 directly on line 3; stepping upward to space 3 gives D4 and stepping to line 4 gives E4, a major third above middle C.',
    wrongReasons: [
      'D4 sits directly on the third space between line 3 and line 4 in alto clef.',
      'F4 occupies the fourth space above line 4 rather than sitting directly on line 4.',
      'B3 sits one step below middle C4 on the second space in alto clef notation.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In tenor clef (where middle C4 sits on the fourth line), what pitch and octave sits on the second line of the staff?',
    answer: 'F3',
    distractors: ['G3', 'A3', 'D4'],
    rationale: 'Counting down from C4 on line 4 of tenor clef gives B3 (space 3), A3 (line 3), G3 (space 2), and F3 on line 2, a fifth below middle C.',
    wrongReasons: [
      'G3 sits on the second space in tenor clef rather than on the second line.',
      'A3 sits on the third line directly below the third space B3 in tenor clef.',
      'D4 sits above middle C4 on the fourth space of the tenor clef staff.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which pitch spelling is enharmonically equivalent to F-double-sharp (F##4) in twelve-tone equal temperament?',
    answer: 'G4',
    distractors: ['F#4', 'G#4', 'Ab4'],
    rationale: 'A double sharp raises a pitch by two chromatic semitones; raising F4 by two semitones yields MIDI pitch 67, which is enharmonically identical to G4.',
    wrongReasons: [
      'F#4 raises F4 by only one semitone rather than the two semitones of a double sharp.',
      'G#4 sounds three semitones above F4, matching F-triple-sharp rather than F-double-sharp.',
      'Ab4 sounds enharmonically identical to G#4, one semitone higher than F-double-sharp.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which pitch written in bass clef sounds in the exact same octave as middle C4 (one ledger line below treble clef)?',
    answer: 'One ledger line above the bass staff',
    distractors: ['Second space of the bass staff', 'Fourth line of the bass staff', 'Two ledger lines below the bass staff'],
    rationale: 'The top line of bass clef is A3, the space directly above it is B3, and the first ledger line above the bass staff is middle C4, identical to one ledger line below treble clef.',
    wrongReasons: [
      'The second space of the bass staff represents C3, one full octave lower than middle C4.',
      'The fourth line of the bass staff marks F3, the anchor pitch of the F-clef symbol.',
      'Two ledger lines below the bass staff sits at C2, two octaves below middle C4.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In measure 7 of a C-major violin part, an F#4 appears on beat 1, followed by an unmarked F5 on beat 3 and an unmarked F4 on beat 4. How should beats 3 and 4 be performed?',
    answer: 'F-natural5 on beat 3 and F#4 on beat 4',
    distractors: ['F#5 on beat 3 and F#4 on beat 4', 'F-natural5 on beat 3 and F-natural4 on beat 4', 'F#5 on beat 3 and F-natural4 on beat 4'],
    rationale: 'Standard notation accidentals persist across the remainder of the measure strictly in the SAME octave; thus F#4 remains active for beat 4 while F5 in the higher octave stays F-natural.',
    wrongReasons: [
      'Accidentals apply only to the exact octave where written, so F5 is unaffected by F#4.',
      'F#4 stays active through the barline unless explicitly canceled by a natural sign on beat 4.',
      'This reverses the octave-specific accidental rule by sharpening F5 and canceling F4 prematurely.',
    ],
  },

  // Topic 1.2 (5 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In 4/4 time, a single measure opens with a dotted half note followed by a sixteenth rest. What single note value completes the measure cleanly?',
    answer: 'Dotted eighth note',
    distractors: ['Eighth note', 'Quarter note', 'Double-dotted eighth note'],
    rationale: 'A 4/4 measure holds 16 sixteenths; a dotted half takes 12 sixteenths and a sixteenth rest takes 1, leaving 3 sixteenths, which equals exactly one dotted eighth note.',
    wrongReasons: [
      'An undotted eighth note supplies only two sixteenths, leaving the measure one sixteenth short.',
      'A quarter note supplies four sixteenths, overflowing the four-beat measure by one sixteenth.',
      'A double-dotted eighth note supplies 3.5 sixteenths, adding an unwanted thirty-second note.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How many thirty-second notes equal the exact combined duration of one dotted quarter note tied to one sixteenth note?',
    answer: '14 thirty-second notes',
    distractors: ['12 thirty-second notes', '16 thirty-second notes', '10 thirty-second notes'],
    rationale: 'A dotted quarter note equals 6 sixteenths = 12 thirty-seconds; adding one tied sixteenth note (2 thirty-seconds) yields exactly 14 thirty-second notes.',
    wrongReasons: [
      'Twelve thirty-second notes accounts for the dotted quarter alone while omitting the tied sixteenth.',
      'Sixteen thirty-second notes equals a full half note, exceeding the combined duration by one sixteenth.',
      'Ten thirty-second notes equals a quarter note tied to a sixteenth, omitting the augmentation dot.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In simple quadruple meter (4/4), what total beat span is occupied by one standard quarter-note triplet (three triplet quarter notes)?',
    answer: '2 quarter-note beats',
    distractors: ['1 quarter-note beat', '3 quarter-note beats', '1.5 quarter-note beats'],
    rationale: 'A triplet fits three equal note values into the regular rhythmic time normally occupied by two of that same note value, so three triplet quarter notes span exactly 2 beats (one half note).',
    wrongReasons: [
      'One quarter-note beat accommodates an eighth-note triplet rather than a quarter-note triplet.',
      'Three quarter-note beats is the span of three ordinary untupleted quarter notes without compression.',
      'One and a half beats equals a dotted quarter note, matching neither standard duple nor triple tuplets.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In compound duple meter (6/8), a composer writes a duplet (two equal eighth notes bracketed with a "2") occupying Beat 1. What duration does that entire duplet span?',
    answer: 'One dotted quarter note (three regular eighths)',
    distractors: ['One regular quarter note (two regular eighths)', 'One dotted half note (six regular eighths)', 'One regular eighth note (two sixteenths)'],
    rationale: 'In compound meter, a duplet borrows simple division by placing two equal notes in the time of three of the same value, so an eighth-note duplet fills one full dotted-quarter beat.',
    wrongReasons: [
      'Two regular eighth notes already occupy a regular quarter note without requiring a duplet bracket.',
      'A dotted half note spans an entire 6/8 measure rather than just Beat 1.',
      'A single regular eighth note represents only one-third of a compound dotted-quarter beat.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does a tie differ functionally from a slur when connecting two noteheads in staff notation?',
    answer: 'A tie joins identical pitches into one sustained duration; a slur marks legato phrasing across different pitches',
    distractors: [
      'A tie always crosses a barline only; a slur never crosses a barline',
      'A tie connects different pitches into a glide; a slur combines identical pitches into one value',
      'A tie shortens the second note slightly; a slur adds an accent on each connected pitch',
    ],
    rationale: 'A tie connects two adjacent notes of the exact same pitch so the second note is held without re-articulation, whereas a slur indicates smooth legato articulation across distinct pitches.',
    wrongReasons: [
      'Both ties and slurs are freely permitted either inside a single measure or across barlines.',
      'This statement swaps the true notational definitions of ties and slurs.',
      'Ties preserve exact summed durations without shortening, and slurs specify smooth connection rather than accents.',
    ],
  },

  // Topic 1.3 (5 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which pair of pitches is separated by a chromatic half step (augmented unison) rather than a diatonic half step?',
    answer: 'Eb4 to E-natural4',
    distractors: ['E4 to F4', 'B4 to C5', 'F#4 to G4'],
    rationale: 'Eb4 to E-natural4 moves by one semitone while preserving the exact same letter name E, defining a chromatic half step (A1), whereas all other choices span adjacent letters.',
    wrongReasons: [
      'E4 to F4 spans two adjacent letter names, making it a diatonic half step (minor second).',
      'B4 to C5 uses adjacent letters B and C, classifying cleanly as a diatonic half step.',
      'F#4 to G4 moves from letter F to letter G across one semitone, forming a diatonic half step.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which pitch lies exactly one diatonic whole step (major second) above E#4?',
    answer: 'F##4',
    distractors: ['G4', 'F#4', 'Gb4'],
    rationale: 'A diatonic whole step above letter E MUST use letter F and span two semitones; since E#4 sounds enharmonically as F4, two semitones above it spelled on F is F-double-sharp (F##4).',
    wrongReasons: [
      'G4 sounds enharmonically identical to F##4, but E# to G spans a diminished third rather than a whole step.',
      'F#4 sits only one semitone above E#4, forming a diatonic half step rather than a whole step.',
      'Gb4 spans only one semitone from E#4 and spells a doubly diminished third.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which pitch lies exactly one diatonic half step (minor second) below Cb4?',
    answer: 'Bbb3',
    distractors: ['A3', 'Bb3', 'Cbb4'],
    rationale: 'A diatonic half step below letter C must be spelled on adjacent letter B; since Cb4 equals MIDI 59 (B3), one semitone lower spelled as B is B-double-flat (Bbb3 = A3).',
    wrongReasons: [
      'A3 is enharmonically identical to Bbb3, but A3 to Cb4 skips letter B and forms a doubly diminished third.',
      'Bb3 lies one full whole step below Cb4 rather than a single half step.',
      'Cbb4 keeps the same letter C, creating a chromatic half step rather than a diatonic half step.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In any standard major scale, between which two pairs of adjacent scale degrees do the only diatonic half steps occur?',
    answer: 'Between 3-4 and 7-8',
    distractors: ['Between 2-3 and 5-6', 'Between 2-3 and 6-7', 'Between 4-5 and 7-8'],
    rationale: 'The major scale formula W-W-H-W-W-W-H places its two diatonic half steps exclusively between mediant-subdominant (3-4) and leading tone-tonic (7-8).',
    wrongReasons: [
      'Half steps at 2-3 and 5-6 belong to the natural minor (Aeolian) scale rather than major.',
      'Half steps at 2-3 and 6-7 match the Dorian church mode rather than the major scale.',
      'Placing half steps at 4-5 and 7-8 corresponds to the Lydian mode with a raised fourth degree.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How many consecutive half steps separate the starting pitch and ending pitch of one standard major tetrachord (W - W - H)?',
    answer: '5 semitones (perfect fourth)',
    distractors: ['4 semitones (major third)', '6 semitones (augmented fourth)', '7 semitones (perfect fifth)'],
    rationale: 'Summing two whole steps (2 + 2 semitones) plus one half step (1 semitone) equals 5 semitones, spanning an exact perfect fourth (e.g., C-D-E-F).',
    wrongReasons: [
      'Four semitones accounts for only two whole steps and omits the concluding half step of the tetrachord.',
      'Six semitones represents three whole steps (Lydian tetrachord) rather than a major W-W-H tetrachord.',
      'Seven semitones spans a perfect fifth across five scale degrees instead of a four-note tetrachord.',
    ],
  },

  // Topic 1.4 (5 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In the key of Ab major, what is the functional scale-degree name and pitch of scale degree 6?',
    answer: 'Submediant, F',
    distractors: ['Mediant, C', 'Subdominant, Db', 'Leading tone, G'],
    rationale: 'Counting six steps up Ab major (Ab-Bb-C-Db-Eb-F-G-Ab) lands on F, and scale degree 6 is universally named the submediant (sitting a third below tonic).',
    wrongReasons: [
      'C is scale degree 3 (mediant) in Ab major rather than scale degree 6.',
      'Db is scale degree 4 (subdominant) in Ab major rather than scale degree 6.',
      'G is scale degree 7 (leading tone) sitting one half step below tonic Ab.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'If the upper tetrachord of a major scale reads B - C# - D# - E, which major scale has this exact tetrachord as its LOWER tetrachord?',
    answer: 'B major (five sharps)',
    distractors: ['E major (four sharps)', 'A major (three sharps)', 'F# major (six sharps)'],
    rationale: 'On the Circle of Fifths, the upper tetrachord of any major scale (here E major: B-C#-D#-E) becomes the lower tetrachord of the major scale one fifth higher: B major (five sharps).',
    wrongReasons: [
      'E major uses B-C#-D#-E as its upper tetrachord rather than its lower tetrachord.',
      'A major starts on A-B-C#-D and contains D-natural rather than D#.',
      'F# major starts on F#-G#-A#-B and uses B-C#-D#-E as neither lower nor upper tetrachord.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In movable-do solfege in Eb major, which exact pitch corresponds to the syllable "fa" and which corresponds to "ti"?',
    answer: 'Ab = fa; D = ti',
    distractors: ['Bb = fa; D = ti', 'Ab = fa; Db = ti', 'G = fa; C = ti'],
    rationale: 'In Eb major (Eb-F-G-Ab-Bb-C-D-Eb), scale degree 4 ("fa") is Ab and scale degree 7 ("ti", the leading tone a half step below Eb) is D-natural.',
    wrongReasons: [
      'Bb is scale degree 5 ("sol") in Eb major rather than scale degree 4 ("fa").',
      'Db sits a whole step below Eb (subtonic "te") instead of the diatonic leading tone D-natural.',
      'G and C correspond to scale degrees 3 ("mi") and 6 ("la") in Eb major.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is scale degree 4 named the "subdominant" rather than simply "pre-dominant" in tonal scale-degree terminology?',
    answer: 'It lies a fifth BELOW tonic, mirroring the dominant a fifth above tonic',
    distractors: [
      'It always sits one semitone below the dominant pitch in every scale',
      'It is harmonically subordinate and can never support a major triad',
      'It functions exclusively inside minor keys as a modal neighbor degree',
    ],
    rationale: 'Scale degree 5 (dominant) sits a perfect fifth ABOVE tonic (C -> G), whereas scale degree 4 (subdominant) sits symmetrically a perfect fifth BELOW tonic (C -> F).',
    wrongReasons: [
      'Scale degree 4 sits a whole step (two semitones) below scale degree 5, not one semitone.',
      'In major keys, scale degree 4 supports a primary major triad (IV) central to tonal harmony.',
      'The subdominant is fundamental to both major and minor keys across all tonal repertoire.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-4', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'Which major scale contains the pitch E# as its diatonic leading tone (scale degree 7)?',
    answer: 'F# major (six sharps)',
    distractors: ['C# major (seven sharps)', 'B major (five sharps)', 'F major (one flat)'],
    rationale: 'The leading tone sits one diatonic half step below tonic; one diatonic half step above E# is F#, identifying F# major (F#, C#, G#, D#, A#, E#).',
    wrongReasons: [
      'In C# major, E# is scale degree 3 (mediant), while the leading tone is B#.',
      'B major has only five sharps (F#, C#, G#, D#, A#) and contains E-natural rather than E#.',
      'F major uses E-natural as its leading tone and has one flat (Bb).',
    ],
  },

  // Topic 1.5 (5 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A major key signature displays five flats (Bb, Eb, Ab, Db, Gb). Which major key does it represent?',
    answer: 'Db major',
    distractors: ['Gb major', 'Ab major', 'Bb major'],
    rationale: 'For flat major key signatures with two or more flats, the second-to-last flat names the tonic directly; in Bb-Eb-Ab-Db-Gb, the penultimate flat is Db major.',
    wrongReasons: [
      'Gb major requires six flats (adding Cb) so Gb becomes the second-to-last flat.',
      'Ab major has four flats (Bb, Eb, Ab, Db), stopping one flat earlier.',
      'Bb major has only two flats (Bb and Eb).',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which major key is represented by a key signature of four sharps (F#, C#, G#, D#)?',
    answer: 'E major',
    distractors: ['A major', 'B major', 'D major'],
    rationale: 'In sharp major key signatures, the final sharp is always the leading tone (scale degree 7); one diatonic half step above D# is tonic E major.',
    wrongReasons: [
      'A major contains only three sharps (F#, C#, G#), omitting D#.',
      'B major contains five sharps, adding A# beyond the four-sharp signature.',
      'D major contains only two sharps (F# and C#).',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In standard notation, what is the exact order of the first six flats in the key signature of Gb major?',
    answer: 'Bb, Eb, Ab, Db, Gb, Cb',
    distractors: ['Bb, Eb, Ab, Db, Cb, Gb', 'Fb, Cb, Gb, Db, Ab, Eb', 'Bb, Eb, Db, Ab, Gb, Cb'],
    rationale: 'Flats always appear in descending-fifths order B-E-A-D-G-C-F; therefore the six flats of Gb major are written Bb, Eb, Ab, Db, Gb, Cb.',
    wrongReasons: [
      'Swapping Gb and Cb violates the fixed descending-fifths flat sequence B-E-A-D-G-C-F.',
      'Starting on Fb reverses the flat sequence into sharp-order letters rather than flat order.',
      'Placing Db before Ab breaks the circle-of-fourths pattern from Eb to Ab to Db.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which pair of major keys forms an enharmonic pair on the Circle of Fifths whose total sharp count plus flat count equals 12?',
    answer: 'B major (5 sharps) and Cb major (7 flats)',
    distractors: ['E major (4 sharps) and Fb major (8 flats)', 'D major (2 sharps) and Db major (5 flats)', 'A major (3 sharps) and Ab major (4 flats)'],
    rationale: 'The three standard enharmonic major key pairs sum to 12 accidentals: B/Cb (5# + 7b), F#/Gb (6# + 6b), and C#/Db (7# + 5b).',
    wrongReasons: [
      'Fb major is a theoretical key requiring a double flat (Bbb) and is not one of the standard 15 major signatures.',
      'D major and Db major are a half step apart rather than enharmonically equivalent.',
      'A major and Ab major differ by a semitone and sum to only 7 accidentals.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Moving three steps counterclockwise (by descending fifths) from A major (3 sharps) on the Circle of Fifths reaches which major key?',
    answer: 'C major (0 flats)',
    distractors: ['F major (1 flat)', 'G major (1 sharp)', 'F# major (6 sharps)'],
    rationale: 'Each counterclockwise step removes one sharp: A major (3#) -> D major (2#) -> G major (1#) -> C major (0 accidentals).',
    wrongReasons: [
      'F major lies four steps counterclockwise from A major (removing three sharps and adding one flat).',
      'G major lies only two steps counterclockwise from A major.',
      'F# major lies three steps CLOCKWISE from A major, adding sharps instead of removing them.',
    ],
  },

  // Topic 1.6 (5 items)
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the beat unit and meter classification of the time signature 12/8?',
    answer: 'Dotted quarter note; compound quadruple',
    distractors: ['Eighth note; simple quadruple', 'Dotted half note; compound duple', 'Quarter note; simple triple'],
    rationale: 'Top numeral 12 denotes compound quadruple meter (12 / 3 = 4 beats per measure), and each beat groups three eighth notes into one dotted quarter note.',
    wrongReasons: [
      'The eighth note is the beat SUBDIVISION in 12/8, not the primary beat unit.',
      'A dotted half note beat belongs to 6/4 (compound duple), not 12/8.',
      'Quarter-note beats in simple triple describe 3/4 meter rather than 12/8.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which time signature is classified as compound duple with a dotted half note receiving one full beat?',
    answer: '6/4',
    distractors: ['6/8', '3/2', '9/4'],
    rationale: 'In 6/4, top numeral 6 yields 6 / 3 = 2 compound beats (duple), and bottom numeral 4 means three quarter notes form each beat, equaling one dotted half note.',
    wrongReasons: [
      '6/8 is compound duple, but its beat unit is a dotted quarter note (three eighths) rather than a dotted half.',
      '3/2 is simple triple meter with three half-note beats dividing by two.',
      '9/4 is compound triple meter with three dotted-half beats per measure.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A Baroque dance written in 3/4 time momentarily groups two measures of six quarter notes into three large half-note pulses (2 + 2 + 2 across the barline) approaching the cadence. What rhythmic device is this?',
    answer: 'Hemiola',
    distractors: ['Ostinato', 'Augmentation', 'Anacrusis'],
    rationale: 'Hemiola creates a temporary 3:2 metric cross-rhythm, famously regrouping two bars of 3/4 (3+3) into three broad two-beat groups (2+2+2) right before a Baroque cadence.',
    wrongReasons: [
      'An ostinato is a persistently repeated melodic or rhythmic pattern across many measures.',
      'Augmentation proportionally lengthens all note values of a specific melodic motive.',
      'An anacrusis is an unaccented pickup note or group of notes preceding the first downbeat.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In an asymmetrical 7/8 measure grouped 2 + 2 + 3, how do the three primary beats compare in length?',
    answer: 'Two simple quarter-note beats followed by one compound dotted-quarter beat',
    distractors: [
      'Three equal dotted-quarter beats divided into triplets',
      'Two compound dotted-quarter beats followed by one eighth-note beat',
      'Seven equal accented beats of identical metric weight',
    ],
    rationale: 'An asymmetrical (irregular) 7/8 measure grouped 2 + 2 + 3 pairs two short beats (each two eighths = quarter note) with one long beat (three eighths = dotted quarter note).',
    wrongReasons: [
      'Three equal dotted-quarter beats require 9/8 meter (nine eighths), not 7/8.',
      'Two dotted-quarter beats plus one eighth yields a 3 + 3 + 1 grouping rather than 2 + 2 + 3.',
      '7/8 organizes its seven subdivisions into three unequal macro-beats rather than seven equal accents.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In standard Italian score markings, which dynamic and tempo pair directs the performer to play suddenly loud on a single note while gradually slowing down?',
    answer: 'Sforzando (sfz) and ritardando (rit.)',
    distractors: ['Morendo and accelerando', 'Pianissimo (pp) and stringendo', 'Mezzo-forte (mf) and a tempo'],
    rationale: 'Sforzando (sfz) marks a sudden sharp accent on an individual note or chord, while ritardando (rit.) instructs a gradual deceleration of tempo.',
    wrongReasons: [
      'Morendo means dying away in volume and tempo, while accelerando means speeding up.',
      'Pianissimo means very soft and stringendo calls for pressing forward faster in tempo.',
      'Mezzo-forte is moderately loud throughout, and a tempo restores the original steady speed.',
    ],
  },

  // ===================== UNIT 2: MUSIC FUNDAMENTALS II (35 items: 2.1-2.8) =====================
  // Topic 2.1 (5 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which exact pitch sequence spells the F harmonic minor scale from tonic to tonic?',
    answer: 'F - G - Ab - Bb - C - Db - E-natural - F',
    distractors: [
      'F - G - Ab - Bb - C - Db - Eb - F',
      'F - G - Ab - Bb - C - D-natural - E-natural - F',
      'F - Gb - Ab - Bb - C - Db - E-natural - F',
    ],
    rationale: 'F natural minor carries four flats (Bb, Eb, Ab, Db); harmonic minor raises scale degree 7 (Eb -> E-natural) while keeping scale degree 6 lowered (Db).',
    wrongReasons: [
      'Leaving Eb unchanged spells F natural minor without the raised harmonic leading tone.',
      'Raising both D-natural and E-natural produces ascending F melodic minor rather than harmonic minor.',
      'Adding Gb lowers scale degree 2, turning the lower tetrachord Phrygian instead of minor.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the key of G# harmonic minor (five sharps), which accidental must be added to spell scale degree 7 correctly?',
    answer: 'F-double-sharp (F##)',
    distractors: ['F# (from key signature)', 'G-natural', 'E#'],
    rationale: 'G# natural minor already has F# in its five-sharp signature; raising scale degree 7 by a chromatic half step turns F# into F-double-sharp (never enharmonic G-natural).',
    wrongReasons: [
      'F# is the lowered subtonic (scale degree 7 of natural minor) rather than the raised leading tone.',
      'G-natural duplicates the tonic letter G and skips letter F, breaking diatonic scale spelling.',
      'E# is the raised sixth scale degree used in ascending G# melodic minor, not scale degree 7.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why does the ascending melodic minor scale raise scale degree 6 alongside raised scale degree 7?',
    answer: 'To eliminate the awkward augmented second between b6 and #7',
    distractors: [
      'To convert the minor third into a bright major third above tonic',
      'To preserve the subtonic whole step below tonic during upward motion',
      'To create two symmetric whole-tone tetrachords across the octave',
    ],
    rationale: 'Raising scale degree 7 alone in harmonic minor opens a three-semitone augmented second between b6 and #7; raising 6 as well restores smooth whole-step and half-step voice leading.',
    wrongReasons: [
      'Melodic minor retains lowered scale degree 3 (minor third) to preserve its minor mode identity.',
      'Raising scale degree 7 creates a half-step leading tone rather than preserving a whole-step subtonic.',
      'Ascending melodic minor still retains half steps at 2-3 and 7-8 rather than forming a whole-tone scale.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which pitches form the upper tetrachord of C melodic minor while DESCENDING from C5 down to G4?',
    answer: 'C5 - Bb4 - Ab4 - G4',
    distractors: ['C5 - B-natural4 - A-natural4 - G4', 'C5 - B-natural4 - Ab4 - G4', 'C5 - Bb4 - A-natural4 - G4'],
    rationale: 'Standard classical melodic minor reverts to natural minor when descending, lowering both scale degrees 7 and 6 back to key-signature Bb4 and Ab4.',
    wrongReasons: [
      'B-natural and A-natural belong strictly to the ASCENDING form of C melodic minor.',
      'B-natural paired with Ab forms the C harmonic minor upper tetrachord with an augmented second.',
      'Bb paired with A-natural yields a C Dorian upper tetrachord rather than descending melodic minor.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In any harmonic minor scale, how many total half steps (minor seconds) occur between adjacent scale degrees?',
    answer: 'Three (2-3, 5-6, and 7-8)',
    distractors: ['Two (2-3 and 5-6 only)', 'Two (3-4 and 7-8 only)', 'Four (1-2, 2-3, 5-6, and 7-8)'],
    rationale: 'Harmonic minor has step pattern W-H-W-W-H-A2-H, placing three diatonic half steps at 2-3, 5-6, and 7-8 plus one augmented second at 6-7.',
    wrongReasons: [
      'Two half steps at 2-3 and 5-6 describe the natural minor scale before raising scale degree 7.',
      'Two half steps at 3-4 and 7-8 describe the major scale rather than harmonic minor.',
      'Harmonic minor has a whole step between scale degrees 1 and 2, not a half step.',
    ],
  },

  // Topic 2.2 (4 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which minor key is the relative minor of Db major (five flats)?',
    answer: 'Bb minor',
    distractors: ['Db minor', 'Eb minor', 'F minor'],
    rationale: 'The relative minor tonic sits a minor third (three semitones and three letters) below the major tonic; a minor third below Db is Bb minor (five flats).',
    wrongReasons: [
      'Db minor is the parallel minor of Db major (a theoretical 8-flat key), not its relative minor.',
      'Eb minor carries six flats and is the relative minor of Gb major.',
      'F minor carries four flats and is the relative minor of Ab major.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'What key signature belongs to F# minor?',
    answer: 'Three sharps (F#, C#, G#)',
    distractors: ['Six sharps (F#, C#, G#, D#, A#, E#)', 'Four sharps (F#, C#, G#, D#)', 'Two sharps (F#, C#)'],
    rationale: 'Stepping up a minor third from F# reaches relative major A major, which carries exactly three sharps: F#, C#, and G#.',
    wrongReasons: [
      'Six sharps belongs to parallel F# major (relative to D# minor), not F# minor.',
      'Four sharps belongs to E major and its relative C# minor.',
      'Two sharps belongs to D major and its relative B minor.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A score shows a key signature of three flats (Bb, Eb, Ab) and concludes with strong cadences featuring B-natural resolving to C. What key is the piece in?',
    answer: 'C minor',
    distractors: ['Eb major', 'G minor', 'F minor'],
    rationale: 'Three flats can signify either Eb major or its relative C minor; recurring raised leading tone B-natural resolving to C confirms C minor unmistakably.',
    wrongReasons: [
      'Eb major shares the three-flat signature but uses D-natural resolving to Eb as its leading tone.',
      'G minor carries two flats and uses F# resolving to G as its leading tone.',
      'F minor carries four flats and uses E-natural resolving to F as its leading tone.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which major key shares the exact key signature of C# minor?',
    answer: 'E major (four sharps)',
    distractors: ['C# major (seven sharps)', 'A major (three sharps)', 'B major (five sharps)'],
    rationale: 'Ascending a minor third (3 semitones) from C# reaches E, so C# minor and E major share the identical four-sharp key signature (F#, C#, G#, D#).',
    wrongReasons: [
      'C# major is the parallel major of C# minor and has seven sharps rather than four.',
      'A major has three sharps and is the relative major of F# minor.',
      'B major has five sharps and is the relative major of G# minor.',
    ],
  },

  // Topic 2.3 (4 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How do the key signatures of any major key and its parallel minor always compare?',
    answer: 'Parallel minor has three fewer sharps (or three more flats)',
    distractors: [
      'Parallel major and parallel minor share the exact same key signature',
      'Parallel minor has one fewer sharp (or one more flat)',
      'Parallel minor has three more sharps (or three fewer flats)',
    ],
    rationale: 'Converting major to parallel natural minor lowers scale degrees 3, 6, and 7 by one semitone each, shifting the key signature exactly three steps flatward on the Circle of Fifths.',
    wrongReasons: [
      'Sharing the identical key signature defines RELATIVE keys rather than parallel keys.',
      'Differing by one accidental defines a closely related dominant or subdominant key, not parallel minor.',
      'Shifting three steps sharpward moves from minor to parallel major, reversing the direction.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which set lists ALL FIVE closely related keys to F major (one flat)?',
    answer: 'd minor, C major, a minor, Bb major, g minor',
    distractors: [
      'f minor, C major, a minor, Bb major, Eb major',
      'd minor, G major, e minor, Bb major, g minor',
      'd minor, C major, G major, Bb major, Eb major',
    ],
    rationale: 'Closely related keys differ from F major (1b) by at most one accidental: 1b (d minor), 0 accidentals (C major, a minor), and 2b (Bb major, g minor).',
    wrongReasons: [
      'Parallel f minor (4b) and Eb major (3b) differ from F major by three and two accidentals respectively.',
      'G major and e minor carry 1 sharp — two accidentals away from F major.',
      'Both G major (1#) and Eb major (3b) lie two steps away on the Circle of Fifths.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How are the keys of E minor (1 sharp) and Bb major (2 flats) classified in terms of key relationship?',
    answer: 'Distantly related (three accidentals apart; tritone tonics)',
    distractors: [
      'Closely related (differing by one accidental)',
      'Relative keys (sharing the exact same pitch collection)',
      'Parallel keys (sharing the exact same tonic pitch)',
    ],
    rationale: 'E minor (1#) and Bb major (2b) are separated by three steps on the Circle of Fifths (1# -> 0 -> 1b -> 2b), exceeding the +/-1 accidental window and classifying them as distantly related.',
    wrongReasons: [
      'Closely related keys may differ by at most one accidental on the Circle of Fifths.',
      'Relative keys share identical key signatures; E minor pairs with G major, not Bb major.',
      'Parallel keys share the exact same tonic note, whereas E and Bb lie a tritone apart.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the key of A minor (0 accidentals), which major key serves as the closely related key built on scale degree 6 (VI)?',
    answer: 'F major (one flat)',
    distractors: ['F# major (six sharps)', 'E major (four sharps)', 'G major (one sharp)'],
    rationale: 'In A minor, the diatonic major triad on scale degree 6 is F major (1 flat), which differs from A minor (0 accidentals) by exactly one accidental and is closely related.',
    wrongReasons: [
      'F# major carries six sharps and is distantly related to A minor.',
      'E major carries four sharps (the closely related dominant key of A minor is minor E minor, 1#).',
      'G major (1#) is built on scale degree 7 (subtonic VII) of A minor, not scale degree 6.',
    ],
  },

  // Topic 2.4 (4 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which five-note collection spells the D major pentatonic scale?',
    answer: 'D - E - F# - A - B',
    distractors: ['D - F - G - A - C', 'D - E - F# - G# - A#', 'D - E - G - A - B'],
    rationale: 'A major pentatonic scale retains scale degrees 1, 2, 3, 5, and 6 of the major scale (omitting half-step tendency tones 4 and 7), giving D - E - F# - A - B.',
    wrongReasons: [
      'D - F - G - A - C uses scale degrees 1, b3, 4, 5, b7, spelling D MINOR pentatonic instead.',
      'D - E - F# - G# - A# stacks consecutive whole steps from a whole-tone scale rather than pentatonic.',
      'D - E - G - A - B omits scale degree 3 (F#) and includes scale degree 4 (G).',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why does a complete whole-tone scale (such as C - D - E - F# - G# - A# - C) sound harmonically ambiguous without a clear tonal center?',
    answer: 'All six adjacent steps are equal whole steps with no leading tone or perfect fifth',
    distractors: [
      'It contains twelve chromatic half steps that resolve symmetrically to every triad',
      'It uses only five pitches with alternating minor thirds and whole steps',
      'It contains two augmented seconds that pull simultaneously toward two tonics',
    ],
    rationale: 'Because the whole-tone scale divides the octave symmetrically into six identical whole steps, it lacks both semitone leading-tone pull and perfect-fifth dominant stability.',
    wrongReasons: [
      'Twelve equal semitones describe the chromatic scale rather than the six-note whole-tone scale.',
      'Five pitches with minor thirds and whole steps describe a pentatonic scale.',
      'Augmented seconds characterize harmonic minor or double-harmonic scales, not whole-tone scales.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which five-note pitch set spells the A minor pentatonic scale?',
    answer: 'A - C - D - E - G',
    distractors: ['A - B - C# - E - F#', 'A - B - C - E - F', 'A - C - D - Eb - E - G'],
    rationale: 'A minor pentatonic uses scale degrees 1, b3, 4, 5, and b7 of A natural minor (omitting 2 and b6 to eliminate all half steps): A - C - D - E - G.',
    wrongReasons: [
      'A - B - C# - E - F# spells A major pentatonic (1-2-3-5-6) rather than minor pentatonic.',
      'A - B - C - E - F retains both half-step pairs (B-C and E-F) instead of removing them.',
      'Adding Eb creates the six-note A blues scale rather than the five-note minor pentatonic.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In standard notation practice, how is an ascending chromatic passage conventionally spelled compared to a descending chromatic passage?',
    answer: 'Sharps (or naturals) ascending; flats (or naturals) descending',
    distractors: [
      'Flats exclusively ascending; sharps exclusively descending',
      'Double sharps on every odd pitch regardless of melodic direction',
      'Only natural-key white notes followed by enharmonic brackets',
    ],
    rationale: 'Using raised accidentals ascending (e.g., C-C#-D-D#-E) and lowered accidentals descending (E-Eb-D-Db-C) minimizes unnecessary natural signs and clarifies melodic voice-leading direction.',
    wrongReasons: [
      'Using flats ascending and sharps descending forces extra cautionary naturals on almost every step.',
      'Double sharps are avoided in standard chromatic scales unless strictly demanded by key context.',
      'Chromatic scales alternate diatonic and chromatic semitones across all 12 pitch classes.',
    ],
  },

  // Topic 2.5 (5 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Classify the ascending harmonic interval spanning D4 up to F#4 by exact size and quality.',
    answer: 'Major third (M3)',
    distractors: ['Minor third (m3)', 'Diminished fourth (d4)', 'Augmented second (A2)'],
    rationale: 'D4 to F#4 spans three inclusive letters (D-E-F = 3rd) and four semitones (MIDI 62 to 66), which is an exact major third (M3).',
    wrongReasons: [
      'A minor third above D4 spans only three semitones (D4 up to F-natural4).',
      'A diminished fourth above D4 spans four letters and four semitones (D4 up to Gb4).',
      'An augmented second above D4 spans two letters and three semitones (D4 up to E#4).',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Measured from bottom pitch F4 to top pitch B4, which interval name and quality result?',
    answer: 'Augmented fourth (A4)',
    distractors: ['Diminished fifth (d5)', 'Perfect fourth (P4)', 'Major fourth (M4)'],
    rationale: 'F-G-A-B spans four inclusive letter names (a 4th) and six semitones — one semitone wider than a perfect fourth (F-Bb = 5 semitones) — classifying it as an augmented fourth (A4).',
    wrongReasons: [
      'A diminished fifth also spans six semitones, but requires five letter names (such as F4 to Cb5 or B4 to F5).',
      'A perfect fourth above F4 spans five semitones and lands on Bb4.',
      'Fourths belong to the perfect interval family and are never classified as "major."',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A violin plays Eb4 followed upward by C5. How is this melodic interval labeled?',
    answer: 'Major sixth (M6)',
    distractors: ['Minor sixth (m6)', 'Augmented fifth (A5)', 'Diminished seventh (d7)'],
    rationale: 'E-F-G-A-B-C spans six inclusive letters and nine semitones (MIDI 63 to 72), matching scale degree 6 of Eb major: an exact major sixth (M6).',
    wrongReasons: [
      'A minor sixth above Eb4 spans eight semitones and lands on Cb5.',
      'An augmented fifth above Eb4 spans five letters and eight semitones (Eb4 to B-natural4).',
      'A diminished seventh above Eb4 spans seven letters and nine semitones (Eb4 to Dbb5).',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C minor or F major, what interval spans upward from lower note C4 to upper note Bb4?',
    answer: 'Minor seventh (m7)',
    distractors: ['Major seventh (M7)', 'Augmented sixth (A6)', 'Diminished seventh (d7)'],
    rationale: 'C-D-E-F-G-A-B spans seven letters and ten semitones (MIDI 60 to 70), one semitone smaller than C-B (M7 = 11 semitones), defining a minor seventh (m7).',
    wrongReasons: [
      'A major seventh above C4 spans eleven semitones and lands on B-natural4.',
      'An augmented sixth above C4 spans six letters and ten semitones (C4 to A#4).',
      'A diminished seventh above C4 spans nine semitones and lands on Bbb4.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-1', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'What is the exact compound interval name for C4 ascending to E5 (16 semitones)?',
    answer: 'Major tenth (M10)',
    distractors: ['Major ninth (M9)', 'Minor tenth (m10)', 'Major eleventh (M11)'],
    rationale: 'C4 to E5 spans an octave plus a major third (12 + 4 = 16 semitones; 7 + 3 = 10 inclusive letters), producing a major tenth (M10).',
    wrongReasons: [
      'A major ninth above C4 lands on D5 (14 semitones) rather than E5.',
      'A minor tenth above C4 spans 15 semitones and lands on Eb5.',
      'An eleventh above C4 lands on F5 (perfect eleventh = 17 semitones) and belongs to the perfect family.',
    ],
  },

  // Topic 2.6 (5 items)
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Applying the Rule of Nine, what interval results when a major third (M3) is inverted by moving its lower pitch up an octave?',
    answer: 'Minor sixth (m6)',
    distractors: ['Major sixth (M6)', 'Minor fifth (m5)', 'Augmented sixth (A6)'],
    rationale: 'Under octave inversion, numbers sum to 9 (9 - 3 = 6) and major swaps to minor, turning a major third (4 semitones) into a minor sixth (8 semitones).',
    wrongReasons: [
      'Major intervals always invert to minor intervals rather than preserving major quality.',
      'Subtracting 3 from 9 yields 6 rather than 5, and fifths are never minor.',
      'Augmented sixth inverts from a diminished third rather than a major third.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What interval is produced when a diminished fifth (d5, such as B4 to F5) is inverted?',
    answer: 'Augmented fourth (A4)',
    distractors: ['Diminished fourth (d4)', 'Perfect fourth (P4)', 'Augmented fifth (A5)'],
    rationale: 'By the Rule of Nine, 9 - 5 = 4 and diminished flips to augmented, so B4-F5 (d5, 6 semitones) inverts cleanly to F5-B5 (A4, 6 semitones).',
    wrongReasons: [
      'Diminished intervals always invert to augmented intervals, never remaining diminished.',
      'A perfect fourth inverts strictly from a perfect fifth (7 semitones), not a diminished fifth.',
      'Keeping the number 5 fails to subtract from 9 during octave inversion.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A compound interval is labeled a minor fourteenth (m14). To what simple interval does it reduce when collapsed within one octave?',
    answer: 'Minor seventh (m7)',
    distractors: ['Minor sixth (m6)', 'Major seventh (M7)', 'Minor second (m2)'],
    rationale: 'Reducing a compound interval subtracts 7 from its generic number while preserving quality: 14 - 7 = 7, giving a minor seventh (m7).',
    wrongReasons: [
      'Subtracting 8 instead of 7 mistakenly produces a sixth instead of the true seventh.',
      'Reducing a compound interval preserves its exact quality (minor stays minor).',
      'Minor second is the INVERSION of a minor seventh (9 - 7 = 2 -> M2), not its compound reduction.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is a perfect fourth (P4) treated as a consonance between upper voices (Soprano-Alto) yet as a dissonance when formed above the BASS voice in common-practice counterpoint?',
    answer: 'Because a fourth above the bass lacks root-fifth acoustic stability and pulls downward to a third',
    distractors: [
      'Because a perfect fourth contains six semitones only when played in the bass register',
      'Because bass instruments cannot tune perfect fourths accurately in equal temperament',
      'Because a perfect fourth inverts to a diminished fifth whenever placed above the bass',
    ],
    rationale: 'In tonal counterpoint, a 4th above the bass creates unstable 6/4 or 4-3 suspension tension demanding resolution to a 3rd, whereas a 4th between upper voices (such as G4-C5 above bass C3) is consonant.',
    wrongReasons: [
      'A perfect fourth always spans five semitones in every register, never six.',
      'Acoustic stability rules come from harmonic series and contrapuntal syntax, not tuning impossibility.',
      'A perfect fourth always inverts to a perfect fifth (9 - 4 = 5), never a diminished fifth.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'Which simple interval inverts into a diminished fourth (d4)?',
    answer: 'Augmented fifth (A5)',
    distractors: ['Diminished fifth (d5)', 'Perfect fifth (P5)', 'Augmented fourth (A4)'],
    rationale: 'Applying the Rule of Nine in reverse gives 9 - 4 = 5 and flips diminished to augmented, so an augmented fifth (8 semitones) inverts to a diminished fourth (4 semitones).',
    wrongReasons: [
      'A diminished fifth inverts to an augmented fourth rather than a diminished fourth.',
      'A perfect fifth inverts strictly to a perfect fourth.',
      'An augmented fourth inverts to a diminished fifth (4 + 5 = 9).',
    ],
  },

  // Topic 2.7 (4 items)
  {
    unit: 2, topicId: '2.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A French horn in F reads written G4 in a concert score. What concert pitch actually sounds?',
    answer: 'C4 (a perfect fifth lower)',
    distractors: ['D5 (a perfect fifth higher)', 'F4 (a major second lower)', 'Bb3 (a major sixth lower)'],
    rationale: 'Horn in F sounds a perfect fifth LOWER than written (written C5 sounds concert F4); therefore written G4 sounds a perfect fifth lower at concert C4.',
    wrongReasons: [
      'Transposing up a fifth applies when writing a horn part FROM concert pitch, not reading written pitch.',
      'Sounding a major second lower belongs to Bb instruments (clarinet/trumpet), not horn in F.',
      'Sounding a major sixth lower belongs to Eb alto saxophone rather than horn in F.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A concert-pitch melody sits in Eb major (three flats). What key signature must appear in the transposed part for a Bb trumpet?',
    answer: 'F major (one flat)',
    distractors: ['Db major (five flats)', 'Bb major (two flats)', 'Ab major (four flats)'],
    rationale: 'Because a Bb trumpet sounds a major second LOWER than written, its written part must be transposed a major second HIGHER: Eb major + M2 = F major (one flat).',
    wrongReasons: [
      'Db major transposes a major second lower, causing the trumpet to sound a major third too low.',
      'Bb major transposes up a fifth (correct for horn in F, not Bb trumpet).',
      'Ab major transposes up a fourth rather than up a major second.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A melody rises gradually by stepwise seconds to a single climactic high note in measure 6 and descends smoothly by steps to tonic. How are its motion and contour best described?',
    answer: 'Conjunct motion with an arch contour',
    distractors: [
      'Disjunct motion with a descending terraced contour',
      'Conjunct motion with a static monotone contour',
      'Disjunct motion with an inverted-arch contour',
    ],
    rationale: 'Predominantly stepwise motion (2nds) is termed conjunct, and rising smoothly to a single central peak before descending defines an arch contour.',
    wrongReasons: [
      'Disjunct motion is dominated by leaps wider than a second rather than smooth steps.',
      'A static monotone contour remains on one repeated pitch without rising to a climax.',
      'An inverted-arch contour dips to a lowest midpoint valley rather than rising to a peak.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'skill-2', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'An Eb alto saxophone sounds a major sixth lower than written. If the score requires concert pitch G4, what written pitch must the saxophonist read?',
    answer: 'E5',
    distractors: ['Bb3', 'A4', 'D5'],
    rationale: 'To compensate for sounding a major sixth lower, transpose the concert pitch UP a major sixth: G4 + M6 (9 semitones) = written E5.',
    wrongReasons: [
      'Bb3 transposes DOWN a major sixth, making the saxophone sound far too low.',
      'A4 transposes up only a major second, suitable for a Bb tenor sax or clarinet rather than Eb alto.',
      'D5 transposes up a perfect fifth, matching horn in F rather than Eb alto saxophone.',
    ],
  },

  // Topic 2.8 (4 items)
  {
    unit: 2, topicId: '2.8', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Forty orchestra strings perform the exact same folk melody simultaneously in octaves without any accompanying chords or countermelody. What musical texture is heard?',
    answer: 'Monophony',
    distractors: ['Homophony', 'Imitative polyphony', 'Heterophony'],
    rationale: 'Monophony consists of a single unaccompanied melodic line regardless of how many performers double it in unison or octaves.',
    wrongReasons: [
      'Homophony requires harmonic chordal accompaniment or distinct chord pitches beneath the melody.',
      'Imitative polyphony requires staggered independent melodic lines entering at different times.',
      'Heterophony requires performers to vary or ornament the shared melody differently at the same time.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A Classical piano sonata places a lyrical right-hand cantabile melody over a repeating left-hand broken-chord pattern (low-high-middle-high: C3-G3-E3-G3). What texture and accompaniment device are used?',
    answer: 'Melody-and-accompaniment homophony with Alberti bass',
    distractors: [
      'Non-imitative polyphony with walking bass',
      'Homorhythmic homophony with ostinato pedal',
      'Heterophony with basso continuo realization',
    ],
    rationale: 'One prominent melody supported by a broken-triad low-high-middle-high keyboard pattern defines melody-and-accompaniment homophony featuring classic Alberti bass.',
    wrongReasons: [
      'Polyphony requires rhythmically independent contrapuntal lines rather than a broken-chord background.',
      'Homorhythmic texture moves all voices simultaneously in identical rhythms like a hymn.',
      'Heterophony ornaments a single shared melody simultaneously rather than using chordal accompaniment.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an ensemble piece, a solo flute plays a plain folk tune while a solo violin simultaneously plays the exact same tune decorated with rapid turns, grace notes, and trills, with no chordal accompaniment. What texture is this?',
    answer: 'Heterophony',
    distractors: ['Imitative polyphony', 'Homorhythmic homophony', 'Strict monophony'],
    rationale: 'Heterophony arises when two or more voices perform simultaneous ornamented or slightly altered versions of the exact same underlying melody.',
    wrongReasons: [
      'Imitative polyphony staggers independent entries (as in a canon or fugue) rather than shadowing simultaneously.',
      'Homorhythmic homophony pairs distinct chord tones moving together in identical rhythmic alignment.',
      'Strict monophony forbids simultaneous divergent melodic ornamentations between performers.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Which orchestration family produces sound via a vibrating column of air excited by a double reed?',
    answer: 'Oboe, English horn, and bassoon',
    distractors: [
      'Clarinet, bass clarinet, and alto saxophone',
      'Flute, piccolo, and concert recorder',
      'French horn, trumpet, and bass trombone',
    ],
    rationale: 'The double-reed woodwind family (oboe, English horn, bassoon, contrabassoon) vibrates two bound cane blades together to produce a focused, nasal timbre.',
    wrongReasons: [
      'Clarinets and saxophones are single-reed woodwinds using one cane reed clamped to a mouthpiece.',
      'Flutes and recorders are edge-blown aerophones that use no cane reed at all.',
      'Horns, trumpets, and trombones are brass instruments excited by the player\'s vibrating lips.',
    ],
  },
];

module.exports = { MUSIC_THEORY_ITEMS_U1_U2 };

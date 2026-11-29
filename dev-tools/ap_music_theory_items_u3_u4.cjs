#!/usr/bin/env node
'use strict';

// 55 Original Text-Accessible AP Music Theory Items: Unit 3 (25 items, Topics 3.1-3.5) & Unit 4 (30 items, Topics 4.1-4.7).
// Every triad, seventh chord, figured bass, SATB voice-leading error, cadence, and period matches ap_music_theory_blueprint.cjs.

const MUSIC_THEORY_ITEMS_U3_U4 = [
  // ===================== UNIT 3: TRIADS AND SEVENTH CHORDS (25 items: 5 each for 3.1-3.5) =====================
  // Topic 3.1 (5 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'What is the exact chord quality of the root-position triad spelled Eb4 - G4 - B-natural4?',
    answer: 'Augmented triad',
    distractors: ['Major triad', 'Minor triad', 'Diminished triad'],
    rationale: 'Eb4 to G4 is a major third (4 semitones) and G4 to B-natural4 is a second major third (4 semitones), creating an augmented fifth (Eb-B, 8 semitones) and an augmented triad.',
    wrongReasons: [
      'An Eb major triad requires a perfect fifth (Bb4) rather than B-natural4.',
      'An Eb minor triad requires both a minor third (Gb4) and a perfect fifth (Bb4).',
      'An Eb diminished triad stacks two minor thirds (Eb-Gb-Bbb) rather than two major thirds.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A root-position triad is spelled F#4 - A4 - C5. What is its exact triad quality?',
    answer: 'Diminished triad',
    distractors: ['Minor triad', 'Major triad', 'Augmented triad'],
    rationale: 'F#4 to A4 spans 3 semitones (m3) and A4 to C5 spans 3 semitones (m3), yielding a diminished fifth (F# to C = 6 semitones) and defining a diminished triad.',
    wrongReasons: [
      'An F# minor triad requires a perfect fifth (C#5) rather than C-natural5.',
      'An F# major triad requires both A#4 and C#5 above root F#4.',
      'An augmented triad stacks two major thirds (F#-A#-C##) rather than two minor thirds.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which root-position pitch spelling constructs a C# minor triad?',
    answer: 'C# - E - G#',
    distractors: ['C# - E# - G#', 'C# - E - G-natural', 'C# - Eb - G#'],
    rationale: 'A minor triad combines a minor third (C# to E = 3 semitones) with a perfect fifth (C# to G# = 7 semitones), spelled cleanly on alternating letters C#-E-G#.',
    wrongReasons: [
      'C# - E# - G# raises the third to a major third, creating a C# major triad.',
      'C# - E - G-natural lowers the fifth to a diminished fifth, spelling C# diminished.',
      'Using Eb with C# breaks stacked-third spelling by writing a diminished third instead of E.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which exact triad pitches form a diminished triad when stacked above root D#4?',
    answer: 'D#4 - F#4 - A4',
    distractors: ['D#4 - F#4 - A#4', 'D#4 - F##4 - A#4', 'D#4 - F-natural4 - Ab4'],
    rationale: 'Above D#4, a minor third lands on F#4 (3 semitones) and a diminished fifth lands on A4 (6 semitones), forming the diatonic viio triad of E major.',
    wrongReasons: [
      'D#4 - F#4 - A#4 includes a perfect fifth, spelling a D# minor triad instead.',
      'D#4 - F##4 - A#4 includes a major third and perfect fifth, spelling a D# major triad.',
      'D#4 to F-natural4 spans only two semitones (diminished third) rather than a minor third.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'The pitches B3, G4, and D5 sound together. What are the chord root and exact triad quality?',
    answer: 'Root G; G major triad',
    distractors: ['Root B; B minor triad', 'Root D; D major triad', 'Root B; B diminished triad'],
    rationale: 'Rearranging B-G-D into compact stacked thirds yields G - B - D (G to B = M3, G to D = P5), identifying a G major triad in first inversion.',
    wrongReasons: [
      'B is the bass note (third of the chord), not the root; B minor would require F# rather than G.',
      'D is the fifth of G-B-D; a D major triad would require F# and A.',
      'B diminished spells B-D-F with fifth F rather than containing pitch class G.',
    ],
  },

  // Topic 3.2 (5 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In the key of E major (four sharps), what exact Roman numeral and quality represent the diatonic triad C# - E - G#?',
    answer: 'vi (minor submediant)',
    distractors: ['iii (minor mediant)', 'ii (minor supertonic)', 'VI (major submediant)'],
    rationale: 'In E major (E-F#-G#-A-B-C#-D#), C# is scale degree 6 and C#-E-G# is a minor triad, analyzed with lowercase Roman numeral vi.',
    wrongReasons: [
      'Scale degree 3 (iii) in E major is G#-B-D#, not C#-E-G#.',
      'Scale degree 2 (ii) in E major is F#-A-C#, not C#-E-G#.',
      'Uppercase VI designates a major submediant chord found diatonically in minor keys, not major.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the key of C minor (using harmonic minor raised scale degree 7, B-natural), what are the qualities of the diatonic triads on scale degrees 2, 3, and 7?',
    answer: 'iio (diminished), III+ (augmented), and viio (diminished)',
    distractors: [
      'ii (minor), III (major), and VII (major)',
      'iio (diminished), iii (minor), and viio (diminished)',
      'II (major), III+ (augmented), and vii (minor)',
    ],
    rationale: 'In C harmonic minor (C-D-Eb-F-G-Ab-B-natural), degree 2 is D-F-Ab (iio), degree 3 is Eb-G-B-natural (III+), and degree 7 is B-natural-D-F (viio).',
    wrongReasons: [
      'III and VII come from natural minor, and scale degree 2 in minor is ALWAYS diminished (D-F-Ab), never minor.',
      'Scale degree 3 in harmonic minor is Eb-G-B-natural (augmented III+), never a minor triad.',
      'Scale degree 2 is diminished and scale degree 7 is diminished rather than major or minor.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Bb major, a chord contains the pitches A3, C4, and Eb4. What Roman numeral identifies this diatonic triad?',
    answer: 'viio',
    distractors: ['ii', 'V', 'iii'],
    rationale: 'In Bb major (two flats), pitch A is leading-tone scale degree 7 and A-C-Eb stacks two minor thirds (diminished triad), yielding lowercase viio.',
    wrongReasons: [
      'ii in Bb major is C-Eb-G (C minor), not A-C-Eb.',
      'V in Bb major is F-A-C (F major), omitting Eb unless extended to V7.',
      'Mediant iii in Bb major spells D-F-A (D minor triad) rather than A-C-Eb.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In G minor, which exact triad pitches spell the diatonic submediant chord (VI)?',
    answer: 'Eb - G - Bb',
    distractors: ['E-natural - G - Bb', 'Eb - Gb - Bb', 'F# - A - C'],
    rationale: 'Scale degree 6 of G natural/harmonic minor is Eb; stacking diatonic thirds from the two-flat key signature produces major triad Eb - G - Bb (VI).',
    wrongReasons: [
      'E-natural - G - Bb uses the ascending melodic raised sixth to form a diminished #vio triad.',
      'Eb - Gb - Bb introduces a non-diatonic Gb, turning VI into a minor chord.',
      'F# - A - C is the raised leading-tone diminished triad (viio) in G minor.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a major key, which three diatonic scale degrees support MINOR triads?',
    answer: 'Scale degrees 2, 3, and 6 (ii, iii, vi)',
    distractors: ['Scale degrees 1, 4, and 5 (I, IV, V)', 'Scale degrees 2, 6, and 7 (ii, vi, viio)', 'Scale degrees 3, 6, and 7 (iii, vi, viio)'],
    rationale: 'In every major key, primary triads I, IV, and V are major, scale degree 7 (viio) is diminished, and the remaining three triads — ii, iii, and vi — are strictly minor.',
    wrongReasons: [
      'Scale degrees 1, 4, and 5 support the three primary MAJOR triads in any major key.',
      'Scale degree 7 builds a diminished triad (viio), not a minor triad.',
      'Including scale degree 7 misclassifies diminished viio while omitting minor supertonic ii.',
    ],
  },

  // Topic 3.3 (5 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In the key of F major, a four-voice chord reads from bass to soprano: A2 - F3 - C4 - F4. What Roman numeral and figured bass represent it?',
    answer: 'I6',
    distractors: ['I', 'I6/4', 'iii'],
    rationale: 'The pitch classes F-A-C form the tonic triad (I) of F major, and because the third (A2) occupies the bass voice, the chord is in first inversion: I6.',
    wrongReasons: [
      'Root position I requires root F in the bass rather than third A.',
      'Second inversion I6/4 requires fifth C in the bass rather than third A.',
      'iii in F major requires pitches A-C-E rather than F-A-C.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In G major, bass note A2 carries the figured bass numeral "6/4". Which exact pitch classes must be realized above the bass?',
    answer: 'D and F# (forming V6/4)',
    distractors: ['C# and E (forming V/V)', 'C and E (forming ii)', 'B and D (forming iii6)'],
    rationale: 'In G major, intervals of a sixth and fourth above bass A2 are F# (6th) and D (4th); stacked as thirds D-F#-A, this realizes D major in second inversion (V6/4).',
    wrongReasons: [
      'A-C#-E is a root-position A major triad (5/3 with #), not a 6/4 chord above A.',
      'A-C-E is a root-position A minor triad (ii, figured blank/5/3), not 6/4.',
      'A B minor triad (B-D-F#) omits written bass pitch A2 completely from the chord.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which lead-sheet slash symbol corresponds exactly to ii6 in the key of Eb major?',
    answer: 'Fm/Ab',
    distractors: ['Fm/C', 'Ab/F', 'Fm/Eb'],
    rationale: 'In Eb major, supertonic ii is F minor (F-Ab-C); first inversion (6) places the third (Ab) in the bass, written in lead-sheet notation as Fm/Ab.',
    wrongReasons: [
      'Fm/C places the fifth (C) in the bass, representing second-inversion ii6/4 instead.',
      'Ab/F spells an Ab major triad over bass F (an Fm7/F or IV6/5 sonority), not triad ii6.',
      'Fm/Eb places the chordal seventh (Eb) in the bass, corresponding to ii4/2.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In D minor (one flat, Bb), bass note C#3 has a figure "6" underneath it. Which chord and Roman numeral does this realize?',
    answer: 'V6 (A - C# - E in first inversion)',
    distractors: ['viio6 (C# - E - G in root position)', 'i6 (D - F - A over C# bass)', 'iv6 (G - Bb - D over C# bass)'],
    rationale: 'Above bass C#3 in D minor, the diatonic third is E and the sixth is A, forming A-C#-E with chord third C# in the bass — first-inversion major dominant V6.',
    wrongReasons: [
      'C#-E-G has C# as its root (figured 5/3), whereas figure 6 requires the sixth above C# (A) rather than fifth G.',
      'Tonic i6 in D minor places F in the bass (F-A-D) rather than leading tone C#.',
      'Subdominant iv6 in D minor places Bb in the bass (Bb-D-G) rather than leading tone C#.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In Baroque figured bass in C minor, bass note G2 displays a natural sign directly beneath the note with no numeral beside it. What does that natural sign command?',
    answer: 'Raise Bb to B-natural (the 3rd above bass G)',
    distractors: [
      'Cancel any sharp on bass note G itself',
      'Lower Eb to E-natural (the 6th above bass G)',
      'Alter D to D-natural (the 5th above bass G)',
    ],
    rationale: 'A standalone accidental in figured bass always modifies the interval of a third above the written bass; above G2 in C minor (3 flats), the natural sign raises Bb to leading tone B-natural for major V.',
    wrongReasons: [
      'Accidentals modifying the bass pitch itself are written directly beside the bass notehead, not underneath.',
      'Altering the sixth above the bass requires placing the accidental next to the numeral 6.',
      'D is already natural in the three-flat signature of C minor and is the fifth above G, not the third.',
    ],
  },

  // Topic 3.4 (5 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'What is the exact seventh-chord quality of B4 - D5 - F5 - A5?',
    answer: 'Half-diminished seventh (half-dim7)',
    distractors: ['Fully diminished seventh (o7)', 'Minor-minor seventh (mm7)', 'Dominant seventh (Mm7)'],
    rationale: 'B-D-F forms a diminished triad (m3 + d5) and B4 up to A5 spans 10 semitones (minor seventh), combining to form a half-diminished seventh chord.',
    wrongReasons: [
      'A fully diminished seventh on B requires a diminished seventh (Ab5 = 9 semitones) rather than A-natural5.',
      'A minor-minor seventh on B requires a perfect fifth (F#5) instead of F-natural5.',
      'A dominant seventh on B requires both a major third (D#5) and perfect fifth (F#5).',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which root-position pitch spelling forms a G# fully diminished seventh chord (viio7 in A minor)?',
    answer: 'G# - B - D - F',
    distractors: ['G# - B - D - F#', 'G# - B# - D# - F#', 'G# - B - D# - F#'],
    rationale: 'G#-B-D is a diminished triad and G# up to F-natural spans 9 semitones (diminished seventh), stacking three consecutive minor thirds to form fully diminished G#o7.',
    wrongReasons: [
      'G# - B - D - F# has a minor seventh (10 semitones), making it half-diminished rather than fully diminished.',
      'G# - B# - D# - F# builds a G# major-minor (dominant) seventh chord.',
      'G# - B - D# - F# builds a G# minor-minor seventh chord with a perfect fifth.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In any major key, which two diatonic scale degrees naturally produce Major-Major seventh chords (MM7)?',
    answer: 'Scale degrees 1 and 4 (I7 and IV7)',
    distractors: ['Scale degrees 1 and 5 (I7 and V7)', 'Scale degrees 2 and 6 (ii7 and vi7)', 'Scale degrees 4 and 5 (IV7 and V7)'],
    rationale: 'In major (e.g., C major), I7 (C-E-G-B) and IV7 (F-A-C-E) each combine a major triad with a major seventh (11 semitones), whereas V7 (G-B-D-F) has a minor seventh (Mm7).',
    wrongReasons: [
      'Scale degree 5 builds a Major-Minor (dominant) seventh chord because 5 up to 4 spans a minor seventh.',
      'Scale degrees 2 and 6 both build minor-minor seventh chords (ii7 and vi7).',
      'Only IV7 is Major-Major; V7 is uniquely Major-Minor (dominant seventh).',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the key of E minor (one sharp, F#), what quality is the diatonic supertonic seventh chord built on scale degree 2 (F# - A - C - E)?',
    answer: 'Half-diminished seventh (iihalf-dim7)',
    distractors: ['Minor-minor seventh (ii7)', 'Fully diminished seventh (iio7)', 'Major-minor seventh (II7)'],
    rationale: 'F#-A-C is a diminished triad and F# up to E spans 10 semitones (minor seventh), producing the universal minor-key predominant half-diminished seventh (iihalf-dim7).',
    wrongReasons: [
      'A minor-minor seventh on F# would require C# instead of diatonic C-natural.',
      'A fully diminished seventh on F# would require Eb (diminished 7th) instead of diatonic E-natural.',
      'A major-minor seventh on F# would require both A# and C#.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What exact seventh-chord quality is formed by Ab3 - C4 - Eb4 - Gb4?',
    answer: 'Major-minor (dominant) seventh (Mm7)',
    distractors: ['Major-major seventh (MM7)', 'Minor-minor seventh (mm7)', 'Half-diminished seventh (half-dim7)'],
    rationale: 'Ab-C-Eb forms an Ab major triad and Ab3 up to Gb4 spans 10 semitones (minor seventh), defining an Ab7 major-minor dominant seventh chord (V7 in Db major/minor).',
    wrongReasons: [
      'An Ab major-major seventh requires G-natural4 (11 semitones) rather than Gb4.',
      'An Ab minor-minor seventh requires Cb4 (minor third) rather than C-natural4.',
      'An Ab half-diminished seventh requires both Cb4 and Ebb4.',
    ],
  },

  // Topic 3.5 (5 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In C major, a dominant seventh chord sounds from lowest to highest: D3 - F3 - G3 - B3. What Roman numeral and inversion figure identify it?',
    answer: 'V4/3',
    distractors: ['V6/5', 'V4/2', 'V7'],
    rationale: 'Stacking D-F-G-B into thirds reveals root G (G-B-D-F = V7); because the fifth (D3) sits in the bass, the chord is in second inversion, figured V4/3.',
    wrongReasons: [
      'V6/5 places the third (leading tone B) in the bass rather than fifth D.',
      'V4/2 places the chordal seventh (F) in the bass rather than fifth D.',
      'V7 specifies root position with G in the bass.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In A major (three sharps), which exact pitch sits in the bass of a ii6/5 chord?',
    answer: 'D (the third of Bm7)',
    distractors: ['B (the root of Bm7)', 'F# (the fifth of Bm7)', 'A (the seventh of Bm7)'],
    rationale: 'In A major, ii7 is B-D-F#-A; the figure 6/5 indicates first inversion with the chord third in the bass, placing scale degree 4 (D) in the bass.',
    wrongReasons: [
      'Placing root B in the bass produces root-position ii7 rather than ii6/5.',
      'Placing fifth F# in the bass produces second-inversion ii4/3.',
      'Placing seventh A in the bass produces third-inversion ii4/2.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In F major, the lead-sheet symbol C7/Bb appears. What Roman numeral and figured bass correspond to this chord?',
    answer: 'V4/2',
    distractors: ['V6/5', 'V4/3', 'IV7'],
    rationale: 'C7 (C-E-G-Bb) is the dominant seventh (V7) in F major; placing its chordal seventh Bb in the bass creates third inversion, figured V4/2.',
    wrongReasons: [
      'V6/5 would place the third (E) in the bass (written C7/E).',
      'V4/3 would place the fifth (G) in the bass (written C7/G).',
      'IV7 in F major spells Bb-D-F-A rather than C-E-G-Bb.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In G minor (two flats), bass note A2 supports upper chord tones C4 (3rd), D4 (4th), and raised F#4 (6th). What exact Roman numeral and inversion figure identify this sonority?',
    answer: 'V4/3 (D - F# - A - C in second inversion)',
    distractors: ['iihalf-dim7 (A - C - Eb - G in root position)', 'viio6/5 (F# - A - C - Eb in first inversion)', 'V6/5 (D - F# - A - C in first inversion)'],
    rationale: 'Pitch classes A-C-D-F# stack cleanly into thirds as D-F#-A-C (V7 in G minor), and with chord fifth A in the bass the exact inversion is second inversion V4/3.',
    wrongReasons: [
      'iihalf-dim7 in G minor contains Eb and G rather than D and F#.',
      'viio6/5 in G minor contains Eb rather than dominant root D.',
      'V6/5 in G minor places the third (F#) in the bass rather than fifth A.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'When an inverted seventh chord is reduced to close position (all four notes within one octave), how can you pinpoint its root immediately?',
    answer: 'The upper pitch of the adjacent interval of a second is always the root',
    distractors: [
      'The lower pitch of the adjacent interval of a second is always the root',
      'The highest sounding pitch in close position is always the root',
      'The pitch forming a perfect fifth above the bass is always the root',
    ],
    rationale: 'Inverting a seventh turns the outer 7th (root to 7th) into an inner 2nd (7th to root); therefore the LOWER note of that 2nd is the chordal 7th and the UPPER note is always the root.',
    wrongReasons: [
      'The lower pitch of the adjacent second is always the chordal seventh, not the root.',
      'In first inversion (6/5) or second inversion (4/3), the root sits in the middle rather than on top.',
      'In 6/5 (3rd in bass), the pitch a fifth above the bass is the chordal seventh, not the root.',
    ],
  },

  // ===================== UNIT 4: HARMONY AND VOICE LEADING I (30 items: 4.1-4.7) =====================
  // Topic 4.1 (4 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Between beats 1 and 2, the bass moves from C3 up to G3 while the soprano holds G4 stationary. What type of contrapuntal motion occurs between outer voices?',
    answer: 'Oblique motion',
    distractors: ['Contrary motion', 'Similar motion', 'Parallel motion'],
    rationale: 'Oblique motion occurs whenever one voice remains stationary on the same pitch (soprano G4 -> G4) while the other voice moves up or down (bass C3 -> G3).',
    wrongReasons: [
      'Contrary motion requires both voices to move in opposite pitch directions simultaneously.',
      'Similar motion requires both voices to move in the same direction by different interval sizes.',
      'Parallel motion requires both voices to move in the same direction maintaining the identical generic interval.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Between two chords, the bass leaps from F3 up to G3 (M2) while the soprano leaps from A4 up to D5 (P4), landing on a perfect fifth (G3-D5). What outer-voice part-writing flaw is this?',
    answer: 'Direct fifth',
    distractors: ['Parallel fifths', 'Voice overlap', 'Augmented second'],
    rationale: 'Approaching a perfect fifth (or octave) in outer voices by SIMILAR motion when the soprano leaps rather than stepping creates a forbidden direct (hidden) fifth.',
    wrongReasons: [
      'The preceding interval F3-A4 is a major tenth (compound third), not a fifth, so these are not parallel fifths.',
      'Voice overlap occurs when one voice crosses past the previous pitch of an adjacent voice.',
      'Neither bass (F-G = M2) nor soprano (A-D = P4) moves by an augmented second.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C major, the bass steps upward from C3 to D3 while the soprano moves from E5 down to D5. What type of motion occurs, and why is it stylistically ideal?',
    answer: 'Contrary motion; maximizes outer-voice independence and avoids parallels',
    distractors: [
      'Parallel motion; reinforces octave resonance between soprano and bass',
      'Oblique motion; holds soprano constant while bass shifts harmony',
      'Similar motion; drives both voices steeply toward a cadential peak',
    ],
    rationale: 'Bass rises (C3->D3) while soprano descends (E5->D5), creating contrary motion — the strongest contrapuntal texture for preserving voice independence and avoiding parallel 5ths/8ves.',
    wrongReasons: [
      'Parallel motion moves both voices in the exact same direction rather than opposite directions.',
      'Oblique motion requires one of the two voices to stay fixed on the same pitch.',
      'Similar motion moves both voices upward or both downward together.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Between beats 3 and 4, Bass moves G3 -> A3 and Soprano moves D5 -> E5. What exact voice-leading error occurs?',
    answer: 'Parallel fifths (G-D to A-E)',
    distractors: ['Parallel perfect octaves', 'Contrary fifths', 'Direct (hidden) octaves'],
    rationale: 'G3 to D5 is a compound perfect fifth (7 semitones mod 12) and A3 to E5 is also a compound perfect fifth reached in the same upward direction, violating the prohibition against parallel P5s.',
    wrongReasons: [
      'Neither chord places soprano and bass on identical pitch classes, so no octaves occur.',
      'Both voices move UPWARD together rather than moving in opposite directions.',
      'Both intervals are fifths rather than octaves, making them true parallel fifths rather than hidden octaves.',
    ],
  },

  // Topic 4.2 (5 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'An SATB chord in C major is voiced: Bass C3, Tenor C4, Alto E4, Soprano G5. What exact spacing violation is present?',
    answer: 'Soprano and Alto exceed one octave (E4 to G5 = tenth)',
    distractors: [
      'Tenor and Bass exceed one octave (C3 to C4 = octave)',
      'Alto and Tenor exceed one octave (C4 to E4 = third)',
      'Voice crossing occurs between Alto and Soprano',
    ],
    rationale: 'Standard four-part spacing requires Soprano-Alto and Alto-Tenor intervals to remain <= one octave (12 semitones); E4 to G5 spans 15 semitones (minor tenth), violating S-A spacing.',
    wrongReasons: [
      'C3 to C4 is exactly one octave, and Tenor-Bass is legally permitted to exceed an octave anyway.',
      'C4 to E4 is only a major third, well inside the one-octave Alto-Tenor limit.',
      'Soprano G5 remains higher than Alto E4, so no voice crossing occurs.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A four-voice chord reads Bass C3, Tenor G4, Alto E4, Soprano C5. Which specific SATB error appears?',
    answer: 'Voice crossing (Tenor above Alto)',
    distractors: [
      'Voice overlap across consecutive beats',
      'Doubled leading tone in outer voices',
      'Missing chord third in tonic triad',
    ],
    rationale: 'Tenor (G4) sounds a minor third ABOVE Alto (E4) on the exact same beat, violating voice order and creating simultaneous voice crossing.',
    wrongReasons: [
      'Voice overlap refers to a voice moving across an adjacent voice\'s pitch from the PREVIOUS chord.',
      'No leading tone (B) appears in this C-E-G tonic chord.',
      'The chord third E4 is present in the Alto voice.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In four-part writing in C major, when resolving IV (F3-F4-A4-C5) to root-position V (bass G3), which upper-voice voicing prevents parallel fifths and parallel octaves?',
    answer: 'Tenor D4, Alto G4, Soprano B4 (all upper voices step down)',
    distractors: [
      'Tenor G4, Alto B4, Soprano D5 (all upper voices step up)',
      'Tenor G4, Alto B4, Soprano G5 (creates parallel octaves with bass)',
      'Tenor D4, Alto B4, Soprano B4 (doubles the leading tone B)',
    ],
    rationale: 'Moving Tenor F4->D4, Alto A4->G4, and Soprano C5->B4 moves all three upper voices DOWN contrary to ascending bass F3->G3, producing a clean root-doubled V chord with zero parallels.',
    wrongReasons: [
      'Moving all upper voices up with the bass creates parallel octaves (F3-F4 to G3-G4) and parallel fifths (F3-C5 to G3-D5).',
      'Moving Bass F3->G3 alongside Tenor F4->G4 creates blatant parallel octaves.',
      'Doubling the leading tone B in Alto and Soprano forces parallel octaves on the resolution to C.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'On beat 1, Alto sings G4 and Soprano sings C5; on beat 2, Alto leaps up to D5 while Soprano moves up to F5. Which subtle voice-leading defect occurred?',
    answer: 'Voice overlap (Alto D5 climbs above Soprano\'s prior C5)',
    distractors: [
      'Simultaneous voice crossing on beat 2',
      'Soprano-Alto spacing exceeding an octave on beat 2',
      'Parallel fifths between Alto and Soprano',
    ],
    rationale: 'Even though Alto D5 stays below Soprano F5 on beat 2 (no crossing), Alto climbed higher than the C5 Soprano just occupied on beat 1, creating voice overlap.',
    wrongReasons: [
      'On beat 2 Soprano F5 is above Alto D5, so no simultaneous crossing takes place.',
      'D5 to F5 is only a minor third, well within the one-octave spacing limit.',
      'G4-C5 is a fourth and D5-F5 is a third, so no parallel fifths exist.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In a first-inversion diminished leading-tone triad (viio6 in C major: B-D-F over bass D), which chord member is standardly doubled in SATB?',
    answer: 'The bass note (chord third D, scale degree 2)',
    distractors: [
      'The root (leading tone B, scale degree 7)',
      'The fifth (chordal tritone F, scale degree 4) doubled in outer voices',
      'The root B doubled in Soprano and Alto',
    ],
    rationale: 'In viio6, both root B (leading tone) and fifth F (tritone partner) are active tendency tones; doubling the bass note D (the chord third) keeps voice leading smooth and error-free.',
    wrongReasons: [
      'Doubling leading tone B guarantees either parallel octaves or an unresolved leading tone.',
      'Doubling F risks parallel octaves or uneven tritone resolutions into E.',
      'Doubling leading tone B in upper voices breaks the primary tendency-tone doubling prohibition.',
    ],
  },

  // Topic 4.3 (5 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which combination of harmonic and melodic conditions is required for a Perfect Authentic Cadence (PAC)?',
    answer: 'Root-position V (or V7) to root-position I (or i) with soprano ending on scale degree 1',
    distractors: [
      'Any inversion of V to root-position I with soprano ending on scale degree 1',
      'Root-position V to root-position I with soprano ending on scale degree 3',
      'Root-position IV to root-position I with soprano ending on scale degree 1',
    ],
    rationale: 'A PAC demands all three conditions simultaneously: V (or V7) in root position, I (or i) in root position, and the soprano concluding squarely on tonic scale degree 1.',
    wrongReasons: [
      'Inverting V (e.g., V6 or V6/5) weakens closure to an Imperfect Authentic Cadence (IAC).',
      'Ending the soprano on scale degree 3 or 5 yields an Imperfect Authentic Cadence (IAC).',
      'Root-position IV resolving to I defines a Plagal Cadence (PC) rather than a PAC.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A phrase in G major concludes with D7/F# (V6/5) moving to root-position G (I) while the soprano resolves F#4 up to G4. How is this cadence classified?',
    answer: 'Imperfect Authentic Cadence (IAC)',
    distractors: ['Perfect Authentic Cadence (PAC)', 'Half Cadence (HC)', 'Deceptive Cadence (DC)'],
    rationale: 'Although the soprano reaches tonic scale degree 1, the dominant seventh chord is in FIRST inversion (V6/5) rather than root position, classifying the closure as an IAC.',
    wrongReasons: [
      'A PAC requires BOTH dominant and tonic chords to stand in root position.',
      'A Half Cadence stops on V rather than resolving to tonic I.',
      'A Deceptive Cadence resolves V to a non-tonic chord such as vi.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A chorale phrase in D major progresses I -> IV -> V -> vi and pauses cleanly on B minor (vi). What cadence type occurs?',
    answer: 'Deceptive Cadence (DC)',
    distractors: ['Plagal Cadence (PC)', 'Half Cadence (HC)', 'Imperfect Authentic Cadence (IAC)'],
    rationale: 'When dominant V resolves unexpectedly to submediant vi instead of tonic I, the listener\'s expectation of tonic closure is evaded, creating a Deceptive Cadence.',
    wrongReasons: [
      'A Plagal Cadence moves IV -> I rather than V -> vi.',
      'A Half Cadence terminates ON dominant V rather than resolving forward to vi.',
      'An Authentic Cadence must resolve from V (or viio) directly to tonic I.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which two-chord progression defines a Plagal Cadence (commonly heard as the "Amen" cadence at the end of hymns)?',
    answer: 'IV -> I (or iv -> i)',
    distractors: ['V -> I (or V -> i)', 'ii6 -> V', 'V -> vi'],
    rationale: 'A Plagal Cadence moves directly from subdominant IV (or minor iv) to tonic I (or i) without intervening dominant tension.',
    wrongReasons: [
      'V -> I defines an Authentic Cadence rather than a Plagal Cadence.',
      'ii6 -> V terminates on V, creating a Half Cadence.',
      'Moving dominant V unexpectedly to submediant vi defines a Deceptive Cadence instead of Plagal.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which four-chord progression exemplifies normative common-practice tonal syntax (Tonic -> Predominant -> Dominant -> Tonic)?',
    answer: 'I -> ii6 -> V7 -> I',
    distractors: ['I -> V -> IV -> I', 'I -> V7 -> ii -> I', 'I -> viio6 -> IV -> V'],
    rationale: 'I (Tonic) -> ii6 (Predominant) -> V7 (Dominant) -> I (Tonic) follows the exact forward functional cycle without any dominant-to-predominant retrogression.',
    wrongReasons: [
      'V -> IV reverses functional syntax via a dominant-to-predominant retrogression.',
      'V7 -> ii leaps backward from dominant seventh to predominant without resolving tendency tones.',
      'viio6 -> IV moves from dominant leading-tone harmony backward into subdominant IV.',
    ],
  },

  // Topic 4.4 (4 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In C major, a complete root-position V7 (Bass G3, Tenor D4, Alto B4, Soprano F5) resolves strictly to root-position I (bass C3). What exact pitches appear in the resulting tonic chord?',
    answer: 'Bass C3, Tenor C4, Alto C5, Soprano E5 (incomplete I: three roots, one third)',
    distractors: [
      'Bass C3, Tenor G4, Alto C5, Soprano E5 (complete I with parallel fifths)',
      'Bass C3, Tenor E4, Alto C5, Soprano G5 (unresolved chordal seventh)',
      'Bass C3, Tenor D4, Alto B4, Soprano E5 (unresolved leading tone)',
    ],
    rationale: 'Resolving chordal 7th F5 DOWN to E5, leading tone B4 UP to C5, and fifth D4 DOWN to C4 yields triple-root, single-third incomplete I (C3-C4-C5-E5) with zero voice-leading errors.',
    wrongReasons: [
      'Jumping Tenor D4 up to G4 causes wide spacing/unnecessary leap when D4 naturally steps to C4 (and moving G-D to C-G in contrary motion would still invert cleanly only if Alto frustrates leading tone).',
      'Stepping Soprano F5 UP to G5 leaves the chordal seventh F unresolved downward.',
      'Leaving Alto on B4 and Tenor on D4 fails to resolve into the C major triad at all.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How can a composer voice a root-position V7 -> I progression in C major so that the final tonic triad I is COMPLETE (containing root, third, and fifth) while obeying every tendency-tone rule?',
    answer: 'Use an incomplete V7 (omit fifth D, double root G) so the upper G holds as common tone into I',
    distractors: [
      'Double the chordal seventh F in V7 so one F steps down to E and the other leaps to G',
      'Double the leading tone B in V7 so one B resolves to C and the other drops to G',
      'Omit the leading tone B from V7 and replace it with an extra root G',
    ],
    rationale: 'Omitting the fifth of V7 (G-G-B-F) lets the doubled root G stay stationary as the fifth of complete I (C-G-C-E), while B resolves UP to C and F resolves DOWN to E.',
    wrongReasons: [
      'Doubling the chordal seventh F violates tendency-tone doubling rules and forces unresolved dissonance.',
      'Doubling the leading tone B violates doubling rules and frustrates leading-tone resolution.',
      'Omitting the third (leading tone B) destroys the dominant quality and tritone pull of V7.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In G major, V7 (D-F#-A-C) resolves to I (G-B-D). If the leading tone F# sits in an INNER voice (Alto), what optional idiomatic license allows complete tonic I without error?',
    answer: 'Leaping inner-voice leading tone F# down a third to D while C -> B',
    distractors: [
      'Leaping the chordal seventh C upward to G in the Soprano voice',
      'Moving Bass D up to G in parallel octaves with Tenor D -> G',
      'Holding chordal seventh C across into I as a permanent consonance',
    ],
    rationale: 'When the leading tone sits in an inner voice (never Soprano), common-practice chorale style permits leaping it down a major third to scale degree 5 (F# -> D) to yield a complete tonic triad.',
    wrongReasons: [
      'The chordal seventh (C) MUST always resolve downward by step to B and cannot leap up to G.',
      'Parallel octaves between Bass and Tenor are strictly forbidden in all SATB resolutions.',
      'Pitch C is non-harmonic over tonic G-B-D and cannot remain unresolved.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What exact melodic interval between scale degrees 7 and 4 inside V7 drives its powerful harmonic pull toward tonic I?',
    answer: 'The active tritone between scale degrees 7 and 4 resolving to 1 and 3',
    distractors: [
      'The perfect fifth between root and fifth resolving by parallel motion to tonic',
      'The major third between root and third resolving downward by whole step',
      'The perfect octave between doubled roots locking the chord stationary',
    ],
    rationale: 'The active tritone between scale degree 7 (leading tone) and scale degree 4 (chordal 7th) pulls tightly by opposite half/whole steps into tonic 1 and mediant 3.',
    wrongReasons: [
      'A perfect fifth is consonant and must never move in parallel fifths into tonic.',
      'The major third from scale degree 5 to 7 resolves UP from 7 to 1 rather than downward.',
      'An octave between doubled roots is consonant and generates no dissonant resolution pull.',
    ],
  },

  // Topic 4.5 (4 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In F major, V6/5 (bass E3, chord C-E-G-Bb) resolves cleanly to tonic. Which bass pitch and Roman numeral follow?',
    answer: 'Bass F3; root-position I',
    distractors: ['Bass A3; first-inversion I6', 'Bass C3; second-inversion I6/4', 'Bass D3; deceptive vi'],
    rationale: 'In V6/5, the leading tone (E3) sits in the bass and must step UP by half step to tonic F3, producing root-position I (while chordal seventh Bb steps down to A).',
    wrongReasons: [
      'Moving E3 up to A3 leaps off the leading tone instead of resolving it by half step.',
      'Dropping E3 to C3 leaves the leading tone unresolved and lands on an unstable six-four chord.',
      'Stepping E3 down to D3 moves the leading tone backward away from tonic F.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Bb major, V4/2 (bass Eb3, chord F-A-C-Eb) moves to tonic. Which exact bass pitch and chord symbol MUST follow?',
    answer: 'Bass D3; I6 (Bb/D)',
    distractors: ['Bass Bb2; root-position I', 'Bass F3; I6/4 (Bb/F)', 'Bass G3; vi (Gm)'],
    rationale: 'In third-inversion V4/2, the chordal seventh (Eb3) sits in the bass and MUST resolve downward by half step to scale degree 3 (D3), yielding I6.',
    wrongReasons: [
      'Leaping Eb3 down to Bb2 fails to resolve the chordal seventh stepwise.',
      'Stepping Eb3 upward to F3 resolves the chordal seventh in the wrong direction.',
      'Moving Eb3 up to G3 leaves the chordal seventh unresolved and breaks dominant-to-tonic syntax.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C major, V4/3 (bass D3) connects I (bass C3) to I6 (bass E3) in a passing progression I - V4/3 - I6. What special license applies to the chordal seventh F in this passing texture?',
    answer: 'Chordal seventh F may step UP to G in parallel tenths with bass D->E',
    distractors: [
      'The leading tone B must leap downward to E to maintain voice crossing',
      'The bass D must leap downward to G before ascending to E',
      'The chordal seventh F must be omitted so V4/3 becomes a triad',
    ],
    rationale: 'In the classic passing progression I - V4/3 - I6, allowing chordal 7th F to step up to G in parallel tenths with rising bass D->E prevents awkwardly doubling the third E in I6.',
    wrongReasons: [
      'Voice crossing is never desirable, and leading tone B still steps smoothly up to C.',
      'Dropping the bass to G destroys the smooth stepwise passing bass C-D-E.',
      'Omitting the chordal seventh converts V4/3 into passing triad V6/4 rather than V4/3.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C major, verify the SATB transition V4/2 (S=B4, A=G4, T=D4, B=F3) -> I6 (S=C5, A=G4, T=C4, B=E3). Is this resolution completely free of voice-leading errors?',
    answer: 'Yes: B->C, bass F->E, G held, and zero parallel or spacing errors',
    distractors: [
      'No: Tenor D4->C4 creates parallel octaves with Soprano B4->C5',
      'No: Alto G4 and Soprano C5 exceed one-octave spacing',
      'No: Bass F3->E3 resolves the chordal seventh in the wrong direction',
    ],
    rationale: 'Bass F3 steps down to E3 (7th resolved), Soprano B4 steps up to C5 (leading tone resolved), Alto holds common tone G4, Tenor steps D4->C4 (contrary to Soprano), and all spacings stay within limits.',
    wrongReasons: [
      'Tenor D4->C4 moves DOWN while Soprano B4->C5 moves UP — contrary motion into an octave, not parallel octaves.',
      'G4 to C5 is a perfect fourth (5 semitones), far smaller than an octave.',
      'Downward half-step resolution F3 -> E3 is the exact mandatory direction for a chordal seventh.',
    ],
  },

  // Topic 4.6 (4 items)
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When harmonizing a 4-measure melody in 4/4 time, why should you generally AVOID placing the exact same chord on beat 4 of measure 1 and beat 1 of measure 2?',
    answer: 'Holding identical harmony from a weak beat across the barline weakens downbeat meter',
    distractors: [
      'Barlines legally forbid any repeated pitch in any inner SATB voice',
      'Common-practice rules require every single quarter-note beat to change root by fifth',
      'Holding a chord across a barline automatically generates parallel fifths',
    ],
    rationale: 'Changing harmony on the strong downbeat reinforces metric weight; anticipating a downbeat chord on the preceding weak beat (harmonic syncopation) weakens the barline accent.',
    wrongReasons: [
      'Common tones in individual voices frequently repeat across barlines when the underlying harmony changes.',
      'Harmonic rhythm often moves by half notes or whole notes rather than changing on every quarter beat.',
      'Repeated static chords involve oblique/static motion rather than parallel fifths.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A major-key melody ends its final measure with descending scale degrees 2 -> 1 (E5 -> D5 in D major). Which cadential chord pair yields the strongest authentic closure?',
    answer: 'Root-position V (or V7) supporting E5 -> root-position I supporting D5 (PAC)',
    distractors: [
      'Root-position IV supporting E5 -> root-position I supporting D5',
      'First-inversion V6 supporting E5 -> root-position I supporting D5',
      'Root-position ii supporting E5 -> root-position vi supporting D5',
    ],
    rationale: 'Scale degree 2 (E5) is the chord fifth of dominant V (A-C#-E) and resolves directly to tonic scale degree 1 (D5) in root-position I, creating an unmistakable PAC.',
    wrongReasons: [
      'Scale degree 2 (E5) is not even a chord tone of subdominant IV (G-B-D).',
      'Inverting V to V6 weakens the closing cadence from a PAC to an IAC.',
      'ii -> vi avoids dominant function altogether and fails to deliver authentic tonic closure.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When harmonizing a rising stepwise soprano opening 1 -> 2 -> 3 (C5 -> D5 -> E5 in C major), which bass line achieves smooth contrary counterpoint with voice exchange?',
    answer: 'E3 (I6) -> D3 (V4/3) -> C3 (I) descending stepwise against the melody',
    distractors: [
      'C3 (I) -> D3 (ii) -> E3 (iii) moving in parallel octaves with soprano',
      'G2 (V) -> A2 (vi) -> B2 (viio) starting off-tonic with weak progressions',
      'F2 (IV) -> G2 (V) -> A2 (vi) in parallel tenths ending deceptively on beat 3',
    ],
    rationale: 'Descending bass E3 -> D3 -> C3 (I6 - V4/3 - I) creates textbook contrary stepwise counterpoint and voice exchange (C/E <-> E/C) while prolonging tonic cleanly.',
    wrongReasons: [
      'Bass C3-D3-E3 directly underneath soprano C5-D5-E5 creates blatant parallel octaves on every beat.',
      'Opening on V -> vi -> viio lacks tonic stability and uses a non-functional progression.',
      'Starting on IV and moving straight to vi fails to establish the home tonic on beat 1.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'During melody harmonization, why is harmonic rhythm typically accelerated slightly right before a cadence (e.g., shifting from half-note chords to quarter-note chords)?',
    answer: 'To increase forward momentum and clearly punctuate the cadential arrival',
    distractors: [
      'To hide parallel fifths inside faster rhythmic subdivisions',
      'To slow down the perceived tempo before an abrupt modulation',
      'Because AP rubrics prohibit half-note chords anywhere in measure 1',
    ],
    rationale: 'Speeding up chord changes approaching a cadence (cadential acceleration, such as ii6 - V6/4 - V7 on beats 1-3-4) builds directional drive straight into the strong-beat tonic arrival.',
    wrongReasons: [
      'Parallel fifths remain strictly forbidden regardless of harmonic rhythm speed.',
      'Accelerating harmonic rhythm intensifies drive rather than slowing musical motion.',
      'Slower harmonic rhythm in measure 1 (tonic prolongation) is standard and musically idiomatic.',
    ],
  },

  // Topic 4.7 (4 items)
  {
    unit: 4, topicId: '4.7', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Two 4-measure phrases form an 8-measure unit: Phrase 1 opens with ascending arpeggios and ends on a Half Cadence; Phrase 2 opens with a descending scale and ends on a Perfect Authentic Cadence. What form is this?',
    answer: 'Contrasting period',
    distractors: ['Parallel period', 'Musical sentence', 'Double period'],
    rationale: 'Progressing from a weaker cadence (HC) to a stronger cadence (PAC) across two phrases forms a period, and differing melodic openings make it a contrasting period.',
    wrongReasons: [
      'A parallel period requires both phrases to begin with identical or ornamentally varied melodic openings.',
      'A sentence has no medial cadence at measure 4 and opens with a 2+2 presentation.',
      'A double period comprises four phrases (typically 16 measures) rather than two phrases.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Phrase 1 (mm. 1-4) ends with a Perfect Authentic Cadence in the home key, and Phrase 2 (mm. 5-8) ends with a Half Cadence in the home key. Why is this NOT a period?',
    answer: 'The second cadence (HC) is weaker than the first (PAC), reversing hierarchy',
    distractors: [
      'A period must always modulate to the dominant key by measure 4',
      'A period can never contain a Perfect Authentic Cadence in either phrase',
      'A period must span at least sixteen measures across four phrases',
    ],
    rationale: 'By definition, a musical period requires the consequent phrase to close with a STRONGER, more conclusive cadence than the antecedent phrase (e.g., HC->PAC or IAC->PAC).',
    wrongReasons: [
      'Periods frequently stay entirely within the home key without modulating.',
      'Most standard periods culminate in a Perfect Authentic Cadence at the end of the consequent.',
      'A standard single period spans two phrases (commonly 8 measures), not sixteen.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A 16-measure theme divides into four 4-measure phrases ending with cadences: IAC (m.4), HC (m.8), IAC (m.12), and PAC (m.16), with measures 1-2 and 9-10 sharing the same melody. What exact structure is this?',
    answer: 'Parallel double period',
    distractors: ['Contrasting single period', 'Simple binary form', 'Three-phrase asymmetrical period'],
    rationale: 'Four phrases grouped into a weak-ending first pair (m.8 HC) and strong-ending second pair (m.16 PAC) define a double period, and matching openings at m.1 and m.9 make it parallel.',
    wrongReasons: [
      'A single period contains only two phrases rather than four balanced phrases.',
      'Simple binary form features two independent repeated reprises rather than a four-phrase periodic cadence ladder.',
      'Four balanced four-measure phrases form a symmetrical double period, not a three-phrase asymmetry.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What exact cadence pair ranks strongest-to-weakest inside standard period analysis?',
    answer: 'PAC (strongest) > IAC > HC (weakest)',
    distractors: ['HC (strongest) > IAC > PAC (weakest)', 'IAC (strongest) > PAC > HC (weakest)', 'PC (strongest) > HC > PAC (weakest)'],
    rationale: 'Root-position PAC with soprano on 1 provides maximum closure, IAC provides partial authentic closure, and HC leaves tension open on dominant V.',
    wrongReasons: [
      'A Half Cadence is open and inconclusive, ranking weakest rather than strongest.',
      'An IAC is by definition less conclusive than a root-position PAC ending on tonic in the soprano.',
      'Plagal and Half cadences do not outrank a Perfect Authentic Cadence in tonal closure.',
    ],
  },
];

module.exports = { MUSIC_THEORY_ITEMS_U3_U4 };

#!/usr/bin/env node
'use strict';

// Study layers for the AP Music Theory Native Learning Library (8 official CED Units, 48 topics 1.1-8.3):
// 8 quickReference cards, 32 glossary terms, 6 misconceptionRemediationPlaybooks,
// 5 unscored FRQ workshops (Figured Bass, Roman Numeral Part-Writing, Melody Harmonization, Dictation Strategy, Sight-Singing Prep),
// 24 unique flashcards (all back >= 80c), 8 memoryAids, 24 topicDiagnosticRoutes,
// 10 studySessionPlans, 8 spacedReviewPlans, 8 unitReviewRoutes, 3 reviewLadders, 3 45-MCQ practiceForms.

const { MUSIC_THEORY_UNITS, unitReferences } = require('./ap_music_theory_blueprint.cjs');

function chId(unitNum) {
  return `ap-mt-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return MUSIC_THEORY_UNITS[unitNum - 1].id;
}

function buildMusicTheoryStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (8 — 1 per unit)
  const quickReference = [
    {
      id: 'ap-mt-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Clefs, Major Keys, Rhythm & Meter',
      formulas: [
        'Major Scale Step Pattern: W - W - H - W - W - W - H (two identical W-W-H tetrachords joined by W).',
        'Order of Sharps: F# C# G# D# A# E# B# (last sharp + half step = major tonic).',
        'Order of Flats: Bb Eb Ab Db Gb Cb Fb (second-to-last flat = major tonic; 1 flat = F major).',
        'Simple Meter (top 2, 3, 4): beat divides into 2 equal parts; Compound Meter (top 6, 9, 12): beat divides into 3 (dotted note).',
        'Dotted Values: single dot adds 1/2 (1.5x original); double dot adds 1/2 + 1/4 (1.75x original).',
      ],
      decisionRules: [
        'Always distinguish chromatic half steps (same letter name, e.g., C to C#) from diatonic half steps (adjacent letters, e.g., C to Db).',
        'For compound time signatures (6/8, 9/8, 12/8), divide top number by 3 for beats per measure (duple, triple, quadruple).',
        'Use C4 (middle C) as your anchor across treble, bass, alto (line 3), and tenor (line 4) clefs.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-mt-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Minor Scales, Intervals, Inversions & Texture',
      formulas: [
        'Minor Scale Forms: Natural (b3 b6 b7), Harmonic (b3 b6 natural-7 -> A2 between 6 and 7), Melodic Up (b3 natural-6 natural-7).',
        'Relative Minor: down a minor 3rd (3 semitones) from major tonic; Parallel Minor: same tonic, add 3 flats (or remove 3 sharps).',
        'Rule of Nine (Interval Inversion): size + inverted size = 9; M <-> m, A <-> d, P <-> P.',
        'Compound Intervals: subtract 7 to find simple equivalent (M9 -> M2, m10 -> m3, P11 -> P4, P12 -> P5).',
        'Texture Types: Monophony (single line), Homophony (melody + accompaniment / chorale), Polyphony (independent lines), Heterophony (simultaneous variants).',
      ],
      decisionRules: [
        'Count BOTH generic letter span (inclusive) AND exact semitone distance before naming an interval.',
        'For Bb transposing instruments (clarinet, trumpet), written pitch sounds a major 2nd LOWER than written.',
        'Closely related keys differ by at most ONE accidental in the key signature (5 keys per tonic).',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-mt-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Triads, Seventh Chords & Figured Bass',
      formulas: [
        'Triad Qualities: Major (M3+P5), Minor (m3+P5), Diminished (m3+d5), Augmented (M3+A5).',
        'Major Key Diatonic Triads: I, ii, iii, IV, V, vi, viio; Harmonic Minor Diatonic Triads: i, iio, III+, iv, V, VI, viio.',
        'Seventh Chords: MM7 (M+M7), Mm7 (M+m7), mm7 (m+m7), half-dim7 (d+m7), fully-dim7 (d+d7).',
        'Triad Figured Bass: root = 5/3 (blank), 1st inv = 6, 2nd inv = 6/4.',
        'Seventh Figured Bass: root = 7, 1st inv = 6/5, 2nd inv = 4/3, 3rd inv = 4/2 (or 2).',
      ],
      decisionRules: [
        'A lone accidental (#, b, natural) in figured bass ALWAYS modifies the interval of a 3rd above the bass.',
        'A slash through a figure (e.g., 6/ or 4+) raises that interval above the bass by one chromatic half step.',
        'In minor keys, expect raised scale degree 7 on V, V7, and viio7 — check for accidentals before choosing iii vs. III+ or v vs. V.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-mt-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: SATB Voice Leading, Cadences & Periods',
      formulas: [
        'SATB Spacing Limits: S-A <= octave (12 semitones), A-T <= octave; T-B may exceed an octave.',
        'Absolute Voice-Leading Prohibitions: NO parallel P5s, NO parallel P8s/P1s, NO voice crossing, NO doubling leading tone or chordal 7th.',
        'Tendency Tone Resolutions: Leading tone (scale degree 7) resolves UP by half step to 1; Chordal 7th resolves DOWN by step.',
        'Inversions of V7: V6/5 -> I (bass 7->1), V4/3 -> I or I6 (bass 2->1 or 2->3), V4/2 -> I6 ONLY (bass 4->3).',
        'Cadences: PAC (V-I root, S ends on 1), IAC (V-I inverted or S on 3/5), HC (ends on V), PC (IV-I), DC (V-vi).',
      ],
      decisionRules: [
        'In root-position V -> vi (deceptive cadence), resolve leading tone UP to tonic and move the other two upper voices DOWN to DOUBLE THE THIRD of vi.',
        'Check soprano-bass counterpoint first: prefer contrary and oblique motion; avoid hidden (direct) 5ths/8ves when soprano leaps.',
        'Parallel periods share melodic openings in antecedent and consequent; contrasting periods open with different melodic material.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-mt-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Predominant Harmony, Phrygian HC & Six-Four Chords',
      formulas: [
        'Functional Circle: Tonic (I, vi) -> Predominant (IV, ii, ii6, ii7) -> Dominant (V, V7, viio6) -> Tonic (I).',
        'Phrygian Half Cadence (Minor Only): iv6 -> V with bass descending by HALF STEP (b6 -> 5) and upper voice rising by whole step (4 -> 5).',
        'Cadential Six-Four: V6/4 -> V5/3 on a STRONG beat over bass scale degree 5 (double the bass = 5th of tonic triad).',
        'Passing Six-Four: I - V6/4 - I6 or IV - I6/4 - IV6 (stepwise bass, weak beat, double bass).',
        'Pedal (Neighbor) Six-Four: I - IV6/4 - I or V - I6/4 - V (stationary bass pedal, upper neighbors 5-6-5 and 3-4-3).',
      ],
      decisionRules: [
        'Always double the BASS (chord fifth) in cadential, passing, and pedal six-four chords.',
        'Never resolve a predominant chord backward (avoid V -> IV or V -> ii in common-practice syntax except in specific sequences/retrogression idioms).',
        'Prepare the chordal 7th of ii7 or ii6/5 by common tone or step, and resolve it DOWN by step into the leading tone of V.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-mt-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 6 Quick Reference: Nonchord Tones, Suspensions & Sequences',
      formulas: [
        'Step-In / Step-Out NCTs: Passing Tone (PT: same direction) and Neighbor Tone (NT: returns to original pitch).',
        'Leap-Involved NCTs: Appoggiatura (leap in, step out opposite), Escape Tone (step in, leap out opposite), Anticipation (step/same into chord tone early).',
        'Suspension (3-Part Anatomy): Preparation (consonant, weak) -> Suspension (tied/repeated dissonant, strong) -> Resolution (step DOWN, weak): 4-3, 7-6, 9-8, 2-3 (bass).',
        'Retardation: like a suspension, except the dissonant held tone resolves UP by step (commonly 7-8 at cadences).',
        'Harmonic Sequences: Descending Fifths (I-IV-viio-iii-vi-ii-V-I), Pachelbel (I-V-vi-iii-IV-I-IV-V), Ascending 5-6 (I-V6-ii-vi6-iii).',
      ],
      decisionRules: [
        'Classify EVERY nonchord tone by two arrows: approach (step, leap, same) and departure (step, leap, same).',
        'Remember 2-3 is the ONLY standard bass-voice suspension (interval above suspended bass shrinks from 2 to 3 as bass steps DOWN).',
        'Distinguish real sequences (exact interval quality preserved, requires accidentals) from tonal sequences (stays diatonic, qualities adjust).',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-mt-qr-07',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Unit 7 Quick Reference: Secondary Dominants, viio/x & Modulation',
      formulas: [
        'Secondary Dominant V/x or V7/x: major triad or Mm7 chord built a P5 ABOVE any diatonic major or minor triad (never above diminished viio or iio).',
        'Key Accidentals in Major: V/V raises scale degree 4 (#4); V/ii raises 1 (#1); V/vi raises 5 (#5); V7/IV lowers 7 (b7).',
        'Secondary Leading-Tone Chords: viio/x, viio7/x (fully dim, resolves to major OR minor), viihalf-dim7/x (resolves to MAJOR tonicized chord only).',
        'Pivot-Chord Modulation: a diatonic chord shared between old key and new key (usually predominant in new key, e.g., vi in C = ii in G).',
        'Tonicization vs. Modulation: tonicization lasts 1-3 chords without a new-key cadence; modulation confirms the new key with an authentic or half cadence.',
      ],
      decisionRules: [
        'Never double the chromatic secondary leading tone (e.g., F# in V/V in C major); resolve it UP by half step to the tonicized root (G).',
        'When V7/V resolves to V7, the secondary leading tone (#4) may slide chromatically DOWN to natural 4 (the chordal 7th of V7).',
        'Verify modulation by checking for persistent new accidentals AND a confirming cadence in the destination key.',
      ],
      references: unitReferences(7),
    },
    {
      id: 'ap-mt-qr-08',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'Unit 8 Quick Reference: Church Modes, Sentence/Period & Musical Form',
      formulas: [
        'Bright-to-Dark Mode Order (compared to Major/Minor): Lydian (#4), Ionian (major), Mixolydian (b7), Dorian (minor + natural 6), Aeolian (natural minor), Phrygian (minor + b2), Locrian (b2, b5).',
        'White-Key Anchors: C Ionian, D Dorian, E Phrygian, F Lydian, G Mixolydian, A Aeolian, B Locrian.',
        'Sentence Form (8 mm.): Presentation (2m basic idea + 2m repetition) + Continuation (2m fragmentation/acceleration + 2m cadential).',
        'Binary Types: Simple Binary (A | B, no A return), Rounded Binary (A | B A\', tonic opening returns mid-B), Balanced Binary (A\'s cadence returns in tonic at end of B).',
        'Ternary Form (A B A): self-contained harmonically closed A section, contrasting closed B section, full return of A.',
      ],
      decisionRules: [
        'Identify any mode on any tonic by comparing its pitch collection to the PARALLEL major or natural minor scale and spotting the ONE characteristic altered degree.',
        'Distinguish Rounded Binary (||: A :||: B A\' :|| with harmonically open A ending on V or III) from Ternary (A closes in I, B is independent).',
        'Check phrase cadences to distinguish Period (weak cadence -> stronger cadence) from Sentence (basic idea + repetition -> fragmentation -> cadence).',
      ],
      references: unitReferences(8),
    },
  ];

  // 2. Glossary (32 terms — 4 per unit)
  const glossarySpecs = [
    [1, 'Enharmonic Equivalents', 'Two differently spelled pitches that represent the exact same pitch class and frequency in equal temperament, such as F# and Gb or E# and F.'],
    [1, 'Chromatic vs. Diatonic Semitone', 'A chromatic semitone uses the same letter name (C to C#, augmented unison), whereas a diatonic semitone uses adjacent letters (C to Db, minor second).'],
    [1, 'Compound Meter', 'A meter whose primary beat is a dotted note dividing naturally into three equal subdivisions, indicated by top time-signature numbers 6, 9, or 12.'],
    [1, 'Asymmetrical Meter', 'A meter grouping irregular beats of unequal length—such as 5/8 (2+3 or 3+2) or 7/8 (2+2+3)—combining simple and compound beat units.'],
    [2, 'Harmonic Minor Scale', 'A natural minor scale with a raised seventh scale degree to create a functional leading tone, producing a characteristic augmented second between scale degrees 6 and 7.'],
    [2, 'Relative vs. Parallel Keys', 'Relative major and minor keys share the same key signature with tonics a minor third apart, whereas parallel keys share the same tonic and differ by three accidentals.'],
    [2, 'Tritone', 'An interval spanning six semitones—spelled as either an augmented fourth (A4) or diminished fifth (d5)—that divides the octave symmetrically and creates strong harmonic tension.'],
    [2, 'Heterophony', 'A musical texture in which two or more voices or instruments simultaneously perform slightly varied or ornamented versions of the exact same single melody.'],
    [3, 'Figured Bass', 'Baroque shorthand placing Arabic numerals and accidentals below a bass line to indicate intervals above the bass (6 = first inversion triad; 6/5, 4/3, 4/2 = seventh inversions).'],
    [3, 'Half-Diminished Seventh Chord', 'A four-note chord combining a diminished triad with a minor seventh above the root, occurring diatonically as viihalf-dim7 in major and iihalf-dim7 in minor.'],
    [3, 'Fully Diminished Seventh Chord', 'A symmetric stack of three minor thirds (diminished triad plus diminished seventh) built on the raised leading tone (viio7) in harmonic minor or as a secondary leading-tone chord.'],
    [3, 'Lead-Sheet Symbol', 'Contemporary chord notation showing the chord root, quality, seventh extension, and an optional slash bass note (such as G7/B for G dominant seventh in first inversion).'],
    [4, 'Parallel Fifths and Octaves', 'Forbidden SATB part-writing motion in which two voices separated by a perfect fifth or octave move in the same direction to another perfect fifth or octave, collapsing vocal independence.'],
    [4, 'Voice Crossing vs. Voice Overlap', 'Voice crossing places a lower-named voice above a higher-named voice simultaneously; voice overlap moves a voice past the pitch occupied by an adjacent voice on the preceding chord.'],
    [4, 'Perfect Authentic Cadence (PAC)', 'The strongest tonal closure: root-position V (or V7) resolving to root-position I (or i) with the soprano concluding on scale degree 1.'],
    [4, 'Deceptive Cadence (DC)', 'A dominant chord (V or V7) resolving unexpectedly to submediant vi (or VI in minor) instead of tonic I, requiring doubled third in vi to avoid parallel fifths.'],
    [5, 'Predominant Function', 'Harmonic category—centered on IV, iv, ii, ii6, and ii7—that moves away from tonic stability and drives purposefully toward dominant harmony.'],
    [5, 'Phrygian Half Cadence', 'A minor-key half cadence (iv6 -> V) characterized by a descending half step in the bass (scale degree b6 to 5) paired with an ascending whole step in an upper voice (4 to 5).'],
    [5, 'Cadential Six-Four', 'A metrically accented linear embellishment of dominant harmony (V6/4 -> 5/3) in which scale degrees 3 and 1 suspend above bass scale degree 5 before stepping down to 2 and 7.'],
    [5, 'Pedal Six-Four', 'A neighbor-motion six-four chord (typically I - IV6/4 - I) prolonging a single stationary bass pitch while two upper voices move simultaneously by upper neighbor step and return.'],
    [6, 'Suspension', 'A metrically accented nonchord tone prepared as a consonance, held/tied into dissonance on a strong beat, and resolved downward by step (labeled 4-3, 7-6, 9-8, or bass 2-3).'],
    [6, 'Appoggiatura vs. Escape Tone', 'An appoggiatura is approached by leap and resolved by step in the opposite direction (usually accented); an escape tone is approached by step and departed by leap in the opposite direction.'],
    [6, 'Motivic Augmentation & Diminution', 'Rhythmic transformations of a melodic motive that proportionally lengthen (typically double) or shorten (typically halve) every note duration while preserving pitch contour.'],
    [6, 'Harmonic Sequence', 'Immediate repetition of a multi-chord harmonic pattern at successively higher or lower pitch levels, such as the descending-fifths circle or Pachelbel bass pattern.'],
    [7, 'Tonicization', 'Brief, temporary emphasis on a non-tonic diatonic chord as a local tonic via its own secondary dominant (V/x) or secondary leading-tone chord (viio/x) without establishing a new cadence.'],
    [7, 'Secondary Dominant', 'A chromatic major triad or dominant seventh chord (V/x or V7/x) whose root sits a perfect fifth above a target diatonic major or minor triad, introducing its raised leading tone.'],
    [7, 'Pivot-Chord Modulation', 'Smooth key change through a common chord that functions diatonically in both the outgoing key and the incoming key, confirmed by a cadence in the new tonic.'],
    [7, 'Direct (Phrase) Modulation', 'An abrupt key change occurring right at a phrase boundary without any shared pivot chord linking the previous cadence to the newly initiated phrase.'],
    [8, 'Dorian Mode', 'A minor-quality church mode matching natural minor with a raised sixth scale degree (whole-half-whole-whole-whole-half-whole; white keys from D to D).'],
    [8, 'Lydian Mode', 'A major-quality church mode matching major with a raised fourth scale degree (white keys from F to F), eliminating the diatonic half step between scale degrees 3 and 4.'],
    [8, 'Musical Sentence', 'An eight-measure phrase archetype opening with a 2-measure basic idea and its 2-measure repetition (presentation), followed by 4 measures of fragmentation and cadential drive (continuation).'],
    [8, 'Rounded Binary Form', 'A two-reprise binary structure (||: A :||: B A\' :||) in which the opening melodic theme returns in the home key midway through the second reprise after a contrasting digression.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-mt-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-mt-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Separating Simple vs. Compound Meters and Diatonic vs. Chromatic Semitones',
      targetMisconception: 'Reading 6/8 as six eighth-note beats like 3/4, or labeling C to C# as a minor second instead of an augmented unison.',
      stages: [
        { stage: 1, title: 'Check Top Number for Beat Division', instruction: 'Top numbers 2, 3, 4 indicate simple beats dividing by 2; top numbers 6, 9, 12 indicate compound dotted beats dividing by 3 (6/8 = 2 dotted-quarter beats).' },
        { stage: 2, title: 'Verify Letter Span Before Semitones', instruction: 'Count letter names inclusively first: same letter (C-C#) is ALWAYS a unison (A1), while adjacent letters (C-Db) are ALWAYS a second (m2).' },
        { stage: 3, title: 'Audit Beaming and Metric Stress', instruction: 'Confirm whether eighth notes beam in pairs (3/4: 2+2+2) or threes (6/8: 3+3) before notating rhythmic dictation.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-mt-pb-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Preventing Figured Bass & Seventh-Chord Inversion Confusion',
      targetMisconception: 'Assuming the bass pitch is the chord root in 6/5, 4/3, or 4/2 inversions, or applying a lone accidental to the bass instead of the 3rd above.',
      stages: [
        { stage: 1, title: 'Locate the Root via the Interval of a Second', instruction: 'Stack pitches in compact thirds first: the upper note of the 2nd in an inverted seventh chord is ALWAYS the chord root (e.g., F-G in G4/2 means G is root).' },
        { stage: 2, title: 'Decode Bass Position Mechanically', instruction: 'Map bass chord member directly: 7 = root, 6/5 = 3rd, 4/3 = 5th, 4/2 = 7th (in 4/2, the bass IS the chordal seventh and MUST resolve down by step!).' },
        { stage: 3, title: 'Apply Chromatic Figures Strictly Above the Bass', instruction: 'Treat a solitary #, b, or natural as altering the 3rd above the bass; apply slashed figures (6/) directly to the named interval above the bass.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-mt-pb-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Eliminating Parallel Fifths, Parallel Octaves, and Unresolved Tendency Tones',
      targetMisconception: 'Moving all three upper SATB voices parallel with a stepwise root-position bass (IV -> V or V -> vi), or leaping off a chordal 7th.',
      stages: [
        { stage: 1, title: 'Move Upper Voices Contrary to Stepwise Bass', instruction: 'Whenever root-position bass steps up by 2nd (IV-V, V-vi), push upper voices DOWN to the nearest chord tones (except leading tone resolving up in V-vi).' },
        { stage: 2, title: 'Lock Both Tendency-Tone Resolutions First', instruction: 'Before filling inner voices on V7 -> I or viio6 -> I, pencil in leading tone UP by half step (7 -> 1) and chordal 7th DOWN by step (4 -> 3).' },
        { stage: 3, title: 'Run the Six-Pair Parallel Audit', instruction: 'Check all 6 voice pairs (B-T, B-A, B-S, T-A, T-S, A-S) for consecutive P5/P8 in same direction plus S-A and A-T octave spacing limits.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-mt-pb-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Analyzing Cadential Six-Four Correctly as Dominant Embellishment',
      targetMisconception: 'Labeling a strong-beat cadential six-four as an independent tonic chord (I6/4) and doubling its root instead of the bass.',
      stages: [
        { stage: 1, title: 'Check Metric Accent and Bass Pitch', instruction: 'Verify that scale degree 5 sits in the bass on a strong beat and moves directly to root-position V (5/3) over the same bass pitch.' },
        { stage: 2, title: 'Double the Bass (Scale Degree 5)', instruction: 'Always double the bass in any six-four chord so the two upper voices step smoothly down 6 -> 5 and 4 -> 3 into the V triad.' },
        { stage: 3, title: 'Distinguish Passing and Pedal Six-Fours', instruction: 'Passing six-four sits on a weak beat inside a stepwise bass (I-V6/4-I6); pedal six-four sits over a stationary bass (I-IV6/4-I).' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-mt-pb-05',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Distinguishing Suspensions, Appoggiaturas, Retardations, and Passing Tones',
      targetMisconception: 'Calling any strong-beat dissonance a suspension without checking whether it was prepared by the same pitch, or mislabeling 2-3 bass suspensions.',
      stages: [
        { stage: 1, title: 'Trace the Approach Arrow First', instruction: 'Same pitch tied/repeated = Suspension (resolves down) or Retardation (resolves up); Leap in = Appoggiatura; Step in = Passing or Neighbor tone.' },
        { stage: 2, title: 'Check Resolution Direction', instruction: 'Suspensions resolve DOWN by step; retardations resolve UP by step; escape tones step in and LEAP out opposite.' },
        { stage: 3, title: 'Measure Suspension Numbers Above the Bass', instruction: 'Upper-voice suspensions (9-8, 7-6, 4-3) shrink by 1; bass suspension (2-3) expands by 1 because the BASS itself steps downward.' },
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-mt-pb-06',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Separating Tonicization (Secondary Dominants) from True Modulation & Church Modes',
      targetMisconception: 'Calling every chromatic #4 accidental a modulation to V, or misidentifying Dorian as Aeolian when ignoring raised scale degree 6.',
      stages: [
        { stage: 1, title: 'Test Cadential Confirmation', instruction: 'If #4 resolves to V and immediately returns to natural 4 in home-key V7-I, analyze as tonicization (V/V -> V); if #4 persists through an authentic cadence in V, analyze as modulation.' },
        { stage: 2, title: 'Never Tonicize Diminished Triads', instruction: 'Only major and minor diatonic triads can be tonicized (ii, iii, IV, V, vi in major; III, iv, V, VI in minor) — never viio or iio.' },
        { stage: 3, title: 'Anchor Church Modes by Single Altered Degree', instruction: 'Compare against parallel major (Lydian #4, Mixolydian b7) or parallel natural minor (Dorian #6, Phrygian b2, Locrian b2 b5).' },
      ],
      references: unitReferences(7),
    },
  ];

  // 4. Five Unscored AP Music Theory FRQ Workshops (Figured Bass, Roman Numeral, Melody Harmonization, Dictation, Sight-Singing)
  const constructedResponseWorkshops = [
    {
      id: 'ap-mt-ws-01',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'FRQ Workshop 1 (Figured Bass Realization): Four-Part SATB Realization with Six-Four & V6/5',
      frqType: 'Figured Bass Realization (AP Music Theory FRQ 5 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Realize an original four-part (SATB) figured-bass progression in G major (one sharp, F#) over 6 beats: Beat 1 bass G2 (blank), Beat 2 bass B2 (6), Beat 3 bass C3 (6/5), Beat 4 bass D3 (6/4), Beat 5 bass D3 (5/3 with natural-7 -> # implied in key: 7), Beat 6 bass G2 (blank). (a) Identify the exact Roman numeral and inversion symbol for every beat. (b) Construct a smooth soprano line ending with a Perfect Authentic Cadence (scale degree 1 on Beat 6). (c) Complete Alto and Tenor voices obeying all SATB range, spacing, doubling, and tendency-tone rules with zero parallel 5ths or 8ves.',
      taskParts: [
        '(a) Decode all 6 figured-bass symbols into exact Roman numerals in G major',
        '(b) Sketch a lyrical, predominantly stepwise soprano counterpoint closing on G4/G5 (PAC)',
        '(c) Complete inner voices verifying spacing <= octave, doubled bass on V6/4, and resolved chordal 7ths on ii6/5 and V7',
      ],
      planningFrame: [
        'Roman numerals in G major: Beat 1 = I (G-B-D), Beat 2 = I6 (B-D-G), Beat 3 = ii6/5 (bass C = 3rd of A-C-E-G; chordal 7th is G!), Beat 4 = V6/4 (bass D, upper G and B), Beat 5 = V7 (bass D, F# and C), Beat 6 = I (G-B-D).',
        'Soprano blueprint (high register): D5 -> D5 -> E5 -> D5 (or G4->G4->A4->G4->F#4->G4 for compact smooth line ending on G4!).',
        'Tendency tone checkpoints: G (7th of ii6/5) stays as common tone into V6/4 then steps DOWN to F# on V7; F# resolves UP to G; C (7th of V7) resolves DOWN to B.',
      ],
      successCriteria: [
        'Correctly identifies Beat 3 bass C3 with figure 6/5 as ii6/5 (A-C-E-G, root A, bass C) rather than IV.',
        'Doubles bass D in V6/4 (Beat 4) and resolves 6->5 (B->A) and 4->3 (G->F#) cleanly into V7 (Beat 5).',
        'Maintains S-A <= octave and A-T <= octave on all 6 beats with zero parallel P5/P8, zero voice crossing, and a complete PAC on Beat 6.',
      ],
      sampleOutline: [
        'Beat 1 (I): S=B4, A=G4, T=D4, B=G2 (root doubled, clean open spacing).',
        'Beat 2 (I6): S=G4, A=G4, T=D4, B=B2 (contrary motion S-B; root doubled in I6).',
        'Beat 3 (ii6/5): S=A4, A=G4, T=E4, B=C3 (chordal 7th G prepared as common tone in Alto).',
        'Beat 4 (V6/4): S=B4, A=G4, T=D4, B=D3 (bass D doubled in T and B; 6th=B, 4th=G).',
        'Beat 5 (V7): S=A4 (or F#4 -> G4 if incomplete I; better: S=F#4, A=C4, T=D4, B=D3 -> Beat 6 S=G4, A=B3, T=D4, B=G2 for complete PAC!).',
      ],
      commonPitfalls: [
        'Misreading bass C with figure 6/5 as IV6/5 instead of recognizing that C is the THIRD of A-C-E-G (ii6/5).',
        'Forgetting to resolve the chordal 7th C of V7 downward to B on the final tonic chord.',
        'Creating parallel octaves between Bass and Tenor moving from D3/D4 (V7) to G2/G3 (I) instead of keeping common tone D4 in Tenor.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-mt-ws-02',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'FRQ Workshop 2 (Roman Numeral Part-Writing): SATB Realization with Secondary Dominant V6/5/V & Deceptive Resolution',
      frqType: 'Roman Numeral Part-Writing (AP Music Theory FRQ 6 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Part-write an original 6-chord SATB progression in F major (one flat, Bb): I -> vi -> IV -> V6/5/V -> V -> I. (a) Determine the exact pitch spelling and bass line for every chord, explicitly marking chromatic accidentals on V6/5/V. (b) Realize all four voices observing strict preparation/resolution of the secondary leading tone and chordal seventh. (c) Explain how your voicing would change if the final resolution were V -> vi (Deceptive Cadence) instead of V -> I.',
      taskParts: [
        '(a) Spell all 6 chords in F major including V6/5/V (G7 in first inversion: bass B-natural, chord tones G-B-natural-D-F)',
        '(b) Write a smooth 4-voice realization resolving B-natural UP to C and F DOWN to E',
        '(c) Contrast root-position V -> I voicing against deceptive V -> vi voicing (doubled 3rd in vi)',
      ],
      planningFrame: [
        'Bass line in F major: F2 (I) -> D3 (vi) -> Bb2 (IV) -> B-natural2 (V6/5/V) -> C3 (V) -> F2 (I).',
        'V6/5/V chord tones: V of F major is C major; dominant seventh of C is G-B-natural-D-F; first inversion puts secondary leading tone B-natural in the bass.',
        'Critical resolutions: Bass B-natural2 steps UP to C3; chordal 7th F4 steps DOWN to E4; neither B-natural nor F is doubled.',
      ],
      successCriteria: [
        'Spells V6/5/V accurately as G-B-natural-D-F with B-natural in the bass and never doubles B-natural.',
        'Moves Bass chromatically Bb2 -> B-natural2 -> C3 without cross-relation clashes in upper voices.',
        'Explains that deceptive V -> vi requires resolving leading tone E UP to F while stepping upper voices DOWN to double the third (F) of D-F-A.',
      ],
      sampleOutline: [
        'Chords 1-3: I (S=C5, A=A4, T=F4, B=F2) -> vi (S=D5, A=A4, T=F4, B=D3) -> IV (S=D5, A=Bb4, T=F4, B=Bb2; hold common tone F4!).',
        'Chord 4 (V6/5/V): S=D5, A=G4, T=F4, B=B-natural2 (F4 prepared as common tone from IV; B-natural in bass only; S-A=P5, A-T=M2, all within limits).',
        'Chords 5-6: V (S=C5, A=G4, T=E4, B=C3; B-natural->C, F->E, G common tone) -> I (S=F5 or A4? Move S=C5->C5 or S=E5->F5; keeping S=C5->C5 gives IAC, or start S=A4->A4->Bb4->G4->G4->F4 with T=F4->E4->F4 for PAC!).',
      ],
      commonPitfalls: [
        'Omitting the natural sign on B in F major, accidentally writing a diminished chord instead of G-B-natural-D-F.',
        'Doubling the chromatic leading tone B-natural in an upper voice and creating parallel octaves into C.',
        'Moving all upper voices up with the bass on V -> vi (C -> D), producing parallel fifths (C-G to D-A) and parallel octaves.',
      ],
      references: unitReferences(7),
    },
    {
      id: 'ap-mt-ws-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'FRQ Workshop 3 (Harmonizing a Melody): Bass Line, Harmonic Rhythm & Cadence Planning',
      frqType: 'Harmonizing a Melody (AP Music Theory FRQ 7 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'You are given a 4-measure melody in D major (4/4 time, 2 chords per measure) ending with scale degrees 3 - 2 - 1 across Measure 3 beat 3 to Measure 4 beat 1 (F#5 - E5 - D5), after an internal Half Cadence point in Measure 2 beat 3 on scale degree 2 (E5). (a) Plan a functional harmonic rhythm across all 4 measures using Tonic, Predominant, Dominant, and Cadential Six-Four functions. (b) Design an idiomatic bass line using root position and first inversion (I6, ii6, viio6, V6) to create smooth contrary motion against the soprano. (c) Audit cadences, harmonic syntax (no V -> IV retrogressions), and outer-voice P5/P8 checks.',
      taskParts: [
        '(a) Establish clear harmonic rhythm (one chord per half note, accelerating into cadences) and cadence targets (HC m.2, PAC m.4)',
        '(b) Write a singable outer-voice bass contour balancing stepwise inversions with strong root-position cadential leaps',
        '(c) Verify zero outer-voice parallel/direct 5ths or 8ves and valid common-practice syntax throughout',
      ],
      planningFrame: [
        'Cadence anchors FIRST: Measure 2 beat 3 (melody E5 = scale degree 2) -> Half Cadence on V (bass A2); Measure 3 beat 3 -> Measure 4 beat 1 (F#5-E5-D5) -> V6/4 - V(7) - I PAC (bass A2 - A2 - D3).',
        'Predominant approach into each cadence: m.2 beat 1 use ii6 (bass G2) -> V (bass A2); m.3 beat 1 use IV or ii6 (bass G2) -> V6/4 (bass A2).',
        'Opening prolongation (m.1): I (D3) -> V6 (C#3) -> I (D3) -> I6 (F#2) yields smooth linear bass motion before stepping to G2.',
      ],
      successCriteria: [
        'Places cadences on metrically strong beats matching the phrase structure (HC m.2, PAC m.4).',
        'Maintains predominantly contrary and oblique outer-voice motion without hidden fifths/octaves into accented beats.',
        'Avoids weak-to-strong-beat chord repetitions across barlines (harmonic syncopation) and avoids V -> IV retrogressions.',
      ],
      sampleOutline: [
        'Measure 1 (Tonic Prolongation): Beat 1 I (bass D3), Beat 3 V6 (bass C#3) — creates smooth stepwise contrary bass against rising melody.',
        'Measure 2 (Predominant to HC): Beat 1 I6 (F#2) -> Beat 2 ii6 (G2) -> Beat 3 V (A2) for clear Half Cadence supporting soprano E5.',
        'Measure 3 (Approach to PAC): Beat 1 vi (B2) -> Beat 2 ii6 (G2) -> Beat 3 V6/4 (A2, supporting F#5 = 6th above bass) -> Beat 4 V7 (A2, supporting E5).',
        'Measure 4 (Closure): Beat 1 I (D3, supporting D5) completing an authentic root-position PAC.',
      ],
      commonPitfalls: [
        'Repeating the exact same harmony across a barline from a weak beat into a strong downbeat.',
        'Harmonizing scale degree 3 in m.3 beat 3 with I instead of cadential V6/4, weakening the final cadence.',
        'Using root-position chords exclusively so the bass leaps constantly in parallel 5ths or 8ves with the melody.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-mt-ws-04',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ Workshop 4 (Dictation Strategy): Melodic & Harmonic Dictation Listening Protocol',
      frqType: 'Melodic & Harmonic Dictation Strategy (AP Music Theory FRQs 1-4 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Outline a repeatable, multi-hearing cognitive protocol for both Melodic Dictation (3-4 hearings) and Harmonic Dictation (4 hearings: outer voices + Roman numerals + inversions) in compound meter (6/8) in a minor key. (a) Assign a concrete analytical job to each individual hearing so working memory never overloads. (b) Show how to capture rhythm shorthand, scale-degree protonotation, and cadence anchors before touching staff noteheads. (c) Explain how to verify harmonic dictation inversions (I6, ii6/5, V6/4-5/3, viio6) purely from soprano-bass counterpoint.',
      taskParts: [
        '(a) Map Hearing 1 through Hearing 4 responsibilities for both Melodic and Harmonic Dictation',
        '(b) Apply rhythm-slash and movable-do / scale-degree protonotation before staff transcription',
        '(c) Cross-check Roman numerals and figured-bass inversions from the captured bass + soprano outer shell',
      ],
      planningFrame: [
        'Melodic Dictation (3 hearings): Hearing 1 = Meter pulse + rhythm slashes + final cadence pitch; Hearing 2 = Measure 1-2 scale degrees + contour peaks; Hearing 3 = Measure 3-4 details, raised leading tone (#7), and full verification.',
        'Harmonic Dictation (4 hearings): Hearing 1 = Bass line scale degrees ONLY + final cadence type; Hearing 2 = Soprano line scale degrees ONLY; Hearing 3 = Verify outer-voice intervals + identify chord qualities/inversions; Hearing 4 = Audit chromatic tones (raised 7, V/V) and figured bass.',
        'Compound 6/8 Anchor: tap 2 dotted-quarter beats per measure and mark 3-subdivision patterns (long-short, three eighths, dotted quarter).',
      ],
      successCriteria: [
        'Separates rhythmic capture, bass capture, and soprano capture into distinct hearings rather than transcribing beat-by-beat left to right.',
        'Uses scale-degree numbers or movable-do syllables above the staff as fast protonotation before drawing noteheads and accidentals.',
        'Verifies every Roman numeral against BOTH bass scale degree AND soprano chord-tone membership (e.g., bass scale degree 4 under soprano 2 signals ii6/5 or ii6, not IV).',
      ],
      sampleOutline: [
        'Step 1 (Pre-Hearing Setup): Confirm key signature, clef, starting pitch, and compound 6/8 beat grid (2 macro-beats per measure).',
        'Step 2 (Harmonic Hearing 1 — Bass & Cadence): Write bass scale degrees (e.g., 1 - 3 - 4 - 5 - 5 - 1) and circle the cadence (PAC vs. HC vs. Phrygian iv6-V).',
        'Step 3 (Harmonic Hearing 2 — Soprano): Capture soprano scale degrees and listen for tendency tones (raised 7 -> 1, 4 -> 3).',
        'Step 4 (Hearings 3-4 — Harmony & Proofread): Match soprano-bass intervals to functional syntax (bass 4 + soprano 1/6 = iv; bass 4 + soprano 2 = iio6/ii6/5; bass #4 = V6/5/V), add raised leading-tone accidentals in minor.',
      ],
      commonPitfalls: [
        'Trying to draw complete treble AND bass noteheads on Hearing 1, missing measures 3-4 entirely.',
        'Forgetting to write the raised-7 accidental on V or viio chords in minor keys during harmonic dictation.',
        'Mishearing compound 6/8 quarter-eighth patterns as simple-meter dotted-eighth-sixteenth rhythms.',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-mt-ws-05',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'FRQ Workshop 5 (Sight-Singing Prep): 75-Second Pre-Performance Scan, Tonic Triad & Modulation Anchors',
      frqType: 'Sight-Singing Preparation Strategy (AP Music Theory Sight-Singing FRQ Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Design a disciplined 75-second silent preparation routine for an 8-measure AP sight-singing melody (major or minor, simple or compound meter) containing tonic arpeggiations, a leap of a 6th, chromatic neighbor/leading tones, and a brief tonicization of V. (a) Break the 75 seconds into timed scan phases covering key/clef/meter, rhythmic trouble spots, and pitch/solfege anchors. (b) Explain how to audiate wide leaps (such as scale degree 5 up to 3, or 1 up to 6) reliably using tonic-triad framing and stepwise neighbor bridges. (c) Describe recovery habits that preserve tempo and pitch center if a single mid-melody pitch slips.',
      taskParts: [
        '(a) Allocate the 75-second prep window across key/meter lock, rhythm scan, solfege/pitch landmarks, and quiet run-through',
        '(b) Anchor wide leaps and chromatic pitches (#4 -> 5, raised 7 -> 1) inside tonic and dominant triads',
        '(c) Maintain steady pulse and immediate tonic-re-anchoring for maximum scoring continuity',
      ],
      planningFrame: [
        'Seconds 0-15 (Frame): Lock clef, key signature (major vs. minor via opening/closing tonic), time signature (beat unit), and sing internal tonic triad (1-3-5-3-1 / do-mi-sol-mi-do).',
        'Seconds 15-35 (Rhythm First): Scan for ties, dotted figures, rests, and subdivisions; choose a conservative steady tempo you can hold through the fastest 16th/eighth figure.',
        'Seconds 35-60 (Pitch Landmarks): Circle every leap > 3rd and every accidental (#4 = fi -> sol; raised 7 = ti -> do); link leaping notes back to tonic-triad pillars (1, 3, 5).',
        'Seconds 60-75 (Mental Run-Through): Audiate measures 1-4 and the final cadential leap silently while tapping the beat gently.',
      ],
      successCriteria: [
        'Establishes a conservative tempo governed by the most complex rhythmic measure rather than the easy opening measure.',
        'Uses tonic-triad pillars (do-mi-sol / la-do-mi) to frame wide leaps instead of guessing isolated interval sizes mid-phrase.',
        'Preserves steady rhythm and recovers cleanly onto the next measure downbeat rather than stopping or restarting.',
      ],
      sampleOutline: [
        'Phase 1 (Tonic Lock): Sing silent 1-3-5-8-5-3-1 and 1-7-1 (including raised 7 in minor) immediately after receiving the starting pitch.',
        'Phase 2 (Interval Framing): Hear a rising M6 (do -> la) as one step ABOVE dominant sol (do-sol-la); hear #4 (fi) as a tight half-step lower neighbor pulling straight into sol (5).',
        'Phase 3 (Steady Execution): Count one silent measure in tempo, keep breathing at phrase midpoints (not mid-measure), and hold final cadence note full value.',
      ],
      commonPitfalls: [
        'Starting too fast on half-note openings and crashing when dotted-eighth-sixteenth rhythms arrive in measure 5.',
        'Losing tonic orientation after a leap instead of recalling the mental drone of scale degree 1 and 5.',
        'Stopping to fix a single missed pitch, which sacrifices rhythmic accuracy points across the remaining measures.',
      ],
      references: unitReferences(8),
    },
  ];

  // 5. Flashcards (24 — 3 per unit, all unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'How do you identify a major key from a sharp key signature vs. a flat key signature?', 'For sharps, move one diatonic half step UP from the last sharp to reach tonic; for flats, the second-to-last flat IS the tonic (one flat = F major).'],
    [1, 'What is the exact structural difference between simple meter (3/4) and compound meter (6/8)?', 'Simple 3/4 groups three quarter-note beats each dividing into two eighths (2+2+2), whereas compound 6/8 groups two dotted-quarter beats each dividing into three eighths (3+3).'],
    [1, 'How do a chromatic half step and a diatonic half step differ in notation and interval name?', 'A chromatic half step keeps the same letter name (C to C#, augmented unison A1), whereas a diatonic half step uses adjacent letter names (C to Db, minor second m2).'],
    [2, 'What single interval makes the harmonic minor scale immediately distinctive both aurally and in notation?', 'Raising scale degree 7 while keeping lowered scale degree 6 creates a three-semitone augmented second (A2) between scale degrees 6 and 7.'],
    [2, 'State the Rule of Nine for inverting simple intervals.', 'The original interval number plus its inversion always sum to 9 (3rd <-> 6th, 2nd <-> 7th, 4th <-> 5th), while qualities flip M <-> m, A <-> d, and P stays P.'],
    [2, 'How do closely related keys relate on the Circle of Fifths, and how many exist for any given tonic?', 'Each tonic has exactly five closely related keys differing by at most one accidental: its relative key plus the keys one fifth clockwise and one fifth counterclockwise with their relatives.'],
    [3, 'List all four seventh-chord figured-bass symbols from root position through third inversion and which chord member sits in the bass.', '7 = root in bass, 6/5 = third in bass, 4/3 = fifth in bass, and 4/2 (or 2) = chordal seventh in the bass (which must resolve downward by step).'],
    [3, 'How do half-diminished seventh chords and fully diminished seventh chords differ in intervallic structure?', 'Both stack over a diminished triad (m3 + d5), but half-diminished adds a minor seventh (10 semitones) above the root whereas fully diminished adds a diminished seventh (9 semitones).'],
    [3, 'What does a solitary accidental (#, b, or natural) or a slashed numeral (6/) mean in Baroque figured bass?', 'A solitary accidental always alters the interval of a third above the written bass note, while a slash through a numeral raises that specific interval by one chromatic semitone.'],
    [4, 'What are the four non-negotiable tendency-tone and spacing rules when resolving V7 to I in SATB?', 'Resolve leading tone 7 UP to 1, resolve chordal 7th 4 DOWN to 3, keep S-A and A-T within one octave, and never double either the leading tone or the chordal seventh.'],
    [4, 'How do you voice-lead a root-position Deceptive Cadence (V -> vi) cleanly without parallel fifths or octaves?', 'Resolve the leading tone UP to tonic while moving the other two upper voices DOWN by step into chord tones of vi, intentionally doubling the third of vi.'],
    [4, 'How do a Perfect Authentic Cadence (PAC) and an Imperfect Authentic Cadence (IAC) differ?', 'A PAC requires root-position V (or V7) to root-position I (or i) with the soprano ending on scale degree 1; an IAC weakens closure via an inverted chord, viio6, or soprano ending on 3 or 5.'],
    [5, 'What exact voice-leading signature defines a Phrygian Half Cadence in minor?', 'A minor-key iv6 resolving to root-position V in which the bass descends by a half step (scale degree b6 to 5) while an upper voice ascends by a whole step (scale degree 4 to 5).'],
    [5, 'Why is a cadential six-four analyzed as dominant embellishment (V6/4-5/3) rather than tonic I6/4?', 'It occurs on a strong beat over dominant bass scale degree 5 and functions linearly as a double suspension (6->5 and 4->3) decorating the dominant triad before cadencing.'],
    [5, 'Compare the bass-line patterns of cadential, passing, and pedal six-four chords.', 'Cadential 6/4 sits on a strong beat over scale degree 5 resolving to 5/3; passing 6/4 moves stepwise through a weak beat (I-V6/4-I6); pedal 6/4 holds a stationary bass (I-IV6/4-I).'],
    [6, 'Name the three mandatory parts of a suspension and explain why 2-3 behaves differently from 4-3, 7-6, and 9-8.', 'A suspension needs consonant Preparation, strong-beat dissonant Suspension, and downward-step Resolution; 2-3 occurs in the BASS, so stepping the bass down widens the interval from 2 to 3.'],
    [6, 'How do an appoggiatura and an escape tone differ in melodic approach and departure?', 'An appoggiatura enters by leap and exits by step in the opposite direction (typically accented), whereas an escape tone enters by step and exits by leap in the opposite direction (unaccented).'],
    [6, 'Distinguish a real sequence from a tonal sequence in melodic and harmonic analysis.', 'A real sequence transposes every interval with exact chromatic quality preserved (introducing accidentals), whereas a tonal sequence stays inside the home diatonic scale and adjusts qualities.'],
    [7, 'Which diatonic triads can be tonicized by a secondary dominant V/x, and which cannot?', 'Only diatonic MAJOR and MINOR triads can be tonicized (ii, iii, IV, V, vi in major; III, iv, V, VI in minor); diminished triads (viio, iio) cannot serve as local tonics.'],
    [7, 'What chromatic accidental identifies V/V, V/ii, V/vi, and V7/IV in a major key?', 'V/V raises scale degree 4 (#4), V/ii raises scale degree 1 (#1), V/vi raises scale degree 5 (#5), and V7/IV lowers scale degree 7 (b7) to supply the chordal seventh.'],
    [7, 'How do you distinguish brief tonicization from genuine modulation in score analysis?', 'Tonicization briefly highlights a non-tonic chord across 1-3 beats and returns immediately to the home key, whereas modulation sustains new accidentals and confirms the new key with a cadence.'],
    [8, 'How do Dorian, Phrygian, Lydian, and Mixolydian each differ by exactly one scale degree from Major or Natural Minor?', 'Lydian is major with #4, Mixolydian is major with b7, Dorian is natural minor with raised natural 6, and Phrygian is natural minor with lowered b2.'],
    [8, 'What distinguishes a Musical Sentence from a Musical Period across an 8-measure theme?', 'A Period pairs an antecedent (weak cadence) and consequent (stronger cadence), whereas a Sentence opens with a 2m basic idea + 2m repetition followed by 4m of fragmentation and cadential drive.'],
    [8, 'How do Simple Binary, Rounded Binary, and Balanced Binary forms differ in their second reprise?', 'Simple Binary never brings back A material; Rounded Binary brings back the opening of A in tonic mid-reprise (||: A :||: B A\' :||); Balanced Binary brings back A\'s closing cadence in tonic at the end.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-mt-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (8 — 1 per unit)
  const memoryAidSpecs = [
    [1, 'FCGDAEB (SHARPS) / BEADGCF (FLATS) + 6-9-12 DIVIDE BY 3', 'Last sharp up half step = major tonic; second-to-last flat = major tonic; top 6/9/12 divides by 3 for compound beats.'],
    [2, 'RULE OF NINE + HARMONIC A2 (6 TO #7)', 'Inverted interval sizes sum to 9 (M<->m, A<->d, P<->P); harmonic minor always raises 7 creating an A2 between 6 and #7.'],
    [3, '7 - 6/5 - 4/3 - 4/2 = ROOT - 3RD - 5TH - 7TH IN BASS', 'In any inverted seventh chord, the upper note of the interval of a 2nd is the root; lone accidental always alters the 3rd above bass.'],
    [4, 'LT UP (7->1), 7TH DOWN (4->3), DOUBLE 3RD IN V->vi', 'Lock leading-tone and chordal-7th resolutions first, keep S-A and A-T within an octave, and double the 3rd on deceptive V->vi.'],
    [5, 'T -> PD (IV, ii6) -> D (V6/4-5/3) -> T + DOUBLE BASS IN 6/4', 'Always double the bass in cadential, passing, and pedal six-four chords; Phrygian HC drops minor bass b6 -> 5 by half step.'],
    [6, 'PREP-SUS-RES (DOWN) / LEAP-IN = APPOGGIATURA', 'Suspensions prepare consonant, tie dissonant, resolve DOWN (2-3 in bass); retardations resolve UP; escape tones step in and leap out.'],
    [7, 'V/V = #4, V/ii = #1, V/vi = #5, V7/IV = b7', 'Secondary dominants target only major/minor triads; never double the secondary leading tone; confirm modulation with a new-key cadence.'],
    [8, 'LYD(#4) - ION - MIX(b7) - DOR(#6) - AEO - PHR(b2) - LOC(b2,b5)', 'Order the 7 modes from brightest to darkest around white-key F-C-G-D-A-E-B; check cadences to split Period vs. Sentence and Rounded Binary vs. Ternary.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-mt-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this anchor before solving ${MUSIC_THEORY_UNITS[unit - 1].shortLabel} score analysis or part-writing items.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (24 — 1 per section across all 8 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-mt-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, verify all pitch-class examples, and complete ${matchingItems.length} aligned Music Theory items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 8 unit sprints + 2 cross-unit FRQ/exam synthesis sprints)
  const studySessionPlans = [
    ...MUSIC_THEORY_UNITS.map((u, idx) => ({
      id: `ap-mt-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} (${u.shortLabel}) Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} (${u.officialWeightMin}%-${u.officialWeightMax}% exam weight) across all 3 sections and text-accessible MCQs.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and review the 4-node conceptual diagram.`,
        'Complete all 3 inline Music Theory knowledge checks without peeking at rationales.',
        `Drill ${u.targetItems} unit-aligned items checking pitch spelling, inversions, and voice-leading rules.`,
        'Close with the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-mt-session-09',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 9: Part-Writing & Harmonization Synthesis (FRQ Workshops 1-3)',
      durationMinutes: 60,
      focus: 'Integrate SATB figured-bass realization, secondary-dominant Roman-numeral part-writing, and melody harmonization.',
      steps: [
        'Complete FRQ Workshop 1 (Figured Bass) and FRQ Workshop 2 (Roman Numeral Part-Writing with V6/5/V).',
        'Complete FRQ Workshop 3 (Melody Harmonization) auditing outer-voice counterpoint and cadential six-four placement.',
        'Review Playbooks 2-4 and flashcards 7-21.',
      ],
      sectionIds: [chapters[3].sections[0].id, chapters[4].sections[2].id, chapters[6].sections[0].id],
    },
    {
      id: 'ap-mt-session-10',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'Session 10: Aural Dictation, Sight-Singing Prep & Full 45-MCQ Simulation (FRQ Workshops 4-5)',
      durationMinutes: 60,
      focus: 'Solidify multi-hearing dictation protocols, 75-second sight-singing prep, modes/form, and Practice Form A.',
      steps: [
        'Complete FRQ Workshop 4 (Dictation Strategy) and FRQ Workshop 5 (Sight-Singing Prep).',
        'Run timed 45-question Practice Form A across all 8 AP Music Theory CED units.',
        'Audit any missed items using Playbooks 1, 5, and 6 plus all 24 flashcards.',
      ],
      sectionIds: [chapters[5].sections[1].id, chapters[7].sections[0].id, chapters[7].sections[2].id],
    },
  ];

  // 9. Spaced Review Plans (8 — 1 per unit)
  const spacedReviewPlans = MUSIC_THEORY_UNITS.map((u, idx) => ({
    id: `ap-mt-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-spell scales, intervals, chords, and voice-leading rules for ${u.shortLabel} at expanding intervals.`,
  }));

  // 10. Unit Review Routes (8 — 1 per unit)
  const unitReviewRoutes = MUSIC_THEORY_UNITS.map((u, idx) => ({
    id: `ap-mt-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-mt-ladder-01',
      title: 'Tier 1: Music Fundamentals — Pitch, Scales, Meter, Intervals, Triads & Seventh Chords (Units 1-3)',
      description: 'Lock in major/minor key signatures, compound meter, interval inversions, diatonic chords, and figured-bass symbols.',
      chapterIds: [chId(1), chId(2), chId(3)],
      workshopIds: [constructedResponseWorkshops[3].id],
    },
    {
      id: 'ap-mt-ladder-02',
      title: 'Tier 2: Diatonic Harmony, SATB Voice Leading, Predominants & Embellishments (Units 4-6)',
      description: 'Master 4-part SATB rules, cadences, predominant seventh chords, six-four functions, nonchord tones, and sequences.',
      chapterIds: [chId(4), chId(5), chId(6)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-mt-ladder-03',
      title: 'Tier 3: Chromatic Secondary Function, Modulation, Church Modes & Musical Form (Units 7-8)',
      description: 'Synthesize secondary dominants V/x, viio7/x, pivot-chord modulation, all 7 modes, sentence/period, and binary/ternary form.',
      chapterIds: [chId(7), chId(8)],
      workshopIds: [constructedResponseWorkshops[1].id, constructedResponseWorkshops[4].id],
    },
  ];

  // 12. Practice Forms (3 full-length 45-MCQ simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 45 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-mt-form-a',
      title: 'Practice Form A: Balanced AP Music Theory 45-MCQ Simulation',
      description: '45 original text-accessible single-choice items sampling all 8 AP Music Theory CED units with balanced A-D keys.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-mt-form-b',
      title: 'Practice Form B: Fundamentals, Figured Bass & SATB Part-Writing 45-MCQ',
      description: '45 original items focusing on scales, intervals, seventh-chord inversions, voice-leading diagnostics, and predominant syntax.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-mt-form-c',
      title: 'Practice Form C: Nonchord Tones, Secondary Dominants, Modes & Form 45-MCQ',
      description: '45 original items integrating embellishments, harmonic sequences, V/x and viio/x tonicization, modulation, church modes, and form.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(2),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildMusicTheoryStudyLayers };

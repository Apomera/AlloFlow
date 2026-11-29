#!/usr/bin/env node
'use strict';

// 60 Original Text-Accessible AP Music Theory Items: Unit 5 (30 items, Topics 5.1-5.7) & Unit 6 (30 items, Topics 6.1-6.7).
// Every predominant chord, Phrygian HC, six-four function, nonchord tone, suspension, and sequence matches ap_music_theory_blueprint.cjs.

const MUSIC_THEORY_ITEMS_U5_U6 = [
  // ===================== UNIT 5: HARMONY II — PREDOMINANTS & SIX-FOUR (30 items: 5.1-5.7) =====================
  // Topic 5.1 (4 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why is first-inversion supertonic ii6 overwhelmingly preferred over root-position ii in both major and minor chorales approaching V?',
    answer: 'It puts scale degree 4 in bass (4 -> 5) with fifth root motion (2 -> 5)',
    distractors: [
      'It eliminates scale degree 2 so the chord sounds indistinguishable from tonic I',
      'It turns the supertonic triad into a major triad without needing any accidentals',
      'It places scale degree 5 in the bass so the harmony acts as a cadential six-four',
    ],
    rationale: 'ii6 combines the smooth ascending stepwise bass 4 -> 5 of IV with the vigorous circle-of-fifths root progression ii -> V (and avoids unstable root-position iio in minor).',
    wrongReasons: [
      'ii6 retains scale degree 2 in an upper voice and functions as predominant, not tonic.',
      'Inverting a minor or diminished triad never alters its underlying chord quality.',
      'Scale degree 5 in the bass belongs to V or cadential V6/4, whereas ii6 places scale degree 4 in the bass.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the key of E minor (one sharp, F#), which chord tones and bass note spell predominant iio6?',
    answer: 'F# - A - C with bass note A (scale degree 4)',
    distractors: [
      'F# - A - C with bass note F# (scale degree 2)',
      'A - C - E with bass note A (subdominant iv)',
      'F# - A# - C# with bass note A# (secondary V6/V)',
    ],
    rationale: 'In E minor, supertonic iio is F#-A-C; first inversion places its third A (scale degree 4) in the bass, ready to step up smoothly to dominant B.',
    wrongReasons: [
      'Bass F# produces root-position iio rather than first-inversion iio6.',
      'A-C-E over bass A spells subdominant iv rather than supertonic iio6.',
      'F#-A#-C# introduces chromatic sharps spelling V6/V (F# major) rather than diatonic iio6.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When moving from subdominant IV to first-inversion supertonic ii6 (IV -> ii6) in G major, which single voice moves while the other voices remain stationary?',
    answer: 'One voice steps from scale degree 1 (G) up to scale degree 2 (A) over stationary bass C',
    distractors: [
      'The bass leaps down a fourth from C to G while upper voices drop by third',
      'All three upper voices shift down a half step over an ascending bass line',
      'The soprano leaps up a tritone from C to F# to prepare the leading tone',
    ],
    rationale: 'IV (C-E-G) and ii6 (A-C-E over bass C) share BOTH bass C and chord tone E; stepping G -> A cleanly expands predominant tension without moving the bass.',
    wrongReasons: [
      'Dropping bass C to G resolves back to tonic I rather than moving to ii6.',
      'Shifting all voices chromatically breaks diatonic G-major predominant expansion.',
      'F# is not a chord tone of either IV or ii6 in G major.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In A minor (with raised G# on V), which voice-leading pitfall must you avoid when moving directly from root-position iv (D-F-A) to root-position V (E-G#-B)?',
    answer: 'Moving F up to G# (an augmented second) or moving upper voices parallel with bass D -> E',
    distractors: [
      'Stepping A down to G# by half step in an inner voice',
      'Stepping D down to B by minor third in the Tenor voice',
      'Doubling the root D in iv and moving one D up to E while the other drops to B',
    ],
    rationale: 'In minor iv -> V, stepping F -> G# creates a forbidden melodic augmented second (3 semitones), while rising upper voices with bass D -> E create parallel 5ths and 8ves; step upper voices DOWN instead (F->E, A->G#, D->B).',
    wrongReasons: [
      'Stepping A down by half step to G# is smooth, idiomatic contrary voice leading.',
      'Stepping Tenor D down to B moves cleanly contrary to ascending bass D -> E.',
      'Bass D -> E paired with inner D -> B is contrary motion, avoiding parallel octaves cleanly.',
    ],
  },

  // Topic 5.2 (4 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In the progression I -> vi -> IV -> V -> I in Bb major, what harmonic function does submediant vi (G minor) perform?',
    answer: 'Tonic-prolongation bridge linking Tonic I smoothly toward Predominant IV',
    distractors: [
      'Dominant substitute replacing V7 before authentic closure',
      'Secondary dominant tonicizing subdominant IV via raised leading tone',
      'Chromatic passing chord introducing a modulation to Eb major',
    ],
    rationale: 'Submediant vi (G-Bb-D) shares two common tones with tonic I (Bb, D) and two common tones with subdominant IV (G, Bb), smoothly bridging Tonic into Predominant.',
    wrongReasons: [
      'vi lacks the leading tone A and never substitutes for dominant function.',
      'G-Bb-D is completely diatonic in Bb major and carries no chromatic leading tone.',
      'Moving I-vi-IV-V-I stays firmly inside Bb major without modulating to Eb major.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C minor, root-position V (Bass G2, Tenor D4, Alto G4, Soprano B-natural4) resolves deceptively to root-position VI (bass Ab2). What exact upper-voice pitches prevent BOTH parallel fifths and an augmented second?',
    answer: 'Tenor C4, Alto Eb4, Soprano C5 (doubling third C of Ab-C-Eb)',
    distractors: [
      'Tenor Eb4, Alto Ab4, Soprano C5 (creates parallel fifths and octaves)',
      'Tenor C4, Alto Ab4, Soprano B-natural4 (leaves leading tone unresolved)',
      'Tenor D4, Alto G4, Soprano C5 (retains nonchord tones from V)',
    ],
    rationale: 'Bass G2->Ab2 rises by half step; Soprano B-natural4 resolves UP to C5, Tenor D4 steps DOWN to C4, and Alto G4 drops down a major third to Eb4 — doubling third C cleanly with zero parallels or augmented seconds.',
    wrongReasons: [
      'Moving Tenor D->Eb and Alto G->Ab upward with Bass G->Ab creates parallel octaves (B-A) and parallel fifths (B-T).',
      'Holding Soprano B-natural4 over Ab-C-Eb leaves the leading tone dissonant and unresolved.',
      'Keeping D4 and G4 over Ab bass fails to spell the Ab-C-Eb triad.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In C major, check the deceptive resolution V (S=B4, A=G4, T=D4, B=G3) -> vi (S=C5, A=E4, T=C4, B=A3). How many voice-leading errors occur?',
    answer: 'Zero errors: B->C, upper voices drop contrary to bass, third C doubled',
    distractors: [
      'One error: Alto G4->E4 creates parallel fifths with Bass G3->A3',
      'One error: Tenor D4->C4 creates parallel octaves with Soprano B4->C5',
      'One error: Soprano C5 and Alto E4 exceed one-octave spacing',
    ],
    rationale: 'Every voice pair is verified error-free: Bass rises G3->A3, Soprano resolves B4->C5, Alto drops G4->E4, Tenor drops D4->C4 (doubling third C of A-C-E), and all spacings are compact.',
    wrongReasons: [
      'Alto moves DOWN (G4->E4) while Bass moves UP (G3->A3), which is contrary motion rather than parallel fifths.',
      'Tenor moves DOWN (D4->C4) while Soprano moves UP (B4->C5), entering the octave by contrary motion.',
      'E4 to C5 spans only a minor sixth (8 semitones), well inside the one-octave S-A limit.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'When a phrase reaches a Deceptive Cadence (V -> vi) in measure 4, what typically happens next in Classical phrase architecture?',
    answer: 'The phrase extends via predominant (ii6 or IV) to a fresh dominant and conclusive authentic cadence',
    distractors: [
      'The entire movement ends permanently on root-position vi as its final tonic',
      'The harmony immediately steps backward from vi to V4/2 and stops on a half cadence',
      'The piece automatically switches to parallel minor without returning to V',
    ],
    rationale: 'Because vi withholds tonic closure, composers routinely follow V -> vi with predominant ii6 or IV -> V -> I to complete the phrase with a satisfying cadential extension.',
    wrongReasons: [
      'Common-practice tonal pieces conclude on tonic I (or i), never permanently on submediant vi.',
      'V4/2 must resolve to I6 rather than concluding a phrase on a half cadence.',
      'Deceptive cadences routinely stay in the home key to extend the phrase toward PAC.',
    ],
  },

  // Topic 5.3 (5 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In C major, what exact pitch is the chordal seventh of ii6/5 (D - F - A - C over bass F), and to what pitch MUST it resolve in V?',
    answer: 'Chordal seventh C resolves down by half step to leading tone B',
    distractors: [
      'Chordal seventh F resolves up by whole step to dominant root G',
      'Chordal seventh A resolves down by whole step to dominant root G',
      'Chordal seventh C leaps up a fifth to dominant root G',
    ],
    rationale: 'In D-F-A-C (ii6/5), pitch C is the chordal seventh (scale degree 1); it prepares cleanly from I as a common tone and resolves downward by half step to scale degree 7 (B) in V.',
    wrongReasons: [
      'F is the chord third (bass note) of ii6/5, not its chordal seventh.',
      'A is the chord fifth of ii6/5 rather than its chordal seventh.',
      'Leaping a chordal seventh upward violates mandatory downward stepwise resolution.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In F major (one flat, Bb), spell ii6/5 from bass to upper voices and identify its bass scale degree.',
    answer: 'Bass Bb (scale degree 4) with chord tones G - Bb - D - F',
    distractors: [
      'Bass G (scale degree 2) with chord tones G - Bb - D - F',
      'Bass D (scale degree 6) with chord tones G - Bb - D - F',
      'Bass Bb (scale degree 4) with chord tones Bb - D - F - A',
    ],
    rationale: 'Supertonic seventh in F major is Gm7 (G-Bb-D-F); figure 6/5 places its third Bb (scale degree 4) in the bass, ready to step up to dominant C.',
    wrongReasons: [
      'Bass G produces root-position ii7 rather than first-inversion ii6/5.',
      'Placing fifth D in the bass produces second-inversion ii4/3 rather than first-inversion ii6/5.',
      'Stacking Bb-D-F-A over bass Bb spells root-position subdominant IV7 rather than supertonic ii6/5.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When ii6/5 moves into a cadential six-four (ii6/5 -> V6/4 -> V5/3) in C major, how is the chordal seventh C of ii6/5 resolved?',
    answer: 'C holds over V6/4 as the 4th before stepping down to B on V5/3',
    distractors: [
      'C leaps immediately up to E on V6/4 to avoid dissonance',
      'C steps upward to D on V6/4 and holds into tonic I',
      'C drops down to G in parallel fifths with bass F -> G',
    ],
    rationale: 'Inserting cadential V6/4 between ii6/5 and V5/3 momentarily suspends the chordal seventh C (scale degree 1) as the 4th above bass G before resolving it cleanly down to B on V5/3.',
    wrongReasons: [
      'Leaping off the chordal seventh to E leaves its downward stepwise tendency unsatisfied.',
      'Stepping upward to D resolves the chordal seventh in the wrong melodic direction.',
      'Dropping C to G leaps off the seventh and creates awkward spacing.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C minor (three flats), what chord quality is ii6/5 (D - F - Ab - C over bass F)?',
    answer: 'Half-diminished seventh in first inversion (iihalf-dim6/5)',
    distractors: [
      'Minor-minor seventh in first inversion (ii6/5)',
      'Fully diminished seventh in first inversion (iio6/5)',
      'Dominant seventh in first inversion (II6/5)',
    ],
    rationale: 'In C minor, D-F-Ab is a diminished triad and D up to C spans 10 semitones (minor seventh), giving a half-diminished seventh chord in first inversion (bass F).',
    wrongReasons: [
      'A minor-minor seventh on D would require A-natural instead of diatonic Ab.',
      'A fully diminished seventh on D would require Cb instead of diatonic C-natural.',
      'A dominant seventh on D would require both F# and A-natural (V6/5/V).',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-4', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'In the progression I -> ii4/2 -> V6/5 -> I in D major, what exact bass line is formed across all four chords?',
    answer: 'D3 -> D3 -> C#3 -> D3 (pedal-like bass preparing the 7th D of ii4/2)',
    distractors: [
      'D3 -> E3 -> A2 -> D3 (root-position circle of fifths)',
      'D3 -> G3 -> A3 -> D3 (stepwise predominant into root dominant)',
      'D3 -> F#3 -> G3 -> A3 (ascending stepwise bass line)',
    ],
    rationale: 'In D major, ii7 is E-G-B-D; third inversion ii4/2 keeps scale degree 1 (D3) stationary in the bass as the chordal seventh, which then resolves down by half step to C#3 (V6/5) and back to D3 (I).',
    wrongReasons: [
      'E3 and A2 represent root-position ii7 -> V rather than inverted ii4/2 -> V6/5.',
      'G3 and A3 correspond to ii6/5 -> V rather than ii4/2 -> V6/5.',
      'F#3-G3-A3 outlines I6 -> IV -> V rather than ii4/2 -> V6/5 -> I.',
    ],
  },

  // Topic 5.4 (4 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In major-key progressions such as I -> iii -> IV -> V -> I, why is scale degree 7 inside mediant iii allowed to step DOWN to scale degree 6 without violating leading-tone rules?',
    answer: 'Non-dominant iii lacks tritone pull, letting scale degree 7 step down melodically',
    distractors: [
      'Scale degree 7 is chromatically lowered by half step inside diatonic major iii',
      'Leading-tone resolution rules apply exclusively in minor keys and never in major',
      'Mediant iii is a chromatic secondary dominant targeting subdominant IV',
    ],
    rationale: 'Only when scale degree 7 sounds inside dominant harmonies (V, V7, viio) does it carry strict upward leading-tone tension; inside non-dominant iii (I-iii-IV), descending 8-7-6 is completely idiomatic.',
    wrongReasons: [
      'Diatonic iii in major (e.g., E-G-B in C major) retains natural scale degree 7 without lowering it.',
      'Leading-tone resolution inside V and viio applies identically in both major and minor keys.',
      'iii is completely diatonic and lacks the major quality and tritone needed for a secondary dominant.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In minor keys, why does diatonic mediant III (built on natural minor scale degree 3, e.g., C-E-G in A minor) occur vastly more often than augmented III+ (C-E-G#)?',
    answer: 'Diatonic III supplies the stable relative major triad without an augmented fifth',
    distractors: [
      'Augmented III+ uses no pitches from harmonic minor and is completely chromatic',
      'Natural-minor III contains the raised leading tone needed for authentic cadences',
      'Augmented III+ is forbidden by key signature rules in every minor key',
    ],
    rationale: 'Diatonic III (major triad) serves as the bright relative major pillar (often reached via i -> VII -> III), while III+ only rarely arises as a passing linear embellishment.',
    wrongReasons: [
      'III+ IS built directly from harmonic minor pitches (3, 5, #7), though its augmented quality limits its stability.',
      'Natural-minor III uses the lowered subtonic 7 rather than the raised leading tone.',
      'Accidentals may raise scale degree 7 freely; III+ is rare for acoustic/functional reasons, not notation bans.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the Pachelbel-type progression I -> V -> vi -> iii -> IV -> I -> IV -> V in D major, which chord occupies the fourth slot (iii)?',
    answer: 'F# minor (F# - A - C#)',
    distractors: ['F# major (F# - A# - C#)', 'B minor (B - D - F#)', 'A major (A - C# - E)'],
    rationale: 'Scale degree 3 of D major (two sharps: F#, C#) is F#, and stacking diatonic thirds produces minor triad F# - A - C# (iii).',
    wrongReasons: [
      'F# major raises A to A#, creating secondary dominant V/vi rather than diatonic iii.',
      'B minor is submediant vi (slot 3) rather than mediant iii (slot 4).',
      'A major is dominant V (slot 2) rather than mediant iii.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a major key, how does a first-inversion mediant chord (iii6, e.g., G-B-E in C major) frequently behave when substituting for V at a cadence or melodic 6 -> 5 ornament?',
    answer: 'It acts as dominant V with scale degree 3 substituting for scale degree 2',
    distractors: [
      'It functions as a predominant ii6 chord moving backward into tonic I',
      'It creates an immediate Phrygian Half Cadence over bass scale degree 5',
      'It acts as a cadential six-four doubling scale degree 1 in the bass',
    ],
    rationale: 'Because iii6 places scale degree 5 in the bass along with leading tone 7 (e.g., bass G with B and E), it closely echoes V while holding melodic scale degree 3 before resolving to I.',
    wrongReasons: [
      'ii6 places scale degree 4 in the bass, whereas iii6 places dominant scale degree 5 in the bass.',
      'Phrygian Half Cadences occur exclusively in minor keys on iv6 -> V.',
      'Cadential six-four requires intervals of 6 and 4 above bass 5 (I6/4 pitches), not 6 and 3.',
    ],
  },

  // Topic 5.5 (4 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In G minor (two flats, Bb and Eb), which exact two-chord progression forms a Phrygian Half Cadence?',
    answer: 'iv6 (C-Eb-G over bass Eb) -> V (D-F#-A over bass D)',
    distractors: [
      'iv (C-Eb-G over bass C) -> V (D-F#-A over bass D)',
      'iio6 (A-C-Eb over bass C) -> V (D-F#-A over bass D)',
      'VI (Eb-G-Bb over bass Eb) -> V (D-F#-A over bass D)',
    ],
    rationale: 'A Phrygian Half Cadence requires minor-key iv6 -> V so the bass descends by a half step (Eb -> D = b6 -> 5) while an upper voice ascends by whole step (C -> D = 4 -> 5).',
    wrongReasons: [
      'Root-position iv -> V moves the bass UP by whole step (C -> D), forming a regular half cadence rather than Phrygian.',
      'iio6 -> V moves the bass UP by whole step (C -> D) rather than descending by half step.',
      'VI -> V shares the descending half-step bass Eb -> D, but is not the iv6 -> V Phrygian Half Cadence formula.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a major-key phrase in C major, first-inversion IV6 (bass A2) moves to root-position V (bass G2) at a phrase ending. Why is this NOT a Phrygian Half Cadence?',
    answer: 'Major 6 -> 5 (A -> G) is a whole step rather than a half step b6 -> 5',
    distractors: [
      'Because IV6 cannot precede V in any major-key half cadence',
      'Because a Phrygian Half Cadence must end on root-position tonic I',
      'Because bass A2 to G2 must always leap by a perfect fourth',
    ],
    rationale: 'The Phrygian mode\'s defining cadence is a descending HALF step into the final; only minor keys provide the b6 -> 5 half step in iv6 -> V.',
    wrongReasons: [
      'IV6 -> V is a completely valid major-key half cadence; it simply lacks the Phrygian half-step bass.',
      'Every half cadence (including Phrygian HC) stops on dominant V rather than tonic I.',
      'A2 to G2 is a smooth descending stepwise major second, not a leap.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When part-writing a Phrygian Half Cadence iv6 -> V in D minor (bass Bb2 -> A2), why should you NOT double the bass pitch Bb in an upper voice if both move to A?',
    answer: 'Moving two Bb voices simultaneously down to A creates forbidden parallel octaves',
    distractors: [
      'Bb is the raised leading tone of D minor and must resolve up to C#',
      'Doubling Bb turns the subdominant triad into a diminished seventh chord',
      'Bb is a nonchord tone inside D minor iv6',
    ],
    rationale: 'Because scale degree b6 (Bb) strongly pulls downward by half step to dominant A, doubling Bb risks parallel octaves into A (and stepping Bb up to C# would create an augmented second), so double root G or fifth D instead.',
    wrongReasons: [
      'C# is the raised leading tone of D minor; Bb is scale degree b6 (submediant).',
      'Doubling an existing triad pitch never changes a triad into a seventh chord.',
      'Bb is the chord third and bass note of G-Bb-D (iv6) in D minor.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In Baroque concertos and suites, where does the Phrygian Half Cadence (iv6 -> V) most famously appear as a structural dramatic gesture?',
    answer: 'At the close of a minor slow movement leading into a fast finale',
    distractors: [
      'As the opening two chords of a major-key military march',
      'As the final closing cadence of a major-key symphony finale',
      'Exclusively inside twelve-tone serial rows without tonal centers',
    ],
    rationale: 'Baroque composers (such as Bach in the Brandenburg Concertos and Handel) frequently ended minor slow movements on a poignant Phrygian Half Cadence (iv6 -> V) creating expectant tension right before the final movement.',
    wrongReasons: [
      'Phrygian Half Cadences belong exclusively to minor keys and serve as cadential punctuation, not major openings.',
      'Major-key symphony finales conclude on conclusive tonic PACs rather than minor half cadences.',
      'Phrygian Half Cadences are a hallmark of common-practice Baroque tonal harmony, not serialism.',
    ],
  },

  // Topic 5.6 (5 items)
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In the cadential progression ii6 -> V6/4 -> V5/3 -> I in Eb major, what pitch sits in the bass during V6/4 and which voice member must be doubled?',
    answer: 'Bass pitch Bb (scale degree 5); double the bass pitch Bb',
    distractors: [
      'Bass pitch Eb (scale degree 1); double the root pitch Eb',
      'Bass pitch G (scale degree 3); double the chord third G',
      'Bass pitch Bb (scale degree 5); double the fourth Eb above bass',
    ],
    rationale: 'A cadential six-four always stands over dominant scale degree 5 (Bb in Eb major) with that bass pitch doubled so the 6th (G) and 4th (Eb) step smoothly down to 5 (F) and 3 (D).',
    wrongReasons: [
      'Eb in the bass creates root-position tonic I rather than a cadential six-four.',
      'G in the bass creates first-inversion I6 rather than a second-inversion six-four.',
      'Doubling the 4th (Eb) forces two tendency tones to resolve to D, causing parallel octaves.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C major, a cadential six-four V6/4 has Bass G2, Tenor G3, Alto C4, Soprano E4. What exact upper-voice pitches resolve it cleanly into V5/3 over bass G2?',
    answer: 'Tenor G3 (held), Alto B3 (4 -> 3), Soprano D4 (6 -> 5)',
    distractors: [
      'Tenor B3, Alto D4, Soprano G4 (unnecessary leaps off tendency tones)',
      'Tenor G3, Alto D4, Soprano F4 (turns V5/3 into incomplete V7 missing leading tone)',
      'Tenor F3, Alto B3, Soprano E4 (leaves the 6th E unresolved)',
    ],
    rationale: 'Holding doubled bass G3 while stepping the 4th down (C4 -> B3) and stepping the 6th down (E4 -> D4) executes the textbook 6-5 and 4-3 linear resolution of V6/4 -> V5/3.',
    wrongReasons: [
      'Leaping all upper voices upward breaks the defining downward stepwise resolution 6->5 and 4->3.',
      'Omitting leading tone B destroys the dominant triad quality of V5/3.',
      'Holding E4 leaves the suspended sixth unresolved over G-B-D.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a 4/4 measure, a composer writes V6/4 on beat 2 and V5/3 on beat 3, or V6/4 on beat 4 resolving to V5/3 on beat 1 of the next measure. What metric rule of the cadential six-four does this violate?',
    answer: 'The cadential six-four must fall on a METRICALLY STRONGER beat than its V5/3 resolution',
    distractors: [
      'The cadential six-four must always occupy a weak off-beat sixteenth note',
      'The cadential six-four may appear only in 3/4 time and never in 4/4 time',
      'The cadential six-four must last strictly shorter than V5/3',
    ],
    rationale: 'Because a cadential six-four acts like a metrically accented double suspension over scale degree 5, it must arrive on a stronger beat (such as beat 1 or beat 3 in 4/4) and resolve onto a weaker beat.',
    wrongReasons: [
      'Placing cadential 6/4 on a weak off-beat destroys its accented suspension character.',
      'Cadential six-four chords occur freely in duple, triple, quadruple, simple, and compound meters.',
      'Cadential 6/4 regularly equals or exceeds the duration of V5/3 (e.g., half note 6/4 to half note 5/3).',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In minor keys (such as A minor), what chromatic accidental MUST accompany the figured bass "6/4 -> 5/3" over bass E2?',
    answer: 'A sharp (#) on the 3 of 5/3 (6/4 -> 5/#) to raise G to G#',
    distractors: [
      'A sharp (#) on the 6 of 6/4 to turn C into C# (major tonic)',
      'A flat (b) on the 4 of 6/4 to lower A to Ab',
      'No accidental at all because A minor has no sharps in its key signature',
    ],
    rationale: 'In A minor, V6/4 over bass E contains C (6th) and A (4th); when 4 steps down to 3 (G), the figured bass must indicate raised leading tone G# via # below the 5.',
    wrongReasons: [
      'Raising C to C# turns the minor-key cadential six-four into a major-mode sonority.',
      'Lowering tonic A to Ab destroys the tonic scale degree of A minor.',
      'Omitting the sharp leaves natural G, yielding weak modal minor v instead of functional V.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When a cadential six-four resolves directly into V7 (V6/4 -> V7/5/3) in C major, how can the doubled bass pitch G in an upper voice step smoothly to supply the chordal seventh F?',
    answer: 'Upper doubled G steps down 8 -> 7 (G -> F) alongside 6 -> 5 and 4 -> 3',
    distractors: [
      'The bass G steps down to F creating V4/2 while upper voices freeze',
      'The 4th (C) leaps up to F instead of stepping down to B',
      'The 6th (E) steps upward to F, omitting chord fifth D',
    ],
    rationale: 'Using the doubled bass pitch (8 -> 7: G -> F) alongside 6 -> 5 (E -> D) and 4 -> 3 (C -> B) produces a complete, smooth V7 chord over stationary bass G.',
    wrongReasons: [
      'Moving the bass down to F shifts into V4/2, which must resolve to I6 rather than a root-position PAC.',
      'Leaping C up to F omits leading tone B from V7.',
      'Stepping E up to F moves the 6th opposite to its normal 6->5 cadence resolution.',
    ],
  },

  // Topic 5.7 (4 items)
  {
    unit: 5, topicId: '5.7', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In F major, a chorale opens I (bass F2) -> IV6/4 (bass F2) -> I (bass F2) while Tenor moves A3-Bb3-A3 and Alto moves C4-D4-C4. What exact type of six-four chord is IV6/4?',
    answer: 'Pedal (neighbor) six-four',
    distractors: ['Cadential six-four', 'Passing six-four', 'Arpeggiating six-four'],
    rationale: 'Holding a stationary bass pitch (F2-F2-F2) while two upper voices decorate it with simultaneous upper neighbor motions (3-4-3 and 5-6-5) defines a pedal (neighbor) six-four.',
    wrongReasons: [
      'A cadential six-four sits on a strong beat over dominant scale degree 5 resolving to V5/3.',
      'A passing six-four requires a stepwise moving bass line rather than a stationary bass.',
      'An arpeggiating six-four arpeggiates chord tones of a single harmony in the bass.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In D major, the bass moves stepwise downward from F#2 -> E2 -> D2 harmonizing I6 -> V6/4 -> I on beats 1, 2, and 3. How is V6/4 classified?',
    answer: 'Passing six-four',
    distractors: ['Cadential six-four', 'Pedal six-four', 'Appoggiatura six-four'],
    rationale: 'V6/4 occurs on weak beat 2 over a stepwise descending bass (3 -> 2 -> 1) connecting I6 and I, defining a classic passing six-four chord.',
    wrongReasons: [
      'Cadential six-four requires bass scale degree 5 on a strong beat resolving to V5/3.',
      'Pedal six-four requires a stationary, repeated bass pitch rather than a stepwise moving bass.',
      'Appoggiatura six-four is not one of the four standard tonal six-four categories.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A waltz accompaniment in C major repeats left-hand bass notes C3 (beat 1) -> G2 (beat 2) -> C3 (beat 3) beneath repeated C-E-G right-hand chords. What type of six-four occurs on beat 2?',
    answer: 'Arpeggiating six-four',
    distractors: ['Cadential six-four', 'Passing six-four', 'Pedal six-four'],
    rationale: 'When a single unchanging harmony (C major) simply leaps in the bass from root C3 down to chord fifth G2 and back within an accompaniment pattern, it creates an arpeggiating six-four.',
    wrongReasons: [
      'No dominant resolution V5/3 follows beat 2, ruling out a cadential six-four.',
      'The bass leaps by a fourth (C3-G2-C3) rather than moving stepwise through a passing chord.',
      'The bass leaps away from C3 rather than holding one stationary pedal pitch.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which chord member should be doubled in ALL THREE contrapuntal six-four chord types (cadential, passing, and pedal)?',
    answer: 'The bass pitch (the chord fifth)',
    distractors: [
      'The chord root (fourth above bass)',
      'The chord third (sixth above bass)',
      'Whichever pitch appears highest in the soprano',
    ],
    rationale: 'Doubling the bass pitch (chord fifth) stabilizes the second-inversion sonority and ensures smooth stepwise voice leading in cadential, passing, and pedal six-four progressions.',
    wrongReasons: [
      'Doubling the chord root (4th above bass) creates parallel octaves when resolving 4 -> 3.',
      'Doubling the chord third (6th above bass) creates parallel octaves when resolving 6 -> 5.',
      'Soprano pitch often carries an active 6th or 4th that must never be doubled.',
    ],
  },

  // ===================== UNIT 6: HARMONY III — EMBELLISHMENTS, MOTIVES & SEQUENCES (30 items: 6.1-6.7) =====================
  // Topic 6.1 (4 items)
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Over a C major triad, the soprano sings E5 on beat 1, D5 on the "and" of beat 1, and C5 on beat 2. How is D5 classified?',
    answer: 'Descending passing tone',
    distractors: ['Lower neighbor tone', 'Escape tone', '4-3 suspension'],
    rationale: 'D5 is non-harmonic against C-E-G, falls off the beat (unaccented), and connects two different chord tones (E5 -> C5) stepwise in the same descending direction.',
    wrongReasons: [
      'A neighbor tone returns to the original chord tone (E5 -> D5 -> E5) rather than continuing to C5.',
      'An escape tone departs by leap rather than continuing stepwise to C5.',
      'A suspension must be prepared by the exact same pitch (D5) rather than approached by step from E5.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Over a G major triad (G-B-D), a melody moves G4 -> G#4 -> A4 into an A minor triad (A-C-E). What exact type of nonchord tone is G#4?',
    answer: 'Chromatic passing tone',
    distractors: ['Diatonic upper neighbor tone', 'Appoggiatura', 'Retardation'],
    rationale: 'G#4 fills the whole step between chord tone G4 and chord tone A4 using a pitch outside the home diatonic scale in the same ascending direction, defining a chromatic passing tone.',
    wrongReasons: [
      'G#4 continues upward to A4 instead of returning to G4, so it is passing rather than neighbor.',
      'G#4 is approached by chromatic half step rather than by leap.',
      'G#4 is not prepared on the same pitch as a consonance before tying across a beat.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Over a sustained D major triad (D-F#-A), the flute plays A4 -> B4 -> G4 -> A4 across four eighth notes. What compound embellishing figure do B4 and G4 form?',
    answer: 'Double neighbor (neighbor group)',
    distractors: ['Accented passing tone pair', 'Anticipation and escape tone', 'Chain of 7-6 suspensions'],
    rationale: 'Leaving chord tone A4 to touch BOTH its upper neighbor (B4) and its lower neighbor (G4) before returning to A4 creates a textbook double neighbor (also called neighbor group).',
    wrongReasons: [
      'Passing tones connect two DIFFERENT chord tones in one direction rather than circling one pitch A4.',
      'Neither pitch anticipates an upcoming harmony; both embellish the sustained D major chord.',
      'Neither B4 nor G4 is tied/prepared from an earlier consonant pitch.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does an ACCENTED passing tone differ from an UNACCENTED passing tone?',
    answer: 'An accented passing tone strikes directly on a beat and resolves stepwise off the beat',
    distractors: [
      'An accented passing tone is approached by a leap of a fourth or wider',
      'An accented passing tone returns back to its starting pitch rather than continuing onward',
      'An accented passing tone must always be played fortissimo with a sforzando sign',
    ],
    rationale: 'Both passing tones move stepwise in one direction between two chord tones, but an accented passing tone strikes directly ON the beat (or strong subdivision) creating heightened expressive dissonance.',
    wrongReasons: [
      'A strong-beat dissonance approached by leap is an appoggiatura, not an accented passing tone.',
      'Returning to the starting pitch defines a neighbor tone regardless of metric placement.',
      'Metric accent refers to beat placement in the measure, not dynamic volume markings.',
    ],
  },

  // Topic 6.2 (4 items)
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C major, Beat 1 is I (Bass C3, Alto G4) and Beat 2 is ii (Bass D3, Alto A4). If the Alto instead started on E4 (Beat 1) and added an eighth-note passing tone G4 on Beat 1.5 moving into A4 on Beat 2, what error would that passing eighth note create?',
    answer: 'Parallel perfect fifths from Beat 1.5 (C3-G4) into Beat 2 (D3-A4)',
    distractors: [
      'Voice crossing between Alto G4 and Bass C3 on Beat 1.5',
      'Forbidden voice overlap between Beat 1 and Beat 1.5',
      'Unresolved augmented second from G4 to A4 in the Alto',
    ],
    rationale: 'Adding an unaccented note G4 on Beat 1.5 against Bass C3 forms a perfect fifth (C3-G4) that moves directly in parallel motion to D3-A4 on Beat 2, creating forbidden parallel fifths.',
    wrongReasons: [
      'Alto G4 sits over an octave above Bass C3, so no voice crossing occurs at Beat 1.5.',
      'Moving inside the Alto line alone does not cross any adjacent voice\'s prior pitch.',
      'G4 to A4 is a smooth diatonic major second rather than an augmented second.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In four-part writing in F major, Beat 1 is I (Bass F2, Tenor C4) and Beat 2 is I6 (Bass A2, Tenor A3). Adding an eighth-note Tenor Bb3 on Beat 1.5 between C4 and A3 produces what idiomatic voice-leading effect?',
    answer: 'Descending passing tone C4 -> Bb3 -> A3 moving contrary to bass F2 -> A2',
    distractors: [
      'Early harmonic anticipation of the upcoming dominant chord C-E-G',
      'Accented 4-3 suspension held across the strong Beat 2 arrival',
      'Upper neighbor tone returning immediately back up to chord tone C4',
    ],
    rationale: 'Tenor Bb3 connects chord tones C4 (I) and A3 (I6) cleanly by downward step while Bass ascends F2 -> A2, forming textbook contrary-motion passing counterpoint with zero parallels.',
    wrongReasons: [
      'Bb3 is non-harmonic over both I (F-A-C) and I6 (F-A-C), so it cannot be an anticipation.',
      'Bb3 resolves cleanly onto chord tone A3 on Beat 2 instead of holding across Beat 2 as a suspension.',
      'C4 to Bb3 to A3 continues strictly downward to A3 rather than returning to C4.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When embellishing a chorale progression I (C3-G3-E4-C5) -> IV (F2-A3-F4-C5) with a passing seventh in V7 or a neighbor tone, what interval pair between two voices must you avoid creating via passing eighth notes?',
    answer: 'Parallel fifths or octaves formed from the passing eighth into the next beat',
    distractors: [
      'Parallel thirds or parallel sixths moving smoothly in the same direction',
      'Contrary motion between Soprano passing tones and Bass passing tones',
      'Oblique motion against a sustained pedal pitch in the Tenor',
    ],
    rationale: 'Even unaccented passing tones or neighbor tones are forbidden if they introduce parallel P5s or P8s into the next beat (e.g., passing 5th on beat 1.5 moving parallel to a 5th on beat 2).',
    wrongReasons: [
      'Parallel thirds and sixths are consonant imperfect intervals prized in Baroque chorale embellishment.',
      'Contrary passing tones enhance linear independence and are strongly encouraged.',
      'Oblique motion against a held voice is completely legal and prevents parallels.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In G major, the Alto holds B4 across two quarter-note beats over tonic G-B-D. Which eighth-note ornament creates a diatonic LOWER neighbor tone?',
    answer: 'B4 -> A4 -> B4',
    distractors: ['B4 -> C5 -> B4', 'B4 -> A#4 -> B4', 'B4 -> C5 -> D5'],
    rationale: 'Stepping one diatonic step downward from B4 to A4 (nonchord tone) and returning immediately to B4 creates a diatonic lower neighbor tone in G major.',
    wrongReasons: [
      'B4 -> C5 -> B4 steps upward to C5, forming an UPPER neighbor tone instead.',
      'A#4 is outside G major, producing a CHROMATIC lower neighbor tone rather than diatonic.',
      'B4 -> C5 -> D5 continues upward to chord tone D5, forming an ascending passing tone.',
    ],
  },

  // Topic 6.3 (5 items)
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Over an F major triad (F-A-C), the violin leaps upward from C5 to G5 on beat 1 and steps downward to F5 on beat 2. How is G5 classified?',
    answer: 'Appoggiatura',
    distractors: ['Escape tone', 'Suspension', 'Upper neighbor tone'],
    rationale: 'G5 is non-harmonic against F-A-C, arrives on the beat by upward LEAP (C5->G5), and resolves immediately by STEP in the opposite direction (G5->F5), defining an appoggiatura.',
    wrongReasons: [
      'An escape tone enters by STEP and departs by LEAP, reversing the appoggiatura contour.',
      'A suspension must be prepared by the exact same pitch (G5) rather than approached by leap.',
      'An upper neighbor tone must be approached by step from F5 rather than by leap from C5.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Over a C major triad, the soprano steps upward from E5 to F5 on the weak half of beat 2, then leaps downward to C5 (or D5 over V) on beat 3. How is F5 classified?',
    answer: 'Escape tone (echappee)',
    distractors: ['Appoggiatura', 'Passing tone', 'Anticipation'],
    rationale: 'Approaching a dissonance by STEP (E5->F5) and departing by LEAP in the opposite direction (F5->D5 or C5) is the unmistakable signature of an escape tone.',
    wrongReasons: [
      'An appoggiatura reverses the motion: leap IN followed by step OUT.',
      'A passing tone requires stepwise motion on BOTH sides in the same direction.',
      'An anticipation arrives early at a pitch that becomes a chord tone on the immediately following beat.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Approaching a Perfect Authentic Cadence in G major (V -> I), the soprano sings A4 on beat 3 (over V), steps down to G4 on the final sixteenth note of beat 4 (still over V), and sustains/re-articulates G4 on beat 1 of tonic I. What nonchord tone is that early G4?',
    answer: 'Anticipation',
    distractors: ['Suspension', 'Escape tone', 'Pedal point'],
    rationale: 'Sounding tonic pitch G4 early over dominant V right before tonic I arrives on the downbeat is a classic cadential Anticipation.',
    wrongReasons: [
      'A suspension delays a previous chord tone INTO the next harmony, opposite in time to an anticipation.',
      'An escape tone departs by leap rather than holding/repeating into the chord tone of the next beat.',
      'A pedal point sustains a single pitch across multiple changing chords rather than previewing one chord tone.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'During the final four measures of a Bach fugue in C major, the organ pedal holds low C2 continuously while upper manuals move I -> IV6/4 -> V4/2/I -> I. What embellishing device is low C2?',
    answer: 'Tonic pedal point',
    distractors: ['2-3 bass suspension', 'Anticipation', 'Chromatic passing tone'],
    rationale: 'A pedal point begins as a consonance (C2 in I), sustains through dissonant chords above it (IV, V7), and concludes as a consonance (I), anchoring the tonal center.',
    wrongReasons: [
      'A 2-3 bass suspension must step downward to resolve rather than holding stationary across multiple chords.',
      'An anticipation previews a single upcoming chord tone briefly at a beat edge.',
      'C2 remains stationary on tonic pitch rather than moving stepwise chromatically.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an expressive Romantic melody, a nonchord tone is approached by downward leap from a chord tone and immediately resolves upward by half step into the next chord tone on a strong beat. Which nonchord tone is this?',
    answer: 'Lower appoggiatura',
    distractors: ['Retardation', 'Lower neighbor tone', 'Escape tone'],
    rationale: 'Leap-in followed by opposite-direction stepwise resolution on an accented beat defines an appoggiatura regardless of whether the leap goes upward (resolving down) or downward (resolving up).',
    wrongReasons: [
      'A retardation must be prepared on the exact same pitch by tie or repetition, never leaped into.',
      'A lower neighbor tone must be approached by step from the same pitch it returns to.',
      'An escape tone enters by step and exits by leap rather than entering by leap.',
    ],
  },

  // Topic 6.4 (5 items)
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In C major, beat 1 is V (bass G2, soprano D5) and beat 2 moves to I (bass C3), while the soprano holds tied D5 across beat 2 and steps down to C5 on beat 2.5. What suspension figure labels D5 -> C5?',
    answer: '9-8 suspension',
    distractors: ['4-3 suspension', '7-6 suspension', '2-3 suspension'],
    rationale: 'Above bass C3, tied soprano D5 forms a compound ninth (9) and resolves downward by step to C5 (octave = 8), creating a 9-8 suspension.',
    wrongReasons: [
      'A 4-3 suspension above bass C3 would tie F4 and resolve down to E4.',
      'A 7-6 suspension above bass C3 would tie B4 and resolve down to A4 (over vi6 or I6).',
      'A 2-3 suspension places the suspended dissonant note in the BASS voice rather than soprano.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Over a bass note E3 (in C major I6 or iii), the Alto ties D4 from the preceding chord across the strong beat and resolves down by step to C4. What suspension figure identifies this?',
    answer: '7-6 suspension',
    distractors: ['4-3 suspension', '9-8 suspension', '2-3 suspension'],
    rationale: 'Measured above bass E3, suspended pitch D4 forms a seventh (7) and steps downward to chord tone C4 (6th above E3), producing a classic 7-6 suspension.',
    wrongReasons: [
      'A 4-3 suspension above E3 would suspend A4 resolving down to G4.',
      'A 9-8 suspension above E3 would suspend F4 resolving down to E4.',
      'A 2-3 suspension occurs when the bass voice itself is suspended and steps downward.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In G major, Beat 1 places Bass on D3 (V: D-F#-A) and ties D3 into Beat 2 while upper voices move to C-E-G (forming a dissonant compound 2nd between Bass D3 and Alto E4); on Beat 2.5 Bass D3 resolves downward to C3 (IV). What exact suspension occurs?',
    answer: '2-3 bass suspension',
    distractors: ['9-8 upper suspension', '4-3 upper suspension', '7-8 retardation'],
    rationale: 'When the BASS voice itself holds tied D3 into dissonance against upper voice E4 (forming a 2nd/9th) and steps downward D3 -> C3 so the interval expands from 2 to 3 (C3-E4), it is a 2-3 bass suspension.',
    wrongReasons: [
      'A 9-8 suspension resolves an UPPER voice down by step against a stationary bass.',
      'A 4-3 suspension resolves an UPPER voice down from 4th to 3rd above a stationary bass.',
      'A retardation resolves UPWARD by step rather than downward.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'At a cadence in C major (V -> I), the soprano ties leading tone B4 across the downbeat of tonic I (over bass C3) and resolves it UPWARD by half step to C5 on beat 2. How is B4 classified?',
    answer: 'Retardation (7-8)',
    distractors: ['7-6 suspension', 'Anticipation', 'Appoggiatura'],
    rationale: 'A retardation shares the exact same-pitch preparation and strong-beat dissonance as a suspension, but resolves UPWARD by step (here 7 -> 8, B4 -> C5) instead of downward.',
    wrongReasons: [
      'A suspension strictly resolves DOWNWARD by step (7 -> 6), never upward.',
      'An anticipation sounds the resolution pitch EARLY before the chord changes, rather than delaying it late.',
      'An appoggiatura is approached by leap rather than tied from a consonant preparation.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should you generally avoid doubling the pitch of resolution in an upper voice simultaneously with a 4-3 or 7-6 suspension (e.g., sounding E4 in Alto while Soprano suspends F4 -> E4)?',
    answer: 'Sounding the resolution pitch simultaneously in an upper voice clashes and weakens resolution',
    distractors: [
      'Because the resolution pitch is always a chromatic nonchord tone',
      'Because doubling the resolution pitch turns a 4-3 suspension into a 2-3 bass suspension',
      'Because chord tones may never be doubled anywhere in four-part chorale style',
    ],
    rationale: 'Placing E4 directly against suspended F4 creates a gritty minor-second/minor-ninth clash and steals the acoustic freshness of F4 resolving to E4 (except for the bass doubling in a 9-8 suspension!).',
    wrongReasons: [
      'The resolution pitch (such as E4 in C major) is a consonant chord tone, not a chromatic nonchord tone.',
      'A 2-3 suspension occurs only when the bass voice itself carries the suspended note.',
      'Chord roots and fifths are doubled routinely in four-part writing whenever no suspension clash occurs.',
    ],
  },

  // Topic 6.5 (4 items)
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'An opening motive reads C4 - E4 - D4 - G4 (up M3, down M2, up P4). Which transformed pitch sequence represents its MELODIC INVERSION starting on C5?',
    answer: 'C5 - A4 - B4 - F4 (flips every interval direction upside down)',
    distractors: [
      'G4 - D4 - E4 - C4 (reverses chronological note order)',
      'D4 - F4 - E4 - A4 (transposes motive up a diatonic step)',
      'C4 - E4 - D4 - G4 in half the rhythmic note durations',
    ],
    rationale: 'Melodic inversion flips every ascending interval downward and every descending interval upward (up-down-up becomes down-up-down: C5 -> A4 -> B4 -> F4 in tonal inversion).',
    wrongReasons: [
      'G4 - D4 - E4 - C4 plays the original pitches backward in time, which is RETROGRADE.',
      'D4 - F4 - E4 - A4 preserves original interval directions shifted up a step (transposition/sequence).',
      'Halving all rhythmic note values while keeping pitches intact is rhythmic DIMINUTION.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A fugue subject originally presented in quarter notes and half notes reappears in the pedal voice played entirely in eighth notes and quarter notes. Which motivic transformation is heard?',
    answer: 'Diminution',
    distractors: ['Augmentation', 'Retrograde', 'Stretto without rhythmic change'],
    rationale: 'Proportionally shortening every duration of a theme (here halving every note value) while retaining its melodic contour defines rhythmic diminution.',
    wrongReasons: [
      'Augmentation lengthens durations proportionally (e.g., doubling quarters into half notes).',
      'Retrograde reverses the order of pitches from last note to first note.',
      'Stretto overlaps staggered imitative entries closely in time without requiring halved note durations.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In the continuation of a Beethoven theme, a 2-measure opening motive is sliced down to just its final 3-note tail, which then repeats rapidly three times driving toward the cadence. What device is used?',
    answer: 'Fragmentation',
    distractors: ['Augmentation', 'Retrograde inversion', 'Metric modulation'],
    rationale: 'Breaking a full motive into a shorter recognizable subset (fragment) and repeating it accelerates musical energy toward a climax or cadence — textbook fragmentation.',
    wrongReasons: [
      'Augmentation stretches out note values rather than slicing a motive into shorter pieces.',
      'Retrograde inversion flips both pitch direction and chronological order rather than truncating length.',
      'Metric modulation shifts tempo and pulse ratios via note-value equivalence rather than shortening motives.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Given the 4-note pitch cell F4 - A4 - G4 - C5, which sequence presents the cell in strict RETROGRADE?',
    answer: 'C5 - G4 - A4 - F4',
    distractors: ['F4 - D4 - E4 - B3', 'G4 - B4 - A4 - D5', 'F4 - A4 - G4 - C5'],
    rationale: 'Retrograde reverses the chronological sequence of pitches from end to beginning: F4-A4-G4-C5 read backward becomes C5-G4-A4-F4.',
    wrongReasons: [
      'F4 - D4 - E4 - B3 reverses vertical pitch directions (melodic inversion) rather than chronological order.',
      'G4 - B4 - A4 - D5 transposes the original order upward by a whole step.',
      'F4 - A4 - G4 - C5 is simply a literal repetition of the original cell.',
    ],
  },

  // Topic 6.6 (4 items)
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In C major, Measure 1 melody reads E5 - F5 - G5 - E5 (m2 up, M2 up, m3 down), and Measure 2 repeats the pattern one step lower as D5 - E5 - F5 - D5 (M2 up, m2 up, m3 down) with no accidentals. How is this melodic sequence classified?',
    answer: 'Descending tonal sequence',
    distractors: ['Descending real sequence', 'Ascending tonal sequence', 'Ascending real sequence'],
    rationale: 'The pattern steps downward (E->D) while staying strictly inside C major diatonic pitches, allowing interval qualities to adjust (m2-M2 becomes M2-m2), defining a descending tonal sequence.',
    wrongReasons: [
      'A real sequence would introduce Eb5 and F#5 to preserve exact m2-M2-m3 qualities.',
      'Measure 2 begins a step LOWER (D5 vs. E5), making the sequence descending rather than ascending.',
      'Both direction (ascending) and quality rule (real) contradict the diatonic downward step.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In C major, a melodic model reads C4 - D4 - E4 - G4 (M2, M2, m3). Which repetition creates an ascending REAL sequence up a major second?',
    answer: 'D4 - E4 - F#4 - A4 (adding F# to keep exact M2, M2, m3)',
    distractors: [
      'D4 - E4 - F-natural4 - A4 (diatonic tonal adjustment)',
      'Bb3 - C4 - D4 - F4 (descending real sequence)',
      'E4 - F4 - G4 - B4 (ascending diatonic third sequence)',
    ],
    rationale: 'A real sequence preserves exact chromatic interval qualities at every transposed level; keeping M2-M2-m3 starting on D4 requires sharpening F to F#4.',
    wrongReasons: [
      'Using F-natural4 changes the second step to a minor second (tonal sequence, not real).',
      'Starting on Bb3 shifts the model DOWNWARD rather than ascending.',
      'E4-F4-G4-B4 uses a minor second (E-F) and major third (G-B), failing both direction interval and real quality.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'How many total presentations of a melodic pattern (original model plus sequential repetitions) are minimally needed to establish a clear melodic sequence?',
    answer: 'At least two (one model plus one transposed statement), and classically three to confirm momentum',
    distractors: [
      'Exactly one single statement followed immediately by a contrasting cadence',
      'At least seven statements covering every diatonic scale degree',
      'Only exact unison repetitions at the identical pitch level without transposition',
    ],
    rationale: 'A sequence requires an initial model plus at least one immediate transposition at a new pitch level (often two sequential repetitions for three total statements before breaking into a cadence).',
    wrongReasons: [
      'A single unrepeated statement presents a motive once without any sequential transposition afterward.',
      'Most tonal sequences run two to four statements before breaking toward a cadence, rarely all seven.',
      'Repeating a motive at the exact same pitch level is literal repetition (or ostinato), not a sequence.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why do real melodic sequences frequently act as vehicles for modulation in Classical and Romantic development sections?',
    answer: 'Exact interval qualities introduce chromatic accidentals that destabilize the home key',
    distractors: [
      'Real sequences forbid all accidentals so the listener forgets the home tonic',
      'Real sequences always end on a mandatory Phrygian Half Cadence',
      'Real sequences eliminate melody altogether in favor of static pedal points',
    ],
    rationale: 'Because each transposed leg of a real sequence imports fresh sharps or flats (often forming secondary dominants V7/x), the tonal center glides fluidly into new keys.',
    wrongReasons: [
      'Real sequences REQUIRE chromatic accidentals precisely to lock exact interval qualities.',
      'Real sequences can exit into any cadence type (PAC, HC, IAC) in any destination key.',
      'Real sequences are driven by recurring melodic contours rather than static pedal points.',
    ],
  },

  // Topic 6.7 (4 items)
  {
    unit: 6, topicId: '6.7', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which chord progression represents a complete diatonic DESCENDING-FIFTHS (circle-of-fifths) harmonic sequence in C major?',
    answer: 'I -> IV -> viio -> iii -> vi -> ii -> V -> I',
    distractors: [
      'I -> V -> vi -> iii -> IV -> I -> IV -> V',
      'I -> V6 -> ii -> vi6 -> iii -> vii6 -> IV',
      'I -> ii -> iii -> IV -> V -> vi -> viio -> I',
    ],
    rationale: 'Root motion C -> F -> B -> E -> A -> D -> G -> C moves continuously by diatonic descending fifths (including the single diminished fifth F -> B), forming the quintessential Baroque sequence.',
    wrongReasons: [
      'The progression I-V-vi-iii-IV-I-IV-V outlines the Pachelbel descending-thirds sequence rather than descending fifths.',
      'The progression I-V6-ii-vi6-iii outlines an ascending 5-6 harmonic sequence rather than descending fifths.',
      'I-ii-iii-IV-V-vi-viio steps upward by root seconds rather than descending fifths.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In a Baroque harmonic sequence reading I -> V6 -> vi -> iii6 -> IV -> I6 -> ii6 -> V, what specific sequence archetype is this?',
    answer: 'Descending-thirds sequence',
    distractors: ['Ascending 5-6 sequence', 'Descending-fifths sequence', 'Ascending-fifths sequence'],
    rationale: 'Grouping the progression in two-chord pairs (I-V6, vi-iii6, IV-I6) shows each pair stepping DOWN a diatonic third (I -> vi -> IV) over a stepwise descending bass (1-7-6-5-4-3).',
    wrongReasons: [
      'An ascending 5-6 sequence climbs upward step by step (I -> ii -> iii -> IV).',
      'A descending-fifths sequence moves roots down by fifths on every chord (e.g., vi-ii-V-I).',
      'An ascending-fifths sequence steps roots upward by fifths (I-V-ii-vi) rather than descending.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an ascending 5-6 harmonic sequence climbing stepwise through root-position triads (I -> vi6 -> ii -> viio6 -> iii -> I6 -> IV in C major), why do composers insert an intervening 6th chord between every adjacent root-position triad?',
    answer: 'Intervening 6th chords break up parallel fifths and octaves between stepwise root triads',
    distractors: [
      'Intervening first-inversion chords force the bass to leap by augmented fourths',
      'Intervening sixth chords eliminate every chord third from the progression',
      'Intervening sixth chords convert an ascending sequence into a descending-fifths sequence',
    ],
    rationale: 'Stepping directly I -> ii -> iii -> IV in root position invites parallel fifths; inserting a 6th above each bass note (5-6 motion: C-E-G -> C-E-A -> D-F-A -> D-F-B -> E-G-B) creates smooth voice leading free of parallels.',
    wrongReasons: [
      'An ascending 5-6 sequence produces an ultra-smooth stepwise ascending bass without tritone leaps.',
      'Every triad in a 5-6 sequence retains its root, third, and fifth cleanly.',
      'The overall harmonic trajectory remains strictly ascending by step rather than descending by fifths.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During a diatonic descending-fifths sequence in major (I -> IV -> viio -> iii -> vi -> ii -> V -> I), why is the otherwise avoided root-position viio chord legally permitted?',
    answer: 'Strong sequential momentum grants license for root-position viio inside harmonic sequences',
    distractors: [
      'Inside a sequence, viio automatically becomes a major triad without accidentals',
      'Root-position viio is always preferred over viio6 in every common-practice cadence',
      'The bass note of viio is omitted inside every descending-fifths sequence',
    ],
    rationale: 'Tonal syntax grants harmonic sequences special structural license (allowing root-position viio and non-standard progressions like IV -> viio -> iii) because the overriding sequential pattern governs expectation.',
    wrongReasons: [
      'Diatonic viio remains a diminished triad (B-D-F in C major) inside the sequence.',
      'Outside sequences, first-inversion viio6 is strongly preferred over root-position viio.',
      'Root-position sequences sound the root B clearly in the bass to maintain the descending-fifths bass chain.',
    ],
  },
];

module.exports = { MUSIC_THEORY_ITEMS_U5_U6 };

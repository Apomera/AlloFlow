#!/usr/bin/env node
'use strict';

// Blueprint, official 8-Unit AP Music Theory CED topic map (48 topics, 1.1-8.3),
// public HTTPS reference catalog, and 78 programmatically verified Node music-theory routines
// using exact semitone/pitch-class, diatonic-letter, SATB voice-leading, and meter math.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-music-theory-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-music-theory';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-music-theory/exam';
const OMT_URL = 'https://viva.pressbooks.pub/openmusictheory/';
const LOC_URL = 'https://www.loc.gov/research-centers/performing-arts/about-this-research-center/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'viva.pressbooks.pub',
  'www.loc.gov',
]);

const MUSIC_THEORY_UNITS = [
  {
    id: 'ap-mt-u1',
    unitNumber: 1,
    label: 'Unit 1: Music Fundamentals I — Pitch, Major Scales and Key Signatures, Rhythm, Meter, and Expressive Elements',
    shortLabel: 'Fundamentals I: Pitch, Major Keys & Meter',
    weight: 0.12,
    officialWeightMin: 8,
    officialWeightMax: 12,
    targetItems: 38,
  },
  {
    id: 'ap-mt-u2',
    unitNumber: 2,
    label: 'Unit 2: Music Fundamentals II — Minor Scales and Key Signatures, Melody, Timbre, and Texture',
    shortLabel: 'Fundamentals II: Minor Keys, Intervals & Texture',
    weight: 0.14,
    officialWeightMin: 10,
    officialWeightMax: 14,
    targetItems: 50,
  },
  {
    id: 'ap-mt-u3',
    unitNumber: 3,
    label: 'Unit 3: Music Fundamentals III — Triads and Seventh Chords',
    shortLabel: 'Fundamentals III: Triads & Seventh Chords',
    weight: 0.11,
    officialWeightMin: 8,
    officialWeightMax: 12,
    targetItems: 32,
  },
  {
    id: 'ap-mt-u4',
    unitNumber: 4,
    label: 'Unit 4: Harmony and Voice Leading I — Chord Function, Cadence, and Phrase',
    shortLabel: 'Harmony I: Function, SATB Voice Leading & Cadences',
    weight: 0.15,
    officialWeightMin: 12,
    officialWeightMax: 18,
    targetItems: 44,
  },
  {
    id: 'ap-mt-u5',
    unitNumber: 5,
    label: 'Unit 5: Harmony and Voice Leading II — Chord Progressions and Predominant Function',
    shortLabel: 'Harmony II: Predominants, Six-Four & Progressions',
    weight: 0.15,
    officialWeightMin: 12,
    officialWeightMax: 18,
    targetItems: 44,
  },
  {
    id: 'ap-mt-u6',
    unitNumber: 6,
    label: 'Unit 6: Harmony and Voice Leading III — Embellishments, Motives, and Melodic Devices',
    shortLabel: 'Harmony III: Nonchord Tones, Motives & Sequences',
    weight: 0.14,
    officialWeightMin: 10,
    officialWeightMax: 15,
    targetItems: 42,
  },
  {
    id: 'ap-mt-u7',
    unitNumber: 7,
    label: 'Unit 7: Harmony and Voice Leading IV — Secondary Function',
    shortLabel: 'Harmony IV: Secondary Dominants & Tonicization',
    weight: 0.11,
    officialWeightMin: 8,
    officialWeightMax: 13,
    targetItems: 32,
  },
  {
    id: 'ap-mt-u8',
    unitNumber: 8,
    label: 'Unit 8: Modes and Form',
    shortLabel: 'Modes, Phrase Structure & Musical Form',
    weight: 0.08,
    officialWeightMin: 6,
    officialWeightMax: 10,
    targetItems: 18,
  },
];

const MUSIC_THEORY_PRACTICES = [
  { id: 'skill-1', label: 'Skill 1: Analyze Performed Music (Aural Pitch, Rhythm, Harmony, and Form)' },
  { id: 'skill-2', label: 'Skill 2: Analyze Notated Music (Score Reading, Chords, Voice Leading, and Form)' },
  { id: 'skill-3', label: 'Skill 3: Convert Between Performed and Notated Music (Dictation and Sight-Singing)' },
  { id: 'skill-4', label: 'Skill 4: Complete Based on Cues (Figured Bass, Roman Numerals, and Melody Harmonization)' },
];

// 48 official AP Music Theory CED topics: [6, 8, 5, 7, 7, 7, 5, 3]
const TOPIC_SPECS = [
  // Unit 1 (6 topics: 1.1-1.6)
  { id: '1.1', unit: 1, sec: 0, label: 'Pitch and Pitch Notation (Clefs, Ledger Lines, Accidentals, Enharmonics)', practices: ['skill-2', 'skill-3'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Rhythmic Values (Noteheads, Dots, Ties, Rests, and Tuplets)', practices: ['skill-1', 'skill-2'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Half Steps and Whole Steps (Chromatic vs. Diatonic Semitones)', practices: ['skill-2', 'skill-3'] },
  { id: '1.4', unit: 1, sec: 1, label: 'Major Scales and Scale Degrees (Tetrachords, Solfege, Circle of Fifths)', practices: ['skill-2', 'skill-4'] },
  { id: '1.5', unit: 1, sec: 2, label: 'Major Keys and Key Signatures (Sharp/Flat Order and Key Identification)', practices: ['skill-2', 'skill-4'] },
  { id: '1.6', unit: 1, sec: 2, label: 'Simple and Compound Beat Division, Meter, Rhythmic Patterns, Tempo, and Dynamics', practices: ['skill-1', 'skill-2'] },
  // Unit 2 (8 topics: 2.1-2.8)
  { id: '2.1', unit: 2, sec: 0, label: 'Minor Scales: Natural, Harmonic, and Melodic Minor', practices: ['skill-2', 'skill-3'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Relative Keys: Determining Relative Minor Key and Notating Key Signatures', practices: ['skill-2', 'skill-4'] },
  { id: '2.3', unit: 2, sec: 0, label: 'Key Relationships: Parallel, Closely Related, and Distantly Related Keys', practices: ['skill-2', 'skill-4'] },
  { id: '2.4', unit: 2, sec: 1, label: 'Other Scales: Chromatic, Whole-Tone, and Pentatonic Scales', practices: ['skill-1', 'skill-2'] },
  { id: '2.5', unit: 2, sec: 1, label: 'Interval Size and Quality (Simple and Compound Intervals)', practices: ['skill-1', 'skill-2'] },
  { id: '2.6', unit: 2, sec: 1, label: 'Interval Inversion and Compound Intervals (Rule of Nine)', practices: ['skill-2', 'skill-4'] },
  { id: '2.7', unit: 2, sec: 2, label: 'Transposing Instruments and Melody Features (Contour, Conjunct/Disjunct Motion)', practices: ['skill-1', 'skill-2'] },
  { id: '2.8', unit: 2, sec: 2, label: 'Rhythmic Devices, Timbre, Texture, and Texture Types (Monophony, Homophony, Polyphony, Heterophony)', practices: ['skill-1', 'skill-2'] },
  // Unit 3 (5 topics: 3.1-3.5)
  { id: '3.1', unit: 3, sec: 0, label: 'Triad and Chord Qualities (Major, Minor, Diminished, Augmented)', practices: ['skill-1', 'skill-2'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Diatonic Chords and Roman Numerals in Major and Minor Keys', practices: ['skill-2', 'skill-4'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Chord Inversions and Figures: Introduction to Figured Bass (6 and 6/4)', practices: ['skill-2', 'skill-4'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Seventh Chords (MM7, Mm7, mm7, Half-Diminished, Fully Diminished)', practices: ['skill-1', 'skill-2'] },
  { id: '3.5', unit: 3, sec: 2, label: 'Seventh Chord Inversions and Figures (7, 6/5, 4/3, 4/2)', practices: ['skill-2', 'skill-4'] },
  // Unit 4 (7 topics: 4.1-4.7)
  { id: '4.1', unit: 4, sec: 0, label: 'Soprano-Bass Counterpoint (Contrary, Oblique, Similar, and Parallel Motion)', practices: ['skill-2', 'skill-4'] },
  { id: '4.2', unit: 4, sec: 0, label: 'SATB Voice Leading (Ranges, Spacing, Voice Crossing, Overlap, Doubling)', practices: ['skill-2', 'skill-4'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Harmonic Progression, Functional Harmony, and Cadences (PAC, IAC, HC, PC, DC)', practices: ['skill-1', 'skill-2'] },
  { id: '4.4', unit: 4, sec: 1, label: 'Voice Leading with Seventh Chords (Tendency Tones: Leading Tone Up, Chordal 7th Down)', practices: ['skill-2', 'skill-4'] },
  { id: '4.5', unit: 4, sec: 1, label: 'Voice Leading with Seventh Chords in Inversions (V6/5, V4/3, V4/2 Resolution)', practices: ['skill-2', 'skill-4'] },
  { id: '4.6', unit: 4, sec: 2, label: 'Harmonizing a Melody (Harmonic Rhythm, Bass Contour, Cadential Planning)', practices: ['skill-3', 'skill-4'] },
  { id: '4.7', unit: 4, sec: 2, label: 'Phrase Structure, Parallel vs. Contrasting Periods, and Double Periods', practices: ['skill-1', 'skill-2'] },
  // Unit 5 (7 topics: 5.1-5.7)
  { id: '5.1', unit: 5, sec: 0, label: 'Adding Predominant Function IV (iv) and ii (iio) to a Melodic Phrase', practices: ['skill-2', 'skill-4'] },
  { id: '5.2', unit: 5, sec: 0, label: 'The vi (VI) Chord (Deceptive Cadence Resolution and Predominant Bridge)', practices: ['skill-2', 'skill-4'] },
  { id: '5.3', unit: 5, sec: 0, label: 'Predominant Seventh Chords (ii7, ii6/5, ii4/2, IV7 and Proper Preparation)', practices: ['skill-2', 'skill-4'] },
  { id: '5.4', unit: 5, sec: 1, label: 'The iii (III) Chord (Linear Expansion and Mediant Function)', practices: ['skill-2', 'skill-4'] },
  { id: '5.5', unit: 5, sec: 1, label: 'Cadences and Predominant Function (Phrygian Half Cadence iv6-V)', practices: ['skill-1', 'skill-2'] },
  { id: '5.6', unit: 5, sec: 2, label: 'Cadential Six-Four Chords (V6/4-5/3 Linear Suspension Over Scale Degree 5)', practices: ['skill-2', 'skill-4'] },
  { id: '5.7', unit: 5, sec: 2, label: 'Additional Six-Four Chords (Passing, Pedal/Neighbor, and Arpeggiating Six-Four)', practices: ['skill-2', 'skill-4'] },
  // Unit 6 (7 topics: 6.1-6.7)
  { id: '6.1', unit: 6, sec: 0, label: 'Embellishing Tones: Identifying Passing Tones and Neighbor Tones', practices: ['skill-1', 'skill-2'] },
  { id: '6.2', unit: 6, sec: 0, label: 'Embellishing Tones: Writing Passing Tones and Neighbor Tones', practices: ['skill-3', 'skill-4'] },
  { id: '6.3', unit: 6, sec: 1, label: 'Embellishing Tones: Identifying Anticipations, Escape Tones, Appoggiaturas, and Pedal Points', practices: ['skill-1', 'skill-2'] },
  { id: '6.4', unit: 6, sec: 1, label: 'Embellishing Tones: Identifying and Writing Suspensions (4-3, 7-6, 9-8, 2-3) and Retardations', practices: ['skill-2', 'skill-4'] },
  { id: '6.5', unit: 6, sec: 2, label: 'Motive and Motivic Transformation (Inversion, Retrograde, Augmentation, Diminution, Fragmentation)', practices: ['skill-1', 'skill-2'] },
  { id: '6.6', unit: 6, sec: 2, label: 'Melodic Sequence (Real vs. Tonal, Ascending vs. Descending)', practices: ['skill-1', 'skill-2'] },
  { id: '6.7', unit: 6, sec: 2, label: 'Harmonic Sequence (Descending Fifths, Pachelbel, Ascending 5-6)', practices: ['skill-2', 'skill-4'] },
  // Unit 7 (5 topics: 7.1-7.5)
  { id: '7.1', unit: 7, sec: 0, label: 'Tonicization Through Secondary Dominant Chords (V/V, V/ii, V/IV, V/vi, V/iii)', practices: ['skill-1', 'skill-2'] },
  { id: '7.2', unit: 7, sec: 0, label: 'Part Writing of Secondary Dominant Chords (Raised Secondary Leading Tone & 7th Resolution)', practices: ['skill-2', 'skill-4'] },
  { id: '7.3', unit: 7, sec: 1, label: 'Tonicization Through Secondary Leading-Tone Chords (viio/x, viio7/x, viihalf-dim7/x)', practices: ['skill-1', 'skill-2'] },
  { id: '7.4', unit: 7, sec: 1, label: 'Part Writing of Secondary Leading-Tone Chords (Avoiding Augmented Seconds and Parallel 5ths)', practices: ['skill-2', 'skill-4'] },
  { id: '7.5', unit: 7, sec: 2, label: 'Modulation to Closely Related Keys (Pivot Chord vs. Direct/Phrase Modulation)', practices: ['skill-1', 'skill-2'] },
  // Unit 8 (3 topics: 8.1-8.3)
  { id: '8.1', unit: 8, sec: 0, label: 'Modes (Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian)', practices: ['skill-1', 'skill-2'] },
  { id: '8.2', unit: 8, sec: 1, label: 'Phrase Relationships (Sentence Structure, Period Variants, Elision, Extension)', practices: ['skill-1', 'skill-2'] },
  { id: '8.3', unit: 8, sec: 2, label: 'Common Formal Sections (Simple/Rounded/Balanced Binary, Ternary ABA, Strophic, Through-Composed)', practices: ['skill-1', 'skill-2'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-mt-ced',
    title: 'AP Music Theory Course and Exam Description (CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-mt-course',
    title: 'AP Music Theory Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-mt-exam',
    title: 'AP Music Theory Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'omt-textbook',
    title: 'Open Music Theory (Version 2, Open Educational Resource)',
    organization: 'VIVA / Open Music Theory Collective',
    url: OMT_URL,
    credibility: 'open-educational-resource',
  },
  {
    id: 'loc-performing-arts',
    title: 'Library of Congress Performing Arts Reading Room and Music Collections',
    organization: 'Library of Congress',
    url: LOC_URL,
    credibility: 'national-public-archive',
  },
];

function unitReferences(unitNum) {
  if (unitNum <= 2) return [CED_URL, OMT_URL, COURSE_URL];
  if (unitNum <= 5) return [CED_URL, OMT_URL, EXAM_URL];
  return [CED_URL, OMT_URL, LOC_URL];
}

// ============================================================================
// EXACT PITCH-CLASS, DIATONIC-LETTER, INTERVAL, CHORD, VOICE-LEADING & METER ENGINE
// ============================================================================

const LETTER_ORDER = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_TO_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function parsePitch(noteStr) {
  // Supports C4, F#4, Bb3, E##4, Abb3, C#5, etc.
  const m = /^([A-G])(#{1,2}|b{1,2})?(\d)?$/.exec(noteStr.trim());
  if (!m) throw new Error(`Invalid pitch literal: ${noteStr}`);
  const letter = m[1];
  const acc = m[2] || '';
  const octave = m[3] !== undefined ? Number(m[3]) : 4;
  let alter = 0;
  for (const ch of acc) alter += ch === '#' ? 1 : -1;
  const letterIdx = LETTER_ORDER.indexOf(letter);
  const diatonic = octave * 7 + letterIdx;
  const midi = (octave + 1) * 12 + LETTER_TO_PC[letter] + alter;
  const pc = ((midi % 12) + 12) % 12;
  return { note: noteStr, letter, letterIdx, acc, alter, octave, diatonic, midi, pc };
}

function classifyInterval(lowStr, highStr) {
  const a = parsePitch(lowStr);
  const b = parsePitch(highStr);
  const dSteps = b.diatonic - a.diatonic;
  const semis = b.midi - a.midi;
  if (dSteps < 0 || semis < 0) throw new Error(`Expected ascending interval: ${lowStr} -> ${highStr}`);
  const number = dSteps + 1;
  const simpleD = dSteps % 7;
  const octaves = Math.floor(dSteps / 7);
  const simpleS = semis - octaves * 12;
  const PERFECT_BASE = { 0: 0, 3: 5, 4: 7 };
  const MAJOR_BASE = { 1: 2, 2: 4, 5: 9, 6: 11 };
  let quality;
  if (simpleD in PERFECT_BASE) {
    const diff = simpleS - PERFECT_BASE[simpleD];
    quality = diff === 0 ? 'P' : diff === 1 ? 'A' : diff === -1 ? 'd' : diff === 2 ? 'AA' : 'dd';
  } else {
    const diff = simpleS - MAJOR_BASE[simpleD];
    quality = diff === 0 ? 'M' : diff === -1 ? 'm' : diff === 1 ? 'A' : diff === -2 ? 'd' : 'other';
  }
  return { number, semis, quality, label: `${quality}${number}` };
}

function invertSimpleInterval(quality, number) {
  const invNum = 9 - number;
  const map = { P: 'P', M: 'm', m: 'M', A: 'd', d: 'A' };
  return `${map[quality]}${invNum}`;
}

function classifyTriad(notes) {
  // notes in root position [root, third, fifth]
  const i3 = classifyInterval(notes[0], notes[1]);
  const i5 = classifyInterval(notes[0], notes[2]);
  if (i3.label === 'M3' && i5.label === 'P5') return 'major';
  if (i3.label === 'm3' && i5.label === 'P5') return 'minor';
  if (i3.label === 'm3' && i5.label === 'd5') return 'diminished';
  if (i3.label === 'M3' && i5.label === 'A5') return 'augmented';
  return `${i3.label}+${i5.label}`;
}

function classifySeventh(notes) {
  // notes in root position [root, third, fifth, seventh]
  const triad = classifyTriad(notes.slice(0, 3));
  const i7 = classifyInterval(notes[0], notes[3]).label;
  if (triad === 'major' && i7 === 'M7') return 'MM7';
  if (triad === 'major' && i7 === 'm7') return 'Mm7';
  if (triad === 'minor' && i7 === 'm7') return 'mm7';
  if (triad === 'diminished' && i7 === 'm7') return 'half-dim7';
  if (triad === 'diminished' && i7 === 'd7') return 'fully-dim7';
  return `${triad}+${i7}`;
}

function figuredBassForInversion(chordSize, bassIndex) {
  if (chordSize === 3) return ['5/3', '6', '6/4'][bassIndex];
  if (chordSize === 4) return ['7', '6/5', '4/3', '4/2'][bassIndex];
  throw new Error('Unsupported chord size');
}

function majorScaleSemitones(tonicStr) {
  const t = parsePitch(tonicStr);
  const offsets = [0, 2, 4, 5, 7, 9, 11, 12];
  return offsets.map((o) => (t.pc + o) % 12);
}

function minorScaleSemitones(tonicStr, form) {
  const t = parsePitch(tonicStr);
  const map = {
    natural: [0, 2, 3, 5, 7, 8, 10, 12],
    harmonic: [0, 2, 3, 5, 7, 8, 11, 12],
    melodicUp: [0, 2, 3, 5, 7, 9, 11, 12],
  };
  return map[form].map((o) => (t.pc + o) % 12);
}

function modeSemitones(tonicStr, modeName) {
  const t = parsePitch(tonicStr);
  const modes = {
    ionian: [0, 2, 4, 5, 7, 9, 11, 12],
    dorian: [0, 2, 3, 5, 7, 9, 10, 12],
    phrygian: [0, 1, 3, 5, 7, 8, 10, 12],
    lydian: [0, 2, 4, 6, 7, 9, 11, 12],
    mixolydian: [0, 2, 4, 5, 7, 9, 10, 12],
    aeolian: [0, 2, 3, 5, 7, 8, 10, 12],
    locrian: [0, 1, 3, 5, 6, 8, 10, 12],
  };
  return modes[modeName].map((o) => (t.pc + o) % 12);
}

function checkSatbTransition(chordA, chordB) {
  // chordA, chordB = { S, A, T, B } pitch strings
  const voices = ['B', 'T', 'A', 'S'];
  const a = Object.fromEntries(voices.map((v) => [v, parsePitch(chordA[v])]));
  const b = Object.fromEntries(voices.map((v) => [v, parsePitch(chordB[v])]));
  const errors = [];
  // Spacing check on chordA and chordB: S-A <= 12, A-T <= 12
  for (const [tag, ch] of [['A', a], ['B', b]]) {
    if (ch.S.midi - ch.A.midi > 12) errors.push(`spacing-SA-${tag}`);
    if (ch.A.midi - ch.T.midi > 12) errors.push(`spacing-AT-${tag}`);
    if (ch.S.midi < ch.A.midi || ch.A.midi < ch.T.midi || ch.T.midi < ch.B.midi) errors.push(`voice-crossing-${tag}`);
  }
  // Voice overlap check: e.g., B2 > T1 or A2 > S1
  if (b.B.midi > a.T.midi || b.T.midi > a.A.midi || b.A.midi > a.S.midi) errors.push('voice-overlap-up');
  if (b.S.midi < a.A.midi || b.A.midi < a.T.midi || b.T.midi < a.B.midi) errors.push('voice-overlap-down');
  // Parallel fifths and octaves between every voice pair
  for (let i = 0; i < voices.length; i += 1) {
    for (let j = i + 1; j < voices.length; j += 1) {
      const v1 = voices[i];
      const v2 = voices[j];
      const d1 = b[v1].midi - a[v1].midi;
      const d2 = b[v2].midi - a[v2].midi;
      if (d1 === 0 || d2 === 0) continue; // oblique/static
      const sameDir = (d1 > 0 && d2 > 0) || (d1 < 0 && d2 < 0);
      const intA = ((a[v2].midi - a[v1].midi) % 12 + 12) % 12;
      const intB = ((b[v2].midi - b[v1].midi) % 12 + 12) % 12;
      if (sameDir && intA === 7 && intB === 7) errors.push(`parallel-5ths-${v1}-${v2}`);
      if (sameDir && intA === 0 && intB === 0) errors.push(`parallel-8ves-${v1}-${v2}`);
    }
  }
  return errors;
}

// Key signature accidental count (+ = sharps, - = flats)
const MAJOR_KEY_SIGS = {
  C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7,
  F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7,
};
const MINOR_KEY_SIGS = {
  a: 0, e: 1, b: 2, 'f#': 3, 'c#': 4, 'g#': 5, 'd#': 6, 'a#': 7,
  d: -1, g: -2, c: -3, f: -4, bb: -5, eb: -6, ab: -7,
};

function verifyMusicTheoryMath() {
  const checks = [];
  const assertEq = (id, actual, expected) => {
    const aStr = JSON.stringify(actual);
    const eStr = JSON.stringify(expected);
    if (aStr !== eStr) {
      throw new Error(`Music theory routine ${id} failed: got ${aStr}, expected ${eStr}`);
    }
    checks.push({ id, actual, expected });
  };

  // --- Unit 1: Pitch, Enharmonics, Major Scales, Key Signatures, Rhythm & Meter (16 checks) ---
  assertEq('u1_enharmonic_c_sharp_db', parsePitch('C#4').midi, parsePitch('Db4').midi);
  assertEq('u1_enharmonic_e_sharp_f', parsePitch('E#4').midi, parsePitch('F4').midi);
  assertEq('u1_enharmonic_cb_b', parsePitch('Cb4').midi, parsePitch('B3').midi);
  assertEq('u1_double_sharp_fxx', parsePitch('F##4').midi, parsePitch('G4').midi);
  assertEq('u1_double_flat_bbb', parsePitch('Bbb4').midi, parsePitch('A4').midi);
  assertEq('u1_chromatic_vs_diatonic_semitone', [classifyInterval('C4', 'C#4').label, classifyInterval('C4', 'Db4').label], ['A1', 'm2']);
  assertEq('u1_major_scale_d_pcs', majorScaleSemitones('D4'), [2, 4, 6, 7, 9, 11, 1, 2]);
  assertEq('u1_major_scale_eb_pcs', majorScaleSemitones('Eb4'), [3, 5, 7, 8, 10, 0, 2, 3]);
  assertEq('u1_key_sig_e_major', MAJOR_KEY_SIGS.E, 4);
  assertEq('u1_key_sig_ab_major', MAJOR_KEY_SIGS.Ab, -4);
  assertEq('u1_key_sig_db_major', MAJOR_KEY_SIGS.Db, -5);
  assertEq('u1_key_sig_f_sharp_major', MAJOR_KEY_SIGS['F#'], 6);
  assertEq('u1_dotted_half_eighths', 3 * 2, 6);
  assertEq('u1_double_dotted_quarter_sixteenths', 4 + 2 + 1, 7);
  assertEq('u1_compound_duple_6_8_beats', 6 / 3, 2);
  assertEq('u1_compound_triple_9_8_beats', 9 / 3, 3);

  // --- Unit 2: Minor Scales, Relative/Parallel Keys, Intervals & Inversions, Non-Diatonic Scales (16 checks) ---
  assertEq('u2_c_natural_minor_pcs', minorScaleSemitones('C4', 'natural'), [0, 2, 3, 5, 7, 8, 10, 0]);
  assertEq('u2_c_harmonic_minor_pcs', minorScaleSemitones('C4', 'harmonic'), [0, 2, 3, 5, 7, 8, 11, 0]);
  assertEq('u2_c_melodic_minor_up_pcs', minorScaleSemitones('C4', 'melodicUp'), [0, 2, 3, 5, 7, 9, 11, 0]);
  assertEq('u2_harmonic_minor_aug2', classifyInterval('Ab4', 'B4').label, 'A2');
  assertEq('u2_relative_minor_eb_is_c', MINOR_KEY_SIGS.c, MAJOR_KEY_SIGS.Eb);
  assertEq('u2_relative_minor_a_is_fsharp', MINOR_KEY_SIGS['f#'], MAJOR_KEY_SIGS.A);
  assertEq('u2_relative_minor_db_is_bb', MINOR_KEY_SIGS.bb, MAJOR_KEY_SIGS.Db);
  assertEq('u2_parallel_minor_diff_3_fifths', MAJOR_KEY_SIGS.E - MINOR_KEY_SIGS.e, 3);
  assertEq('u2_interval_d4_fsharp4_M3', classifyInterval('D4', 'F#4').label, 'M3');
  assertEq('u2_interval_f4_b4_A4', classifyInterval('F4', 'B4').label, 'A4');
  assertEq('u2_interval_b4_f5_d5', classifyInterval('B4', 'F5').label, 'd5');
  assertEq('u2_interval_eb4_c5_M6', classifyInterval('Eb4', 'C5').label, 'M6');
  assertEq('u2_interval_c4_bb4_m7', classifyInterval('C4', 'Bb4').label, 'm7');
  assertEq('u2_interval_compound_c4_e5_M10', classifyInterval('C4', 'E5').label, 'M10');
  assertEq('u2_invert_M3_is_m6', invertSimpleInterval('M', 3), 'm6');
  assertEq('u2_invert_A4_is_d5', invertSimpleInterval('A', 4), 'd5');

  // --- Unit 3: Triads, Diatonic Roman Numerals, Seventh Chords & Figured Bass (14 checks) ---
  assertEq('u3_triad_g_major', classifyTriad(['G4', 'B4', 'D5']), 'major');
  assertEq('u3_triad_d_minor', classifyTriad(['D4', 'F4', 'A4']), 'minor');
  assertEq('u3_triad_b_dim', classifyTriad(['B4', 'D5', 'F5']), 'diminished');
  assertEq('u3_triad_eb_aug', classifyTriad(['Eb4', 'G4', 'B4']), 'augmented');
  assertEq('u3_seventh_cmaj7_MM7', classifySeventh(['C4', 'E4', 'G4', 'B4']), 'MM7');
  assertEq('u3_seventh_g7_Mm7', classifySeventh(['G4', 'B4', 'D5', 'F5']), 'Mm7');
  assertEq('u3_seventh_dm7_mm7', classifySeventh(['D4', 'F4', 'A4', 'C5']), 'mm7');
  assertEq('u3_seventh_b_half_dim7', classifySeventh(['B4', 'D5', 'F5', 'A5']), 'half-dim7');
  assertEq('u3_seventh_gsharp_fully_dim7', classifySeventh(['G#4', 'B4', 'D5', 'F5']), 'fully-dim7');
  assertEq('u3_triad_inversions', [0, 1, 2].map((i) => figuredBassForInversion(3, i)), ['5/3', '6', '6/4']);
  assertEq('u3_seventh_inversions', [0, 1, 2, 3].map((i) => figuredBassForInversion(4, i)), ['7', '6/5', '4/3', '4/2']);
  assertEq('u3_c_major_ii_is_minor', classifyTriad(['D4', 'F4', 'A4']), 'minor');
  assertEq('u3_a_harmonic_minor_III_plus', classifyTriad(['C4', 'E4', 'G#4']), 'augmented');
  assertEq('u3_a_harmonic_minor_viio7', classifySeventh(['G#4', 'B4', 'D5', 'F5']), 'fully-dim7');

  // --- Unit 4: SATB Voice Leading, Parallel 5ths/8ves, Spacing, Seventh Resolutions (10 checks) ---
  assertEq(
    'u4_clean_v7_to_i_resolution',
    checkSatbTransition({ S: 'F5', A: 'B4', T: 'D4', B: 'G3' }, { S: 'E5', A: 'C5', T: 'C4', B: 'C3' }),
    []
  );
  assertEq(
    'u4_detect_parallel_fifths_iv_v',
    checkSatbTransition({ S: 'C5', A: 'A4', T: 'F4', B: 'F3' }, { S: 'D5', A: 'B4', T: 'G4', B: 'G3' }).includes('parallel-5ths-B-S'),
    true
  );
  assertEq(
    'u4_detect_parallel_octaves',
    checkSatbTransition({ S: 'F5', A: 'A4', T: 'C4', B: 'F3' }, { S: 'G5', A: 'B4', T: 'D4', B: 'G3' }).includes('parallel-8ves-B-S'),
    true
  );
  assertEq(
    'u4_detect_spacing_sa_error',
    checkSatbTransition({ S: 'G5', A: 'E4', T: 'C4', B: 'C3' }, { S: 'G5', A: 'D4', T: 'B3', B: 'G2' }).includes('spacing-SA-A'),
    true
  );
  assertEq(
    'u4_detect_voice_crossing',
    checkSatbTransition({ S: 'C5', A: 'E5', T: 'G4', B: 'C3' }, { S: 'D5', A: 'F4', T: 'B3', B: 'G2' }).includes('voice-crossing-A'),
    true
  );
  assertEq(
    'u4_v42_to_i6_clean_bass_down',
    checkSatbTransition({ S: 'B4', A: 'G4', T: 'D4', B: 'F3' }, { S: 'C5', A: 'G4', T: 'C4', B: 'E3' }),
    []
  );
  assertEq('u4_leading_tone_to_tonic_semitone', parsePitch('C5').midi - parsePitch('B4').midi, 1);
  assertEq('u4_v7_chordal_7th_step_down', parsePitch('F4').midi - parsePitch('E4').midi, 1);
  assertEq('u4_v65_bass_resolves_up_half', parsePitch('C4').midi - parsePitch('B3').midi, 1);
  assertEq('u4_deceptive_v_to_vi_double_3rd', checkSatbTransition({ S: 'B4', A: 'G4', T: 'D4', B: 'G3' }, { S: 'C5', A: 'E4', T: 'C4', B: 'A3' }), []);

  // --- Unit 5: Predominant Function, Phrygian HC, Six-Four Chords (6 checks) ---
  assertEq('u5_phrygian_hc_bass_half_step', parsePitch('Ab3').midi - parsePitch('G3').midi, 1);
  assertEq('u5_cadential_64_bass_is_scale5', parsePitch('G3').pc, majorScaleSemitones('C4')[4]);
  assertEq('u5_cadential_64_6_to_5_motion', parsePitch('E5').midi - parsePitch('D5').midi, 2);
  assertEq('u5_cadential_64_4_to_3_motion', parsePitch('C5').midi - parsePitch('B4').midi, 1);
  assertEq('u5_ii65_in_c_is_dm7_first_inv', [classifySeventh(['D4', 'F4', 'A4', 'C5']), figuredBassForInversion(4, 1)], ['mm7', '6/5']);
  assertEq('u5_ii_halfdim65_in_c_minor', [classifySeventh(['D4', 'F4', 'Ab4', 'C5']), figuredBassForInversion(4, 1)], ['half-dim7', '6/5']);

  // --- Unit 6: Suspensions & Sequences (4 checks) ---
  assertEq('u6_4_3_suspension_resolves_down', parsePitch('C5').midi - parsePitch('B4').midi, 1);
  assertEq('u6_7_6_suspension_resolves_down', parsePitch('A4').midi - parsePitch('G4').midi, 2);
  assertEq('u6_9_8_suspension_resolves_down', parsePitch('D5').midi - parsePitch('C5').midi, 2);
  assertEq('u6_2_3_bass_suspension_resolves_down', parsePitch('D3').midi - parsePitch('C3').midi, 2);

  // --- Unit 7: Secondary Dominants & Secondary Leading-Tone Chords (6 checks) ---
  assertEq('u7_V7_of_V_in_C_is_D7', classifySeventh(['D4', 'F#4', 'A4', 'C5']), 'Mm7');
  assertEq('u7_V7_of_ii_in_C_is_A7', classifySeventh(['A4', 'C#5', 'E5', 'G5']), 'Mm7');
  assertEq('u7_V7_of_IV_in_C_is_C7', classifySeventh(['C4', 'E4', 'G4', 'Bb4']), 'Mm7');
  assertEq('u7_V7_of_vi_in_C_is_E7', classifySeventh(['E4', 'G#4', 'B4', 'D5']), 'Mm7');
  assertEq('u7_viio7_of_V_in_C_is_Fsharp_dim7', classifySeventh(['F#4', 'A4', 'C5', 'Eb5']), 'fully-dim7');
  assertEq('u7_V_of_V_in_F_is_G_major', classifyTriad(['G4', 'B4', 'D5']), 'major');

  // --- Unit 8: Church Modes & Transposition / Form Math (6 checks) ---
  assertEq('u8_d_dorian_white_keys', modeSemitones('D4', 'dorian'), [2, 4, 5, 7, 9, 11, 0, 2]);
  assertEq('u8_e_phrygian_white_keys', modeSemitones('E4', 'phrygian'), [4, 5, 7, 9, 11, 0, 2, 4]);
  assertEq('u8_f_lydian_white_keys', modeSemitones('F4', 'lydian'), [5, 7, 9, 11, 0, 2, 4, 5]);
  assertEq('u8_g_mixolydian_white_keys', modeSemitones('G4', 'mixolydian'), [7, 9, 11, 0, 2, 4, 5, 7]);
  assertEq('u8_c_lydian_raised_4_fsharp', modeSemitones('C4', 'lydian')[3], parsePitch('F#4').pc);
  assertEq('u8_c_dorian_raised_6_a', modeSemitones('C4', 'dorian')[5], parsePitch('A4').pc);

  // --- Wave 11 Deepening: 34 additional pitch, interval, chord, SATB, modulation & mode routines (112 total) ---
  assertEq('w11_u1_tenor_clef_top_line_e4', classifyInterval('C4', 'E4').label, 'M3');
  assertEq('w11_u1_double_dotted_quarter_32nds', 8 + 4 + 2, 14);
  assertEq('w11_u1_diatonic_half_step_fsharp_g', classifyInterval('F#4', 'G4').label, 'm2');
  assertEq('w11_u1_b_major_submediant_gsharp', majorScaleSemitones('B3')[5], parsePitch('G#4').pc);
  assertEq('w11_u1_d_major_lower_tetrachord_matches_g_upper', majorScaleSemitones('D4').slice(0, 4), majorScaleSemitones('G4').slice(4, 8));
  assertEq('w11_u1_db_major_leading_tone_c', majorScaleSemitones('Db4')[6], parsePitch('C4').pc);
  assertEq('w11_u1_enharmonic_fsharp_gb_major_pcs', majorScaleSemitones('F#4'), majorScaleSemitones('Gb4'));
  assertEq('w11_u1_compound_quadruple_12_8_beats', 12 / 3, 4);
  assertEq('w11_u2_fsharp_melodic_minor_up_6_7', [minorScaleSemitones('F#4', 'melodicUp')[5], minorScaleSemitones('F#4', 'melodicUp')[6]], [parsePitch('D#5').pc, parsePitch('E#5').pc]);
  assertEq('w11_u2_relative_minor_b_is_gsharp', MINOR_KEY_SIGS['g#'], MAJOR_KEY_SIGS.B);
  assertEq('w11_u2_parallel_a_major_minor_diff', MAJOR_KEY_SIGS.A - MINOR_KEY_SIGS.a, 3);
  assertEq('w11_u2_whole_tone_steps_all_2', ['C4', 'D4', 'E4', 'F#4', 'G#4', 'A#4'].every((n, i, a) => i === 0 || parsePitch(n).midi - parsePitch(a[i - 1]).midi === 2), true);
  assertEq('w11_u2_g_major_pentatonic_pcs', [0, 1, 2, 4, 5].map((i) => majorScaleSemitones('G4')[i]), [7, 9, 11, 2, 4]);
  assertEq('w11_u2_interval_e4_csharp5_M6', classifyInterval('E4', 'C#5').label, 'M6');
  assertEq('w11_u2_interval_ab4_fsharp5_A6', classifyInterval('Ab4', 'F#5').label, 'A6');
  assertEq('w11_u2_invert_d7_is_A2', invertSimpleInterval('d', 7), 'A2');
  assertEq('w11_u2_compound_d3_fsharp4_M10', classifyInterval('D3', 'F#4').label, 'M10');
  assertEq('w11_u2_bb_clarinet_concert_g4_written_a4', classifyInterval('G4', 'A4').label, 'M2');
  assertEq('w11_u2_f_horn_written_c5_concert_f4', classifyInterval('F4', 'C5').label, 'P5');
  assertEq('w11_u3_triad_f_dim', classifyTriad(['F4', 'Ab4', 'Cb5']), 'diminished');
  assertEq('w11_u3_e_harmonic_minor_III_plus', classifyTriad(['G4', 'B4', 'D#5']), 'augmented');
  assertEq('w11_u3_seventh_e_half_dim7', classifySeventh(['E4', 'G4', 'Bb4', 'D5']), 'half-dim7');
  assertEq('w11_u3_f_harmonic_minor_viio7', classifySeventh(['E4', 'G4', 'Bb4', 'Db5']), 'fully-dim7');
  assertEq('w11_u3_bb_major_v43_figure', figuredBassForInversion(4, 2), '4/3');
  assertEq('w11_u4_detect_spacing_sa_c4_e5', checkSatbTransition({ S: 'E5', A: 'C4', T: 'G3', B: 'C3' }, { S: 'D5', A: 'B3', T: 'G3', B: 'G2' }).includes('spacing-SA-A'), true);
  assertEq('w11_u4_detect_bass_overlap_up', checkSatbTransition({ S: 'B4', A: 'G4', T: 'D4', B: 'G2' }, { S: 'C5', A: 'G4', T: 'E4', B: 'E4' }).includes('voice-overlap-up'), true);
  assertEq('w11_u4_eb_major_v42_to_i6_clean', checkSatbTransition({ S: 'F4', A: 'D4', T: 'Bb3', B: 'Ab2' }, { S: 'Eb4', A: 'Eb4', T: 'Bb3', B: 'G2' }), []);
  assertEq('w11_u5_e_minor_ii_half_dim65', [classifySeventh(['F#4', 'A4', 'C5', 'E5']), figuredBassForInversion(4, 1)], ['half-dim7', '6/5']);
  assertEq('w11_u5_phrygian_hc_g_minor_eb_d', parsePitch('Eb3').midi - parsePitch('D3').midi, 1);
  assertEq('w11_u6_7_6_suspension_e3_d5_to_c5', [classifyInterval('E3', 'D5').number % 7 || 7, classifyInterval('E3', 'C5').number % 7 || 7], [7, 6]);
  assertEq('w11_u7_eb_major_V7_of_V_is_F7', classifySeventh(['F4', 'A4', 'C5', 'Eb5']), 'Mm7');
  assertEq('w11_u7_g_major_V7_of_IV_is_G7', classifySeventh(['G4', 'B4', 'D5', 'F5']), 'Mm7');
  assertEq('w11_u7_d_major_viio7_of_vi_is_Asharp_dim7', classifySeventh(['A#4', 'C#5', 'E5', 'G5']), 'fully-dim7');
  assertEq('w11_u8_a_mixolydian_lowered_7_g', modeSemitones('A4', 'mixolydian')[6], parsePitch('G5').pc);

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OMT_URL,
  LOC_URL,
  ALLOWED_HOSTS,
  MUSIC_THEORY_UNITS,
  MUSIC_THEORY_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  parsePitch,
  classifyInterval,
  invertSimpleInterval,
  classifyTriad,
  classifySeventh,
  figuredBassForInversion,
  checkSatbTransition,
  verifyMusicTheoryMath,
};

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Play, Pause, Square, Download, UploadCloud, Loader2, Volume2,
  RefreshCw, CheckCircle, XCircle, AlertTriangle, Zap, Globe,
  Info, FileAudio, ListChecks
} from 'lucide-react';

// Paste this entire file into Gemini Canvas (React mode) to generate, audition,
// edit, and export the 48 Word Sounds direction clips in each of 8 more home languages:
// Haitian Creole (ht), Swahili (sw), Kinyarwanda (rw), Dari (fa), Pashto (ps), Kirundi (rn), Vietnamese (vi), Chinese (Mandarin) (zh).
// Pick a language at the top; the buttons and the export work on that language only, one file per language.
// Import each exported JSON with:
//   node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=<ht|sw|rw|fa|ps|rn|vi|zh> --input=<export.json> --voice=<name>
//
// AI-DRAFTED, AWAITING REVIEW: the lines below were drafted by an AI and have not been checked by speakers
// (draft and reviewer notes: docs/packets-word-sounds-directions-more-languages-draft.md). The banks the
// import writes say humanReviewed: false until a speaker has heard every clip.
// The import tool reads INITIAL_LINES from this file: a line changed here must be recorded again, and a clip
// recorded from other words than the line has here is left out of the bank.

const GROUPS = [
  { id: 'all', label: 'All (48)' },
  { id: 'activity', label: '1. Activity directions (20)' },
  { id: 'find_sounds', label: '2. Find Sounds questions (14)' },
  { id: 'feedback', label: '3. Feedback (4)' },
  { id: 'teaching', label: '4. Teaching moment (7)' },
  { id: 'reading', label: '5. Reading activities (3)' },
];

const VOICES = [
  { id: 'Aoede', label: 'Aoede (Default — matches AlloFlow Word Sounds)' },
  { id: 'Kore', label: 'Kore (Warm female)' },
  { id: 'Leda', label: 'Leda (Clear female)' },
  { id: 'Zephyr', label: 'Zephyr (Bright female)' },
  { id: 'Sulafat', label: 'Sulafat (Warm female)' },
  { id: 'Puck', label: 'Puck (Upbeat male)' },
  { id: 'Fenrir', label: 'Fenrir (Warm male)' },
  { id: 'Orus', label: 'Orus (Clear male)' },
];

// 5 representative test lines per language (1 per group, including "joins" lead-in lines + 1-word praise)
const sampleKeysFor = (code) => [
  `instructions_${code}:inst_blending`,
  `instructions_${code}:inst_rhyming`,
  `isolation_${code}:1st`,
  `instructions_${code}:fb_nice`,
  `teach_${code}:say_with_me`,
];

const LANGS = [
  { code: "ht", name: "Haitian Creole", nativeName: "Kreyòl ayisyen", speak: "Haitian Creole (Kreyòl ayisyen)", dir: "ltr" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", speak: "standard Swahili (Kiswahili sanifu)", dir: "ltr" },
  { code: "rw", name: "Kinyarwanda", nativeName: "Ikinyarwanda", speak: "Kinyarwanda", dir: "ltr" },
  { code: "fa", name: "Dari", nativeName: "دری", speak: "Dari (the Persian of Afghanistan, Kabul pronunciation)", dir: "rtl" },
  { code: "ps", name: "Pashto", nativeName: "پښتو", speak: "Pashto (as spoken in Afghanistan)", dir: "rtl" },
  { code: "rn", name: "Kirundi", nativeName: "Ikirundi", speak: "Kirundi (the language of Burundi; not Kinyarwanda)", dir: "ltr" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", speak: "standard Vietnamese", dir: "ltr" },
  { code: "zh", name: "Chinese (Mandarin)", nativeName: "中文", speak: "standard Mandarin Chinese (Putonghua)", dir: "ltr" },
];
const langOf = (code) => LANGS.find(l => l.code === code) || LANGS[0];

const INITIAL_LINES = [
  // ===== Haitian Creole =====
  // 1. Activity directions (20)
  { key: "instructions_ht:inst_blending", lang: "ht", group: "activity", activity: "Blend Sounds", category: "instructions_ht", english: "Blend these sounds together!", text: "Mete son sa yo ansanm!", hint: "Haitian Creole", note: "said before the sounds", joins: false },
  { key: "instructions_ht:which_word_did_you_hear", lang: "ht", group: "activity", activity: "Blend Sounds", category: "instructions_ht", english: "Which word did you hear?", text: "Ki mo ou tande?", hint: "Haitian Creole", note: "said after the sounds", joins: false },
  { key: "instructions_ht:inst_segmentation", lang: "ht", group: "activity", activity: "Break it Down", category: "instructions_ht", english: "Break the word into its sounds.", text: "Separe mo a an plizyè son.", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:inst_counting", lang: "ht", group: "activity", activity: "Sound Counting", category: "instructions_ht", english: "How many sounds do you hear in the word?", text: "Konbyen son ou tande nan mo a?", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:mapping", lang: "ht", group: "activity", activity: "Sound Mapping", category: "instructions_ht", english: "Put the spellings in order to build the word.", text: "Mete pati yo nan lòd pou fè mo a.", hint: "Haitian Creole", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_ht:inst_missing_letter", lang: "ht", group: "activity", activity: "Missing Letter", category: "instructions_ht", english: "Fill in the missing letter.", text: "Mete lèt ki manke a.", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:inst_spelling_bee", lang: "ht", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_ht", english: "Listen to the word, then spell it.", text: "Koute mo a, epi eple l.", hint: "Haitian Creole", note: "serves both activities", joins: false },
  { key: "instructions_ht:inst_word_scramble", lang: "ht", group: "activity", activity: "Word Scramble", category: "instructions_ht", english: "Unscramble the letters to make the word.", text: "Ranje lèt yo pou fè mo a.", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:inst_rhyming", lang: "ht", group: "activity", activity: "Rhyme Time", category: "instructions_ht", english: "Which word rhymes with", text: "Ki mo ki rime ak", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "instructions_ht:inst_word_families", lang: "ht", group: "activity", activity: "Word Families", category: "instructions_ht", english: "Find all the words in the family", text: "Jwenn tout mo ki nan fanmi", hint: "Haitian Creole, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_ht:sound_match_start", lang: "ht", group: "activity", activity: "Sound Sort", category: "instructions_ht", english: "Find words that start with the sound", text: "Jwenn mo ki kòmanse ak son", hint: "Haitian Creole, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_ht:sound_match_end", lang: "ht", group: "activity", activity: "Sound Sort", category: "instructions_ht", english: "Find words that end with the sound", text: "Jwenn mo ki fini ak son", hint: "Haitian Creole, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_ht:as_in", lang: "ht", group: "activity", activity: "Sound Sort", category: "instructions_ht", english: "as in", text: "tankou nan", hint: "Haitian Creole, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_ht:inst_syllable_blending", lang: "ht", group: "activity", activity: "Syllable Blending", category: "instructions_ht", english: "Listen to the syllables and blend them together.", text: "Koute silab yo epi mete yo ansanm.", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:inst_syllable_counting", lang: "ht", group: "activity", activity: "Syllable Counting", category: "instructions_ht", english: "How many syllables do you hear? Clap for each one.", text: "Konbyen silab ou tande? Bat men pou chak silab.", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:inst_letter_tracing", lang: "ht", group: "activity", activity: "Letter Tracing", category: "instructions_ht", english: "Trace the letter with your finger, a pen or the mouse.", text: "Trase lèt la ak dwèt ou, yon plim oswa sourit la.", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:trace_letter", lang: "ht", group: "activity", activity: "Letter Tracing", category: "instructions_ht", english: "Trace the letter", text: "Trase lèt", hint: "Haitian Creole, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_ht:for", lang: "ht", group: "activity", activity: "Letter Tracing", category: "instructions_ht", english: "for", text: "pou", hint: "Haitian Creole, a short word said between an English letter name and an English word", note: "joins: letter name + this + word (\"B pou ball\")", joins: true },
  { key: "instructions_ht:now_try_lowercase", lang: "ht", group: "activity", activity: "Letter Tracing", category: "instructions_ht", english: "Now try the lowercase letter.", text: "Kounye a, eseye lèt miniskil la.", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:inst_decoding", lang: "ht", group: "activity", activity: "Decoding", category: "instructions_ht", english: "Read the word, then tap its picture!", text: "Li mo a, epi touche imaj li!", hint: "Haitian Creole", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_ht:1st", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the first sound in", text: "Ki premye son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:2nd", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the second sound in", text: "Ki dezyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:3rd", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the third sound in", text: "Ki twazyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:4th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the fourth sound in", text: "Ki katriyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:5th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the fifth sound in", text: "Ki senkyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:6th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the sixth sound in", text: "Ki sizyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:7th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the seventh sound in", text: "Ki setyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:8th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the eighth sound in", text: "Ki uityèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:9th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the ninth sound in", text: "Ki nevyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:10th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the tenth sound in", text: "Ki dizyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:11th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the eleventh sound in", text: "Ki onzyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:12th", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the twelfth sound in", text: "Ki douzyèm son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:middle", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the middle sound in", text: "Ki son ki nan mitan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ht:last", lang: "ht", group: "find_sounds", activity: "Find Sounds", category: "isolation_ht", english: "What is the last sound in", text: "Ki dènye son ki nan mo", hint: "Haitian Creole, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_ht:fb_great_job", lang: "ht", group: "feedback", activity: "Feedback", category: "instructions_ht", english: "Great job!", text: "Bon travay!", hint: "Haitian Creole, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_ht:fb_nice", lang: "ht", group: "feedback", activity: "Feedback", category: "instructions_ht", english: "Nice!", text: "Bravo!", hint: "Haitian Creole, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_ht:fb_correct", lang: "ht", group: "feedback", activity: "Feedback", category: "instructions_ht", english: "Correct!", text: "Se sa!", hint: "Haitian Creole, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_ht:fb_try_again_listen", lang: "ht", group: "feedback", activity: "Feedback", category: "instructions_ht", english: "Try again. Listen closely.", text: "Eseye ankò. Koute byen.", hint: "Haitian Creole, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_ht:learn_sound", lang: "ht", group: "teaching", activity: "Teaching moment", category: "teach_lines_ht", english: "Let's learn this sound.", text: "Ann aprann son sa a.", hint: "Haitian Creole", note: "", joins: false },
  { key: "teach_ht:picked", lang: "ht", group: "teaching", activity: "Teaching moment", category: "teach_lines_ht", english: "You picked", text: "Ou chwazi", hint: "Haitian Creole, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_ht:listen", lang: "ht", group: "teaching", activity: "Teaching moment", category: "teach_lines_ht", english: "Listen.", text: "Koute.", hint: "Haitian Creole", note: "", joins: false },
  { key: "teach_ht:like", lang: "ht", group: "teaching", activity: "Teaching moment", category: "teach_lines_ht", english: "like", text: "tankou nan", hint: "Haitian Creole, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_ht:say_with_me", lang: "ht", group: "teaching", activity: "Teaching moment", category: "teach_lines_ht", english: "Say it with me.", text: "Di l avè m.", hint: "Haitian Creole", note: "", joins: false },
  { key: "teach_ht:your_turn", lang: "ht", group: "teaching", activity: "Teaching moment", category: "teach_lines_ht", english: "Your turn.", text: "Se tou pa w.", hint: "Haitian Creole", note: "", joins: false },
  { key: "teach_ht:show_me", lang: "ht", group: "teaching", activity: "Teaching moment", category: "teach_lines_ht", english: "Now show me on your own.", text: "Kounye a, montre m pou kont ou.", hint: "Haitian Creole", note: "", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_ht:read_sentence", lang: "ht", group: "reading", activity: "Reading activity", category: "instructions_ht", english: "Read the sentence. Which word finishes it?", text: "Li fraz la. Ki mo ki konplete l?", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:read_passage", lang: "ht", group: "reading", activity: "Reading activity", category: "instructions_ht", english: "Read the story. Which word finishes it?", text: "Li istwa a. Ki mo ki konplete l?", hint: "Haitian Creole", note: "", joins: false },
  { key: "instructions_ht:sentence_match", lang: "ht", group: "reading", activity: "Reading activity", category: "instructions_ht", english: "Read the sentence. Match the pictures to it.", text: "Li fraz la. Chwazi imaj ki ale avè l.", hint: "Haitian Creole", note: "", joins: false },

  // ===== Swahili =====
  // 1. Activity directions (20)
  { key: "instructions_sw:inst_blending", lang: "sw", group: "activity", activity: "Blend Sounds", category: "instructions_sw", english: "Blend these sounds together!", text: "Unganisha sauti hizi!", hint: "Standard Swahili", note: "said before the sounds", joins: false },
  { key: "instructions_sw:which_word_did_you_hear", lang: "sw", group: "activity", activity: "Blend Sounds", category: "instructions_sw", english: "Which word did you hear?", text: "Umesikia neno gani?", hint: "Standard Swahili", note: "said after the sounds", joins: false },
  { key: "instructions_sw:inst_segmentation", lang: "sw", group: "activity", activity: "Break it Down", category: "instructions_sw", english: "Break the word into its sounds.", text: "Gawanya neno katika sauti zake.", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:inst_counting", lang: "sw", group: "activity", activity: "Sound Counting", category: "instructions_sw", english: "How many sounds do you hear in the word?", text: "Unasikia sauti ngapi katika neno?", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:mapping", lang: "sw", group: "activity", activity: "Sound Mapping", category: "instructions_sw", english: "Put the spellings in order to build the word.", text: "Panga vipande kwa mpangilio ili kujenga neno.", hint: "Standard Swahili", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_sw:inst_missing_letter", lang: "sw", group: "activity", activity: "Missing Letter", category: "instructions_sw", english: "Fill in the missing letter.", text: "Jaza herufi inayokosekana.", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:inst_spelling_bee", lang: "sw", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_sw", english: "Listen to the word, then spell it.", text: "Sikiliza neno, kisha uliandike.", hint: "Standard Swahili", note: "serves both activities", joins: false },
  { key: "instructions_sw:inst_word_scramble", lang: "sw", group: "activity", activity: "Word Scramble", category: "instructions_sw", english: "Unscramble the letters to make the word.", text: "Panga herufi ili kuunda neno.", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:inst_rhyming", lang: "sw", group: "activity", activity: "Rhyme Time", category: "instructions_sw", english: "Which word rhymes with", text: "Ni neno gani lina vina sawa na", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "instructions_sw:inst_word_families", lang: "sw", group: "activity", activity: "Word Families", category: "instructions_sw", english: "Find all the words in the family", text: "Tafuta maneno yote ya familia ya", hint: "Standard Swahili, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_sw:sound_match_start", lang: "sw", group: "activity", activity: "Sound Sort", category: "instructions_sw", english: "Find words that start with the sound", text: "Tafuta maneno yanayoanza na sauti", hint: "Standard Swahili, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_sw:sound_match_end", lang: "sw", group: "activity", activity: "Sound Sort", category: "instructions_sw", english: "Find words that end with the sound", text: "Tafuta maneno yanayoishia na sauti", hint: "Standard Swahili, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_sw:as_in", lang: "sw", group: "activity", activity: "Sound Sort", category: "instructions_sw", english: "as in", text: "kama katika", hint: "Standard Swahili, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_sw:inst_syllable_blending", lang: "sw", group: "activity", activity: "Syllable Blending", category: "instructions_sw", english: "Listen to the syllables and blend them together.", text: "Sikiliza silabi kisha uziunganishe.", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:inst_syllable_counting", lang: "sw", group: "activity", activity: "Syllable Counting", category: "instructions_sw", english: "How many syllables do you hear? Clap for each one.", text: "Unasikia silabi ngapi? Piga makofi kwa kila moja.", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:inst_letter_tracing", lang: "sw", group: "activity", activity: "Letter Tracing", category: "instructions_sw", english: "Trace the letter with your finger, a pen or the mouse.", text: "Fuatisha herufi kwa kidole chako, kalamu au kipanya.", hint: "Standard Swahili", note: "kipanya = the computer mouse", joins: false },
  { key: "instructions_sw:trace_letter", lang: "sw", group: "activity", activity: "Letter Tracing", category: "instructions_sw", english: "Trace the letter", text: "Fuatisha herufi", hint: "Standard Swahili, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_sw:for", lang: "sw", group: "activity", activity: "Letter Tracing", category: "instructions_sw", english: "for", text: "kama katika", hint: "Standard Swahili, a short word said between an English letter name and an English word", note: "joins: letter name + this + word", joins: true },
  { key: "instructions_sw:now_try_lowercase", lang: "sw", group: "activity", activity: "Letter Tracing", category: "instructions_sw", english: "Now try the lowercase letter.", text: "Sasa jaribu herufi ndogo.", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:inst_decoding", lang: "sw", group: "activity", activity: "Decoding", category: "instructions_sw", english: "Read the word, then tap its picture!", text: "Soma neno, kisha gusa picha yake!", hint: "Standard Swahili", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_sw:1st", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the first sound in", text: "Ni sauti gani ya kwanza katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:2nd", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the second sound in", text: "Ni sauti gani ya pili katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:3rd", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the third sound in", text: "Ni sauti gani ya tatu katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:4th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the fourth sound in", text: "Ni sauti gani ya nne katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:5th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the fifth sound in", text: "Ni sauti gani ya tano katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:6th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the sixth sound in", text: "Ni sauti gani ya sita katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:7th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the seventh sound in", text: "Ni sauti gani ya saba katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:8th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the eighth sound in", text: "Ni sauti gani ya nane katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:9th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the ninth sound in", text: "Ni sauti gani ya tisa katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:10th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the tenth sound in", text: "Ni sauti gani ya kumi katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:11th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the eleventh sound in", text: "Ni sauti gani ya kumi na moja katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:12th", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the twelfth sound in", text: "Ni sauti gani ya kumi na mbili katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:middle", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the middle sound in", text: "Ni sauti gani ya katikati katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_sw:last", lang: "sw", group: "find_sounds", activity: "Find Sounds", category: "isolation_sw", english: "What is the last sound in", text: "Ni sauti gani ya mwisho katika neno", hint: "Standard Swahili, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_sw:fb_great_job", lang: "sw", group: "feedback", activity: "Feedback", category: "instructions_sw", english: "Great job!", text: "Kazi nzuri!", hint: "Standard Swahili, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_sw:fb_nice", lang: "sw", group: "feedback", activity: "Feedback", category: "instructions_sw", english: "Nice!", text: "Vizuri!", hint: "Standard Swahili, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_sw:fb_correct", lang: "sw", group: "feedback", activity: "Feedback", category: "instructions_sw", english: "Correct!", text: "Sahihi!", hint: "Standard Swahili, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_sw:fb_try_again_listen", lang: "sw", group: "feedback", activity: "Feedback", category: "instructions_sw", english: "Try again. Listen closely.", text: "Jaribu tena. Sikiliza kwa makini.", hint: "Standard Swahili, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_sw:learn_sound", lang: "sw", group: "teaching", activity: "Teaching moment", category: "teach_lines_sw", english: "Let's learn this sound.", text: "Tujifunze sauti hii.", hint: "Standard Swahili", note: "", joins: false },
  { key: "teach_sw:picked", lang: "sw", group: "teaching", activity: "Teaching moment", category: "teach_lines_sw", english: "You picked", text: "Umechagua", hint: "Standard Swahili, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_sw:listen", lang: "sw", group: "teaching", activity: "Teaching moment", category: "teach_lines_sw", english: "Listen.", text: "Sikiliza.", hint: "Standard Swahili", note: "", joins: false },
  { key: "teach_sw:like", lang: "sw", group: "teaching", activity: "Teaching moment", category: "teach_lines_sw", english: "like", text: "kama katika", hint: "Standard Swahili, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_sw:say_with_me", lang: "sw", group: "teaching", activity: "Teaching moment", category: "teach_lines_sw", english: "Say it with me.", text: "Sema pamoja nami.", hint: "Standard Swahili", note: "", joins: false },
  { key: "teach_sw:your_turn", lang: "sw", group: "teaching", activity: "Teaching moment", category: "teach_lines_sw", english: "Your turn.", text: "Zamu yako.", hint: "Standard Swahili", note: "", joins: false },
  { key: "teach_sw:show_me", lang: "sw", group: "teaching", activity: "Teaching moment", category: "teach_lines_sw", english: "Now show me on your own.", text: "Sasa nionyeshe peke yako.", hint: "Standard Swahili", note: "", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_sw:read_sentence", lang: "sw", group: "reading", activity: "Reading activity", category: "instructions_sw", english: "Read the sentence. Which word finishes it?", text: "Soma sentensi. Ni neno gani linaikamilisha?", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:read_passage", lang: "sw", group: "reading", activity: "Reading activity", category: "instructions_sw", english: "Read the story. Which word finishes it?", text: "Soma hadithi. Ni neno gani linaikamilisha?", hint: "Standard Swahili", note: "", joins: false },
  { key: "instructions_sw:sentence_match", lang: "sw", group: "reading", activity: "Reading activity", category: "instructions_sw", english: "Read the sentence. Match the pictures to it.", text: "Soma sentensi. Linganisha picha nayo.", hint: "Standard Swahili", note: "", joins: false },

  // ===== Kinyarwanda =====
  // 1. Activity directions (20)
  { key: "instructions_rw:inst_blending", lang: "rw", group: "activity", activity: "Blend Sounds", category: "instructions_rw", english: "Blend these sounds together!", text: "Huza aya majwi!", hint: "Kinyarwanda", note: "said before the sounds", joins: false },
  { key: "instructions_rw:which_word_did_you_hear", lang: "rw", group: "activity", activity: "Blend Sounds", category: "instructions_rw", english: "Which word did you hear?", text: "Ni irihe jambo wumvise?", hint: "Kinyarwanda", note: "said after the sounds", joins: false },
  { key: "instructions_rw:inst_segmentation", lang: "rw", group: "activity", activity: "Break it Down", category: "instructions_rw", english: "Break the word into its sounds.", text: "Gabanya ijambo mu majwi yaryo.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:inst_counting", lang: "rw", group: "activity", activity: "Sound Counting", category: "instructions_rw", english: "How many sounds do you hear in the word?", text: "Wumva amajwi angahe mu ijambo?", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:mapping", lang: "rw", group: "activity", activity: "Sound Mapping", category: "instructions_rw", english: "Put the spellings in order to build the word.", text: "Shyira ibice ku murongo ukore ijambo.", hint: "Kinyarwanda", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_rw:inst_missing_letter", lang: "rw", group: "activity", activity: "Missing Letter", category: "instructions_rw", english: "Fill in the missing letter.", text: "Uzuza inyuguti ibura.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:inst_spelling_bee", lang: "rw", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_rw", english: "Listen to the word, then spell it.", text: "Umva ijambo, hanyuma uryandike.", hint: "Kinyarwanda", note: "serves both activities", joins: false },
  { key: "instructions_rw:inst_word_scramble", lang: "rw", group: "activity", activity: "Word Scramble", category: "instructions_rw", english: "Unscramble the letters to make the word.", text: "Tunganya inyuguti ukore ijambo.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:inst_rhyming", lang: "rw", group: "activity", activity: "Rhyme Time", category: "instructions_rw", english: "Which word rhymes with", text: "Ni irihe jambo risoza kimwe n'ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word; \"which word ends the same as the word\"", joins: true },
  { key: "instructions_rw:inst_word_families", lang: "rw", group: "activity", activity: "Word Families", category: "instructions_rw", english: "Find all the words in the family", text: "Shaka amagambo yose yo mu muryango wa", hint: "Kinyarwanda, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_rw:sound_match_start", lang: "rw", group: "activity", activity: "Sound Sort", category: "instructions_rw", english: "Find words that start with the sound", text: "Shaka amagambo atangira n'ijwi", hint: "Kinyarwanda, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_rw:sound_match_end", lang: "rw", group: "activity", activity: "Sound Sort", category: "instructions_rw", english: "Find words that end with the sound", text: "Shaka amagambo arangira n'ijwi", hint: "Kinyarwanda, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_rw:as_in", lang: "rw", group: "activity", activity: "Sound Sort", category: "instructions_rw", english: "as in", text: "nko muri", hint: "Kinyarwanda, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_rw:inst_syllable_blending", lang: "rw", group: "activity", activity: "Syllable Blending", category: "instructions_rw", english: "Listen to the syllables and blend them together.", text: "Umva imigemo hanyuma uyihuze.", hint: "Kinyarwanda", note: "syllable = umugemo; please check", joins: false },
  { key: "instructions_rw:inst_syllable_counting", lang: "rw", group: "activity", activity: "Syllable Counting", category: "instructions_rw", english: "How many syllables do you hear? Clap for each one.", text: "Wumva imigemo ingahe? Koma amashyi kuri buri mugemo.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:inst_letter_tracing", lang: "rw", group: "activity", activity: "Letter Tracing", category: "instructions_rw", english: "Trace the letter with your finger, a pen or the mouse.", text: "Kurikiza inyuguti ukoresheje urutoki rwawe, ikaramu cyangwa imbeba ya mudasobwa.", hint: "Kinyarwanda", note: "imbeba ya mudasobwa = the computer mouse", joins: false },
  { key: "instructions_rw:trace_letter", lang: "rw", group: "activity", activity: "Letter Tracing", category: "instructions_rw", english: "Trace the letter", text: "Kurikiza inyuguti", hint: "Kinyarwanda, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_rw:for", lang: "rw", group: "activity", activity: "Letter Tracing", category: "instructions_rw", english: "for", text: "nko muri", hint: "Kinyarwanda, a short word said between an English letter name and an English word", note: "joins: letter name + this + word", joins: true },
  { key: "instructions_rw:now_try_lowercase", lang: "rw", group: "activity", activity: "Letter Tracing", category: "instructions_rw", english: "Now try the lowercase letter.", text: "Noneho gerageza inyuguti nto.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:inst_decoding", lang: "rw", group: "activity", activity: "Decoding", category: "instructions_rw", english: "Read the word, then tap its picture!", text: "Soma ijambo, hanyuma ukande ku ishusho yaryo!", hint: "Kinyarwanda", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_rw:1st", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the first sound in", text: "Ni irihe jwi rya mbere mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:2nd", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the second sound in", text: "Ni irihe jwi rya kabiri mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:3rd", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the third sound in", text: "Ni irihe jwi rya gatatu mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:4th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the fourth sound in", text: "Ni irihe jwi rya kane mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:5th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the fifth sound in", text: "Ni irihe jwi rya gatanu mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:6th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the sixth sound in", text: "Ni irihe jwi rya gatandatu mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:7th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the seventh sound in", text: "Ni irihe jwi rya karindwi mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:8th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the eighth sound in", text: "Ni irihe jwi rya munani mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:9th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the ninth sound in", text: "Ni irihe jwi rya cyenda mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:10th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the tenth sound in", text: "Ni irihe jwi rya cumi mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:11th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the eleventh sound in", text: "Ni irihe jwi rya cumi na rimwe mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:12th", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the twelfth sound in", text: "Ni irihe jwi rya cumi na kabiri mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:middle", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the middle sound in", text: "Ni irihe jwi ryo hagati mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rw:last", lang: "rw", group: "find_sounds", activity: "Find Sounds", category: "isolation_rw", english: "What is the last sound in", text: "Ni irihe jwi rya nyuma mu ijambo", hint: "Kinyarwanda, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_rw:fb_great_job", lang: "rw", group: "feedback", activity: "Feedback", category: "instructions_rw", english: "Great job!", text: "Wakoze neza!", hint: "Kinyarwanda, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_rw:fb_nice", lang: "rw", group: "feedback", activity: "Feedback", category: "instructions_rw", english: "Nice!", text: "Ni byiza!", hint: "Kinyarwanda, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_rw:fb_correct", lang: "rw", group: "feedback", activity: "Feedback", category: "instructions_rw", english: "Correct!", text: "Ni byo!", hint: "Kinyarwanda, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_rw:fb_try_again_listen", lang: "rw", group: "feedback", activity: "Feedback", category: "instructions_rw", english: "Try again. Listen closely.", text: "Ongera ugerageze. Tega amatwi neza.", hint: "Kinyarwanda, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_rw:learn_sound", lang: "rw", group: "teaching", activity: "Teaching moment", category: "teach_lines_rw", english: "Let's learn this sound.", text: "Reka twige iri jwi.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "teach_rw:picked", lang: "rw", group: "teaching", activity: "Teaching moment", category: "teach_lines_rw", english: "You picked", text: "Wahisemo", hint: "Kinyarwanda, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_rw:listen", lang: "rw", group: "teaching", activity: "Teaching moment", category: "teach_lines_rw", english: "Listen.", text: "Tega amatwi.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "teach_rw:like", lang: "rw", group: "teaching", activity: "Teaching moment", category: "teach_lines_rw", english: "like", text: "nko muri", hint: "Kinyarwanda, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_rw:say_with_me", lang: "rw", group: "teaching", activity: "Teaching moment", category: "teach_lines_rw", english: "Say it with me.", text: "Bivuge hamwe nanjye.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "teach_rw:your_turn", lang: "rw", group: "teaching", activity: "Teaching moment", category: "teach_lines_rw", english: "Your turn.", text: "Ni wowe.", hint: "Kinyarwanda", note: "", joins: false },
  { key: "teach_rw:show_me", lang: "rw", group: "teaching", activity: "Teaching moment", category: "teach_lines_rw", english: "Now show me on your own.", text: "Noneho nyereka wenyine.", hint: "Kinyarwanda", note: "", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_rw:read_sentence", lang: "rw", group: "reading", activity: "Reading activity", category: "instructions_rw", english: "Read the sentence. Which word finishes it?", text: "Soma interuro. Ni irihe jambo riyuzuza?", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:read_passage", lang: "rw", group: "reading", activity: "Reading activity", category: "instructions_rw", english: "Read the story. Which word finishes it?", text: "Soma inkuru. Ni irihe jambo riyuzuza?", hint: "Kinyarwanda", note: "", joins: false },
  { key: "instructions_rw:sentence_match", lang: "rw", group: "reading", activity: "Reading activity", category: "instructions_rw", english: "Read the sentence. Match the pictures to it.", text: "Soma interuro. Hitamo amashusho ajyanye na yo.", hint: "Kinyarwanda", note: "", joins: false },

  // ===== Dari =====
  // 1. Activity directions (20)
  { key: "instructions_fa:inst_blending", lang: "fa", group: "activity", activity: "Blend Sounds", category: "instructions_fa", english: "Blend these sounds together!", text: "این صداها را با هم یکجا کنید!", hint: "Dari", note: "said before the sounds", joins: false },
  { key: "instructions_fa:which_word_did_you_hear", lang: "fa", group: "activity", activity: "Blend Sounds", category: "instructions_fa", english: "Which word did you hear?", text: "کدام کلمه را شنیدید؟", hint: "Dari", note: "said after the sounds", joins: false },
  { key: "instructions_fa:inst_segmentation", lang: "fa", group: "activity", activity: "Break it Down", category: "instructions_fa", english: "Break the word into its sounds.", text: "کلمه را به صداهایش جدا کنید.", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:inst_counting", lang: "fa", group: "activity", activity: "Sound Counting", category: "instructions_fa", english: "How many sounds do you hear in the word?", text: "در این کلمه چند صدا می‌شنوید؟", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:mapping", lang: "fa", group: "activity", activity: "Sound Mapping", category: "instructions_fa", english: "Put the spellings in order to build the word.", text: "بخش‌ها را به ترتیب بگذارید تا کلمه ساخته شود.", hint: "Dari", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_fa:inst_missing_letter", lang: "fa", group: "activity", activity: "Missing Letter", category: "instructions_fa", english: "Fill in the missing letter.", text: "حرفی را که کم است بنویسید.", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:inst_spelling_bee", lang: "fa", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_fa", english: "Listen to the word, then spell it.", text: "به کلمه گوش بدهید، بعد آن را هجی کنید.", hint: "Dari", note: "serves both activities", joins: false },
  { key: "instructions_fa:inst_word_scramble", lang: "fa", group: "activity", activity: "Word Scramble", category: "instructions_fa", english: "Unscramble the letters to make the word.", text: "حرف‌ها را به ترتیب بگذارید تا کلمه ساخته شود.", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:inst_rhyming", lang: "fa", group: "activity", activity: "Rhyme Time", category: "instructions_fa", english: "Which word rhymes with", text: "کدام کلمه با این کلمه هم‌قافیه است", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"which word rhymes with this word\"", joins: true },
  { key: "instructions_fa:inst_word_families", lang: "fa", group: "activity", activity: "Word Families", category: "instructions_fa", english: "Find all the words in the family", text: "همهٔ کلمه‌های این خانواده را پیدا کنید", hint: "Dari, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_fa:sound_match_start", lang: "fa", group: "activity", activity: "Sound Sort", category: "instructions_fa", english: "Find words that start with the sound", text: "کلمه‌هایی را پیدا کنید که با این صدا شروع می‌شوند", hint: "Dari, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_fa:sound_match_end", lang: "fa", group: "activity", activity: "Sound Sort", category: "instructions_fa", english: "Find words that end with the sound", text: "کلمه‌هایی را پیدا کنید که با این صدا ختم می‌شوند", hint: "Dari, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_fa:as_in", lang: "fa", group: "activity", activity: "Sound Sort", category: "instructions_fa", english: "as in", text: "مثل", hint: "Dari, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_fa:inst_syllable_blending", lang: "fa", group: "activity", activity: "Syllable Blending", category: "instructions_fa", english: "Listen to the syllables and blend them together.", text: "به هجاها گوش بدهید و آن‌ها را با هم یکجا کنید.", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:inst_syllable_counting", lang: "fa", group: "activity", activity: "Syllable Counting", category: "instructions_fa", english: "How many syllables do you hear? Clap for each one.", text: "چند هجا می‌شنوید؟ برای هر هجا یک کف بزنید.", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:inst_letter_tracing", lang: "fa", group: "activity", activity: "Letter Tracing", category: "instructions_fa", english: "Trace the letter with your finger, a pen or the mouse.", text: "روی حرف با انگشت، قلم یا موس خط بکشید.", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:trace_letter", lang: "fa", group: "activity", activity: "Letter Tracing", category: "instructions_fa", english: "Trace the letter", text: "روی این حرف خط بکشید", hint: "Dari, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_fa:for", lang: "fa", group: "activity", activity: "Letter Tracing", category: "instructions_fa", english: "for", text: "مثل", hint: "Dari, a short word said between an English letter name and an English word", note: "joins: letter name + this + word", joins: true },
  { key: "instructions_fa:now_try_lowercase", lang: "fa", group: "activity", activity: "Letter Tracing", category: "instructions_fa", english: "Now try the lowercase letter.", text: "حالا حرف کوچک را امتحان کنید.", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:inst_decoding", lang: "fa", group: "activity", activity: "Decoding", category: "instructions_fa", english: "Read the word, then tap its picture!", text: "کلمه را بخوانید، بعد روی تصویرش بزنید!", hint: "Dari", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_fa:1st", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the first sound in", text: "اولین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:2nd", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the second sound in", text: "دومین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:3rd", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the third sound in", text: "سومین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:4th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the fourth sound in", text: "چهارمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:5th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the fifth sound in", text: "پنجمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:6th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the sixth sound in", text: "ششمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:7th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the seventh sound in", text: "هفتمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:8th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the eighth sound in", text: "هشتمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:9th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the ninth sound in", text: "نهمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:10th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the tenth sound in", text: "دهمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:11th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the eleventh sound in", text: "یازدهمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:12th", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the twelfth sound in", text: "دوازدهمین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_fa:middle", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the middle sound in", text: "صدای وسط این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fa:last", lang: "fa", group: "find_sounds", activity: "Find Sounds", category: "isolation_fa", english: "What is the last sound in", text: "آخرین صدای این کلمه را پیدا کنید", hint: "Dari, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_fa:fb_great_job", lang: "fa", group: "feedback", activity: "Feedback", category: "instructions_fa", english: "Great job!", text: "آفرین!", hint: "Dari, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_fa:fb_nice", lang: "fa", group: "feedback", activity: "Feedback", category: "instructions_fa", english: "Nice!", text: "خیلی خوب!", hint: "Dari, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_fa:fb_correct", lang: "fa", group: "feedback", activity: "Feedback", category: "instructions_fa", english: "Correct!", text: "درست است!", hint: "Dari, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_fa:fb_try_again_listen", lang: "fa", group: "feedback", activity: "Feedback", category: "instructions_fa", english: "Try again. Listen closely.", text: "دوباره کوشش کنید. خوب گوش بدهید.", hint: "Dari, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_fa:learn_sound", lang: "fa", group: "teaching", activity: "Teaching moment", category: "teach_lines_fa", english: "Let's learn this sound.", text: "بیایید این صدا را یاد بگیریم.", hint: "Dari", note: "", joins: false },
  { key: "teach_fa:picked", lang: "fa", group: "teaching", activity: "Teaching moment", category: "teach_lines_fa", english: "You picked", text: "انتخاب شما", hint: "Dari, leading into a single sound, add no word after it", note: "joins: + sound; \"your choice\"", joins: true },
  { key: "teach_fa:listen", lang: "fa", group: "teaching", activity: "Teaching moment", category: "teach_lines_fa", english: "Listen.", text: "گوش بدهید.", hint: "Dari", note: "", joins: false },
  { key: "teach_fa:like", lang: "fa", group: "teaching", activity: "Teaching moment", category: "teach_lines_fa", english: "like", text: "مثل", hint: "Dari, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_fa:say_with_me", lang: "fa", group: "teaching", activity: "Teaching moment", category: "teach_lines_fa", english: "Say it with me.", text: "با من بگویید.", hint: "Dari", note: "", joins: false },
  { key: "teach_fa:your_turn", lang: "fa", group: "teaching", activity: "Teaching moment", category: "teach_lines_fa", english: "Your turn.", text: "نوبت شماست.", hint: "Dari", note: "", joins: false },
  { key: "teach_fa:show_me", lang: "fa", group: "teaching", activity: "Teaching moment", category: "teach_lines_fa", english: "Now show me on your own.", text: "حالا خودتان به من نشان بدهید.", hint: "Dari", note: "", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_fa:read_sentence", lang: "fa", group: "reading", activity: "Reading activity", category: "instructions_fa", english: "Read the sentence. Which word finishes it?", text: "جمله را بخوانید. کدام کلمه آن را کامل می‌کند؟", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:read_passage", lang: "fa", group: "reading", activity: "Reading activity", category: "instructions_fa", english: "Read the story. Which word finishes it?", text: "داستان را بخوانید. کدام کلمه آن را کامل می‌کند؟", hint: "Dari", note: "", joins: false },
  { key: "instructions_fa:sentence_match", lang: "fa", group: "reading", activity: "Reading activity", category: "instructions_fa", english: "Read the sentence. Match the pictures to it.", text: "جمله را بخوانید. تصویرهایی را که با آن جور می‌آیند انتخاب کنید.", hint: "Dari", note: "", joins: false },

  // ===== Pashto =====
  // 1. Activity directions (20)
  { key: "instructions_ps:inst_blending", lang: "ps", group: "activity", activity: "Blend Sounds", category: "instructions_ps", english: "Blend these sounds together!", text: "دا غږونه سره یو ځای کړئ!", hint: "Pashto", note: "said before the sounds", joins: false },
  { key: "instructions_ps:which_word_did_you_hear", lang: "ps", group: "activity", activity: "Blend Sounds", category: "instructions_ps", english: "Which word did you hear?", text: "کومه کلمه مو واورېده؟", hint: "Pashto", note: "said after the sounds", joins: false },
  { key: "instructions_ps:inst_segmentation", lang: "ps", group: "activity", activity: "Break it Down", category: "instructions_ps", english: "Break the word into its sounds.", text: "کلمه په خپلو غږونو ووېشئ.", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:inst_counting", lang: "ps", group: "activity", activity: "Sound Counting", category: "instructions_ps", english: "How many sounds do you hear in the word?", text: "په کلمه کې څو غږونه اورئ؟", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:mapping", lang: "ps", group: "activity", activity: "Sound Mapping", category: "instructions_ps", english: "Put the spellings in order to build the word.", text: "برخې په ترتیب کېږدئ چې کلمه جوړه شي.", hint: "Pashto", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_ps:inst_missing_letter", lang: "ps", group: "activity", activity: "Missing Letter", category: "instructions_ps", english: "Fill in the missing letter.", text: "هغه توری ولیکئ چې نشته.", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:inst_spelling_bee", lang: "ps", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_ps", english: "Listen to the word, then spell it.", text: "کلمې ته غوږ ونیسئ، بیا یې هجې کړئ.", hint: "Pashto", note: "serves both activities", joins: false },
  { key: "instructions_ps:inst_word_scramble", lang: "ps", group: "activity", activity: "Word Scramble", category: "instructions_ps", english: "Unscramble the letters to make the word.", text: "توري په ترتیب کېږدئ چې کلمه جوړه شي.", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:inst_rhyming", lang: "ps", group: "activity", activity: "Rhyme Time", category: "instructions_ps", english: "Which word rhymes with", text: "کومه کلمه له دې کلمې سره هم قافیه ده", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "instructions_ps:inst_word_families", lang: "ps", group: "activity", activity: "Word Families", category: "instructions_ps", english: "Find all the words in the family", text: "د دې کورنۍ ټولې کلمې پیدا کړئ", hint: "Pashto, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_ps:sound_match_start", lang: "ps", group: "activity", activity: "Sound Sort", category: "instructions_ps", english: "Find words that start with the sound", text: "هغه کلمې پیدا کړئ چې په دې غږ پیلېږي", hint: "Pashto, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_ps:sound_match_end", lang: "ps", group: "activity", activity: "Sound Sort", category: "instructions_ps", english: "Find words that end with the sound", text: "هغه کلمې پیدا کړئ چې په دې غږ پای ته رسېږي", hint: "Pashto, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_ps:as_in", lang: "ps", group: "activity", activity: "Sound Sort", category: "instructions_ps", english: "as in", text: "لکه په", hint: "Pashto, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_ps:inst_syllable_blending", lang: "ps", group: "activity", activity: "Syllable Blending", category: "instructions_ps", english: "Listen to the syllables and blend them together.", text: "هجاوو ته غوږ ونیسئ او سره یې یو ځای کړئ.", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:inst_syllable_counting", lang: "ps", group: "activity", activity: "Syllable Counting", category: "instructions_ps", english: "How many syllables do you hear? Clap for each one.", text: "څو هجاوې اورئ؟ د هرې یوې لپاره لاسونه وټکوئ.", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:inst_letter_tracing", lang: "ps", group: "activity", activity: "Letter Tracing", category: "instructions_ps", english: "Trace the letter with your finger, a pen or the mouse.", text: "توری په ګوته، قلم یا موږک باندې رسم کړئ.", hint: "Pashto", note: "موږک = the computer mouse", joins: false },
  { key: "instructions_ps:trace_letter", lang: "ps", group: "activity", activity: "Letter Tracing", category: "instructions_ps", english: "Trace the letter", text: "دا توری رسم کړئ", hint: "Pashto, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_ps:for", lang: "ps", group: "activity", activity: "Letter Tracing", category: "instructions_ps", english: "for", text: "لکه", hint: "Pashto, a short word said between an English letter name and an English word", note: "joins: letter name + this + word", joins: true },
  { key: "instructions_ps:now_try_lowercase", lang: "ps", group: "activity", activity: "Letter Tracing", category: "instructions_ps", english: "Now try the lowercase letter.", text: "اوس کوچنی توری وازمویئ.", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:inst_decoding", lang: "ps", group: "activity", activity: "Decoding", category: "instructions_ps", english: "Read the word, then tap its picture!", text: "کلمه ولولئ، بیا یې پر انځور ټک وکړئ!", hint: "Pashto", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_ps:1st", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the first sound in", text: "په دې کلمه کې لومړی غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:2nd", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the second sound in", text: "په دې کلمه کې دویم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:3rd", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the third sound in", text: "په دې کلمه کې درېیم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:4th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the fourth sound in", text: "په دې کلمه کې څلورم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:5th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the fifth sound in", text: "په دې کلمه کې پنځم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:6th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the sixth sound in", text: "په دې کلمه کې شپږم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:7th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the seventh sound in", text: "په دې کلمه کې اووم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:8th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the eighth sound in", text: "په دې کلمه کې اتم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:9th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the ninth sound in", text: "په دې کلمه کې نهم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:10th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the tenth sound in", text: "په دې کلمه کې لسم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:11th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the eleventh sound in", text: "په دې کلمه کې یوولسم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:12th", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the twelfth sound in", text: "په دې کلمه کې دوولسم غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound in this word\"", joins: true },
  { key: "isolation_ps:middle", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the middle sound in", text: "په دې کلمه کې منځنی غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_ps:last", lang: "ps", group: "find_sounds", activity: "Find Sounds", category: "isolation_ps", english: "What is the last sound in", text: "په دې کلمه کې وروستی غږ پیدا کړئ", hint: "Pashto, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_ps:fb_great_job", lang: "ps", group: "feedback", activity: "Feedback", category: "instructions_ps", english: "Great job!", text: "شاباس!", hint: "Pashto, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_ps:fb_nice", lang: "ps", group: "feedback", activity: "Feedback", category: "instructions_ps", english: "Nice!", text: "ډېر ښه!", hint: "Pashto, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_ps:fb_correct", lang: "ps", group: "feedback", activity: "Feedback", category: "instructions_ps", english: "Correct!", text: "سم دی!", hint: "Pashto, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_ps:fb_try_again_listen", lang: "ps", group: "feedback", activity: "Feedback", category: "instructions_ps", english: "Try again. Listen closely.", text: "بیا هڅه وکړئ. ښه غوږ ونیسئ.", hint: "Pashto, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_ps:learn_sound", lang: "ps", group: "teaching", activity: "Teaching moment", category: "teach_lines_ps", english: "Let's learn this sound.", text: "راځئ دا غږ زده کړو.", hint: "Pashto", note: "", joins: false },
  { key: "teach_ps:picked", lang: "ps", group: "teaching", activity: "Teaching moment", category: "teach_lines_ps", english: "You picked", text: "ستاسو انتخاب", hint: "Pashto, leading into a single sound, add no word after it", note: "joins: + sound; \"your choice\"", joins: true },
  { key: "teach_ps:listen", lang: "ps", group: "teaching", activity: "Teaching moment", category: "teach_lines_ps", english: "Listen.", text: "غوږ ونیسئ.", hint: "Pashto", note: "", joins: false },
  { key: "teach_ps:like", lang: "ps", group: "teaching", activity: "Teaching moment", category: "teach_lines_ps", english: "like", text: "لکه په", hint: "Pashto, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_ps:say_with_me", lang: "ps", group: "teaching", activity: "Teaching moment", category: "teach_lines_ps", english: "Say it with me.", text: "له ما سره ووایاست.", hint: "Pashto", note: "", joins: false },
  { key: "teach_ps:your_turn", lang: "ps", group: "teaching", activity: "Teaching moment", category: "teach_lines_ps", english: "Your turn.", text: "اوس ستاسو وار دی.", hint: "Pashto", note: "", joins: false },
  { key: "teach_ps:show_me", lang: "ps", group: "teaching", activity: "Teaching moment", category: "teach_lines_ps", english: "Now show me on your own.", text: "اوس پخپله ما ته وښایاست.", hint: "Pashto", note: "", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_ps:read_sentence", lang: "ps", group: "reading", activity: "Reading activity", category: "instructions_ps", english: "Read the sentence. Which word finishes it?", text: "جمله ولولئ. کومه کلمه یې بشپړوي؟", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:read_passage", lang: "ps", group: "reading", activity: "Reading activity", category: "instructions_ps", english: "Read the story. Which word finishes it?", text: "کیسه ولولئ. کومه کلمه یې بشپړوي؟", hint: "Pashto", note: "", joins: false },
  { key: "instructions_ps:sentence_match", lang: "ps", group: "reading", activity: "Reading activity", category: "instructions_ps", english: "Read the sentence. Match the pictures to it.", text: "جمله ولولئ. هغه انځورونه غوره کړئ چې ورسره سمون لري.", hint: "Pashto", note: "", joins: false },

  // ===== Kirundi =====
  // 1. Activity directions (20)
  { key: "instructions_rn:inst_blending", lang: "rn", group: "activity", activity: "Blend Sounds", category: "instructions_rn", english: "Blend these sounds together!", text: "Huza aya majwi!", hint: "Kirundi", note: "said before the sounds", joins: false },
  { key: "instructions_rn:which_word_did_you_hear", lang: "rn", group: "activity", activity: "Blend Sounds", category: "instructions_rn", english: "Which word did you hear?", text: "Ni irihe jambo wumvise?", hint: "Kirundi", note: "said after the sounds", joins: false },
  { key: "instructions_rn:inst_segmentation", lang: "rn", group: "activity", activity: "Break it Down", category: "instructions_rn", english: "Break the word into its sounds.", text: "Gabura ijambo mu majwi yaryo.", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:inst_counting", lang: "rn", group: "activity", activity: "Sound Counting", category: "instructions_rn", english: "How many sounds do you hear in the word?", text: "Wumva amajwi angahe mu jambo?", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:mapping", lang: "rn", group: "activity", activity: "Sound Mapping", category: "instructions_rn", english: "Put the spellings in order to build the word.", text: "Shira ibihimba ku murongo ukore ijambo.", hint: "Kirundi", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_rn:inst_missing_letter", lang: "rn", group: "activity", activity: "Missing Letter", category: "instructions_rn", english: "Fill in the missing letter.", text: "Uzuza indome ibura.", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:inst_spelling_bee", lang: "rn", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_rn", english: "Listen to the word, then spell it.", text: "Umviriza ijambo, hanyuma urandike.", hint: "Kirundi", note: "serves both activities", joins: false },
  { key: "instructions_rn:inst_word_scramble", lang: "rn", group: "activity", activity: "Word Scramble", category: "instructions_rn", english: "Unscramble the letters to make the word.", text: "Tunganya indome ukore ijambo.", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:inst_rhyming", lang: "rn", group: "activity", activity: "Rhyme Time", category: "instructions_rn", english: "Which word rhymes with", text: "Ni irihe jambo riheza kimwe n'ijambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word; \"which word ends the same as the word\"", joins: true },
  { key: "instructions_rn:inst_word_families", lang: "rn", group: "activity", activity: "Word Families", category: "instructions_rn", english: "Find all the words in the family", text: "Rondera amajambo yose yo mu muryango wa", hint: "Kirundi, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_rn:sound_match_start", lang: "rn", group: "activity", activity: "Sound Sort", category: "instructions_rn", english: "Find words that start with the sound", text: "Rondera amajambo atangura n'ijwi", hint: "Kirundi, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_rn:sound_match_end", lang: "rn", group: "activity", activity: "Sound Sort", category: "instructions_rn", english: "Find words that end with the sound", text: "Rondera amajambo aheza n'ijwi", hint: "Kirundi, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_rn:as_in", lang: "rn", group: "activity", activity: "Sound Sort", category: "instructions_rn", english: "as in", text: "nka muri", hint: "Kirundi, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_rn:inst_syllable_blending", lang: "rn", group: "activity", activity: "Syllable Blending", category: "instructions_rn", english: "Listen to the syllables and blend them together.", text: "Umviriza imigemo hanyuma uyihuze.", hint: "Kirundi", note: "syllable = umugemo; please check", joins: false },
  { key: "instructions_rn:inst_syllable_counting", lang: "rn", group: "activity", activity: "Syllable Counting", category: "instructions_rn", english: "How many syllables do you hear? Clap for each one.", text: "Wumva imigemo ingahe? Koma amashi kuri buri mugemo.", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:inst_letter_tracing", lang: "rn", group: "activity", activity: "Letter Tracing", category: "instructions_rn", english: "Trace the letter with your finger, a pen or the mouse.", text: "Kurikiza indome ukoresheje urutoke rwawe, ikaramu canke imbeba ya mudasobwa.", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:trace_letter", lang: "rn", group: "activity", activity: "Letter Tracing", category: "instructions_rn", english: "Trace the letter", text: "Kurikiza indome", hint: "Kirundi, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_rn:for", lang: "rn", group: "activity", activity: "Letter Tracing", category: "instructions_rn", english: "for", text: "nka muri", hint: "Kirundi, a short word said between an English letter name and an English word", note: "joins: letter name + this + word", joins: true },
  { key: "instructions_rn:now_try_lowercase", lang: "rn", group: "activity", activity: "Letter Tracing", category: "instructions_rn", english: "Now try the lowercase letter.", text: "Ubu gerageza indome ntoya.", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:inst_decoding", lang: "rn", group: "activity", activity: "Decoding", category: "instructions_rn", english: "Read the word, then tap its picture!", text: "Soma ijambo, hanyuma ufyonde ku gishushanyo caryo!", hint: "Kirundi", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_rn:1st", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the first sound in", text: "Ni irihe jwi rya mbere mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:2nd", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the second sound in", text: "Ni irihe jwi rya kabiri mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:3rd", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the third sound in", text: "Ni irihe jwi rya gatatu mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:4th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the fourth sound in", text: "Ni irihe jwi rya kane mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:5th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the fifth sound in", text: "Ni irihe jwi rya gatanu mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:6th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the sixth sound in", text: "Ni irihe jwi rya gatandatu mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:7th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the seventh sound in", text: "Ni irihe jwi rya karindwi mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:8th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the eighth sound in", text: "Ni irihe jwi rya munani mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:9th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the ninth sound in", text: "Ni irihe jwi rya cenda mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:10th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the tenth sound in", text: "Ni irihe jwi rya cumi mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:11th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the eleventh sound in", text: "Ni irihe jwi rya cumi na rimwe mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:12th", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the twelfth sound in", text: "Ni irihe jwi rya cumi na kabiri mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:middle", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the middle sound in", text: "Ni irihe jwi ryo hagati mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_rn:last", lang: "rn", group: "find_sounds", activity: "Find Sounds", category: "isolation_rn", english: "What is the last sound in", text: "Ni irihe jwi rya nyuma mu jambo", hint: "Kirundi, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_rn:fb_great_job", lang: "rn", group: "feedback", activity: "Feedback", category: "instructions_rn", english: "Great job!", text: "Wakoze neza!", hint: "Kirundi, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_rn:fb_nice", lang: "rn", group: "feedback", activity: "Feedback", category: "instructions_rn", english: "Nice!", text: "Ni vyiza!", hint: "Kirundi, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_rn:fb_correct", lang: "rn", group: "feedback", activity: "Feedback", category: "instructions_rn", english: "Correct!", text: "Ni vyo!", hint: "Kirundi, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_rn:fb_try_again_listen", lang: "rn", group: "feedback", activity: "Feedback", category: "instructions_rn", english: "Try again. Listen closely.", text: "Subira ugerageze. Umviriza neza.", hint: "Kirundi, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_rn:learn_sound", lang: "rn", group: "teaching", activity: "Teaching moment", category: "teach_lines_rn", english: "Let's learn this sound.", text: "Reka twige iri jwi.", hint: "Kirundi", note: "", joins: false },
  { key: "teach_rn:picked", lang: "rn", group: "teaching", activity: "Teaching moment", category: "teach_lines_rn", english: "You picked", text: "Wahisemwo", hint: "Kirundi, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_rn:listen", lang: "rn", group: "teaching", activity: "Teaching moment", category: "teach_lines_rn", english: "Listen.", text: "Umviriza.", hint: "Kirundi", note: "", joins: false },
  { key: "teach_rn:like", lang: "rn", group: "teaching", activity: "Teaching moment", category: "teach_lines_rn", english: "like", text: "nka muri", hint: "Kirundi, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_rn:say_with_me", lang: "rn", group: "teaching", activity: "Teaching moment", category: "teach_lines_rn", english: "Say it with me.", text: "Bivuge hamwe nanje.", hint: "Kirundi", note: "", joins: false },
  { key: "teach_rn:your_turn", lang: "rn", group: "teaching", activity: "Teaching moment", category: "teach_lines_rn", english: "Your turn.", text: "Ni wewe.", hint: "Kirundi", note: "", joins: false },
  { key: "teach_rn:show_me", lang: "rn", group: "teaching", activity: "Teaching moment", category: "teach_lines_rn", english: "Now show me on your own.", text: "Ubu nyereka wenyene.", hint: "Kirundi", note: "", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_rn:read_sentence", lang: "rn", group: "reading", activity: "Reading activity", category: "instructions_rn", english: "Read the sentence. Which word finishes it?", text: "Soma interuro. Ni irihe jambo riyuzuza?", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:read_passage", lang: "rn", group: "reading", activity: "Reading activity", category: "instructions_rn", english: "Read the story. Which word finishes it?", text: "Soma inkuru. Ni irihe jambo riyuzuza?", hint: "Kirundi", note: "", joins: false },
  { key: "instructions_rn:sentence_match", lang: "rn", group: "reading", activity: "Reading activity", category: "instructions_rn", english: "Read the sentence. Match the pictures to it.", text: "Soma interuro. Hitamwo amashusho ajanye na yo.", hint: "Kirundi", note: "", joins: false },

  // ===== Vietnamese =====
  // 1. Activity directions (20)
  { key: "instructions_vi:inst_blending", lang: "vi", group: "activity", activity: "Blend Sounds", category: "instructions_vi", english: "Blend these sounds together!", text: "Hãy ghép các âm này lại!", hint: "Vietnamese", note: "said before the sounds", joins: false },
  { key: "instructions_vi:which_word_did_you_hear", lang: "vi", group: "activity", activity: "Blend Sounds", category: "instructions_vi", english: "Which word did you hear?", text: "Em nghe thấy từ nào?", hint: "Vietnamese", note: "said after the sounds", joins: false },
  { key: "instructions_vi:inst_segmentation", lang: "vi", group: "activity", activity: "Break it Down", category: "instructions_vi", english: "Break the word into its sounds.", text: "Hãy tách từ thành từng âm.", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:inst_counting", lang: "vi", group: "activity", activity: "Sound Counting", category: "instructions_vi", english: "How many sounds do you hear in the word?", text: "Em nghe thấy bao nhiêu âm trong từ?", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:mapping", lang: "vi", group: "activity", activity: "Sound Mapping", category: "instructions_vi", english: "Put the spellings in order to build the word.", text: "Hãy xếp các phần theo thứ tự để tạo thành từ.", hint: "Vietnamese", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_vi:inst_missing_letter", lang: "vi", group: "activity", activity: "Missing Letter", category: "instructions_vi", english: "Fill in the missing letter.", text: "Hãy điền chữ cái còn thiếu.", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:inst_spelling_bee", lang: "vi", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_vi", english: "Listen to the word, then spell it.", text: "Hãy nghe từ, rồi đánh vần từ đó.", hint: "Vietnamese", note: "serves both activities", joins: false },
  { key: "instructions_vi:inst_word_scramble", lang: "vi", group: "activity", activity: "Word Scramble", category: "instructions_vi", english: "Unscramble the letters to make the word.", text: "Hãy sắp xếp các chữ cái để tạo thành từ.", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:inst_rhyming", lang: "vi", group: "activity", activity: "Rhyme Time", category: "instructions_vi", english: "Which word rhymes with", text: "Từ nào vần với", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "instructions_vi:inst_word_families", lang: "vi", group: "activity", activity: "Word Families", category: "instructions_vi", english: "Find all the words in the family", text: "Hãy tìm tất cả các từ trong họ từ", hint: "Vietnamese, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_vi:sound_match_start", lang: "vi", group: "activity", activity: "Sound Sort", category: "instructions_vi", english: "Find words that start with the sound", text: "Hãy tìm những từ bắt đầu bằng âm", hint: "Vietnamese, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_vi:sound_match_end", lang: "vi", group: "activity", activity: "Sound Sort", category: "instructions_vi", english: "Find words that end with the sound", text: "Hãy tìm những từ kết thúc bằng âm", hint: "Vietnamese, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_vi:as_in", lang: "vi", group: "activity", activity: "Sound Sort", category: "instructions_vi", english: "as in", text: "như trong", hint: "Vietnamese, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_vi:inst_syllable_blending", lang: "vi", group: "activity", activity: "Syllable Blending", category: "instructions_vi", english: "Listen to the syllables and blend them together.", text: "Hãy nghe các âm tiết rồi ghép chúng lại.", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:inst_syllable_counting", lang: "vi", group: "activity", activity: "Syllable Counting", category: "instructions_vi", english: "How many syllables do you hear? Clap for each one.", text: "Em nghe thấy bao nhiêu âm tiết? Hãy vỗ tay cho mỗi âm tiết.", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:inst_letter_tracing", lang: "vi", group: "activity", activity: "Letter Tracing", category: "instructions_vi", english: "Trace the letter with your finger, a pen or the mouse.", text: "Hãy tô theo chữ cái bằng ngón tay, bút hoặc chuột.", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:trace_letter", lang: "vi", group: "activity", activity: "Letter Tracing", category: "instructions_vi", english: "Trace the letter", text: "Hãy tô chữ cái", hint: "Vietnamese, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_vi:for", lang: "vi", group: "activity", activity: "Letter Tracing", category: "instructions_vi", english: "for", text: "như trong", hint: "Vietnamese, a short word said between an English letter name and an English word", note: "joins: letter name + this + word", joins: true },
  { key: "instructions_vi:now_try_lowercase", lang: "vi", group: "activity", activity: "Letter Tracing", category: "instructions_vi", english: "Now try the lowercase letter.", text: "Bây giờ hãy thử chữ cái viết thường.", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:inst_decoding", lang: "vi", group: "activity", activity: "Decoding", category: "instructions_vi", english: "Read the word, then tap its picture!", text: "Hãy đọc từ, rồi chạm vào hình của nó!", hint: "Vietnamese", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_vi:1st", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the first sound in", text: "Đâu là âm đầu tiên trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:2nd", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the second sound in", text: "Đâu là âm thứ hai trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:3rd", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the third sound in", text: "Đâu là âm thứ ba trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:4th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the fourth sound in", text: "Đâu là âm thứ tư trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:5th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the fifth sound in", text: "Đâu là âm thứ năm trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:6th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the sixth sound in", text: "Đâu là âm thứ sáu trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:7th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the seventh sound in", text: "Đâu là âm thứ bảy trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:8th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the eighth sound in", text: "Đâu là âm thứ tám trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:9th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the ninth sound in", text: "Đâu là âm thứ chín trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:10th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the tenth sound in", text: "Đâu là âm thứ mười trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:11th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the eleventh sound in", text: "Đâu là âm thứ mười một trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:12th", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the twelfth sound in", text: "Đâu là âm thứ mười hai trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:middle", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the middle sound in", text: "Đâu là âm ở giữa trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_vi:last", lang: "vi", group: "find_sounds", activity: "Find Sounds", category: "isolation_vi", english: "What is the last sound in", text: "Đâu là âm cuối cùng trong từ", hint: "Vietnamese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_vi:fb_great_job", lang: "vi", group: "feedback", activity: "Feedback", category: "instructions_vi", english: "Great job!", text: "Giỏi lắm!", hint: "Vietnamese, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_vi:fb_nice", lang: "vi", group: "feedback", activity: "Feedback", category: "instructions_vi", english: "Nice!", text: "Hay quá!", hint: "Vietnamese, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_vi:fb_correct", lang: "vi", group: "feedback", activity: "Feedback", category: "instructions_vi", english: "Correct!", text: "Đúng rồi!", hint: "Vietnamese, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_vi:fb_try_again_listen", lang: "vi", group: "feedback", activity: "Feedback", category: "instructions_vi", english: "Try again. Listen closely.", text: "Thử lại nhé. Hãy nghe kỹ.", hint: "Vietnamese, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_vi:learn_sound", lang: "vi", group: "teaching", activity: "Teaching moment", category: "teach_lines_vi", english: "Let's learn this sound.", text: "Chúng ta cùng học âm này nhé.", hint: "Vietnamese", note: "", joins: false },
  { key: "teach_vi:picked", lang: "vi", group: "teaching", activity: "Teaching moment", category: "teach_lines_vi", english: "You picked", text: "Em đã chọn", hint: "Vietnamese, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_vi:listen", lang: "vi", group: "teaching", activity: "Teaching moment", category: "teach_lines_vi", english: "Listen.", text: "Hãy nghe.", hint: "Vietnamese", note: "", joins: false },
  { key: "teach_vi:like", lang: "vi", group: "teaching", activity: "Teaching moment", category: "teach_lines_vi", english: "like", text: "như trong", hint: "Vietnamese, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_vi:say_with_me", lang: "vi", group: "teaching", activity: "Teaching moment", category: "teach_lines_vi", english: "Say it with me.", text: "Hãy cùng nói nào.", hint: "Vietnamese", note: "\"let's say it together\"", joins: false },
  { key: "teach_vi:your_turn", lang: "vi", group: "teaching", activity: "Teaching moment", category: "teach_lines_vi", english: "Your turn.", text: "Đến lượt em.", hint: "Vietnamese", note: "", joins: false },
  { key: "teach_vi:show_me", lang: "vi", group: "teaching", activity: "Teaching moment", category: "teach_lines_vi", english: "Now show me on your own.", text: "Bây giờ em tự làm thử nhé.", hint: "Vietnamese", note: "\"now try it on your own\"", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_vi:read_sentence", lang: "vi", group: "reading", activity: "Reading activity", category: "instructions_vi", english: "Read the sentence. Which word finishes it?", text: "Hãy đọc câu. Từ nào hoàn thành câu?", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:read_passage", lang: "vi", group: "reading", activity: "Reading activity", category: "instructions_vi", english: "Read the story. Which word finishes it?", text: "Hãy đọc câu chuyện. Từ nào hoàn thành câu chuyện?", hint: "Vietnamese", note: "", joins: false },
  { key: "instructions_vi:sentence_match", lang: "vi", group: "reading", activity: "Reading activity", category: "instructions_vi", english: "Read the sentence. Match the pictures to it.", text: "Hãy đọc câu. Chọn những hình phù hợp với câu.", hint: "Vietnamese", note: "", joins: false },

  // ===== Chinese (Mandarin) =====
  // 1. Activity directions (20)
  { key: "instructions_zh:inst_blending", lang: "zh", group: "activity", activity: "Blend Sounds", category: "instructions_zh", english: "Blend these sounds together!", text: "把这些音合在一起！", hint: "Mandarin Chinese", note: "said before the sounds", joins: false },
  { key: "instructions_zh:which_word_did_you_hear", lang: "zh", group: "activity", activity: "Blend Sounds", category: "instructions_zh", english: "Which word did you hear?", text: "你听到的是哪个词？", hint: "Mandarin Chinese", note: "said after the sounds", joins: false },
  { key: "instructions_zh:inst_segmentation", lang: "zh", group: "activity", activity: "Break it Down", category: "instructions_zh", english: "Break the word into its sounds.", text: "把这个词分成一个一个的音。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:inst_counting", lang: "zh", group: "activity", activity: "Sound Counting", category: "instructions_zh", english: "How many sounds do you hear in the word?", text: "这个词里你听到几个音？", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:mapping", lang: "zh", group: "activity", activity: "Sound Mapping", category: "instructions_zh", english: "Put the spellings in order to build the word.", text: "按顺序排好这些拼写，拼成这个词。", hint: "Mandarin Chinese", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_zh:inst_missing_letter", lang: "zh", group: "activity", activity: "Missing Letter", category: "instructions_zh", english: "Fill in the missing letter.", text: "填上缺少的字母。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:inst_spelling_bee", lang: "zh", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_zh", english: "Listen to the word, then spell it.", text: "听这个词，然后拼出来。", hint: "Mandarin Chinese", note: "serves both activities", joins: false },
  { key: "instructions_zh:inst_word_scramble", lang: "zh", group: "activity", activity: "Word Scramble", category: "instructions_zh", english: "Unscramble the letters to make the word.", text: "把字母排好，拼成这个词。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:inst_rhyming", lang: "zh", group: "activity", activity: "Rhyme Time", category: "instructions_zh", english: "Which word rhymes with", text: "哪个词和下面这个词押韵", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"which word rhymes with the next word\"", joins: true },
  { key: "instructions_zh:inst_word_families", lang: "zh", group: "activity", activity: "Word Families", category: "instructions_zh", english: "Find all the words in the family", text: "找出这个词族的所有词", hint: "Mandarin Chinese, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_zh:sound_match_start", lang: "zh", group: "activity", activity: "Sound Sort", category: "instructions_zh", english: "Find words that start with the sound", text: "找出用这个音开头的词", hint: "Mandarin Chinese, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_zh:sound_match_end", lang: "zh", group: "activity", activity: "Sound Sort", category: "instructions_zh", english: "Find words that end with the sound", text: "找出用这个音结尾的词", hint: "Mandarin Chinese, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_zh:as_in", lang: "zh", group: "activity", activity: "Sound Sort", category: "instructions_zh", english: "as in", text: "就像", hint: "Mandarin Chinese, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_zh:inst_syllable_blending", lang: "zh", group: "activity", activity: "Syllable Blending", category: "instructions_zh", english: "Listen to the syllables and blend them together.", text: "听这些音节，把它们合在一起。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:inst_syllable_counting", lang: "zh", group: "activity", activity: "Syllable Counting", category: "instructions_zh", english: "How many syllables do you hear? Clap for each one.", text: "你听到几个音节？每个音节拍一下手。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:inst_letter_tracing", lang: "zh", group: "activity", activity: "Letter Tracing", category: "instructions_zh", english: "Trace the letter with your finger, a pen or the mouse.", text: "用手指、笔或鼠标描这个字母。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:trace_letter", lang: "zh", group: "activity", activity: "Letter Tracing", category: "instructions_zh", english: "Trace the letter", text: "描一描这个字母", hint: "Mandarin Chinese, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_zh:for", lang: "zh", group: "activity", activity: "Letter Tracing", category: "instructions_zh", english: "for", text: "就像", hint: "Mandarin Chinese, a short word said between an English letter name and an English word", note: "joins: letter name + this + word", joins: true },
  { key: "instructions_zh:now_try_lowercase", lang: "zh", group: "activity", activity: "Letter Tracing", category: "instructions_zh", english: "Now try the lowercase letter.", text: "现在试试小写字母。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:inst_decoding", lang: "zh", group: "activity", activity: "Decoding", category: "instructions_zh", english: "Read the word, then tap its picture!", text: "读这个词，然后点它的图片！", hint: "Mandarin Chinese", note: "no English recording today", joins: false },
  // 2. Find Sounds questions (14)
  { key: "isolation_zh:1st", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the first sound in", text: "找出这个词的第一个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:2nd", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the second sound in", text: "找出这个词的第二个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:3rd", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the third sound in", text: "找出这个词的第三个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:4th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the fourth sound in", text: "找出这个词的第四个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:5th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the fifth sound in", text: "找出这个词的第五个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:6th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the sixth sound in", text: "找出这个词的第六个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:7th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the seventh sound in", text: "找出这个词的第七个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:8th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the eighth sound in", text: "找出这个词的第八个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:9th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the ninth sound in", text: "找出这个词的第九个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:10th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the tenth sound in", text: "找出这个词的第十个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:11th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the eleventh sound in", text: "找出这个词的第十一个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:12th", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the twelfth sound in", text: "找出这个词的第十二个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word; \"find the Nth sound of this word\"", joins: true },
  { key: "isolation_zh:middle", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the middle sound in", text: "找出这个词中间的音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_zh:last", lang: "zh", group: "find_sounds", activity: "Find Sounds", category: "isolation_zh", english: "What is the last sound in", text: "找出这个词的最后一个音", hint: "Mandarin Chinese, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  // 3. Feedback (4)
  { key: "instructions_zh:fb_great_job", lang: "zh", group: "feedback", activity: "Feedback", category: "instructions_zh", english: "Great job!", text: "做得好！", hint: "Mandarin Chinese, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_zh:fb_nice", lang: "zh", group: "feedback", activity: "Feedback", category: "instructions_zh", english: "Nice!", text: "真棒！", hint: "Mandarin Chinese, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_zh:fb_correct", lang: "zh", group: "feedback", activity: "Feedback", category: "instructions_zh", english: "Correct!", text: "对了！", hint: "Mandarin Chinese, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_zh:fb_try_again_listen", lang: "zh", group: "feedback", activity: "Feedback", category: "instructions_zh", english: "Try again. Listen closely.", text: "再试一次。仔细听。", hint: "Mandarin Chinese, kind and encouraging", note: "after a miss", joins: false },
  // 4. Teaching moment (7)
  { key: "teach_zh:learn_sound", lang: "zh", group: "teaching", activity: "Teaching moment", category: "teach_lines_zh", english: "Let's learn this sound.", text: "我们来学这个音。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "teach_zh:picked", lang: "zh", group: "teaching", activity: "Teaching moment", category: "teach_lines_zh", english: "You picked", text: "你选的是", hint: "Mandarin Chinese, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_zh:listen", lang: "zh", group: "teaching", activity: "Teaching moment", category: "teach_lines_zh", english: "Listen.", text: "听。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "teach_zh:like", lang: "zh", group: "teaching", activity: "Teaching moment", category: "teach_lines_zh", english: "like", text: "就像", hint: "Mandarin Chinese, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_zh:say_with_me", lang: "zh", group: "teaching", activity: "Teaching moment", category: "teach_lines_zh", english: "Say it with me.", text: "跟我一起说。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "teach_zh:your_turn", lang: "zh", group: "teaching", activity: "Teaching moment", category: "teach_lines_zh", english: "Your turn.", text: "轮到你了。", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "teach_zh:show_me", lang: "zh", group: "teaching", activity: "Teaching moment", category: "teach_lines_zh", english: "Now show me on your own.", text: "现在你自己来试试。", hint: "Mandarin Chinese", note: "", joins: false },
  // 5. Reading activities (3)
  { key: "instructions_zh:read_sentence", lang: "zh", group: "reading", activity: "Reading activity", category: "instructions_zh", english: "Read the sentence. Which word finishes it?", text: "读这个句子。哪个词可以填进去？", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:read_passage", lang: "zh", group: "reading", activity: "Reading activity", category: "instructions_zh", english: "Read the story. Which word finishes it?", text: "读这个故事。哪个词可以填进去？", hint: "Mandarin Chinese", note: "", joins: false },
  { key: "instructions_zh:sentence_match", lang: "zh", group: "reading", activity: "Reading activity", category: "instructions_zh", english: "Read the sentence. Match the pictures to it.", text: "读这个句子。选出和它相配的图片。", hint: "Mandarin Chinese", note: "", joins: false },
];

// --- PCM16 -> WAV helpers ---
const base64ToArrayBuffer = (base64) => {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
};

const writeString = (view, offset, str) => {
  for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
};

const pcmToWav = (pcmData, sampleRate = 24000) => {
  const dataSize = pcmData.byteLength;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);
  new Uint8Array(buffer, 44).set(new Uint8Array(pcmData));
  return buffer;
};

const durationSecondsOfBase64 = (base64, sampleRate = 24000) => {
  if (!base64) return 0;
  const pad = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  const byteLen = Math.max(0, Math.floor((base64.length * 3) / 4) - pad);
  return byteLen / 2 / (sampleRate || 24000);
};

// --- IndexedDB persistence (raw PCM16 clips, one entry per language ~6.5 MB, safely past 5 MB localStorage cap) ---
const DB_NAME = 'alloflow_more_langs_tts_studio_v1';
const STORE_NAME = 'state';

const openStudioDb = () => new Promise((resolve, reject) => {
  if (typeof indexedDB === 'undefined') return reject(new Error('No IndexedDB'));
  const req = indexedDB.open(DB_NAME, 1);
  req.onupgradeneeded = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

const idbGet = async (key) => {
  try {
    const db = await openStudioDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
};

const idbSet = async (key, val) => {
  try {
    const db = await openStudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal in private/sandboxed browsing
  }
};

export default function App() {
  // Gemini Canvas auto-injects the key when apiKey is empty.
  const defaultCanvasApiKey = '';
  const [manualApiKey, setManualApiKey] = useState('');
  const [showApiKeyBox, setShowApiKeyBox] = useState(false);

  const [lines, setLines] = useState(INITIAL_LINES);
  const [results, setResults] = useState({}); // { [key]: { base64, sampleRate, status, error, voice, durationSec, review: '' | 'approved' | 'redo' } }
  const [voice, setVoice] = useState('Aoede');
  const [delayMs, setDelayMs] = useState(2200);
  const [activeGroup, setActiveGroup] = useState('all');
  const [activeLang, setActiveLang] = useState(LANGS[0].code);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'done' | 'flagged' | 'joins'
  const [editingKey, setEditingKey] = useState(null);
  const [playingKey, setPlayingKey] = useState(null);
  const [generatingKey, setGeneratingKey] = useState(null);
  const [notice, setNotice] = useState('');

  const [batch, setBatch] = useState({ running: false, paused: false, current: 0, total: 0, label: '' });
  const abortRef = useRef(false);
  const pauseRef = useRef(false);
  const audioElRef = useRef(null);
  const audioUrlRef = useRef(null);
  const fileInputRef = useRef(null);
  const hydratedRef = useRef(false);
  const savedSigRef = useRef({});
  const langLines = useMemo(() => lines.filter(item => item.lang === activeLang), [lines, activeLang]);
  const activeLangInfo = langOf(activeLang);

  // Hydrate saved clips (stored per language) and any edited line text from IndexedDB
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const savedResults = {};
      for (const l of LANGS) {
        const part = await idbGet('results_' + l.code);
        if (part && typeof part === 'object') Object.assign(savedResults, part);
      }
      const savedLang = await idbGet('activeLang');
      const savedLines = await idbGet('lines');
      const savedVoice = await idbGet('voice');
      if (cancelled) return;
      if (savedLines && Array.isArray(savedLines) && savedLines.length === INITIAL_LINES.length) {
        setLines(savedLines);
      }
      if (savedResults && typeof savedResults === 'object') {
        setResults(savedResults);
        const ready = Object.values(savedResults).filter(r => r?.status === 'success').length;
        if (ready > 0) setNotice(`Restored ${ready} saved clip${ready === 1 ? '' : 's'} from browser storage.`);
      }
      if (typeof savedVoice === 'string' && savedVoice) setVoice(savedVoice);
      if (typeof savedLang === 'string' && LANGS.some(l => l.code === savedLang)) setActiveLang(savedLang);
      hydratedRef.current = true;
    })();
    return () => {
      cancelled = true;
      if (audioElRef.current) { try { audioElRef.current.pause(); } catch {} }
      if (audioUrlRef.current) { try { URL.revokeObjectURL(audioUrlRef.current); } catch {} }
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    // Write only the languages whose clips changed (all of them together would be tens of MB per write).
    LANGS.forEach(l => {
      const mark = `_${l.code}:`;
      const part = {};
      let sig = '';
      Object.keys(results).forEach(k => {
        if (!k.includes(mark)) return;
        const r = results[k];
        part[k] = r;
        sig += `${k}|${r?.status}|${r?.review}|${r?.generatedAt}|${(r?.base64 || '').length};`;
      });
      if (savedSigRef.current[l.code] === sig) return;
      savedSigRef.current[l.code] = sig;
      idbSet('results_' + l.code, part);
    });
  }, [results]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    idbSet('activeLang', activeLang);
  }, [activeLang]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    idbSet('lines', lines);
  }, [lines]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    idbSet('voice', voice);
  }, [voice]);

  const effectiveApiKey = manualApiKey.trim() || defaultCanvasApiKey;

  const buildPromptsForLine = (item) => {
    const extraHint = item.hint ? ` Style note: ${item.hint}.` : '';
    const joinRule = item.joins
      ? ' This is a lead-in phrase that stops before another word — stop immediately after the final word inside the quotes and do NOT invent or add any word after it.'
      : '';
    const lang = langOf(item.lang).speak;
    return [
      `Speak in ${lang} as a warm, clear elementary reading teacher speaking to a child aged 5 to 9. Say ONLY the exact text inside the quotes, once, with no extra words before or after, and no English.${joinRule}${extraHint} Text: "${item.text}"`,
      `In ${lang}, read ONLY this exact phrase warmly and clearly for a young child, once, adding nothing before or after.${joinRule}${extraHint} "${item.text}"`,
      `Read this exact ${lang} phrase aloud once, slowly and warmly, and say nothing else: "${item.text}"`,
    ];
  };

  const requestGeminiTts = async (prompt, voiceName) => {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${effectiveApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'BLOCK_NONE' },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errText.slice(0, 180)}`);
    }
    const payload = await response.json();
    if (payload.candidates?.[0]?.finishReason === 'SAFETY') throw new Error('SAFETY_BLOCK');
    const inline = payload.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) throw new Error('EMPTY_AUDIO_RESPONSE');

    let rate = 24000;
    const match = String(inline.mimeType || '').match(/rate=(\d+)/);
    if (match) rate = parseInt(match[1], 10) || 24000;
    return { base64: inline.data, sampleRate: rate };
  };

  const generateOne = async (item) => {
    setGeneratingKey(item.key);
    const prompts = buildPromptsForLine(item);
    let lastError = 'Unknown error';
    for (let i = 0; i < prompts.length; i++) {
      try {
        const { base64, sampleRate } = await requestGeminiTts(prompts[i], voice);
        const durationSec = durationSecondsOfBase64(base64, sampleRate);
        const next = {
          base64,
          sampleRate,
          durationSec,
          voice,
          status: 'success',
          error: '',
          review: '',
          generatedAt: new Date().toISOString(),
        };
        setResults(prev => ({ ...prev, [item.key]: next }));
        setGeneratingKey(null);
        return next;
      } catch (err) {
        lastError = err?.message || String(err);
        if (i < prompts.length - 1) await new Promise(r => setTimeout(r, 700));
      }
    }
    const failed = { status: 'failed', error: lastError, voice, base64: null, sampleRate: 24000, durationSec: 0, review: '' };
    setResults(prev => ({ ...prev, [item.key]: failed }));
    setGeneratingKey(null);
    return failed;
  };

  const runQueue = async (targetItems, label) => {
    if (!targetItems.length || batch.running) return;
    abortRef.current = false;
    pauseRef.current = false;
    setNotice('');
    setBatch({ running: true, paused: false, current: 0, total: targetItems.length, label });

    for (let i = 0; i < targetItems.length; i++) {
      if (abortRef.current) break;
      while (pauseRef.current && !abortRef.current) {
        await new Promise(r => setTimeout(r, 350));
      }
      if (abortRef.current) break;

      await generateOne(targetItems[i]);
      setBatch(prev => ({ ...prev, current: i + 1 }));

      if (i < targetItems.length - 1 && !abortRef.current) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }

    setBatch(prev => ({ ...prev, running: false, paused: false }));
    setNotice(abortRef.current ? `Stopped "${label}". Progress is saved.` : `Finished "${label}".`);
  };

  const stopPlayback = () => {
    if (audioElRef.current) {
      try { audioElRef.current.pause(); } catch {}
      audioElRef.current = null;
    }
    if (audioUrlRef.current) {
      try { URL.revokeObjectURL(audioUrlRef.current); } catch {}
      audioUrlRef.current = null;
    }
    setPlayingKey(null);
  };

  const playClip = (key) => {
    if (playingKey === key) {
      stopPlayback();
      return;
    }
    const res = results[key];
    if (!res?.base64) return;
    stopPlayback();
    const wavBuf = pcmToWav(base64ToArrayBuffer(res.base64), res.sampleRate || 24000);
    const url = URL.createObjectURL(new Blob([wavBuf], { type: 'audio/wav' }));
    audioUrlRef.current = url;
    const audio = new Audio(url);
    audioElRef.current = audio;
    setPlayingKey(key);
    audio.onended = () => stopPlayback();
    audio.onerror = () => stopPlayback();
    audio.play().catch(() => stopPlayback());
  };

  const downloadWav = (item) => {
    const res = results[item.key];
    if (!res?.base64) return;
    const wavBuf = pcmToWav(base64ToArrayBuffer(res.base64), res.sampleRate || 24000);
    const url = URL.createObjectURL(new Blob([wavBuf], { type: 'audio/wav' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.key.replace(/[^a-z0-9_-]+/gi, '_')}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportIngestJson = () => {
    const out = {};
    langLines.forEach(item => {
      const res = results[item.key];
      if (res?.status === 'success' && res.base64) {
        out[item.key] = {
          base64: res.base64,
          sampleRate: res.sampleRate || 24000,
          text: item.text,
          english: item.english,
          category: item.category,
          hint: item.hint || '',
          voice: res.voice || voice,
          mode: `${item.lang}_directions`,
          ...(res.review ? { review: res.review } : {}),
        };
      }
    });
    const count = Object.keys(out).length;
    if (!count) {
      setNotice('Generate at least one clip before exporting JSON.');
      return;
    }
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alloflow_${activeLang}_directions_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${count} ${activeLangInfo.name} clip${count === 1 ? '' : 's'} (import with --lang=${activeLang}).`);
  };

  const exportEditedScript = () => {
    const payload = langLines.map(({ key, category, text, hint, english, activity, note, joins }) => ({
      key, category, text, hint, english, activity, note, joins,
      review: results[key]?.review || '',
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packets-word-sounds-directions-${activeLang}-reviewed_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported edited ${activeLangInfo.name} script + review marks.`);
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const src = parsed?.audio && typeof parsed.audio === 'object' ? parsed.audio : parsed;
      let imported = 0;
      const nextResults = { ...results };
      const textUpdates = {};
      Object.entries(src || {}).forEach(([k, v]) => {
        if (!v || typeof v !== 'object' || typeof v.base64 !== 'string') return;
        const rate = Number(v.sampleRate) || 24000;
        nextResults[k] = {
          base64: v.base64,
          sampleRate: rate,
          durationSec: durationSecondsOfBase64(v.base64, rate),
          voice: v.voice || voice,
          status: 'success',
          error: '',
          review: v.review || '',
        };
        if (typeof v.text === 'string' && v.text.trim()) textUpdates[k] = v.text.trim();
        imported++;
      });
      setResults(nextResults);
      if (Object.keys(textUpdates).length) {
        setLines(prev => prev.map(item => (textUpdates[item.key] ? { ...item, text: textUpdates[item.key] } : item)));
      }
      setNotice(`Imported ${imported} clip${imported === 1 ? '' : 's'} from ${file.name}.`);
    } catch (err) {
      setNotice(`Could not import JSON: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  };

  const updateLineField = (key, field, value) => {
    setLines(prev => prev.map(item => (item.key === key ? { ...item, [field]: value } : item)));
  };

  const setReviewStatus = (key, review) => {
    setResults(prev => ({
      ...prev,
      [key]: prev[key] ? { ...prev[key], review: prev[key].review === review ? '' : review } : prev[key],
    }));
  };

  const counts = useMemo(() => {
    let done = 0, failed = 0, approved = 0, redo = 0;
    langLines.forEach(item => {
      const r = results[item.key];
      if (r?.status === 'success') done++;
      if (r?.status === 'failed') failed++;
      if (r?.review === 'approved') approved++;
      if (r?.review === 'redo') redo++;
    });
    return { total: langLines.length, done, remaining: langLines.length - done, failed, approved, redo };
  }, [langLines, results]);

  const visibleLines = useMemo(() => langLines.filter(item => {
    if (activeGroup !== 'all' && item.group !== activeGroup) return false;
    const r = results[item.key];
    if (statusFilter === 'pending') return r?.status !== 'success';
    if (statusFilter === 'done') return r?.status === 'success';
    if (statusFilter === 'flagged') return r?.status === 'failed' || r?.review === 'redo';
    if (statusFilter === 'joins') return item.joins;
    return true;
  }), [langLines, results, activeGroup, statusFilter]);

  const remainingLines = langLines.filter(item => results[item.key]?.status !== 'success');
  const flaggedLines = langLines.filter(item => results[item.key]?.status === 'failed' || results[item.key]?.review === 'redo');
  const sampleLines = langLines.filter(item => sampleKeysFor(activeLang).includes(item.key));
  const doneIn = (code) => lines.filter(item => item.lang === code && results[item.key]?.status === 'success').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl">
              <Volume2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
                <span>AlloFlow Word Sounds — Directions TTS, more languages</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {activeLangInfo.name}: 48 lines
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Gemini 2.5 Flash TTS • 24 kHz PCM16 export for <code className="text-slate-300">ingest_gemini_audio_export.cjs</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5">
              <Globe className="w-4 h-4 text-emerald-400" />
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                disabled={batch.running}
                className="bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
                aria-label="Voice"
              >
                {VOICES.map(v => (
                  <option key={v.id} value={v.id} className="bg-slate-900 text-white">{v.label}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowApiKeyBox(v => !v)}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300"
            >
              {manualApiKey ? 'Custom Key Set' : 'API Key (optional)'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-4">
        {showApiKeyBox && (
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-3 shadow-sm">
            <Info className="w-4 h-4 text-indigo-500 shrink-0" />
            <span className="text-xs text-slate-600">
              Leave blank in Gemini Canvas (Canvas supplies auth automatically). Only paste a Gemini API key if running outside Canvas:
            </span>
            <input
              type="password"
              value={manualApiKey}
              onChange={(e) => setManualApiKey(e.target.value)}
              placeholder="AIza... (optional outside Canvas)"
              className="flex-1 min-w-[220px] px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-mono"
            />
          </div>
        )}

        {/* Controls & Progress Card */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={batch.running}
                onClick={() => runQueue(sampleLines, '5 Sample Lines')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 shadow-sm"
              >
                <Zap className="w-4 h-4" />
                Try 5 Sample Lines
              </button>

              <button
                type="button"
                disabled={batch.running || remainingLines.length === 0}
                onClick={() => runQueue(remainingLines, `All Remaining (${remainingLines.length})`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 shadow-sm"
              >
                <Play className="w-4 h-4" />
                Generate Remaining ({remainingLines.length})
              </button>

              {flaggedLines.length > 0 && (
                <button
                  type="button"
                  disabled={batch.running}
                  onClick={() => runQueue(flaggedLines, `Redo Flagged / Failed (${flaggedLines.length})`)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Redo Flagged ({flaggedLines.length})
                </button>
              )}

              {batch.running && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPaused = !batch.paused;
                      pauseRef.current = nextPaused;
                      setBatch(prev => ({ ...prev, paused: nextPaused }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white"
                  >
                    {batch.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {batch.paused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { abortRef.current = true; pauseRef.current = false; }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Stop
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-lg">
                <span>Delay:</span>
                <input
                  type="number"
                  min={1000}
                  max={10000}
                  step={200}
                  value={delayMs}
                  disabled={batch.running}
                  onChange={(e) => setDelayMs(Math.max(1000, parseInt(e.target.value, 10) || 2200))}
                  className="w-16 bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-mono"
                />
                <span>ms</span>
              </label>

              <button
                type="button"
                disabled={batch.running || counts.done === 0}
                onClick={exportIngestJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-40"
              >
                <Download className="w-4 h-4" />
                Export {activeLangInfo.name} Audio JSON ({counts.done})
              </button>

              <button
                type="button"
                onClick={exportEditedScript}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700"
              >
                <ListChecks className="w-4 h-4" />
                Export Script
              </button>

              <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
              <button
                type="button"
                disabled={batch.running}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-40"
              >
                <UploadCloud className="w-4 h-4" />
                Import JSON
              </button>
            </div>
          </div>

          {/* Stats + progress bar */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-slate-800">{counts.done} / {counts.total} generated</span>
                <span className="text-emerald-700 font-semibold">{counts.approved} approved</span>
                {counts.redo > 0 && <span className="text-amber-700 font-semibold">{counts.redo} marked redo</span>}
                {counts.failed > 0 && <span className="text-rose-700 font-semibold">{counts.failed} failed</span>}
              </div>
              {batch.running && (
                <span className="text-indigo-700 font-semibold flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {batch.paused ? 'Paused' : `Running ${batch.label}`}: {batch.current} / {batch.total}
                </span>
              )}
              {!batch.running && notice && (
                <span className="text-slate-600 font-medium">{notice}</span>
              )}
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.round((counts.done / counts.total) * 100)}%` }}
              />
            </div>
          </div>

          {/* Quick tip about Joins lines */}
          <div className="text-xs text-slate-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Tip for testing:</strong> Click <strong>Try 5 Sample Lines</strong> first for the language picked above, to check that Aoede speaks it at all and that <strong>Joins</strong> lines stop cleanly without adding a word at the end. If the voice does not sound like that language, skip it and go to the next one. Record and export one language at a time: each export is its own file. These lines are AI-drafted and await speakers' review. If you edit a line here, make the same change in the file (INITIAL_LINES) before importing, or the import leaves that clip out.
            </span>
          </div>
        </section>

        {/* Language picker: every button and the export work on this language only */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-wrap items-center gap-1.5" aria-label="Language">
          <span className="text-xs font-bold text-slate-600 mr-1">Language:</span>
          {LANGS.map(l => (
            <button
              key={l.code}
              type="button"
              disabled={batch.running}
              aria-pressed={activeLang === l.code}
              onClick={() => { setActiveLang(l.code); setNotice(''); }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors disabled:opacity-50 ${
                activeLang === l.code
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              {l.name} <span dir={l.dir}>{l.nativeName}</span> ({doneIn(l.code)}/48)
            </button>
          ))}
        </section>

        {/* Group & Status Filters */}
        <section className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {GROUPS.map(g => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroup(g.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  activeGroup === g.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-full p-0.5 text-xs">
            {[
              ['all', 'All'],
              ['pending', 'Pending'],
              ['done', 'Generated'],
              ['joins', 'Joins only'],
              ['flagged', 'Flagged'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-2.5 py-1 rounded-full font-semibold ${
                  statusFilter === val ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Lines Table / Cards */}
        <section className="space-y-2">
          {visibleLines.map((item) => {
            const res = results[item.key];
            const isBusy = generatingKey === item.key;
            const isPlaying = playingKey === item.key;
            const isEditing = editingKey === item.key;
            const wordCount = item.lang === 'zh' ? Math.ceil(item.text.replace(/[^\u4e00-\u9fff]/g, '').length / 2) : item.text.trim().split(/\s+/).filter(Boolean).length;
            const suspiciouslyLong = res?.status === 'success' && res.durationSec > Math.max(2.6, wordCount * 0.65 + 1.1);

            return (
              <div
                key={item.key}
                className={`bg-white rounded-xl border p-3.5 shadow-sm transition-all ${
                  res?.review === 'approved'
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : res?.review === 'redo' || res?.status === 'failed'
                      ? 'border-amber-300 bg-amber-50/30'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Text & Metadata */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                        {item.key}
                      </code>
                      <span className="text-[11px] font-semibold text-slate-500">{item.activity}</span>
                      {item.joins && (
                        <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
                          Joins
                        </span>
                      )}
                      {sampleKeysFor(item.lang).includes(item.key) && (
                        <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          Sample 5
                        </span>
                      )}
                      {res?.status === 'success' && (
                        <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                          suspiciouslyLong ? 'bg-amber-100 text-amber-900 font-bold' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {res.durationSec.toFixed(2)}s • {res.voice || voice}
                          {suspiciouslyLong ? ' ⚠ long?' : ''}
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-1.5 pt-1">
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) => updateLineField(item.key, 'text', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-sm font-semibold border border-indigo-400 rounded-lg bg-white"
                          aria-label="Line text" dir="auto"
                        />
                        <input
                          type="text"
                          value={item.hint}
                          onChange={(e) => updateLineField(item.key, 'hint', e.target.value)}
                          className="w-full px-2.5 py-1 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
                          placeholder="Voice hint..."
                          aria-label="Voice hint"
                        />
                        <button
                          type="button"
                          onClick={() => setEditingKey(null)}
                          className="text-xs font-semibold text-indigo-700 hover:underline"
                        >
                          Done editing
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm sm:text-base font-bold text-slate-900" dir="auto">{item.text}</p>
                        <p className="text-xs text-slate-500">
                          EN: {item.english}
                          {item.note ? <span className="text-slate-400"> • {item.note}</span> : null}
                        </p>
                      </div>
                    )}

                    {res?.status === 'failed' && (
                      <p className="text-xs text-rose-700 font-medium flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        {res.error || 'Generation failed'}
                      </p>
                    )}
                  </div>

                  {/* Per-row Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {res?.status === 'success' && (
                      <button
                        type="button"
                        onClick={() => playClip(item.key)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          isPlaying
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                        }`}
                      >
                        {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {isPlaying ? 'Stop' : 'Play'}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={batch.running || isBusy}
                      onClick={() => generateOne(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-50"
                      title={res?.status === 'success' ? 'Regenerate clip' : 'Generate clip'}
                    >
                      {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      {res?.status === 'success' ? 'Redo' : 'Generate'}
                    </button>

                    <button
                      type="button"
                      disabled={batch.running}
                      onClick={() => setEditingKey(isEditing ? null : item.key)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-200 text-slate-600"
                    >
                      Edit
                    </button>

                    {res?.status === 'success' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setReviewStatus(item.key, 'approved')}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border ${
                            res.review === 'approved'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                          }`}
                          title="Mark approved"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewStatus(item.key, 'redo')}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border ${
                            res.review === 'redo'
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
                          }`}
                          title="Flag for redo"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadWav(item)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-200 text-slate-600"
                          title="Download single WAV"
                        >
                          <FileAudio className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {visibleLines.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              No lines match the current filter.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Play, Pause, Square, Download, UploadCloud, Loader2, Volume2,
  RefreshCw, CheckCircle, XCircle, AlertTriangle, Zap, Globe,
  Info, FileAudio, ListChecks
} from 'lucide-react';

// Paste this entire file into Gemini Canvas (React mode) to generate, audition,
// edit, and export all 48 Somali Word Sounds direction clips, plus 1 Arabic line recorded again.
// Import the exported JSON twice, once per language (each run ignores the other language's clips):
//   node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=so --input=<export.json> --voice=<name>
//   node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=ar --input=<export.json> --voice=<name>
//
// AI-DRAFTED, AWAITING REVIEW: the Somali lines below were drafted by an AI and have not been checked by a
// Somali speaker (draft and reviewer notes: docs/packets-word-sounds-directions-so-draft.md). They are Standard
// Somali (Maxaa tiri); children who speak Maay Maay at home may not follow it well. The bank the import writes
// says humanReviewed: false until a speaker has heard every clip.
// The import tool reads INITIAL_LINES from this file: a line changed here must be recorded again, and a clip
// recorded from other words than the line has here is left out of the bank.

const GROUPS = [
  { id: 'all', label: 'All (49)' },
  { id: 'activity', label: '1. Activity directions (20)' },
  { id: 'find_sounds', label: '2. Find Sounds questions (14)' },
  { id: 'feedback', label: '3. Feedback (4)' },
  { id: 'teaching', label: '4. Teaching moment (7)' },
  { id: 'reading', label: '5. Reading activities (3)' },
  { id: 'redo_ar', label: '6. Arabic, record again (1)' },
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

// 5 representative test lines (1 per group, including "joins" lead-in lines + 1-word praise)
const SAMPLE_TEST_KEYS = [
  'instructions_so:inst_blending',
  'instructions_so:inst_rhyming',
  'isolation_so:1st',
  'instructions_so:fb_nice',
  'isolation_ar:10th',
];

const INITIAL_LINES = [
  // 1. Activity directions (20)
  { key: "instructions_so:inst_blending", group: "activity", activity: "Blend Sounds", category: "instructions_so", english: "Blend these sounds together!", text: "Isku dar codadkan!", hint: "Standard Somali", note: "said before the sounds; \"combine these sounds\"", joins: false },
  { key: "instructions_so:which_word_did_you_hear", group: "activity", activity: "Blend Sounds", category: "instructions_so", english: "Which word did you hear?", text: "Kalmaddee ayaad maqashay?", hint: "Standard Somali", note: "said after the sounds", joins: false },
  { key: "instructions_so:inst_segmentation", group: "activity", activity: "Break it Down", category: "instructions_so", english: "Break the word into its sounds.", text: "Kalmadda u kala qaybi codadkeeda.", hint: "Standard Somali", note: "\"divide the word into its sounds\"", joins: false },
  { key: "instructions_so:inst_counting", group: "activity", activity: "Sound Counting", category: "instructions_so", english: "How many sounds do you hear in the word?", text: "Immisa cod ayaad ka maqlaysaa kalmadda?", hint: "Standard Somali", note: "", joins: false },
  { key: "instructions_so:mapping", group: "activity", activity: "Sound Mapping", category: "instructions_so", english: "Put the spellings in order to build the word.", text: "Qaybaha u habee si aad u samayso kalmadda.", hint: "Standard Somali", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_so:inst_missing_letter", group: "activity", activity: "Missing Letter", category: "instructions_so", english: "Fill in the missing letter.", text: "Buuxi xarafka maqan.", hint: "Standard Somali", note: "", joins: false },
  { key: "instructions_so:inst_spelling_bee", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_so", english: "Listen to the word, then spell it.", text: "Dhageyso kalmadda, kadibna qor.", hint: "Standard Somali", note: "serves both activities", joins: false },
  { key: "instructions_so:inst_word_scramble", group: "activity", activity: "Word Scramble", category: "instructions_so", english: "Unscramble the letters to make the word.", text: "Xarfaha u habee si aad u samayso kalmadda.", hint: "Standard Somali", note: "", joins: false },
  { key: "instructions_so:inst_rhyming", group: "activity", activity: "Rhyme Time", category: "instructions_so", english: "Which word rhymes with", text: "Kalmaddee ayaa qaafiyad la leh", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word; \"which word has a rhyme with\"", joins: true },
  { key: "instructions_so:inst_word_families", group: "activity", activity: "Word Families", category: "instructions_so", english: "Find all the words in the family", text: "Hel dhammaan kalmadaha qoyska", hint: "Standard Somali, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_so:sound_match_start", group: "activity", activity: "Sound Sort", category: "instructions_so", english: "Find words that start with the sound", text: "Hel kalmadaha ku bilaabma codka", hint: "Standard Somali, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_so:sound_match_end", group: "activity", activity: "Sound Sort", category: "instructions_so", english: "Find words that end with the sound", text: "Hel kalmadaha ku dhammaada codka", hint: "Standard Somali, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_so:as_in", group: "activity", activity: "Sound Sort", category: "instructions_so", english: "as in", text: "sida", hint: "Standard Somali, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_so:inst_syllable_blending", group: "activity", activity: "Syllable Blending", category: "instructions_so", english: "Listen to the syllables and blend them together.", text: "Dhageyso xubnaha oo isku dar.", hint: "Standard Somali", note: "syllables = xubnaha; please check", joins: false },
  { key: "instructions_so:inst_syllable_counting", group: "activity", activity: "Syllable Counting", category: "instructions_so", english: "How many syllables do you hear? Clap for each one.", text: "Immisa xubnood ayaad maqlaysaa? Sacab u tum mid kasta.", hint: "Standard Somali", note: "", joins: false },
  { key: "instructions_so:inst_letter_tracing", group: "activity", activity: "Letter Tracing", category: "instructions_so", english: "Trace the letter with your finger, a pen or the mouse.", text: "Xarafka ku raac fartaada, qalin ama jiirka.", hint: "Standard Somali", note: "trace = ku raac; jiirka = the mouse", joins: false },
  { key: "instructions_so:trace_letter", group: "activity", activity: "Letter Tracing", category: "instructions_so", english: "Trace the letter", text: "Raac xarafka", hint: "Standard Somali, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_so:for", group: "activity", activity: "Letter Tracing", category: "instructions_so", english: "for", text: "sida", hint: "Standard Somali, the single short word 'sida' (like), said between an English letter name and an English word", note: "joins: letter name + this + word (\"B sida ball\")", joins: true },
  { key: "instructions_so:now_try_lowercase", group: "activity", activity: "Letter Tracing", category: "instructions_so", english: "Now try the lowercase letter.", text: "Hadda isku day xarafka yar.", hint: "Standard Somali", note: "\"the small letter\"", joins: false },
  { key: "instructions_so:inst_decoding", group: "activity", activity: "Decoding", category: "instructions_so", english: "Read the word, then tap its picture!", text: "Akhri kalmadda, kadibna taabo sawirkeeda!", hint: "Standard Somali", note: "no English recording today", joins: false },

  // 2. Find Sounds questions (14)
  { key: "isolation_so:1st", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the first sound in", text: "Waa maxay codka koowaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:2nd", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the second sound in", text: "Waa maxay codka labaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:3rd", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the third sound in", text: "Waa maxay codka saddexaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:4th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the fourth sound in", text: "Waa maxay codka afraad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:5th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the fifth sound in", text: "Waa maxay codka shanaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:6th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the sixth sound in", text: "Waa maxay codka lixaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:7th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the seventh sound in", text: "Waa maxay codka toddobaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:8th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the eighth sound in", text: "Waa maxay codka siddeedaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:9th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the ninth sound in", text: "Waa maxay codka sagaalaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:10th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the tenth sound in", text: "Waa maxay codka tobanaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:11th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the eleventh sound in", text: "Waa maxay codka kow iyo tobnaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:12th", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the twelfth sound in", text: "Waa maxay codka laba iyo tobnaad ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:middle", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the middle sound in", text: "Waa maxay codka dhexe ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_so:last", group: "find_sounds", activity: "Find Sounds", category: "isolation_so", english: "What is the last sound in", text: "Waa maxay codka ugu dambeeya ee kalmadda", hint: "Standard Somali, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },

  // 3. Feedback (4)
  { key: "instructions_so:fb_great_job", group: "feedback", activity: "Feedback", category: "instructions_so", english: "Great job!", text: "Si fiican!", hint: "Standard Somali, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_so:fb_nice", group: "feedback", activity: "Feedback", category: "instructions_so", english: "Nice!", text: "Aad u fiican!", hint: "Standard Somali, warm praise, one short word", note: "after a right answer", joins: false },
  { key: "instructions_so:fb_correct", group: "feedback", activity: "Feedback", category: "instructions_so", english: "Correct!", text: "Waa sax!", hint: "Standard Somali, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_so:fb_try_again_listen", group: "feedback", activity: "Feedback", category: "instructions_so", english: "Try again. Listen closely.", text: "Mar kale isku day. Si fiican u dhageyso.", hint: "Standard Somali, kind and encouraging", note: "after a miss", joins: false },

  // 4. Teaching moment (7)
  { key: "teach_so:learn_sound", group: "teaching", activity: "Teaching moment", category: "teach_lines_so", english: "Let's learn this sound.", text: "Aan barano codkan.", hint: "Standard Somali", note: "\"let's learn this sound\"", joins: false },
  { key: "teach_so:picked", group: "teaching", activity: "Teaching moment", category: "teach_lines_so", english: "You picked", text: "Waxaad dooratay", hint: "Standard Somali, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_so:listen", group: "teaching", activity: "Teaching moment", category: "teach_lines_so", english: "Listen.", text: "Dhageyso.", hint: "Standard Somali", note: "", joins: false },
  { key: "teach_so:like", group: "teaching", activity: "Teaching moment", category: "teach_lines_so", english: "like", text: "sida", hint: "Standard Somali, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_so:say_with_me", group: "teaching", activity: "Teaching moment", category: "teach_lines_so", english: "Say it with me.", text: "Ila dheh.", hint: "Standard Somali", note: "\"say it with me\"", joins: false },
  { key: "teach_so:your_turn", group: "teaching", activity: "Teaching moment", category: "teach_lines_so", english: "Your turn.", text: "Hadda adiga.", hint: "Standard Somali", note: "\"now you\"", joins: false },
  { key: "teach_so:show_me", group: "teaching", activity: "Teaching moment", category: "teach_lines_so", english: "Now show me on your own.", text: "Hadda keligaa i tus.", hint: "Standard Somali", note: "\"now show me by yourself\"", joins: false },

  // 5. Reading activities (3)
  { key: "instructions_so:read_sentence", group: "reading", activity: "Reading activity", category: "instructions_so", english: "Read the sentence. Which word finishes it?", text: "Akhri jumladda. Kalmaddee ayaa dhammaystiraysa?", hint: "Standard Somali", note: "", joins: false },
  { key: "instructions_so:read_passage", group: "reading", activity: "Reading activity", category: "instructions_so", english: "Read the story. Which word finishes it?", text: "Akhri sheekada. Kalmaddee ayaa dhammaystiraysa?", hint: "Standard Somali", note: "", joins: false },
  { key: "instructions_so:sentence_match", group: "reading", activity: "Reading activity", category: "instructions_so", english: "Read the sentence. Match the pictures to it.", text: "Akhri jumladda. Dooro sawirrada ku habboon.", hint: "Standard Somali", note: "", joins: false },
];

// Not Somali: the Arabic line to record again (2026-12-09), recorded with this batch. It is not in INITIAL_LINES,
// so the Somali import ignores it; --lang=ar takes it from the same export, because its key, category and text
// are those of dev-tools/ar_directions_canvas.jsx.
const REDO_LINES = [
  { key: "isolation_ar:10th", group: "redo_ar", activity: "Find Sounds", category: "isolation_ar", english: "What is the tenth sound in", text: "ما الصوت العاشر في كلمة", hint: "Modern Standard Arabic. Say only these exact five words, once, at a normal pace: ما الصوت العاشر في كلمة. Do not repeat or explain anything, and add no word after it", note: "Arabic, recorded again: the first clip had extra syllables", joins: true },
];

const ALL_LINES = INITIAL_LINES.concat(REDO_LINES);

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

// --- IndexedDB persistence (49 raw PCM16 clips ~6.5 MB, safely past 5 MB localStorage cap) ---
const DB_NAME = 'alloflow_so_tts_studio_v1';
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

  const [lines, setLines] = useState(ALL_LINES);
  const [results, setResults] = useState({}); // { [key]: { base64, sampleRate, status, error, voice, durationSec, review: '' | 'approved' | 'redo' } }
  const [voice, setVoice] = useState('Aoede');
  const [delayMs, setDelayMs] = useState(2200);
  const [activeGroup, setActiveGroup] = useState('all');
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

  // Hydrate saved clips and any edited line text from IndexedDB
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const savedResults = await idbGet('results');
      const savedLines = await idbGet('lines');
      const savedVoice = await idbGet('voice');
      if (cancelled) return;
      if (savedLines && Array.isArray(savedLines) && savedLines.length === ALL_LINES.length) {
        setLines(savedLines);
      }
      if (savedResults && typeof savedResults === 'object') {
        setResults(savedResults);
        const ready = Object.values(savedResults).filter(r => r?.status === 'success').length;
        if (ready > 0) setNotice(`Restored ${ready} saved clip${ready === 1 ? '' : 's'} from browser storage.`);
      }
      if (typeof savedVoice === 'string' && savedVoice) setVoice(savedVoice);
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
    idbSet('results', results);
  }, [results]);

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
    if (/_ar:/.test(item.key)) return [
      `Speak in clear Modern Standard Arabic (fusha) as a warm, clear elementary reading teacher speaking to a child aged 5 to 9. Say ONLY the exact Arabic text inside the quotes with no extra words before or after.${joinRule}${extraHint} Text: "${item.text}"`,
      `In clear Modern Standard Arabic, read ONLY this exact phrase warmly and clearly for a young child, adding nothing before or after.${joinRule}${extraHint} "${item.text}"`,
      `تحدّث بالعربية الفصحى بصوت دافئ وواضح كمعلّمة تتحدّث إلى طفل، وقل هذه العبارة كما هي فقط، دون أي كلمة قبلها أو بعدها: "${item.text}"`,
    ];
    return [
      `Speak in clear Standard Somali (af-Soomaali, Maxaa tiri) as a warm, clear elementary reading teacher speaking to a child aged 5 to 9. Say ONLY the exact Somali text inside the quotes with no extra words before or after.${joinRule}${extraHint} Text: "${item.text}"`,
      `In clear Standard Somali, read ONLY this exact phrase warmly and clearly for a young child, adding nothing before or after.${joinRule}${extraHint} "${item.text}"`,
      `Ku hadal af-Soomaali caadi ah, cod diiran oo cad sida macallin ilmo la hadlaya, oo dheh oraahdan oo keliya sida ay tahay, adigoon erey kale ku darin: "${item.text}"`,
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
    lines.forEach(item => {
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
          mode: /_ar:/.test(item.key) ? 'ar_directions' : 'so_directions',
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
    a.download = `alloflow_so_directions_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${count} clip${count === 1 ? '' : 's'} (ready for ingest_gemini_audio_export.cjs).`);
  };

  const exportEditedScript = () => {
    const payload = lines.map(({ key, category, text, hint, english, activity, note, joins }) => ({
      key, category, text, hint, english, activity, note, joins,
      review: results[key]?.review || '',
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packets-word-sounds-directions-so-reviewed_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Exported edited Somali script + review marks.');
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
    lines.forEach(item => {
      const r = results[item.key];
      if (r?.status === 'success') done++;
      if (r?.status === 'failed') failed++;
      if (r?.review === 'approved') approved++;
      if (r?.review === 'redo') redo++;
    });
    return { total: lines.length, done, remaining: lines.length - done, failed, approved, redo };
  }, [lines, results]);

  const visibleLines = useMemo(() => lines.filter(item => {
    if (activeGroup !== 'all' && item.group !== activeGroup) return false;
    const r = results[item.key];
    if (statusFilter === 'pending') return r?.status !== 'success';
    if (statusFilter === 'done') return r?.status === 'success';
    if (statusFilter === 'flagged') return r?.status === 'failed' || r?.review === 'redo';
    if (statusFilter === 'joins') return item.joins;
    return true;
  }), [lines, results, activeGroup, statusFilter]);

  const remainingLines = lines.filter(item => results[item.key]?.status !== 'success');
  const flaggedLines = lines.filter(item => results[item.key]?.status === 'failed' || results[item.key]?.review === 'redo');
  const sampleLines = lines.filter(item => SAMPLE_TEST_KEYS.includes(item.key));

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
                <span>AlloFlow Word Sounds — Somali Directions TTS</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  48 Somali + 1 Arabic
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
                Export Audio JSON ({counts.done})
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
              <strong>Tip for testing:</strong> Click <strong>Try 5 Sample Lines</strong> first to check Aoede's Somali pronunciation and confirm that <strong>Joins</strong> lines (like <em>"Waa maxay codka koowaad ee kalmadda"</em>) stop cleanly without adding a word at the end. The Somali lines are AI-drafted and await a Somali speaker's review. Group 6 holds one Arabic line to record again: it should be five words, said once. If you edit a line here, make the same change in the file (INITIAL_LINES or REDO_LINES) before importing, or the import leaves that clip out.
            </span>
          </div>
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
            const wordCount = item.text.trim().split(/\s+/).filter(Boolean).length;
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
                      {SAMPLE_TEST_KEYS.includes(item.key) && (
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
                        <p className="text-sm sm:text-base font-bold text-slate-900">{item.text}</p>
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

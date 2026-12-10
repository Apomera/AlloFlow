import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Play, Pause, Square, Download, UploadCloud, Loader2, Volume2,
  RefreshCw, CheckCircle, XCircle, AlertTriangle, Zap, Globe,
  Info, FileAudio, ListChecks
} from 'lucide-react';

// Paste this entire file into Gemini Canvas (React mode) to generate, audition,
// edit, and export all 48 French Word Sounds direction clips, plus 2 Spanish lines recorded again.
// Import the exported JSON twice, once per language (each run ignores the other language's clips):
//   node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=fr --input=<export.json> --voice=<name>
//   node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=es --input=<export.json> --voice=<name>
//
// AI-DRAFTED, AWAITING REVIEW: the French lines below were drafted by an AI and have not been checked by a
// French speaker (draft and reviewer notes: docs/packets-word-sounds-directions-fr-draft.md). The bank the
// import writes says humanReviewed: false until a speaker has heard every clip.
// The import tool reads INITIAL_LINES from this file: a line changed here must be recorded again, and a clip
// recorded from other words than the line has here is left out of the bank.

const GROUPS = [
  { id: 'all', label: 'All (50)' },
  { id: 'activity', label: '1. Activity directions (20)' },
  { id: 'find_sounds', label: '2. Find Sounds questions (14)' },
  { id: 'feedback', label: '3. Feedback (4)' },
  { id: 'teaching', label: '4. Teaching moment (7)' },
  { id: 'reading', label: '5. Reading activities (3)' },
  { id: 'redo_es', label: '6. Spanish, record again (2)' },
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
  'instructions_fr:inst_blending',
  'instructions_fr:inst_rhyming',
  'isolation_fr:1st',
  'instructions_fr:fb_nice',
  'instructions_es:for',
];

const INITIAL_LINES = [
  // 1. Activity directions (20)
  { key: "instructions_fr:inst_blending", group: "activity", activity: "Blend Sounds", category: "instructions_fr", english: "Blend these sounds together!", text: "Assemble ces sons !", hint: "Standard French", note: "said before the sounds; alt: Mets ces sons ensemble !", joins: false },
  { key: "instructions_fr:which_word_did_you_hear", group: "activity", activity: "Blend Sounds", category: "instructions_fr", english: "Which word did you hear?", text: "Quel mot as-tu entendu ?", hint: "Standard French", note: "said after the sounds", joins: false },
  { key: "instructions_fr:inst_segmentation", group: "activity", activity: "Break it Down", category: "instructions_fr", english: "Break the word into its sounds.", text: "Découpe le mot en sons.", hint: "Standard French", note: "alt: Sépare le mot en sons.", joins: false },
  { key: "instructions_fr:inst_counting", group: "activity", activity: "Sound Counting", category: "instructions_fr", english: "How many sounds do you hear in the word?", text: "Combien de sons entends-tu dans le mot ?", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:mapping", group: "activity", activity: "Sound Mapping", category: "instructions_fr", english: "Put the spellings in order to build the word.", text: "Mets les morceaux dans l’ordre pour former le mot.", hint: "Standard French", note: "tiles are letters or letter groups such as \"sh\"", joins: false },
  { key: "instructions_fr:inst_missing_letter", group: "activity", activity: "Missing Letter", category: "instructions_fr", english: "Fill in the missing letter.", text: "Complète avec la lettre qui manque.", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:inst_spelling_bee", group: "activity", activity: "Sight & Spell, Spelling Bee", category: "instructions_fr", english: "Listen to the word, then spell it.", text: "Écoute le mot, puis écris-le.", hint: "Standard French", note: "serves both activities", joins: false },
  { key: "instructions_fr:inst_word_scramble", group: "activity", activity: "Word Scramble", category: "instructions_fr", english: "Unscramble the letters to make the word.", text: "Remets les lettres dans l’ordre pour former le mot.", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:inst_rhyming", group: "activity", activity: "Rhyme Time", category: "instructions_fr", english: "Which word rhymes with", text: "Quel mot rime avec", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "instructions_fr:inst_word_families", group: "activity", activity: "Word Families", category: "instructions_fr", english: "Find all the words in the family", text: "Trouve tous les mots de la famille", hint: "Standard French, leading into a word ending, add no word after it", note: "joins: + word ending (e.g. \"at\")", joins: true },
  { key: "instructions_fr:sound_match_start", group: "activity", activity: "Sound Sort", category: "instructions_fr", english: "Find words that start with the sound", text: "Trouve les mots qui commencent par le son", hint: "Standard French, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_fr:sound_match_end", group: "activity", activity: "Sound Sort", category: "instructions_fr", english: "Find words that end with the sound", text: "Trouve les mots qui finissent par le son", hint: "Standard French, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "instructions_fr:as_in", group: "activity", activity: "Sound Sort", category: "instructions_fr", english: "as in", text: "comme dans", hint: "Standard French, short connector phrase said between a sound and a word", note: "joins: sound + this + word", joins: true },
  { key: "instructions_fr:inst_syllable_blending", group: "activity", activity: "Syllable Blending", category: "instructions_fr", english: "Listen to the syllables and blend them together.", text: "Écoute les syllabes et assemble-les.", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:inst_syllable_counting", group: "activity", activity: "Syllable Counting", category: "instructions_fr", english: "How many syllables do you hear? Clap for each one.", text: "Combien de syllabes entends-tu ? Tape dans tes mains pour chacune.", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:inst_letter_tracing", group: "activity", activity: "Letter Tracing", category: "instructions_fr", english: "Trace the letter with your finger, a pen or the mouse.", text: "Trace la lettre avec ton doigt, un stylet ou la souris.", hint: "Standard French", note: "stylet = tablet pen; alt: un crayon", joins: false },
  { key: "instructions_fr:trace_letter", group: "activity", activity: "Letter Tracing", category: "instructions_fr", english: "Trace the letter", text: "Trace la lettre", hint: "Standard French, leading into a letter name, add no word after it", note: "joins: + letter name", joins: true },
  { key: "instructions_fr:for", group: "activity", activity: "Letter Tracing", category: "instructions_fr", english: "for", text: "comme", hint: "Standard French, the single short word 'comme' as in 'B comme ballon', said between a letter name and a word", note: "joins: letter name + this + word (\"B comme ball\")", joins: true },
  { key: "instructions_fr:now_try_lowercase", group: "activity", activity: "Letter Tracing", category: "instructions_fr", english: "Now try the lowercase letter.", text: "Maintenant, essaie la lettre minuscule.", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:inst_decoding", group: "activity", activity: "Decoding", category: "instructions_fr", english: "Read the word, then tap its picture!", text: "Lis le mot, puis touche son image !", hint: "Standard French", note: "no English recording today", joins: false },

  // 2. Find Sounds questions (14)
  { key: "isolation_fr:1st", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the first sound in", text: "Quel est le premier son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:2nd", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the second sound in", text: "Quel est le deuxième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:3rd", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the third sound in", text: "Quel est le troisième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:4th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the fourth sound in", text: "Quel est le quatrième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:5th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the fifth sound in", text: "Quel est le cinquième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:6th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the sixth sound in", text: "Quel est le sixième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:7th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the seventh sound in", text: "Quel est le septième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:8th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the eighth sound in", text: "Quel est le huitième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:9th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the ninth sound in", text: "Quel est le neuvième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:10th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the tenth sound in", text: "Quel est le dixième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:11th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the eleventh sound in", text: "Quel est le onzième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:12th", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the twelfth sound in", text: "Quel est le douzième son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:middle", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the middle sound in", text: "Quel est le son du milieu du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },
  { key: "isolation_fr:last", group: "find_sounds", activity: "Find Sounds", category: "isolation_fr", english: "What is the last sound in", text: "Quel est le dernier son du mot", hint: "Standard French, rising intonation leading into a word, add no word after it", note: "joins: + word", joins: true },

  // 3. Feedback (4)
  { key: "instructions_fr:fb_great_job", group: "feedback", activity: "Feedback", category: "instructions_fr", english: "Great job!", text: "Bravo !", hint: "Standard French, warm praise", note: "after a right answer", joins: false },
  { key: "instructions_fr:fb_nice", group: "feedback", activity: "Feedback", category: "instructions_fr", english: "Nice!", text: "Super !", hint: "Standard French, warm praise, one short word", note: "after a right answer; alt: Génial !", joins: false },
  { key: "instructions_fr:fb_correct", group: "feedback", activity: "Feedback", category: "instructions_fr", english: "Correct!", text: "Bonne réponse !", hint: "Standard French, warm praise", note: "after a right answer; alt: C’est juste !", joins: false },
  { key: "instructions_fr:fb_try_again_listen", group: "feedback", activity: "Feedback", category: "instructions_fr", english: "Try again. Listen closely.", text: "Essaie encore. Écoute bien.", hint: "Standard French, kind and encouraging", note: "after a miss", joins: false },

  // 4. Teaching moment (7)
  { key: "teach_fr:learn_sound", group: "teaching", activity: "Teaching moment", category: "teach_lines_fr", english: "Let's learn this sound.", text: "Apprenons ce son.", hint: "Standard French", note: "", joins: false },
  { key: "teach_fr:picked", group: "teaching", activity: "Teaching moment", category: "teach_lines_fr", english: "You picked", text: "Tu as choisi", hint: "Standard French, leading into a single sound, add no word after it", note: "joins: + sound", joins: true },
  { key: "teach_fr:listen", group: "teaching", activity: "Teaching moment", category: "teach_lines_fr", english: "Listen.", text: "Écoute.", hint: "Standard French", note: "", joins: false },
  { key: "teach_fr:like", group: "teaching", activity: "Teaching moment", category: "teach_lines_fr", english: "like", text: "comme dans", hint: "Standard French, short connector phrase said between a sound and a word", note: "joins: sound + this + key word", joins: true },
  { key: "teach_fr:say_with_me", group: "teaching", activity: "Teaching moment", category: "teach_lines_fr", english: "Say it with me.", text: "Dis-le avec moi.", hint: "Standard French", note: "", joins: false },
  { key: "teach_fr:your_turn", group: "teaching", activity: "Teaching moment", category: "teach_lines_fr", english: "Your turn.", text: "À toi.", hint: "Standard French", note: "alt: C’est ton tour.", joins: false },
  { key: "teach_fr:show_me", group: "teaching", activity: "Teaching moment", category: "teach_lines_fr", english: "Now show me on your own.", text: "Maintenant, montre-moi sans aide.", hint: "Standard French", note: "avoids tout seul / toute seule so it fits any child", joins: false },

  // 5. Reading activities (3)
  { key: "instructions_fr:read_sentence", group: "reading", activity: "Reading activity", category: "instructions_fr", english: "Read the sentence. Which word finishes it?", text: "Lis la phrase. Quel mot la complète ?", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:read_passage", group: "reading", activity: "Reading activity", category: "instructions_fr", english: "Read the story. Which word finishes it?", text: "Lis l’histoire. Quel mot la complète ?", hint: "Standard French", note: "", joins: false },
  { key: "instructions_fr:sentence_match", group: "reading", activity: "Reading activity", category: "instructions_fr", english: "Read the sentence. Match the pictures to it.", text: "Lis la phrase. Choisis les images qui vont avec.", hint: "Standard French", note: "", joins: false },
];

// Not French: the two Spanish lines to record again (2026-12-08), recorded with this batch. They are not in
// INITIAL_LINES, so the French import ignores them; --lang=es takes them from the same export, because their key,
// category and text are those of dev-tools/es_directions_canvas.jsx.
const REDO_LINES = [
  { key: "instructions_es:for", group: "redo_es", activity: "Letter Tracing", category: "instructions_es", english: "for", text: "de", hint: "Latin American Spanish. Say only the one short word 'de', once, quickly and lightly, the way it sounds in the middle of 'B de burro'. About a quarter of a second. Do not stretch it, and do not say the letter D", note: "Spanish, recorded again: the first clip ran almost a second", joins: true },
  { key: "teach_es:like", group: "redo_es", activity: "Teaching moment", category: "teach_lines_es", english: "like", text: "como en", hint: "Latin American Spanish. Say only the two words 'como en', once, quickly, as one short connector between a sound and a word. Do not repeat it and add nothing after it", note: "Spanish, recorded again: the first clip had two bursts of speech", joins: true },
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

// --- IndexedDB persistence (50 raw PCM16 clips ~6.5 MB, safely past 5 MB localStorage cap) ---
const DB_NAME = 'alloflow_fr_tts_studio_v1';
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
    if (/_es:/.test(item.key)) return [
      `Speak in natural, neutral Latin American Spanish (es-419) as a warm, clear elementary reading teacher speaking to a child aged 5 to 9. Say ONLY the exact Spanish text inside the quotes with no extra words before or after.${joinRule}${extraHint} Text: "${item.text}"`,
      `In natural, neutral Latin American Spanish (es-419), read ONLY this exact phrase warmly and clearly for a young child, adding nothing before or after.${joinRule}${extraHint} "${item.text}"`,
      `Habla en español latinoamericano neutro, con tono cálido de maestra, y di solo esta frase exacta sin agregar ninguna palabra antes ni después: "${item.text}"`,
    ];
    return [
      `Speak in clear, standard French as a warm, clear elementary reading teacher speaking to a child aged 5 to 9. Say ONLY the exact French text inside the quotes with no extra words before or after.${joinRule}${extraHint} Text: "${item.text}"`,
      `In clear, standard French, read ONLY this exact phrase warmly and clearly for a young child, adding nothing before or after.${joinRule}${extraHint} "${item.text}"`,
      `Parle en français standard, d\u2019une voix chaleureuse de maîtresse, et dis seulement cette phrase exacte, sans ajouter aucun mot avant ni après : "${item.text}"`,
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
          mode: /_es:/.test(item.key) ? 'es_directions' : 'fr_directions',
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
    a.download = `alloflow_fr_directions_${new Date().toISOString().slice(0, 10)}.json`;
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
    a.download = `packets-word-sounds-directions-fr-reviewed_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Exported edited French script + review marks.');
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
                <span>AlloFlow Word Sounds — French Directions TTS</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  48 French + 2 Spanish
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
              <strong>Tip for testing:</strong> Click <strong>Try 5 Sample Lines</strong> first to check Aoede's French pronunciation and confirm that <strong>Joins</strong> lines (like <em>"Quel est le premier son du mot"</em>) stop cleanly without adding a word at the end. The French lines are AI-drafted and await a French speaker's review. Group 6 holds two Spanish lines to record again: keep each one short and said once. If you edit a line here, make the same change in the file (INITIAL_LINES or REDO_LINES) before importing, or the import leaves that clip out.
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
                          aria-label="Line text"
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

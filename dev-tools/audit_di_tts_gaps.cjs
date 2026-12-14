#!/usr/bin/env node
// Audits all Direct Instruction (*_teach_studio.js) modules against existing offline audio banks
// (word_audio_kokoro_bank.json, audio_bank_kokoro.json, audio_bank/phonemes.json, audio_bank/instructions.json, audio_bank_teach.json)
// and emits:
//   1. docs/di-tts-review-manifest.json  (machine-readable batch TTS generation queue for missing clips only)
//   2. docs/di-tts-review-table.html     (human-reviewable table modeled after the multilingual directions review table)
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function loadJsonKeys(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return new Set();
  try {
    const obj = JSON.parse(fs.readFileSync(full, 'utf8'));
    const target = (obj && obj.words && typeof obj.words === 'object') ? obj.words : obj;
    const keys = new Set();
    if (target && typeof target === 'object') {
      Object.keys(target).forEach(k => keys.add(String(k).toLowerCase().trim()));
    }
    return keys;
  } catch (_) {
    return new Set();
  }
}

const kokoroWords = new Set([
  ...loadJsonKeys('word_audio_kokoro_bank.json'),
  ...loadJsonKeys('audio_bank_kokoro.json'),
  ...loadJsonKeys('audio_bank/words.json')
]);
const phonemeBank = loadJsonKeys('audio_bank/phonemes.json');
const instructionBank = new Set([
  ...loadJsonKeys('audio_bank/instructions.json'),
  ...loadJsonKeys('audio_bank_teach.json')
]);

const studioFiles = fs.readdirSync(ROOT)
  .filter(f => /^packets_[a-z0-9_]+_teach_studio\.js$/i.test(f))
  .sort();

const STANDARD_DI_PROMPTS = [
  { id: 'di_model_intro', studio: 'All Direct Instruction Studios', kind: 'direction', text: 'Watch and listen to the model first before you try on your own.' },
  { id: 'di_chain_swap', studio: 'Word Chaining', kind: 'direction', text: 'Listen to the new word. Tap the sound tile that changes.' },
  { id: 'di_chain_blend', studio: 'Word Chaining', kind: 'direction', text: 'Touch each sound tile from left to right and blend the word smoothly.' },
  { id: 'di_chain_retry', studio: 'Word Chaining', kind: 'direction', text: 'Not quite. Listen to the target word again and try another sound.' },
  { id: 'di_spelling_listen', studio: 'Spelling & Dictation', kind: 'direction', text: 'Listen to the whole word, tap each sound box, and spell the word.' },
  { id: 'di_vocab_context', studio: 'Academic Vocabulary', kind: 'direction', text: 'Read or listen to the sentence clue, then choose the matching meaning.' },
  { id: 'di_morph_parts', studio: 'Morphology & Word Parts', kind: 'direction', text: 'Break the word into its prefix, base, and suffix to find the meaning.' },
  { id: 'di_math_model', studio: 'Math Direct Instruction', kind: 'direction', text: 'Study the worked visual model first, then try the next problem step by step.' },
  { id: 'di_math_schema', studio: 'Math Word-Problem Schema', kind: 'direction', text: 'Identify what the problem is asking, place the known amounts in the bar model, and solve.' }
];

const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const allItems = [];
const seenKey = new Set();
const studioSummary = [];

function addItem(studio, kind, id, text, covered) {
  const key = kind + '|' + text.toLowerCase();
  if (seenKey.has(key)) return;
  seenKey.add(key);
  allItems.push({ studio, kind, id, text, covered: !!covered });
}

STANDARD_DI_PROMPTS.forEach(p => {
  addItem(p.studio, p.kind, p.id, p.text, instructionBank.has(p.id));
});

studioFiles.forEach(file => {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const label = file.replace(/^packets_/, '').replace(/_teach_studio\.js$/, '').replace(/_/g, ' ');
  const studioName = label.replace(/\b\w/g, c => c.toUpperCase());

  // Extract single-word arrays (e.g., words: ['cat', 'chat', ...])
  const wordMatches = [...src.matchAll(/words\s*:\s*\[([^\]]+)\]/g)];
  const words = new Set();
  wordMatches.forEach(m => {
    const tokens = m[1].match(/['"]([a-zA-Z]{2,24})['"]/g) || [];
    tokens.forEach(t => words.add(t.slice(1, -1).toLowerCase()));
  });

  // Extract explicit prompt/cue strings
  const promptMatches = [...src.matchAll(/(?:prompt|cue|instruction|modelPrompt)\s*:\s*['"]([^'"]{12,180})['"]/g)];
  const prompts = new Set();
  promptMatches.forEach(m => prompts.add(m[1].replace(/\s+/g, ' ').trim()));

  let coveredWords = 0, missingWords = 0;
  words.forEach(w => {
    const ok = kokoroWords.has(w);
    if (ok) coveredWords++; else missingWords++;
    addItem(studioName, 'word', 'word_' + w, w, ok);
  });

  let missingPrompts = 0;
  prompts.forEach((p, idx) => {
    const pid = label.replace(/\s+/g, '_') + '_prompt_' + (idx + 1);
    const ok = instructionBank.has(pid);
    if (!ok) missingPrompts++;
    addItem(studioName, 'direction', pid, p, ok);
  });

  studioSummary.push({
    file,
    studio: studioName,
    wordsTotal: words.size,
    wordsCovered: coveredWords,
    wordsMissing: missingWords,
    promptsTotal: prompts.size,
    promptsMissing: missingPrompts
  });
});

const missingOnly = allItems.filter(it => !it.covered);
const coveredOnly = allItems.filter(it => it.covered);

const manifest = {
  generatedAt: new Date().toISOString(),
  summary: {
    studiosScanned: studioFiles.length,
    existingWordBankSize: kokoroWords.size,
    existingPhonemeBankSize: phonemeBank.size,
    totalAuditItems: allItems.length,
    alreadyCovered: coveredOnly.length,
    missingToGenerate: missingOnly.length
  },
  byStudio: studioSummary,
  missingQueue: missingOnly
};

fs.writeFileSync(path.join(ROOT, 'docs/di-tts-review-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

const rowsHtml = missingOnly.map((item, idx) => {
  const bg = idx % 2 === 1 ? '#f3f7f6' : '#ffffff';
  return '<tr>'
    + '<td style="background-color:' + bg + ';padding:7px 9px;border:1px solid #c2d3d0;font-weight:700;color:#13534f;vertical-align:top;">' + esc(item.studio) + '</td>'
    + '<td style="background-color:' + bg + ';padding:7px 9px;border:1px solid #c2d3d0;vertical-align:top;">' + esc(item.kind) + '</td>'
    + '<td style="background-color:' + bg + ';padding:7px 9px;border:1px solid #c2d3d0;font-family:monospace;font-size:9pt;vertical-align:top;">' + esc(item.id) + '</td>'
    + '<td style="background-color:' + bg + ';padding:7px 9px;border:1px solid #c2d3d0;vertical-align:top;">' + esc(item.text) + '</td>'
    + '<td style="background-color:' + bg + ';padding:7px 9px;border:1px solid #c2d3d0;color:#4a606c;vertical-align:top;"></td>'
    + '</tr>';
}).join('\n');

const reviewHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Direct Instruction TTS Generation &amp; Review Table</title></head>'
  + '<body style="font-family:Arial,sans-serif;font-size:10.5pt;color:#172732;line-height:1.45;max-width:960px;margin:24px auto;padding:0 16px;">'
  + '<p style="font-size:9pt;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#15665e;margin:0 0 4px;">Portland\'s Learning Lab &middot; Direct Instruction Audio Audit</p>'
  + '<h1 style="font-family:Georgia,serif;font-size:20pt;color:#112a32;margin:0 0 10px;">Direct Instruction TTS Generation &amp; Human Review Table</h1>'
  + '<table style="width:100%;border-collapse:collapse;margin:10px 0 16px;"><tr><td style="background-color:#ebf5f2;border-left:4px solid #15665e;border-top:1px solid #c2d3d0;border-right:1px solid #c2d3d0;border-bottom:1px solid #c2d3d0;padding:10px 14px;font-size:10pt;">'
  + '<b>Audit Summary:</b> Scanned <b>' + studioFiles.length + '</b> Direct Instruction studios against <b>' + kokoroWords.size + '</b> existing Kokoro/word recordings and <b>' + phonemeBank.size + '</b> phoneme clips. '
  + '<b>' + coveredOnly.length + '</b> items are already recorded and ready offline; <b>' + missingOnly.length + '</b> new clips are queued below for local Kokoro/Piper generation and educator/multilingual review prior to student use.'
  + '</td></tr></table>'
  + '<table style="width:100%;border-collapse:collapse;font-size:10pt;">'
  + '<thead><tr>'
  + '<th style="background-color:#13534f;color:#ffffff;padding:8px 9px;border:1px solid #13534f;text-align:left;width:18%;">DI Studio</th>'
  + '<th style="background-color:#13534f;color:#ffffff;padding:8px 9px;border:1px solid #13534f;text-align:left;width:10%;">Type</th>'
  + '<th style="background-color:#13534f;color:#ffffff;padding:8px 9px;border:1px solid #13534f;text-align:left;width:18%;">Clip ID</th>'
  + '<th style="background-color:#13534f;color:#ffffff;padding:8px 9px;border:1px solid #13534f;text-align:left;width:34%;">Exact Text to Record (TTS Script)</th>'
  + '<th style="background-color:#13534f;color:#ffffff;padding:8px 9px;border:1px solid #13534f;text-align:left;width:20%;">Reviewer Notes / Sign-off</th>'
  + '</tr></thead><tbody>' + rowsHtml + '</tbody></table></body></html>';

fs.writeFileSync(path.join(ROOT, 'docs/di-tts-review-table.html'), reviewHtml, 'utf8');
console.log(JSON.stringify(manifest.summary, null, 2));

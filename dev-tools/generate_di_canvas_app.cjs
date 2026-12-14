#!/usr/bin/env node
// Generates "Direct Instruction Audio Studio Canvas.txt" pre-loaded with all remaining
// Tier 1 (missing words + DI directions) and Tier 2 (sentences, definitions, stories, passages)
// clips across all Direct Instruction studios, automatically excluding anything already in
// audio_bank_di_teach.json or existing Kokoro/word audio banks.
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function loadKeys(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return new Set();
  const obj = JSON.parse(fs.readFileSync(full, 'utf8'));
  const target = (obj && obj.words && typeof obj.words === 'object') ? obj.words : obj;
  return new Set(Object.keys(target || {}).map(k => String(k).toLowerCase().trim()));
}

const existingWords = new Set([
  ...loadKeys('word_audio_kokoro_bank.json'),
  ...loadKeys('audio_bank_kokoro.json'),
  ...loadKeys('audio_bank/words.json')
]);

const diBank = fs.existsSync(path.join(ROOT, 'audio_bank_di_teach.json'))
  ? JSON.parse(fs.readFileSync(path.join(ROOT, 'audio_bank_di_teach.json'), 'utf8'))
  : { words: {}, directions: {} };
const doneWords = new Set(Object.keys(diBank.words || {}).map(k => k.toLowerCase()));
const doneDirs = new Set(Object.keys(diBank.directions || {}).map(k => k.toLowerCase()));

const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 32);

// Also track already-recorded texts from metadata so we never re-queue a clip whose text is already recorded
const doneTexts = new Set(
  Object.values(diBank.metadata || {}).map(m => String((m && m.text) || '').toLowerCase().trim()).filter(Boolean)
);

const queue = [];
const seen = new Set();

function pushClip(tier, studio, kind, id, text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length < 2) return;
  // Guard against any accidental JS code or identifier tokens
  if (/[{}\[\]\\]|\b(?:var|const|function|return)\b/.test(clean) || /^[a-z]+_[a-z]+$/i.test(clean)) return;
  if (kind === 'word' && (existingWords.has(clean.toLowerCase()) || doneWords.has(clean.toLowerCase()))) return;
  if (kind !== 'word' && (doneDirs.has(id.toLowerCase()) || doneTexts.has(clean.toLowerCase()))) return;
  const dedupe = kind + '|' + clean.toLowerCase();
  if (seen.has(dedupe)) return;
  seen.add(dedupe);
  queue.push({ id, tier, studio, kind, text: clean });
}

function loadPresets(file) {
  try {
    const mod = require(path.join(ROOT, file));
    return Array.isArray(mod && mod.PRESETS) ? mod.PRESETS : [];
  } catch (_) {
    return [];
  }
}

// Tier 1: Missing words across Word Chaining, Spelling, and Academic Vocabulary (from real PRESETS objects)
loadPresets('packets_chain_teach_studio.js').forEach(p => {
  (p.words || []).forEach(w => pushClip(1, 'Word Chaining', 'word', 'word_' + slug(w), String(w).toLowerCase()));
});

loadPresets('packets_spelling_teach_studio.js').forEach(p => {
  (p.entries || []).forEach(e => {
    if (e.word) pushClip(1, 'Spelling & Dictation', 'word', 'word_' + slug(e.word), String(e.word).toLowerCase());
  });
});

loadPresets('packets_vocab_teach_studio.js').forEach(p => {
  (p.entries || []).forEach(e => {
    if (e.word) pushClip(1, 'Academic Vocabulary', 'word', 'word_' + slug(e.word), String(e.word).toLowerCase());
  });
});

// Tier 1: Word Problem schema prompts
const wpSchemaPrompts = [
  { id: 'wp_combine', text: 'Two or more parts combine to make one total whole.' },
  { id: 'wp_compare', text: 'Two quantities are compared side by side to find how many more or fewer.' },
  { id: 'wp_change', text: 'One starting amount increases or decreases to reach an ending amount.' },
  { id: 'wp_equal_groups', text: 'Equal-sized groups repeat to build a total amount.' }
];
wpSchemaPrompts.forEach(p => pushClip(1, 'Word Problems', 'direction', p.id, p.text));

// Tier 2: Full read-aloud sentences, definitions, examples, morphology, stories, stems, passages (from real PRESETS)
let sIdx = 0;
loadPresets('packets_spelling_teach_studio.js').forEach(p => {
  (p.entries || []).forEach(e => {
    if (e.sentence) pushClip(2, 'Spelling & Dictation', 'sentence', 'spell_sent_' + (++sIdx) + '_' + slug(e.sentence.slice(0, 18)), e.sentence);
  });
});

let vdIdx = 0, veIdx = 0;
loadPresets('packets_vocab_teach_studio.js').forEach(p => {
  (p.entries || []).forEach(e => {
    if (e.def) pushClip(2, 'Academic Vocabulary', 'sentence', 'vocab_def_' + (++vdIdx) + '_' + slug(e.def.slice(0, 18)), e.def);
    if (e.example) pushClip(2, 'Academic Vocabulary', 'sentence', 'vocab_ex_' + (++veIdx) + '_' + slug(e.example.slice(0, 18)), e.example);
  });
});

let mIdx = 0;
loadPresets('packets_morphology_teach_studio.js').forEach(p => {
  (p.lines || []).forEach(line => {
    const parts = String(line || '').split('|').map(x => x.trim());
    if (parts.length >= 3 && parts[0] && parts[1] && parts[2]) {
      pushClip(2, 'Morphology', 'sentence', 'morph_ex_' + (++mIdx) + '_' + slug(parts[0]), parts[0].replace(/\s*\+\s*/g, ' plus ') + ' means ' + parts[1] + '. ' + parts[2]);
    }
  });
});

let wpIdx = 0;
loadPresets('packets_word_problem_teach_studio.js').forEach(p => {
  (p.entries || []).forEach(e => {
    if (e.story) pushClip(2, 'Word Problems', 'story', 'wp_story_' + (++wpIdx) + '_' + slug(e.story.slice(0, 18)), e.story);
  });
});

let stIdx = 0;
loadPresets('packets_sentence_teach_studio.js').forEach(p => {
  (p.entries || []).forEach(e => {
    if (e.stem) pushClip(2, 'Sentence Writing', 'sentence', 'sent_stem_' + (++stIdx) + '_' + slug(e.stem.slice(0, 18)), e.stem.replace(/___+/g, 'blank'));
  });
});

let flIdx = 0;
loadPresets('packets_fluency_teach_studio.js').forEach(p => {
  if (p.passage) pushClip(2, 'Fluency', 'passage', 'fluency_passage_' + (++flIdx), p.passage);
});

const tier1Count = queue.filter(x => x.tier === 1).length;
const tier2Count = queue.filter(x => x.tier === 2).length;
const studios = [...new Set(queue.map(x => x.studio))];

const studioOptions = studios.map(st => `<option value="studio:${st}">${st} (${queue.filter(x => x.studio === st).length})</option>`).join('');

const canvasCode = `// @mode react
import React, { useEffect, useRef } from 'react';

export default function DirectInstructionAudioStudio() {
  const host = useRef(null);
  useEffect(() => {
    const root = host.current.shadowRoot || host.current.attachShadow({ mode: 'open' });
    root.innerHTML = \`<style>
*{box-sizing:border-box}.studio{margin:0 auto;padding:20px;max-width:1180px;background:#f5f7f6;color:#172f39;font:16px/1.5 system-ui,-apple-system,sans-serif}
header,.row{display:flex;align-items:center;flex-wrap:wrap;gap:9px}header{justify-content:space-between;margin-bottom:16px}
h1,h2,p{margin:0 0 10px}h1{font-size:25px;letter-spacing:-.5px;color:#113638}h2{font-size:17px;color:#13534f}small,summary,.muted{color:#48616b;font-size:13.5px}
main{display:grid;grid-template-columns:minmax(310px,1.05fr) minmax(360px,1.45fr);gap:16px;align-items:start}
section,aside{background:#fff;border:1px solid #d5e2df;border-radius:16px;padding:18px;min-width:0}section+section{margin-top:14px}
button,select,input,textarea{font:inherit;max-width:100%;accent-color:#13534f}
button,select,textarea,input[type=text]{padding:8px 11px;border:1px solid #b5cac7;border-radius:9px;background:#fff;color:inherit}
button,summary,select{cursor:pointer}button:hover:enabled{background:#e4f4ef;color:#0e413e}button:disabled{opacity:.48;cursor:default}
button.primary,[aria-pressed=true]{color:#fff;background:#13534f;border-color:#13534f}
textarea,select,input[type=range]{width:100%}textarea{font-size:14px;min-height:90px}
label{display:block;margin:10px 0 4px;font-weight:600;font-size:13.5px}
#status{margin:10px 0;padding:10px 12px;background:#ebf5f2;border-left:4px solid #15665e;border-radius:0 8px 8px 0;font-size:14px}
#queue{max-height:340px;overflow-y:auto;border:1px solid #dce7e4;border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:4px;margin-top:8px}
.qbtn{text-align:left;font-size:13px;padding:7px 9px;border:1px solid transparent;border-radius:7px;display:flex;justify-content:space-between;gap:8px;align-items:center}
.qbtn.active{background:#e6f4f0;border-color:#13534f;font-weight:600}
.qbtn .tag{font-size:11px;padding:2px 6px;border-radius:99px;background:#eef3f2;color:#355159;white-space:nowrap}
.qbtn .tag.done{background:#13534f;color:#fff}
canvas{display:block;width:100%;height:125px;background:#112f3c;border-radius:10px;margin:10px 0}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#clipText{background:#f1f6f4;padding:12px;border-radius:10px;font-size:15.5px;font-weight:600;color:#112a32}
#log,#output{font-size:13.5px;overflow-wrap:anywhere}
@media(max-width:740px){main{grid-template-columns:1fr}.studio{padding:10px}}
</style>
<div class="studio">
  <header>
    <div>
      <h1>Direct Instruction Audio Studio <span class="muted">/ Remaining Clips (${queue.length})</span></h1>
      <small>Portland's Learning Lab · 9 DI directions + 42 bank words already wired! Filter by Tier 1 or by Studio to batch-generate.</small>
    </div>
    <button id="stop">■ Stop audio</button>
  </header>
  <main>
    <aside>
      <h2>1 &nbsp; Remaining Queue (<span id="progress">0 / ${queue.length}</span> kept)</h2>
      <div class="row">
        <label style="margin:0;flex:1.4">Filter (Batch uses current filter!)
          <select id="filter">
            <option value="tier1">Tier 1: Core Words + Schemas (${tier1Count})</option>
            <option value="all">All Remaining (${queue.length})</option>
            <option value="tier2">Tier 2: Sentences, Stories &amp; Passages (${tier2Count})</option>
            ${studioOptions}
            <option value="todo">Still unrecorded only</option>
          </select>
        </label>
        <label style="margin:0;flex:.8">Voice
          <select id="voice"><option>Aoede</option><option>Kore</option><option>Puck</option><option>Fenrir</option><option>Leda</option></select>
        </label>
      </div>
      <div id="queue"></div>
      <div class="row" style="margin-top:12px">
        <button class="primary" id="genOne">Generate this clip</button>
        <button id="genBatch">Batch generate filtered</button>
        <button id="cancel" disabled>Cancel</button>
      </div>
      <div id="status" role="status">Ready! Start with "Tier 1: Core Words + Schemas" (${tier1Count} clips) or pick a single Studio, then click Batch generate filtered.</div>
      <details style="margin-top:10px">
        <summary>Add a custom word or DI direction</summary>
        <label for="customStudio">Studio / Group</label>
        <input id="customStudio" type="text" value="Custom DI" />
        <label for="customKind">Type</label>
        <select id="customKind"><option value="word">word</option><option value="direction">direction</option><option value="sentence">sentence</option></select>
        <label for="customText">Exact text to speak</label>
        <input id="customText" type="text" placeholder="e.g., ship or Blend the sounds smoothly." />
        <div class="row" style="margin-top:8px"><button id="addCustom">Add to queue</button></div>
      </details>
    </aside>
    <div>
      <section>
        <h2>2 &nbsp; Preview, Trim &amp; Approve</h2>
        <p class="muted" id="meta"></p>
        <div id="clipText"></div>
        <details style="margin-top:8px">
          <summary>Edit Gemini TTS prompt instructions</summary>
          <textarea id="prompt"></textarea>
          <button id="resetPrompt">Reset prompt</button>
        </details>
        <div id="takes" class="row" style="margin-top:10px"></div>
        <canvas id="wave" width="1000" height="220"></canvas>
        <div class="row">
          <button class="primary" id="play" disabled>▶ Play selection</button>
          <button id="raw" disabled>Full take</button>
          <button id="suggest" disabled>Trim quiet edges</button>
          <button id="resetTrim" disabled>Reset trim</button>
          <label style="margin:0">Speed
            <select id="rate"><option value="1">1×</option><option value="0.75">0.75×</option><option value="0.65">0.65×</option></select>
          </label>
        </div>
        <div class="grid">
          <label>Start · <span id="startLabel">—</span><input type="range" id="start" min="0" step="1" disabled></label>
          <label>End · <span id="endLabel">—</span><input type="range" id="end" min="1" step="1" disabled></label>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="primary" id="keep" disabled>✓ Keep &amp; Approve</button>
          <button id="wav" disabled>Save WAV</button>
          <button id="unkeep" disabled>Remove approval</button>
        </div>
      </section>
      <section>
        <h2>3 &nbsp; Export Approved DI Audio Bank</h2>
        <p id="log" class="muted">No clips approved yet.</p>
        <div class="row">
          <button class="primary" id="exportJson" disabled>Download audio_bank_di_batch.json</button>
          <button id="copyJson" disabled>Show copyable JSON</button>
        </div>
        <textarea id="output" hidden readonly style="margin-top:10px;min-height:110px"></textarea>
      </section>
    </div>
  </main>
</div>\`;

    const apiKey = "";
    const $ = id => root.getElementById(id);
    const items = ${JSON.stringify(queue, null, 2)};

    const takes = {}, chosen = {};
    let activeId = items[0].id, current = null, ctx = null, playing = null, job = null, batchStop = false, serial = 0;

    const status = t => { $('status').textContent = t; };
    const ms = x => Math.floor(x.pcm.length * 1000 / x.rate);
    const byId = id => items.find(x => x.id === id) || items[0];
    const binary = str => Uint8Array.from(atob(str), s => s.charCodeAt(0));
    const audioCtx = () => ctx || (ctx = new AudioContext());
    const stop = () => { if (playing) playing.forEach(s => { try { s.stop(); } catch {} }); playing = null; };
    $('stop').onclick = stop;

    function promptFor(item) {
      if (item.kind === 'word') {
        return 'Say only the single American English word "' + item.text + '" once, clearly and naturally in a warm, steady teacher voice. No extra words, finish cleanly in silence:\\n\\n' + item.text;
      }
      if (item.kind === 'passage' || item.kind === 'story') {
        return 'Read this short classroom passage aloud clearly at a steady, supportive pace for high school learners. Say only the exact text below:\\n\\n' + item.text;
      }
      return 'Read this short classroom sentence once in a calm, clear, encouraging American English teacher voice. Say only the exact text below:\\n\\n' + item.text;
    }

    function filteredItems() {
      const f = $('filter').value;
      return items.filter(it => {
        if (f === 'tier1') return it.tier === 1;
        if (f === 'tier2') return it.tier === 2;
        if (f === 'todo') return !chosen[it.id];
        if (f.startsWith('studio:')) return it.studio === f.slice(7);
        return true;
      });
    }

    function renderQueue() {
      const list = filteredItems();
      const box = $('queue');
      box.replaceChildren();
      $('progress').textContent = Object.keys(chosen).length + ' / ' + items.length;
      list.forEach(it => {
        const b = document.createElement('button');
        b.className = 'qbtn' + (it.id === activeId ? ' active' : '');
        const left = document.createElement('span');
        left.textContent = (it.kind === 'word' ? 'Word: ' : '') + it.text.slice(0, 44) + (it.text.length > 44 ? '…' : '');
        const tag = document.createElement('span');
        tag.className = 'tag' + (chosen[it.id] ? ' done' : '');
        tag.textContent = chosen[it.id] ? '✓ Kept' : ('T' + it.tier + ' · ' + it.kind);
        b.append(left, tag);
        b.onclick = () => select(it.id);
        box.append(b);
      });
    }

    function select(id) {
      stop();
      activeId = id;
      const it = byId(id);
      $('meta').textContent = 'Tier ' + it.tier + ' · ' + it.studio + ' · ' + it.kind + ' · ' + it.id;
      $('clipText').textContent = it.text;
      $('prompt').value = promptFor(it);
      renderQueue();
      pick((takes[id] && takes[id].at(-1)) || null);
    }

    function pick(t) {
      stop();
      current = t;
      $('takes').replaceChildren();
      (takes[activeId] || []).forEach(x => {
        const b = document.createElement('button');
        b.textContent = x.name + ' · ' + ms(x) + ' ms';
        b.setAttribute('aria-pressed', String(x === t));
        b.onclick = () => pick(x);
        $('takes').append(b);
      });
      ['play', 'raw', 'suggest', 'resetTrim', 'start', 'end', 'keep', 'wav'].forEach(id => { $(id).disabled = !t; });
      $('start').max = t ? ms(t) - 1 : 1;
      $('end').max = t ? ms(t) : 1;
      $('start').value = t ? t.a : 0;
      $('end').value = t ? t.b : 1;
      draw();
      refreshExport();
    }

    function draw() {
      const t = current, w = $('wave'), g = w.getContext('2d');
      g.clearRect(0, 0, w.width, w.height);
      $('startLabel').textContent = t ? t.a + ' ms' : '—';
      $('endLabel').textContent = t ? t.b + ' ms' : '—';
      if (!t) return;
      let peak = 0;
      for (const v of t.pcm) peak = Math.max(peak, Math.abs(v));
      for (let i = 0; i < w.width; i++) {
        const s = Math.floor(i * t.pcm.length / w.width), e = Math.floor((i + 1) * t.pcm.length / w.width);
        let p = 0;
        for (let n = s; n < e; n++) p = Math.max(p, Math.abs(t.pcm[n]));
        const h = Math.max(1, 98 * p / (peak || 1)), time = i * ms(t) / w.width;
        g.fillStyle = time >= t.a && time < t.b ? '#86edc5' : '#577180';
        g.fillRect(i, 110 - h, 1, h * 2);
      }
    }

    function trim(a, b) {
      if (!current) return;
      stop();
      current.a = Math.max(0, Math.min(a, ms(current) - 1));
      current.b = Math.min(ms(current), Math.max(current.a + 1, b));
      $('start').value = current.a;
      $('end').value = current.b;
      draw();
    }

    function autoTrim(t) {
      const r = [], n = Math.round(t.rate * 0.005);
      for (let i = 0; i < t.pcm.length; i += n) {
        let sum = 0;
        for (let j = i; j < Math.min(i + n, t.pcm.length); j++) sum += t.pcm[j] ** 2;
        r.push(Math.sqrt(sum / n));
      }
      const threshold = Math.max(...r) * 0.015;
      const active = r.map(v => v > threshold);
      if (!active.includes(true)) return;
      t.a = Math.max(0, active.indexOf(true) * 5 - 35);
      t.b = Math.min(ms(t), active.lastIndexOf(true) * 5 + 65);
    }

    function slice(t, raw = false) {
      const pcm = raw ? t.pcm.slice() : t.pcm.slice(Math.round(t.a * t.rate / 1000), t.b === ms(t) ? undefined : Math.round(t.b * t.rate / 1000));
      return { pcm, rate: t.rate };
    }

    async function playClip(t, raw = false) {
      if (!t) return;
      stop();
      const s = slice(t, raw), c = audioCtx();
      await c.resume();
      const buf = c.createBuffer(1, s.pcm.length, s.rate);
      buf.copyToChannel(s.pcm, 0);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = +$('rate').value;
      src.connect(c.destination);
      playing = [src];
      src.start();
    }

    function pcmToBytes(t) {
      const b = new Uint8Array(t.pcm.length * 2), v = new DataView(b.buffer);
      t.pcm.forEach((x, i) => v.setInt16(i * 2, Math.round(Math.max(-32768, Math.min(32767, x * 32768))), true));
      return b;
    }

    function buildWav(t) {
      const b = pcmToBytes(t), out = new Uint8Array(44 + b.length), v = new DataView(out.buffer);
      for (const [i, s] of [[0, 'RIFF'], [8, 'WAVEfmt '], [36, 'data']]) out.set(new TextEncoder().encode(s), i);
      for (const [i, x] of [[4, 36 + b.length], [16, 16], [24, t.rate], [28, 2 * t.rate], [40, b.length]]) v.setUint32(i, x, true);
      for (const [i, x] of [[20, 1], [22, 1], [32, 2], [34, 16]]) v.setUint16(i, x, true);
      out.set(b, 44);
      return out;
    }

    function wavDataUri(t) {
      const bytes = buildWav(t);
      let s = '';
      for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return 'data:audio/wav;base64,' + btoa(s);
    }

    async function generateForItem(it, customPrompt) {
      const voice = $('voice').value;
      const prompt = (customPrompt || promptFor(it)).trim();
      const ctrl = job = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 50000);
      try {
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=' + apiKey, {
          method: 'POST',
          signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } }
          })
        });
        if (!res.ok) throw Error('Gemini TTS returned HTTP ' + res.status + (res.status === 429 ? ' (rate limit — wait ~30s and click Batch again; earlier clips are kept!).' : '.'));
        const body = await res.json();
        const audio = body.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data)?.inlineData;
        if (!audio || !/^audio\\/(L16|pcm)/i.test(audio.mimeType || '')) throw Error('No PCM audio returned.');
        const bytes = binary(audio.data);
        const rate = Number(audio.mimeType.match(/rate=(\\d+)/i)?.[1] || 24000);
        const pcm = Float32Array.from(new Int16Array(bytes.buffer), v => v / 32768);
        const take = { pcm, rate, name: 'Take ' + (++serial) + ' · ' + voice, voice, a: 0, b: Math.floor(pcm.length * 1000 / rate) };
        autoTrim(take);
        (takes[it.id] ??= []).push(take);
        return take;
      } finally {
        clearTimeout(timer);
        job = null;
      }
    }

    function refreshExport() {
      const keys = Object.keys(chosen);
      $('log').textContent = keys.length ? 'Approved ' + keys.length + ' / ' + items.length + ' clips ready to export.' : 'No clips approved yet.';
      $('exportJson').disabled = $('copyJson').disabled = !keys.length;
      $('unkeep').disabled = !chosen[activeId];
      $('output').hidden = true;
    }

    function buildExportJson() {
      const words = {}, directions = {}, metadata = {};
      for (const [id, clip] of Object.entries(chosen)) {
        const it = byId(id);
        const uri = wavDataUri(clip);
        if (it.kind === 'word') words[it.text.toLowerCase()] = uri;
        else directions[id] = uri;
        metadata[id] = { studio: it.studio, tier: it.tier, kind: it.kind, text: it.text, voice: clip.voice, ms: ms(clip) };
      }
      return JSON.stringify({
        kind: 'alloflow-di-audio-bank',
        version: 1,
        exportedAt: new Date().toISOString(),
        words,
        directions,
        metadata
      }, null, 2);
    }

    function downloadBytes(bytes, type, name) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], { type }));
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      status('Download requested (' + name + ').');
    }

    $('filter').onchange = () => {
      const list = filteredItems();
      if (list.length && !list.some(x => x.id === activeId)) select(list[0].id);
      else renderQueue();
    };
    $('resetPrompt').onclick = () => { $('prompt').value = promptFor(byId(activeId)); };
    $('start').oninput = () => trim(Math.min(+$('start').value, current.b - 1), current.b);
    $('end').oninput = () => trim(current.a, +$('end').value);
    $('suggest').onclick = () => { if (current) { autoTrim(current); trim(current.a, current.b); status('Trimmed quiet edges.'); } };
    $('resetTrim').onclick = () => { if (current) trim(0, ms(current)); };
    $('play').onclick = () => playClip(current, false);
    $('raw').onclick = () => playClip(current, true);
    $('wav').onclick = () => { if (current) downloadBytes(buildWav(slice(current)), 'audio/wav', activeId + '.wav'); };
    $('keep').onclick = () => {
      if (!current) return;
      chosen[activeId] = { ...slice(current), voice: current.voice };
      renderQueue();
      refreshExport();
      status('Approved ' + activeId + '.');
    };
    $('unkeep').onclick = () => { delete chosen[activeId]; renderQueue(); refreshExport(); };
    $('exportJson').onclick = () => downloadBytes(buildExportJson(), 'application/json', 'audio_bank_di_batch.json');
    $('copyJson').onclick = () => { const o = $('output'); o.value = buildExportJson(); o.hidden = false; o.focus(); o.select(); status('JSON selected — copy and save.'); };
    $('cancel').onclick = () => { batchStop = true; job?.abort(); };

    $('genOne').onclick = async () => {
      if (job) return;
      const it = byId(activeId);
      $('genOne').disabled = $('genBatch').disabled = true;
      $('cancel').disabled = false;
      status('Generating ' + it.id + ' with ' + $('voice').value + '…');
      try {
        const take = await generateForItem(it, $('prompt').value);
        pick(take);
        status('Generated ' + it.id + '. Press Play, then Keep & Approve.');
      } catch (e) {
        status(e.message || 'Generation failed.');
      } finally {
        $('genOne').disabled = $('genBatch').disabled = false;
        $('cancel').disabled = true;
      }
    };

    $('genBatch').onclick = async () => {
      if (job) return;
      batchStop = false;
      const todo = filteredItems().filter(it => !chosen[it.id]);
      if (!todo.length) return status('Everything in this filter is already approved!');
      $('genOne').disabled = $('genBatch').disabled = true;
      $('cancel').disabled = false;
      let done = 0;
      for (const it of todo) {
        if (batchStop) break;
        select(it.id);
        status('Batch (' + (done + 1) + '/' + todo.length + '): generating ' + it.id + '…');
        try {
          const take = await generateForItem(it);
          chosen[it.id] = { ...slice(take), voice: take.voice };
          pick(take);
          renderQueue();
          refreshExport();
          done++;
          if (!batchStop && done < todo.length) await new Promise(r => setTimeout(r, 1500));
        } catch (e) {
          status('Paused on ' + it.id + ': ' + (e.message || 'error') + '. Earlier clips are safe!');
          break;
        }
      }
      $('genOne').disabled = $('genBatch').disabled = false;
      $('cancel').disabled = true;
      if (!batchStop) status('Batch finished! Approved ' + Object.keys(chosen).length + ' clips. Export audio_bank_di_batch.json whenever ready.');
    };

    $('addCustom').onclick = () => {
      const text = $('customText').value.trim();
      if (!text) return;
      const kind = $('customKind').value;
      const id = (kind === 'word' ? 'word_' : 'di_custom_') + text.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 28) + '_' + (items.length + 1);
      items.push({ id, tier: 1, studio: $('customStudio').value.trim() || 'Custom DI', kind, text });
      $('customText').value = '';
      select(id);
      status('Added custom clip "' + text + '".');
    };

    select(items[0].id);
    return () => { batchStop = true; job?.abort(); stop(); if (ctx) ctx.close(); };
  }, []);
  return <div ref={host} />;
}
`;

fs.writeFileSync(path.join(ROOT, 'Direct Instruction Audio Studio Canvas.txt'), canvasCode, 'utf8');
console.log('Generated Direct Instruction Audio Studio Canvas.txt:', {
  totalRemaining: queue.length,
  tier1Remaining: tier1Count,
  tier2Remaining: tier2Count,
  studios
});

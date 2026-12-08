import React, { useState, useRef, useEffect, useMemo } from 'react';

const VOICE_NAME = 'Aoede';
const TTS_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=';
const DB_NAME = 'alloflow_audio_reviewer_v1';
const STORE_NAME = 'state';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const r = tx.objectStore(STORE_NAME).get(key);
      r.onsuccess = () => resolve(r.result || null);
      r.onerror = () => resolve(null);
    });
  } catch { return null; }
}

async function idbSet(key, val) {
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}

function pcm16Base64ToWavUrl(base64, sampleRate = 24000) {
  const raw = atob(base64);
  const pcmLen = raw.length;
  const buf = new ArrayBuffer(44 + pcmLen);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmLen, true);
  writeStr(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmLen, true);
  const out = new Uint8Array(buf, 44);
  for (let i = 0; i < pcmLen; i++) out[i] = raw.charCodeAt(i);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function buildPrompt(item, customText, customHint) {
  const spoken = (customText || item.text || item.key || '').trim();
  const hint = (customHint || item.hint || '').trim();
  if (item.promptKind === 'nonword') {
    return `You are an elementary reading specialist recording a single made-up nonsense word for a phonics check. Speak ONLY the one made-up word "${spoken}" (${item.ipa ? item.ipa + ' — ' : ''}${hint}) clearly, naturally, and at a steady pace, just once, with NO extra words, NO spelling out letters, and NO explanation.`;
  }
  if (item.promptKind === 'syllable') {
    return `You are a reading specialist recording isolated spoken syllables for a phonics blending activity. Say ONLY the single spoken syllable "${spoken}" (${hint}) cleanly and naturally once, with NO extra words and NO spelling out letters.`;
  }
  if (item.promptKind === 'phoneme') {
    return `You are a speech-language pathologist recording an isolated pure English speech sound. Pronounce ONLY the pure sound "${spoken}" (${hint}) once, cleanly, with NO extra words and NO trailing vowel.`;
  }
  return `You are a warm, clear elementary reading teacher speaking to a child. Speak ONLY this exact text naturally with no extra words before or after${hint ? ` (${hint})` : ''}: "${spoken}"`;
}

function normalizeUploadedJson(raw, fileName) {
  if (raw && raw.kind === 'alloflow-audio-review-pack' && Array.isArray(raw.items)) {
    return raw.items;
  }
  const baseBank = /syllable/i.test(fileName) ? 'syllables'
    : /nonword/i.test(fileName) ? 'nonwords'
    : /teach/i.test(fileName) ? 'teach'
    : /phoneme/i.test(fileName) ? 'phonemes'
    : /isolation/i.test(fileName) ? 'isolation'
    : /instruction/i.test(fileName) ? 'instructions'
    : /letter/i.test(fileName) ? 'letters' : 'custom';
  const clips = (raw && raw.clips && typeof raw.clips === 'object') ? raw.clips : raw;
  const out = [];
  for (const [key, val] of Object.entries(clips || {})) {
    if (key.startsWith('_') || typeof val !== 'string') continue;
    out.push({
      id: `${baseBank}:${key}`,
      bank: baseBank,
      key,
      label: key,
      text: key,
      ipa: '',
      hint: '',
      promptKind: baseBank === 'syllables' ? 'syllable' : baseBank === 'nonwords' ? 'nonword' : baseBank === 'phonemes' ? 'phoneme' : 'phrase',
      needsRedo: false,
      audioUri: val,
    });
  }
  return out;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [decisions, setDecisions] = useState({}); // id -> 'approved' | 'flagged'
  const [overrides, setOverrides] = useState({}); // id -> { bank, key, text, base64, sampleRate, voice, at }
  const [edits, setEdits] = useState({}); // id -> { text, hint }
  const [filterBank, setFilterBank] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [busyId, setBusyId] = useState('');
  const [batchRunning, setBatchRunning] = useState(false);
  const [delayMs, setDelayMs] = useState(1100);
  const [status, setStatus] = useState('Upload alloflow_core_audio_review_pack.json (or any audio_bank_*.json) to begin ear-checking.');
  const stopRef = useRef(false);
  const audioRef = useRef(null);

  useEffect(() => {
    (async () => {
      const savedDec = await idbGet('decisions');
      const savedOvr = await idbGet('overrides');
      const savedEdits = await idbGet('edits');
      if (savedDec) setDecisions(savedDec);
      if (savedOvr) setOverrides(savedOvr);
      if (savedEdits) setEdits(savedEdits);
    })();
  }, []);

  useEffect(() => { idbSet('decisions', decisions); }, [decisions]);
  useEffect(() => { idbSet('overrides', overrides); }, [overrides]);
  useEffect(() => { idbSet('edits', edits); }, [edits]);

  const banks = useMemo(() => {
    const map = {};
    for (const it of items) map[it.bank] = (map[it.bank] || 0) + 1;
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (filterBank !== 'all' && it.bank !== filterBank) return false;
      const dec = decisions[it.id];
      const hasOvr = !!overrides[it.id]?.base64;
      if (filterStatus === 'needs_redo' && !(it.needsRedo && !hasOvr)) return false;
      if (filterStatus === 'unreviewed' && (dec || hasOvr)) return false;
      if (filterStatus === 'flagged' && dec !== 'flagged') return false;
      if (filterStatus === 'approved' && dec !== 'approved') return false;
      if (filterStatus === 'rerecorded' && !hasOvr) return false;
      if (q && !(it.label + ' ' + it.text + ' ' + it.key + ' ' + it.hint).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, decisions, overrides, filterBank, filterStatus, query]);

  const current = filtered[Math.min(cursor, Math.max(0, filtered.length - 1))] || null;
  const approvedCount = Object.values(decisions).filter((v) => v === 'approved').length;
  const flaggedCount = Object.values(decisions).filter((v) => v === 'flagged').length;
  const overrideCount = Object.values(overrides).filter((v) => v?.base64).length;

  function playItem(it, useOriginal = false) {
    if (!it) return;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    const ovr = overrides[it.id];
    let src = '';
    let revoke = false;
    if (!useOriginal && ovr?.base64) {
      src = pcm16Base64ToWavUrl(ovr.base64, ovr.sampleRate || 24000);
      revoke = true;
    } else if (it.audioUri) {
      src = it.audioUri;
    }
    if (!src) { setStatus(`No recording yet for ${it.label} — press R or click Re-record (Aoede).`); return; }
    const a = new Audio(src);
    audioRef.current = a;
    if (revoke) a.onended = () => URL.revokeObjectURL(src);
    a.play().catch((e) => setStatus('Playback blocked: ' + e.message));
  }

  async function recordOne(it, attempt = 1) {
    setBusyId(it.id);
    const ed = edits[it.id] || {};
    const prompt = buildPrompt(it, ed.text, ed.hint);
    setStatus(`Recording "${ed.text || it.text}" (${it.id}) with ${VOICE_NAME}...`);
    try {
      const res = await fetch(TTS_URL, {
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
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } } },
          },
        }),
      });
      if (res.status === 429 && attempt <= 4) {
        const wait = Math.min(20000, 3000 * attempt);
        setStatus(`Rate limit on ${it.label} — waiting ${Math.round(wait / 1000)}s (retry ${attempt}/4)...`);
        await new Promise((r) => setTimeout(r, wait));
        return recordOne(it, attempt + 1);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
      const json = await res.json();
      const inline = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inline?.data) throw new Error('Empty audio payload');
      const rateMatch = /rate=(\d+)/i.exec(inline.mimeType || '');
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      setOverrides((prev) => ({
        ...prev,
        [it.id]: {
          id: it.id, bank: it.bank, key: it.key, sound: it.sound || '',
          text: ed.text || it.text, base64: inline.data, sampleRate, voice: VOICE_NAME, at: new Date().toISOString(),
        },
      }));
      setStatus(`Recorded new ${VOICE_NAME} take for ${it.label}. Press Space to listen.`);
      return true;
    } catch (err) {
      setStatus(`Error recording ${it.label}: ${err.message || err}`);
      return false;
    } finally {
      setBusyId('');
    }
  }

  async function recordBatch(targetList) {
    stopRef.current = false;
    setBatchRunning(true);
    let ok = 0;
    for (let i = 0; i < targetList.length; i++) {
      if (stopRef.current) break;
      if (await recordOne(targetList[i])) ok++;
      if (i < targetList.length - 1 && !stopRef.current) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
    setBatchRunning(false);
    setStatus(stopRef.current ? `Paused after ${ok} clip(s).` : `Batch complete: ${ok}/${targetList.length} recorded with ${VOICE_NAME}.`);
  }

  function markAndNext(val) {
    if (!current) return;
    setDecisions((prev) => ({ ...prev, [current.id]: val }));
    setCursor((c) => Math.min(Math.max(0, filtered.length - 1), c + 1));
  }

  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!current) return;
      if (e.code === 'Space') { e.preventDefault(); playItem(current, false); }
      else if (e.key === 'a' || e.key === 'A' || e.key === 'Enter') { e.preventDefault(); markAndNext('approved'); }
      else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); markAndNext('flagged'); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); if (!busyId && !batchRunning) recordOne(current); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setCursor((c) => Math.min(filtered.length - 1, c + 1)); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, filtered.length, overrides, edits, busyId, batchRunning]);

  function onFileUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const list = normalizeUploadedJson(parsed, file.name);
        setItems(list);
        setCursor(0);
        setStatus(`Loaded ${list.length} clips from ${file.name}. Use Space (Play), A (Approve), F (Flag), R (Re-record).`);
      } catch (err) {
        setStatus('Could not parse JSON: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  function exportOverrides() {
    const audio = {};
    const metadata = {};
    for (const [id, ovr] of Object.entries(overrides)) {
      if (!ovr?.base64) continue;
      audio[id] = { base64: ovr.base64, sampleRate: ovr.sampleRate || 24000 };
      metadata[id] = { bank: ovr.bank, key: ovr.key, sound: ovr.sound || '', text: ovr.text, voice: ovr.voice || VOICE_NAME, at: ovr.at };
    }
    const payload = {
      kind: 'alloflow-audio-review-overrides',
      version: 1,
      voice: VOICE_NAME,
      exportedAt: new Date().toISOString(),
      overrideCount: Object.keys(audio).length,
      decisions,
      audio,
      metadata,
    };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alloflow_audio_review_overrides.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(`Exported ${payload.overrideCount} re-recorded clip(s) + ${Object.keys(decisions).length} review decisions.`);
  }

  const redoQueue = items.filter((it) => (it.needsRedo || decisions[it.id] === 'flagged') && !overrides[it.id]?.base64);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', maxWidth: 980, margin: '0 auto', padding: 18, color: '#0f172a', background: '#f8fafc', minHeight: '100vh' }}>
      <h1 style={{ margin: '0 0 6px', fontSize: 22 }}>AlloFlow Audio Reviewer &amp; Aoede Re-Recorder</h1>
      <p style={{ margin: '0 0 12px', color: '#475569', fontSize: 13 }}>
        Zero TTS quota used while listening! Upload <code>alloflow_core_audio_review_pack.json</code> (or any bank JSON), fly through with <strong>Space</strong> (Play), <strong>A</strong> (Approve), <strong>F</strong> (Flag), <strong>R</strong> (Re-record with {VOICE_NAME}), then export a tiny overrides-only JSON.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', padding: 12, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, marginBottom: 12 }}>
        <label style={{ background: '#1d4ed8', color: '#fff', padding: '9px 14px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
          Load Bank / Review Pack JSON
          <input type="file" accept=".json,application/json" onChange={onFileUpload} style={{ display: 'none' }} />
        </label>
        {!batchRunning ? (
          <button onClick={() => recordBatch(redoQueue)} disabled={!redoQueue.length}
            style={{ background: '#0f766e', color: '#fff', border: 0, borderRadius: 8, padding: '9px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', opacity: redoQueue.length ? 1 : 0.5 }}>
            Record Missing / Flagged ({redoQueue.length})
          </button>
        ) : (
          <button onClick={() => { stopRef.current = true; }}
            style={{ background: '#b91c1c', color: '#fff', border: 0, borderRadius: 8, padding: '9px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
            Pause Batch
          </button>
        )}
        <button onClick={exportOverrides} disabled={overrideCount === 0 && approvedCount === 0 && flaggedCount === 0}
          style={{ background: '#3730a3', color: '#fff', border: 0, borderRadius: 8, padding: '9px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
          Export Overrides JSON ({overrideCount} new)
        </button>
        <label style={{ fontSize: 12, marginLeft: 'auto' }}>
          Delay ms:
          <input type="number" value={delayMs} min={300} max={5000} step={100} onChange={(e) => setDelayMs(Number(e.target.value) || 1100)}
            style={{ width: 64, marginLeft: 5, padding: '4px 6px', borderRadius: 6, border: '1px solid #cbd5e1' }} />
        </label>
      </div>

      <div style={{ padding: '9px 12px', background: '#ecfeff', border: '1px solid #a5f3fc', borderRadius: 10, marginBottom: 12, fontSize: 13 }}>
        <strong>Loaded: {items.length}</strong> · Approved: {approvedCount} · Flagged: {flaggedCount} · Re-recorded: {overrideCount} — {status}
      </div>

      {items.length > 0 && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <select value={filterBank} onChange={(e) => { setFilterBank(e.target.value); setCursor(0); }} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}>
              <option value="all">All banks ({items.length})</option>
              {Object.entries(banks).map(([b, n]) => <option key={b} value={b}>{b} ({n})</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCursor(0); }} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}>
              <option value="all">All statuses</option>
              <option value="needs_redo">Needs Redo / Missing</option>
              <option value="unreviewed">Unreviewed</option>
              <option value="flagged">Flagged</option>
              <option value="rerecorded">Re-recorded</option>
              <option value="approved">Approved</option>
            </select>
            <input type="search" placeholder="Filter by word, sound, or key..." value={query} onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
              style={{ flex: 1, minWidth: 180, padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }} />
          </div>

          {current && (
            <div style={{ background: '#fff', border: '2px solid #0f766e', borderRadius: 14, padding: 16, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: '#f0fdfa', color: '#0f766e', marginRight: 8 }}>{current.bank}</span>
                  <strong style={{ fontSize: 20 }}>{current.label}</strong>
                  {current.ipa && <span style={{ marginLeft: 8, color: '#64748b' }}>{current.ipa}</span>}
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                  {cursor + 1} / {filtered.length}
                  {overrides[current.id]?.base64 ? ' · NEW TAKE READY' : current.needsRedo ? ' · NEEDS REDO' : ''}
                  {decisions[current.id] ? ` · ${decisions[current.id].toUpperCase()}` : ''}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 10 }}>
                <input value={(edits[current.id]?.text) ?? current.text}
                  onChange={(e) => setEdits((p) => ({ ...p, [current.id]: { ...(p[current.id] || {}), text: e.target.value } }))}
                  placeholder="Spoken text" style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }} />
                <input value={(edits[current.id]?.hint) ?? current.hint}
                  onChange={(e) => setEdits((p) => ({ ...p, [current.id]: { ...(p[current.id] || {}), hint: e.target.value } }))}
                  placeholder="Pronunciation cue for Aoede" style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }} />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button onClick={() => setCursor((c) => Math.max(0, c - 1))} disabled={cursor <= 0} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #94a3b8', background: '#fff', cursor: 'pointer' }}>← Prev</button>
                <button onClick={() => playItem(current, false)} style={{ padding: '9px 16px', borderRadius: 8, border: 0, background: '#0f766e', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  ▶ Play {overrides[current.id]?.base64 ? '(New Take)' : '(Current)'} [Space]
                </button>
                {overrides[current.id]?.base64 && current.audioUri && (
                  <button onClick={() => playItem(current, true)} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #94a3b8', background: '#fff', cursor: 'pointer' }}>▶ Play Original</button>
                )}
                <button onClick={() => markAndNext('approved')} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: '#15803d', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>✓ Approve &amp; Next [A]</button>
                <button onClick={() => markAndNext('flagged')} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: '#d97706', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>⚑ Flag [F]</button>
                <button onClick={() => recordOne(current)} disabled={!!busyId || batchRunning} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: '#1d4ed8', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  {busyId === current.id ? 'Recording…' : '↻ Re-record (Aoede) [R]'}
                </button>
                <button onClick={() => setCursor((c) => Math.min(filtered.length - 1, c + 1))} disabled={cursor >= filtered.length - 1} style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #94a3b8', background: '#fff', cursor: 'pointer', marginLeft: 'auto' }}>Next →</button>
              </div>
            </div>
          )}

          <div style={{ maxHeight: 340, overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: 10, background: '#fff' }}>
            {filtered.map((it, idx) => {
              const dec = decisions[it.id];
              const hasOvr = !!overrides[it.id]?.base64;
              return (
                <div key={it.id} onClick={() => setCursor(idx)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', background: idx === cursor ? '#ecfeff' : '#fff' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, minWidth: 74, color: '#475569' }}>{it.bank}</span>
                  <strong style={{ minWidth: 120 }}>{it.label}</strong>
                  <span style={{ flex: 1, fontSize: 12, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.hint || it.text}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: hasOvr ? '#1d4ed8' : dec === 'approved' ? '#15803d' : dec === 'flagged' || it.needsRedo ? '#b45309' : '#94a3b8' }}>
                    {hasOvr ? 'NEW' : dec ? dec.toUpperCase() : it.needsRedo ? 'REDO' : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

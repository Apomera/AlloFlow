// Local packet exports. Keep host state scoped to the initiating click.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.PacketExports) return;

  const TVI_EXPORT_OPTIONS = Object.freeze([
    Object.freeze({
      id: 'largePrintAPH',
      density: 'largePrintAPH',
      format: 'docx',
      label: 'APH Large Print (20pt .docx)',
      description: '20pt Atkinson Hyperlegible, 1.5x line spacing, 1-inch margins, single-column, zero italics, high-contrast black ink.'
    }),
    Object.freeze({
      id: 'braillePrepDocx',
      density: 'braillePrep',
      format: 'docx',
      groupLabel: 'Braille-Prep Linear (.docx / .txt)',
      label: 'Braille-Prep Linear (.docx)',
      description: 'Linear single-column unboxed semantic styles (Heading 1, Heading 2, Normal) with [Graphic description: ...] placeholders for Duxbury DBT and BrailleBlaster.'
    }),
    Object.freeze({
      id: 'braillePrepTxt',
      density: 'braillePrep',
      format: 'txt',
      groupLabel: 'Braille-Prep Linear (.docx / .txt / .brf)',
      label: 'Braille-Prep Linear (.txt)',
      description: 'Clean linear plain text with [Graphic description: ...] placeholders for Duxbury DBT and BrailleBlaster.'
    }),
    Object.freeze({
      id: 'brailleBrf',
      density: 'braillePrep',
      format: 'brf',
      groupLabel: 'Braille-Prep Linear (.docx / .txt / .brf)',
      label: 'Braille Ready File (.brf)',
      description: '40-cell North American ASCII Braille (UEB Grade 1 with Nemeth math delimiters and 25-line pagination) for refreshable braille displays and embossers.'
    })
  ]);

  function createHandlers({
      inputText, sourceTopic, leveledTextLanguage, currentUiLanguage, history,
      stickers, stickersMapRef, generatedContent, _isCanvasEnv, resolvePacketsPageUrl: hostResolvePacketsPageUrl,
      addToast, warnLog, t, setConfirmDialog
  }) {
    // Large recordings or a slow first download can outlast the browser's
    // permission to open a tab. Ask for a fresh click after storage commits.
    const resolvePacketsPageUrl = (targetHref) => {
      const cleanRel = String(targetHref || '').replace(/^\.?\//, '');
      if (typeof hostResolvePacketsPageUrl === 'function') {
        try {
          const resolved = hostResolvePacketsPageUrl(cleanRel);
          if (resolved && typeof resolved === 'string') return resolved;
        } catch (_) {}
      }
      const proto = String(window.location?.protocol || '').toLowerCase();
      const host = String(window.location?.hostname || '').toLowerCase();
      const isLocalOrElectron = proto === 'file:' || proto === 'app:' || !host
        || /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(host)
        || /(?:^|\.)(?:local|localhost)$|staging/i.test(host)
        || !!(window.electronAPI || window.__alloElectron);
      return (isLocalOrElectron ? './' : 'https://alloflow-cdn.pages.dev/') + cleanRel;
    };
    const openPacket = async (targetHref, title) => {
      if (window.navigator?.userActivation?.isActive === false) {
        const confirmed = await new Promise(resolve => setConfirmDialog({
          title: t('common.ready') || 'Ready',
          message: title,
          confirmText: t('common.open_in_new_tab') || 'Open in new tab',
          cancelText: t('common.cancel') || 'Cancel',
          tone: 'info',
          onConfirm: () => resolve(true),
          onCancel: () => resolve(false),
        }));
        if (!confirmed) return false;
      }
      window.open(resolvePacketsPageUrl(targetHref), '_blank', 'noopener,noreferrer');
      return true;
    };
    const handleSendToReadAlongPacket = async (opts = {}) => {
      const passageText = String((opts && typeof opts.text === 'string' ? opts.text : inputText) || '').trim();
      if (!passageText) {
        addToast(t('toasts.read_along_no_text') || 'Add or dictate source text before sending to Read-Along Packet.', 'warning');
        return false;
      }
      const rawTitle = (opts && typeof opts.title === 'string' && opts.title.trim()) || (typeof sourceTopic === 'string' && sourceTopic.trim()) || 'Read along';
      const title = rawTitle.slice(0, 140);
      let draftLang = 'en';
      try {
        const candidate = (opts && typeof opts.lang === 'string' && opts.lang.trim())
          || (window.AlloFlowLang && typeof window.AlloFlowLang.bcp47Full === 'function' ? window.AlloFlowLang.bcp47Full(leveledTextLanguage || currentUiLanguage || 'English') : '')
          || 'en';
        const baseTag = String(candidate).split(/[-_]/)[0].toLowerCase();
        if (/^[a-z]{2,3}$/.test(baseTag)) draftLang = baseTag;
      } catch (_) {}
      const sentences = [];
      passageText.replace(/\r\n?/g, '\n').split(/\n+/).forEach((para) => {
        const clean = para.replace(/[ \t\u00a0]+/g, ' ').trim();
        if (!clean) return;
        clean.split(/(?<=[.!?])\s+/).forEach((s) => {
          const piece = s.trim();
          if (piece) sentences.push(piece);
        });
      });
      if (!sentences.length) sentences.push(passageText);
      const lowerPassage = passageText.toLowerCase();
      const lowerSentences = sentences.map((s) => s.toLowerCase());
      const findLine = (q) => {
        const needle = String(q || '').trim().toLowerCase();
        if (!needle) return 0;
        const idx = lowerSentences.findIndex((s) => s.includes(needle));
        return idx >= 0 ? idx : 0;
      };
      const customSupports = [];
      const seenTerms = new Set();
      const glossaryHist = Array.isArray(history) ? history.filter((h) => h && h.type === 'glossary').slice().reverse() : [];
      for (let gi = 0; gi < glossaryHist.length && customSupports.length < 40; gi++) {
        let entries = glossaryHist[gi].data;
        if (typeof entries === 'string') {
          try { entries = JSON.parse(entries, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch (_) { entries = []; }
        }
        if (!Array.isArray(entries)) continue;
        for (let ei = 0; ei < entries.length && customSupports.length < 40; ei++) {
          const entry = entries[ei];
          if (!entry || entry.isSelected === false) continue;
          const term = String(entry.term || entry.word || '').trim();
          const def = String(entry.definition || entry.meaning || '').trim();
          if (!term || !def) continue;
          const key = term.toLowerCase();
          if (seenTerms.has(key) || !lowerPassage.includes(key)) continue;
          seenTerms.add(key);
          const rawImg = String(entry.imgUri || entry.imageUrl || entry.image || '');
          const imgUri = /^data:image\/(png|jpeg|webp|svg\+xml)/i.test(rawImg) ? rawImg : '';
          const rawAud = String(entry.audioUri || entry.audioUrl || '');
          const audioUri = /^data:audio\/(mpeg|mp3|wav)/i.test(rawAud) ? rawAud : '';
          customSupports.push({
            line: findLine(term),
            quote: term.slice(0, 80),
            text: def.slice(0, 500),
            imgUri,
            audioUri,
            audioSource: audioUri ? 'teacher' : ''
          });
        }
      }
      const gatheredStickers = [];
      const seenStickerIds = new Set();
      const pushStickers = (list) => {
        if (!Array.isArray(list)) return;
        list.forEach((a) => {
          if (!a || (a.kind !== 'note' && a.kind !== 'voice')) return;
          const sid = a.id != null ? String(a.id) : '';
          if (sid && seenStickerIds.has(sid)) return;
          if (sid) seenStickerIds.add(sid);
          gatheredStickers.push(a);
        });
      };
      pushStickers(stickers);
      if (stickersMapRef && stickersMapRef.current) {
        pushStickers(stickersMapRef.current[generatedContent?.id || 'default']);
        pushStickers(stickersMapRef.current.default);
      }
      for (let si = 0; si < gatheredStickers.length && customSupports.length < 40; si++) {
        const a = gatheredStickers[si];
        const quote = String(a.quote || '').trim().slice(0, 80);
        const line = (typeof a.line === 'number' && a.line >= 0 && a.line < sentences.length) ? a.line : findLine(quote);
        if (a.kind === 'note') {
          const noteText = String(a.content || a.text || '').trim();
          if (!noteText) continue;
          customSupports.push({ line, quote, text: noteText.slice(0, 500), imgUri: '', audioUri: '', audioSource: '' });
        } else if (a.kind === 'voice' && !a.pending) {
          let audioUri = '';
          if (typeof a.audioUri === 'string' && /^data:audio\//i.test(a.audioUri)) {
            audioUri = a.audioUri;
          } else if (typeof a.audioBase64 === 'string' && a.audioBase64) {
            audioUri = 'data:' + (a.mimeType || 'audio/webm') + ';base64,' + a.audioBase64;
          }
          const voiceText = String(a.content || a.transcript || a.text || 'Teacher voice note').trim();
          if (!audioUri && !voiceText) continue;
          customSupports.push({
            line,
            quote,
            text: voiceText.slice(0, 500),
            imgUri: '',
            audioUri,
            audioSource: audioUri ? 'teacher' : ''
          });
        }
      }
      const clips = (opts && opts.clips && typeof opts.clips === 'object' && !Array.isArray(opts.clips)) ? { ...opts.clips } : {};
      const wantVoiceClips = !!(opts && Array.isArray(opts.segments) && opts.segments.some((s) => s && s.blob) && (opts.includeVoiceClips === true || opts.includeVoiceClips === undefined));
      if (wantVoiceClips) {
        const MAX_SINGLE_CLIP_BYTES = 2 * 1024 * 1024;
        const MAX_TOTAL_CLIP_BYTES = 18 * 1024 * 1024;
        const alignFn = window.AlloModules?.SpeechSetup?._pure?.alignSegmentsToSentences;
        const aligned = typeof alignFn === 'function'
          ? alignFn(passageText, opts.segments)
          : (() => {
              const norm = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9\u00c0-\u024f']+/g, ' ').replace(/(?:^|\s)'+|'+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
              const sNorms = sentences.map(norm);
              const sToks = sNorms.map((n) => (n ? n.split(' ') : []));
              const countOverlap = (a, b) => {
                if (!a.length || !b.length) return 0;
                const counts = Object.create(null);
                for (let i = 0; i < a.length; i++) counts[a[i]] = (counts[a[i]] || 0) + 1;
                let m = 0;
                for (let i = 0; i < b.length; i++) if (counts[b[i]] > 0) { counts[b[i]]--; m++; }
                return (2 * m) / (a.length + b.length);
              };
              const bestBySentence = new Map();
              for (let i = 0; i < opts.segments.length; i++) {
                const seg = opts.segments[i];
                if (!seg || !seg.blob || (typeof seg.blob.size === 'number' && seg.blob.size <= 0)) continue;
                const sn = norm(seg.text);
                if (!sn) continue;
                let bestIdx = -1;
                let bestScore = 0;
                const exactIdx = sNorms.findIndex((x, idx) => x === sn && !bestBySentence.has(idx));
                if (exactIdx >= 0) {
                  bestIdx = exactIdx;
                  bestScore = 1;
                } else {
                  const st = sn.split(' ');
                  let secondScore = 0;
                  for (let j = 0; j < sToks.length; j++) {
                    const sc = countOverlap(st, sToks[j]);
                    if (sc > bestScore) { secondScore = bestScore; bestScore = sc; bestIdx = j; }
                    else if (sc > secondScore) { secondScore = sc; }
                  }
                  if (bestScore < 0.55 || (sToks.length > 1 && secondScore >= 0.45)) bestIdx = -1;
                }
                if (bestIdx >= 0) {
                  const prev = bestBySentence.get(bestIdx);
                  if (!prev || bestScore > prev.score) bestBySentence.set(bestIdx, { sentence: sentences[bestIdx], sentenceIndex: bestIdx, segment: seg, score: bestScore });
                }
              }
              return Array.from(bestBySentence.values()).sort((a, b) => a.sentenceIndex - b.sentenceIndex);
            })();
        const normalizeAudioMime = (rawMime) => {
          const base = String(rawMime || '').split(';')[0].trim().toLowerCase();
          if (base === 'audio/wav' || base === 'audio/x-wav' || base === 'audio/wave') return 'audio/wav';
          if (base === 'audio/mpeg' || base === 'audio/mp3') return 'audio/mpeg';
          return '';
        };
        const normalizeAudioDataUri = (rawUri, fallbackMime) => {
          const str = String(rawUri || '').trim();
          const m = /^data:([^;,]+)(?:;[^,]*)*;base64,([A-Za-z0-9+/]+={0,2})$/i.exec(str);
          if (!m) return '';
          const mime = normalizeAudioMime(m[1]) || normalizeAudioMime(fallbackMime);
          if (!mime) return '';
          return 'data:' + mime + ';base64,' + m[2];
        };
        const bytesToBase64 = (bytes) => {
          if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
            return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
          }
          let bin = '';
          for (let i = 0; i < bytes.length; i += 0x8000) {
            bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
          }
          return (typeof btoa === 'function' ? btoa : window.btoa)(bin);
        };
        const blobToAudioDataUri = async (blob, fallbackMime) => {
          const hintedMime = normalizeAudioMime(blob && blob.type) || normalizeAudioMime(fallbackMime);
          if (!hintedMime) return '';
          const ReaderCtor = typeof FileReader === 'function' ? FileReader : (typeof window !== 'undefined' ? window.FileReader : null);
          if (typeof ReaderCtor === 'function') {
            try {
              const viaReader = await new Promise((resolve, reject) => {
                const reader = new ReaderCtor();
                reader.onload = () => resolve(String(reader.result || ''));
                reader.onerror = () => reject(reader.error || new Error('read failed'));
                reader.readAsDataURL(blob);
              });
              const normalized = normalizeAudioDataUri(viaReader, hintedMime);
              if (normalized) return normalized;
            } catch (_) {}
          }
          if (blob && typeof blob.arrayBuffer === 'function') {
            try {
              const buf = await blob.arrayBuffer();
              const bytes = new Uint8Array(buf);
              if (!bytes.length) return '';
              return 'data:' + hintedMime + ';base64,' + bytesToBase64(bytes);
            } catch (_) {}
          }
          return '';
        };
        let totalClipBytes = 0;
        for (let ai = 0; ai < aligned.length; ai++) {
          const match = aligned[ai];
          const seg = match && match.segment;
          const blob = seg && seg.blob;
          const clipKey = String((match && match.sentence) || '').replace(/\s+/g, ' ').trim();
          if (!blob || !clipKey || clipKey === '__proto__' || clipKey === 'constructor' || clipKey === 'prototype') continue;
          if (Object.prototype.hasOwnProperty.call(clips, clipKey)) continue;
          const rawBytes = typeof blob.size === 'number' ? blob.size : 0;
          if (rawBytes > MAX_SINGLE_CLIP_BYTES) continue;
          if (rawBytes > 0 && totalClipBytes + rawBytes > MAX_TOTAL_CLIP_BYTES) break;
          const uri = await blobToAudioDataUri(blob, seg.mimeType);
          if (!uri || uri.length > MAX_SINGLE_CLIP_BYTES) continue;
          const clipCost = Math.max(rawBytes, uri.length);
          if (totalClipBytes + clipCost > MAX_TOTAL_CLIP_BYTES) break;
          totalClipBytes += clipCost;
          clips[clipKey] = { uri, source: 'teacher' };
        }
      }
      const draft = {
        kind: 'read_along',
        title,
        text: passageText,
        lang: draftLang,
        customSupports: customSupports.slice(0, 40),
        clips
      };
      try {
        const canvas = _isCanvasEnv || window.location?.protocol === 'blob:';
        const handoff = !canvas && window.AlloPacketHandoff;
        if (handoff && typeof handoff.putDraft === 'function') {
          await handoff.putDraft(draft);
          if (!await openPacket('packets-read-along.html#import-draft', title)) return false;
        } else if (handoff && typeof handoff.redirectDraft === 'function') {
          // Older packet helpers accept a page filename only.
          await handoff.redirectDraft(draft, 'packets-read-along.html', true);
        } else {
          if (!await writePacketsHandoffDraft(draft, 'packets-read-along.html#import-draft')) return false;
          if (canvas) {
            // 2026-12-15: Canvas blocks the Clipboard API; use alloCopyText (execCommand fallback) and claim the copy only when it worked.
            let copied = false;
            try {
              if (typeof window.alloCopyText === 'function') copied = !!(await window.alloCopyText(passageText));
              else if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') { await navigator.clipboard.writeText(passageText); copied = true; }
            } catch (_) {}
            addToast(copied
              ? (t('toasts.sent_to_read_along_canvas') || 'Opened Read-Along Packet in a new tab and copied your passage — paste it to continue.')
              : (t('toasts.sent_to_read_along') || 'Sent passage to Read-Along Packet in a new tab.'), 'success');
            return true;
          }
        }
        addToast(t('toasts.sent_to_read_along') || 'Sent passage to Read-Along Packet in a new tab.', 'success');
        return true;
      } catch (err) {
        warnLog('Read-Along handoff error:', err);
        addToast(t('toasts.read_along_handoff_failed') || 'Could not hand off draft to Read-Along Packet.', 'error');
        return false;
      }
    };
    const resolvePacketsDraftLang = (rawLang) => {
      let draftLang = 'en';
      try {
        const raw = typeof rawLang === 'string' && rawLang.trim() ? rawLang.trim() : '';
        const candidate = raw
          || (window.AlloFlowLang && typeof window.AlloFlowLang.bcp47Full === 'function' ? window.AlloFlowLang.bcp47Full(leveledTextLanguage || currentUiLanguage || 'English') : '')
          || 'en';
        const mapped = (window.AlloFlowLang && typeof window.AlloFlowLang.bcp47Full === 'function' && !/^[a-z]{2,3}(?:[-_][A-Za-z0-9]{2,4})?$/i.test(candidate))
          ? (window.AlloFlowLang.bcp47Full(candidate) || candidate)
          : candidate;
        const baseTag = String(mapped).split(/[-_]/)[0].toLowerCase();
        if (/^[a-z]{2,3}$/.test(baseTag)) draftLang = baseTag;
      } catch (_) {}
      return draftLang;
    };
    const writePacketsHandoffDraft = async (draft, targetHref) => {
      await new Promise((resolve, reject) => {
        const idb = window.indexedDB;
        if (!idb) { reject(new Error('IndexedDB is unavailable.')); return; }
        const req = idb.open('alloflow-packets-handoff', 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains('files')) req.result.createObjectStore('files', { keyPath: 'id' });
        };
        req.onerror = () => reject(req.error || new Error('Could not open handoff storage.'));
        req.onblocked = () => reject(new Error('Handoff storage is busy in another tab.'));
        req.onsuccess = () => {
          const db = req.result;
          let tx;
          try {
            tx = db.transaction('files', 'readwrite');
            tx.objectStore('files').put({ id: 'draft', at: Date.now(), draft });
          } catch (err) {
            try { db.close(); } catch (_) {}
            reject(err);
            return;
          }
          tx.oncomplete = () => { try { db.close(); } catch (_) {} resolve(true); };
          tx.onerror = tx.onabort = () => { const err = tx.error || new Error('Could not store Packets draft.'); try { db.close(); } catch (_) {} reject(err); };
        };
      });
      return openPacket(targetHref, draft.title);
    };
    const handleSendToVocabPacket = async (opts = {}) => {
      const rawList = Array.isArray(opts && opts.entries)
        ? opts.entries
        : (generatedContent && generatedContent.type === 'glossary' && Array.isArray(generatedContent.data) ? generatedContent.data : []);
      const entries = [];
      const seen = new Set();
      for (let i = 0; i < rawList.length && entries.length < 60; i++) {
        const item = rawList[i];
        if (!item || typeof item !== 'object' || item.isSelected === false) continue;
        const word = String(item.word || item.term || '').trim().slice(0, 80);
        if (!word) continue;
        const key = word.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        const meaning = String(item.meaning || item.definition || item.def || '').trim().slice(0, 400);
        const example = String(item.example || item.contextSentence || item.exampleSentence || item.sentence || '').trim().slice(0, 400);
        const pos = String(item.pos || item.partOfSpeech || '').trim().slice(0, 40);
        const tier = String(item.tier || '').trim().slice(0, 40);
        const rawImg = String(item.imgUri || item.image || item.imageUrl || item.pictureUri || '').trim();
        const imgUri = /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)/i.test(rawImg) ? rawImg : '';
        const alt = String(item.alt || item.imageAlt || '').trim().slice(0, 160);
        entries.push({ word, meaning, example, pos, tier, imgUri, alt });
      }
      if (!entries.length) {
        addToast(t('toasts.vocab_packet_need_word') || 'Add at least one vocabulary word before sending to Vocabulary Packet.', 'warning');
        return false;
      }
      const rawTitle = (opts && typeof opts.title === 'string' && opts.title.trim())
        || (generatedContent && generatedContent.type === 'glossary' && typeof generatedContent.title === 'string' && generatedContent.title.trim())
        || (typeof sourceTopic === 'string' && sourceTopic.trim())
        || 'Vocabulary';
      const title = rawTitle.slice(0, 140);
      const lang = resolvePacketsDraftLang((opts && opts.lang) || (generatedContent && generatedContent.language) || leveledTextLanguage || currentUiLanguage || 'English');
      const draft = { kind: 'vocab', title, lang, entries };
      try {
        if (!await writePacketsHandoffDraft(draft, 'packets-vocab.html#import-draft')) return false;
        addToast(t('toasts.vocab_packet_sent') || 'Sent vocabulary list to Vocabulary Packet in a new tab.', 'success');
        return true;
      } catch (err) {
        warnLog('Vocab packet handoff error:', err);
        addToast(t('toasts.vocab_packet_failed') || 'Could not hand off draft to Vocabulary Packet.', 'error');
        return false;
      }
    };
    const handleSendToWordSoundsPacket = async (opts = {}) => {
      const rawList = Array.isArray(opts && opts.words)
        ? opts.words
        : (generatedContent && Array.isArray(generatedContent.wsPreloadedWords) && generatedContent.wsPreloadedWords.length
          ? generatedContent.wsPreloadedWords
          : (generatedContent && Array.isArray(generatedContent.data) ? generatedContent.data : []));
      const words = [];
      const seenWords = new Set();
      const pictures = {};
      const safeImg = (raw) => {
        const s = String(raw || '').trim();
        return /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)/i.test(s) ? s : '';
      };
      const putPic = (k, uri) => {
        const key = String(k || '').trim().toLowerCase();
        if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') return;
        const clean = safeImg(uri);
        if (clean && !Object.prototype.hasOwnProperty.call(pictures, key)) pictures[key] = clean;
      };
      if (opts && opts.pictures && typeof opts.pictures === 'object' && !Array.isArray(opts.pictures)) {
        Object.keys(opts.pictures).forEach((k) => putPic(k, opts.pictures[k]));
      }
      for (let i = 0; i < rawList.length && words.length < 60; i++) {
        const item = rawList[i];
        const w = typeof item === 'string'
          ? item.trim()
          : (item && typeof item === 'object' ? String(item.targetWord || item.word || item.term || '').trim() : '');
        if (!w) continue;
        const key = w.toLowerCase();
        if (!seenWords.has(key)) {
          seenWords.add(key);
          words.push(w.slice(0, 60));
        }
        if (item && typeof item === 'object') {
          putPic(w, item.imgUri || item.image || item.imageUrl || item.pictureUri || '');
        }
      }
      if (!words.length) {
        addToast(t('toasts.word_sounds_packet_need_word') || 'Add at least one word before sending to Word Sounds Packet.', 'warning');
        return false;
      }
      const rawTitle = (opts && typeof opts.title === 'string' && opts.title.trim())
        || (generatedContent && typeof generatedContent.title === 'string' && generatedContent.title.trim())
        || (typeof sourceTopic === 'string' && sourceTopic.trim())
        || 'Word Sounds';
      const title = rawTitle.slice(0, 140);
      const lang = resolvePacketsDraftLang((opts && opts.lang) || (generatedContent && generatedContent.sessionConfig && generatedContent.sessionConfig.language) || currentUiLanguage || 'English');
      const pattern = String((opts && opts.pattern) || (generatedContent && generatedContent.sessionConfig && (generatedContent.sessionConfig.pattern || generatedContent.sessionConfig.phonicsPattern || generatedContent.sessionConfig.focusPattern)) || '').trim().slice(0, 120);
      const activityMap = {
        mapping: 'mapping',
        decoding: 'mapping',
        missing_letter: 'missing_letter',
        manipulation: 'missing_letter',
        word_scramble: 'word_scramble',
        counting: 'counting',
        syllable_counting: 'counting',
        isolation: 'isolation',
        segmentation: 'segmentation',
        blending: 'blending',
        syllable_blending: 'blending',
        rhyming: 'rhyming',
        word_families: 'word_families',
        sound_sort: 'sound_sort',
        letter_tracing: 'letter_tracing',
        tracing: 'letter_tracing',
        orthography: 'orthography',
        spelling_bee: 'spelling_bee',
        spelling: 'spelling_bee'
      };
      const rawActs = Array.isArray(opts && opts.activities)
        ? opts.activities
        : (Array.isArray(generatedContent && generatedContent.lessonPlanSequence) ? generatedContent.lessonPlanSequence : []);
      const activities = [];
      const seenActs = new Set();
      rawActs.forEach((a) => {
        const mapped = activityMap[String(a || '').trim().toLowerCase()];
        if (mapped && !seenActs.has(mapped)) {
          seenActs.add(mapped);
          activities.push(mapped);
        }
      });
      const draft = { kind: 'word_sounds', title, lang, words, pattern, activities, pictures };
      try {
        if (!await writePacketsHandoffDraft(draft, 'packets-make.html#import-draft')) return false;
        addToast(t('toasts.word_sounds_packet_sent') || 'Sent word list to Word Sounds Packet in a new tab.', 'success');
        return true;
      } catch (err) {
        warnLog('Word Sounds packet handoff error:', err);
        addToast(t('toasts.word_sounds_packet_failed') || 'Could not hand off draft to Word Sounds Packet.', 'error');
        return false;
      }
    };
    const normalizeMathBridgeItems = (opts) => {
      const o = opts && typeof opts === 'object' ? opts : {};
      const gc = generatedContent && typeof generatedContent === 'object' ? generatedContent : null;
      const rawList = Array.isArray(o.problems) ? o.problems
        : Array.isArray(o.items) ? o.items
        : (gc && Array.isArray(gc.problems) ? gc.problems
          : (gc && Array.isArray(gc.questions) ? gc.questions
            : (gc && Array.isArray(gc.data) ? gc.data : [])));
      const items = [];
      for (let i = 0; i < rawList.length && items.length < 60; i++) {
        const raw = rawList[i];
        if (typeof raw === 'string') {
          const p = raw.replace(/\s+/g, ' ').trim().slice(0, 260);
          if (p) items.push({ prompt: p, answer: '', hint: '', steps: [], diag: '', skill: '' });
          continue;
        }
        if (!raw || typeof raw !== 'object' || raw.isSelected === false) continue;
        const prompt = String(raw.question || raw.prompt || raw.problem || raw.expression || raw.text || '').replace(/\s+/g, ' ').trim().slice(0, 260);
        if (!prompt) continue;
        const answer = raw.answer != null ? String(raw.answer).trim().slice(0, 140)
          : (raw.solution != null && typeof raw.solution !== 'object' ? String(raw.solution).trim().slice(0, 140) : '');
        const rawHint = Array.isArray(raw.hints) ? raw.hints[0] : (raw.hint || raw.scaffold || '');
        const hint = String(rawHint == null ? '' : rawHint).replace(/\s+/g, ' ').trim().slice(0, 240);
        const rawSteps = Array.isArray(raw.steps) ? raw.steps : (Array.isArray(raw.workedSteps) ? raw.workedSteps : []);
        const steps = rawSteps.map((st) => {
          if (typeof st === 'string') return st.replace(/\s+/g, ' ').trim().slice(0, 220);
          if (st && typeof st === 'object') return String(st.text || st.step || st.explanation || st.label || '').replace(/\s+/g, ' ').trim().slice(0, 220);
          return '';
        }).filter(Boolean).slice(0, 8);
        const diag = String(raw.diag || raw.diagnosticCode || raw.errorCode || '').trim().slice(0, 64);
        const skill = String(raw.skill || raw.topic || raw.standard || '').trim().slice(0, 80);
        items.push({ prompt, answer, hint, steps, diag, skill });
      }
      return items;
    };

    const inferSecondaryMathStrand = (explicitStrand, sampleText) => {
      const s = String(explicitStrand || '').trim().toLowerCase();
      if (s === 'rational' || s === 'rational_ops') return 'rational';
      if (s === 'algebra' || s === 'proportions_algebra') return 'algebra';
      if (s === 'geometry' || s === 'geometry_data') return 'geometry';
      const txt = String(sampleText || '');
      if (/slope|intercept|pythag|triangle|circle|cylinder|prism|volume|surface\s*area|coordinate|quadrant|angle|median|mean|iqr|interquartile|box\s*plot|scatter|probability|statistic|data\s*plot/i.test(txt)) {
        return 'geometry';
      }
      if (/equation|inequalit|variable|ratio|proportion|unit\s*rate|percent|scale\s*factor|distributive|factor|binomial|quadratic|polynomial|expression|solve\s+for|\b\d*[a-z]\s*[+\-\u2212=<>≤≥]/i.test(txt)) {
        return 'algebra';
      }
      return 'rational';
    };

    const normalizeMathUdl = (opts) => {
      const src = (opts && opts.udl && typeof opts.udl === 'object')
        ? opts.udl
        : (generatedContent && generatedContent.udl && typeof generatedContent.udl === 'object' ? generatedContent.udl : null);
      if (!src) return null;
      const out = {};
      ['largePrint', 'readAloud', 'bilingual', 'highContrast', 'workedSteps', 'extendedTime', 'dyslexiaFont', 'visualModels'].forEach((k) => {
        if (src[k] !== undefined) out[k] = !!src[k];
      });
      return Object.keys(out).length ? out : null;
    };

    const buildCompactMathHashProblems = (items, includeAnswers) => {
      const lines = [];
      let totalLen = 0;
      for (let i = 0; i < items.length && lines.length < 18; i++) {
        const it = items[i];
        const line = includeAnswers && it.answer && !it.prompt.includes('|')
          ? (it.prompt + ' | ' + it.answer)
          : it.prompt;
        if (totalLen + line.length + 1 > 1200) break;
        lines.push(line);
        totalLen += line.length + 1;
      }
      return lines;
    };

    const sendMathDraftToPage = async (draft, basePage, hashParts) => {
      const targetHref = basePage + '#' + hashParts.join('&');
      const canvas = _isCanvasEnv || window.location?.protocol === 'blob:';
      const handoff = !canvas && window.AlloPacketHandoff;
      if (handoff && typeof handoff.putDraft === 'function') {
        try { await handoff.putDraft(draft); } catch (_) {}
        return openPacket(targetHref, draft.title);
      }
      try {
        return await writePacketsHandoffDraft(draft, targetHref);
      } catch (_) {
        // IndexedDB can be blocked in sandboxed frames; URL hash still carries real problems.
        return openPacket(targetHref, draft.title);
      }
    };

    const handleSendToMathPracticePacket = async (opts = {}) => {
      const items = normalizeMathBridgeItems(opts);
      if (!items.length) {
        addToast(t('toasts.math_packet_need_problem') || 'Generate or add at least one math problem before sending to Math Practice Packet.', 'warning');
        return false;
      }
      const rawTitle = (opts && typeof opts.title === 'string' && opts.title.trim())
        || (generatedContent && typeof generatedContent.title === 'string' && generatedContent.title.trim())
        || (typeof sourceTopic === 'string' && sourceTopic.trim())
        || 'Math Practice';
      const title = rawTitle.slice(0, 140);
      const grade = String((opts && opts.grade) || (generatedContent && (generatedContent.grade || generatedContent.gradeLevel)) || '').trim().slice(0, 32);
      const strand = String((opts && opts.strand) || (generatedContent && generatedContent.strand) || '').trim().slice(0, 48);
      const lang = resolvePacketsDraftLang((opts && opts.lang) || (generatedContent && generatedContent.language) || leveledTextLanguage || currentUiLanguage || 'English');
      const udl = normalizeMathUdl(opts);
      const problems = buildCompactMathHashProblems(items, false);
      const draft = { kind: 'math_practice', title, grade, strand, lang, udl, items, problems };
      const hashParts = ['import-draft=1', 'from=alloflow'];
      if (problems.length) hashParts.push('problems=' + encodeURIComponent(problems.join('\n')));
      if (title) hashParts.push('title=' + encodeURIComponent(title));
      if (lang && lang !== 'en') hashParts.push('lang=' + encodeURIComponent(lang));
      try {
        if (!await sendMathDraftToPage(draft, 'packets-math-practice.html', hashParts)) return false;
        addToast(t('toasts.math_practice_packet_sent') || 'Sent math problem set to Math Practice Packet in a new tab.', 'success');
        return true;
      } catch (err) {
        warnLog('Math Practice packet handoff error:', err);
        addToast(t('toasts.math_packet_failed') || 'Could not hand off draft to Math Practice Packet.', 'error');
        return false;
      }
    };

    const handleSendToSecondaryMathPacket = async (opts = {}) => {
      const items = normalizeMathBridgeItems(opts);
      if (!items.length) {
        addToast(t('toasts.math_packet_need_problem') || 'Generate or add at least one math problem before sending to Secondary Math Packet.', 'warning');
        return false;
      }
      const rawTitle = (opts && typeof opts.title === 'string' && opts.title.trim())
        || (generatedContent && typeof generatedContent.title === 'string' && generatedContent.title.trim())
        || (typeof sourceTopic === 'string' && sourceTopic.trim())
        || 'Secondary Math Practice';
      const title = rawTitle.slice(0, 140);
      const grade = String((opts && opts.grade) || (generatedContent && (generatedContent.grade || generatedContent.gradeLevel)) || '').trim().slice(0, 32);
      const sampleText = [title, ...items.slice(0, 8).map((it) => it.prompt + ' ' + it.skill)].join(' ');
      const strand = inferSecondaryMathStrand((opts && opts.strand) || (generatedContent && generatedContent.strand) || '', sampleText);
      const lang = resolvePacketsDraftLang((opts && opts.lang) || (generatedContent && generatedContent.language) || leveledTextLanguage || currentUiLanguage || 'English');
      const udl = normalizeMathUdl(opts);
      const problems = buildCompactMathHashProblems(items, true);
      const draft = { kind: 'math_secondary', title, grade, strand, lang, udl, items, problems };
      const hashParts = ['strand=' + encodeURIComponent(strand), 'from=alloflow', 'import-draft=1'];
      if (problems.length) hashParts.push('problems=' + encodeURIComponent(problems.join('\n')));
      if (title) hashParts.push('title=' + encodeURIComponent(title));
      if (lang && lang !== 'en') hashParts.push('lang=' + encodeURIComponent(lang));
      try {
        if (!await sendMathDraftToPage(draft, 'packets-math-secondary.html', hashParts)) return false;
        addToast(t('toasts.secondary_math_packet_sent') || 'Sent problem set to Secondary Math Studio in a new tab.', 'success');
        return true;
      } catch (err) {
        warnLog('Secondary Math packet handoff error:', err);
        addToast(t('toasts.math_packet_failed') || 'Could not hand off draft to Secondary Math Studio.', 'error');
        return false;
      }
    };


    const buildTviPayload = (opts = {}) => {
      const text = String((opts && typeof opts.text === 'string' ? opts.text : inputText) || '').trim();
      const rawTitle = (opts && typeof opts.title === 'string' && opts.title.trim())
        || (generatedContent && typeof generatedContent.title === 'string' && generatedContent.title.trim())
        || (typeof sourceTopic === 'string' && sourceTopic.trim())
        || 'Accessible Packet';
      const title = rawTitle.slice(0, 140);
      const payload = Object.assign({ title }, opts && typeof opts === 'object' ? opts : {});
      if (!payload.passage && !payload.text && text) payload.passage = text;
      if (!Array.isArray(payload.entries) && generatedContent && generatedContent.type === 'glossary' && Array.isArray(generatedContent.data)) {
        payload.entries = generatedContent.data;
      }
      if (!Array.isArray(payload.words) && generatedContent && Array.isArray(generatedContent.wsPreloadedWords) && generatedContent.wsPreloadedWords.length) {
        payload.words = generatedContent.wsPreloadedWords;
      }
      return payload;
    };

    const resolveDocxApi = (opts = {}) => (opts && opts.docxApi) || window.AlloPacketDocx || null;

    const buildTviDocxWithDensity = (densityKey, opts = {}) => {
      const docxApi = resolveDocxApi(opts);
      if (!docxApi) {
        if (typeof addToast === 'function') {
          addToast(t('toasts.tvi_docx_unavailable') || 'Word export module is not loaded yet.', 'warning');
        }
        return { ok: false, reason: 'docx_unavailable' };
      }
      const payload = buildTviPayload(opts);
      const builderOpts = Object.assign({}, opts, {
        density: densityKey,
        fontFamily: densityKey === 'largePrintAPH' ? (opts.fontFamily || 'Atkinson Hyperlegible') : (opts.fontFamily || 'Arial'),
        pageSize: opts.pageSize || 'letter'
      });
      let result = null;
      if (Array.isArray(payload.facts) && payload.facts.length && typeof docxApi.buildMathWorksheetDocx === 'function') {
        result = docxApi.buildMathWorksheetDocx(payload, builderOpts);
      } else if (Array.isArray(payload.entries) && payload.entries.length && typeof docxApi.buildVocabDocx === 'function') {
        result = docxApi.buildVocabDocx(payload, builderOpts);
      } else if ((payload.passage || payload.text) && typeof docxApi.buildReadAlongDocx === 'function') {
        result = docxApi.buildReadAlongDocx(payload, builderOpts);
      } else if (typeof docxApi.buildGeneralHandoutDocx === 'function') {
        result = docxApi.buildGeneralHandoutDocx(payload, builderOpts);
      }
      if (!result) return { ok: false, reason: 'build_failed' };
      if (opts.download !== false && typeof docxApi.downloadDocx === 'function') {
        docxApi.downloadDocx(result);
      }
      if (typeof addToast === 'function') {
        const msg = densityKey === 'largePrintAPH'
          ? (t('toasts.tvi_aph_large_print_saved') || 'Exported APH Large Print (20pt .docx).')
          : (t('toasts.tvi_braille_prep_docx_saved') || 'Exported Braille-Prep Linear (.docx).');
        addToast(msg, 'success');
      }
      return { ok: true, density: densityKey, format: 'docx', result };
    };

    const handleExportAphLargePrintDocx = async (opts = {}) => buildTviDocxWithDensity('largePrintAPH', opts);

    const handleExportBraillePrepDocx = async (opts = {}) => buildTviDocxWithDensity('braillePrep', opts);

    const handleExportBraillePrepText = async (opts = {}) => {
      const payload = buildTviPayload(opts);
      const docxApi = resolveDocxApi(opts);
      let text = '';
      if (docxApi && typeof docxApi.exportBraillePrepText === 'function') {
        text = docxApi.exportBraillePrepText(payload);
      } else {
        const parts = ['# ' + (payload.title || 'Braille-Prep Document')];
        if (payload.directions) parts.push('Directions: ' + String(payload.directions).trim());
        if (payload.passage || payload.text) parts.push(String(payload.passage || payload.text).trim());
        text = parts.filter(Boolean).join('\n\n') + '\n';
      }
      const baseSlug = String(payload.title || 'braille-prep').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'braille-prep';
      const filename = (opts && opts.filename) ? String(opts.filename) : (baseSlug + '-braille-prep.txt');
      if (opts.download !== false) {
        if (docxApi && typeof docxApi.downloadText === 'function') {
          docxApi.downloadText(text, filename);
        } else if (typeof window.Blob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function' && typeof document !== 'undefined') {
          const url = window.URL.createObjectURL(new window.Blob([text], { type: 'text/plain;charset=utf-8' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.hidden = true;
          (document.body || document.documentElement).appendChild(a);
          a.click();
          if (a.parentNode) a.parentNode.removeChild(a);
          if (typeof window.setTimeout === 'function') window.setTimeout(() => { try { window.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
        }
      }
      if (typeof addToast === 'function') {
        addToast(t('toasts.tvi_braille_prep_txt_saved') || 'Exported Braille-Prep Linear (.txt).', 'success');
      }
      return { ok: true, density: 'braillePrep', format: 'txt', text, filename };
    };

    const handleExportBrailleBrf = async (opts = {}) => {
      const payload = buildTviPayload(opts);
      const docxApi = resolveDocxApi(opts);
      let brf = '';
      if (docxApi && typeof docxApi.exportBrailleBrf === 'function') {
        brf = docxApi.exportBrailleBrf(payload, opts);
      } else {
        const plain = (docxApi && typeof docxApi.exportBraillePrepText === 'function')
          ? docxApi.exportBraillePrepText(payload)
          : String(payload.title || 'BRAILLE DOCUMENT');
        brf = plain.toUpperCase().replace(/[^\x20-\x5F\r\n]/g, '') + '\r\n';
      }
      const baseSlug = String(payload.title || 'braille-ready').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'braille-ready';
      const filename = (opts && opts.filename) ? String(opts.filename) : (baseSlug + '-braille.brf');
      if (opts.download !== false) {
        if (docxApi && typeof docxApi.downloadBrf === 'function') {
          docxApi.downloadBrf(brf, filename);
        } else if (typeof window.Blob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function' && typeof document !== 'undefined') {
          const url = window.URL.createObjectURL(new window.Blob([brf], { type: 'text/plain;charset=us-ascii' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.hidden = true;
          (document.body || document.documentElement).appendChild(a);
          a.click();
          if (a.parentNode) a.parentNode.removeChild(a);
          if (typeof window.setTimeout === 'function') window.setTimeout(() => { try { window.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
        }
      }
      if (typeof addToast === 'function') {
        addToast(t('toasts.tvi_braille_brf_saved') || 'Exported Braille Ready File (.brf).', 'success');
      }
      return { ok: true, density: 'braillePrep', format: 'brf', brf, filename };
    };

    const getTviExportOptions = () => TVI_EXPORT_OPTIONS;

    return {
      handleSendToReadAlongPacket,
      handleSendToVocabPacket,
      handleSendToWordSoundsPacket,
      handleSendToMathPracticePacket,
      handleSendToSecondaryMathPacket,
      handleExportAphLargePrintDocx,
      handleExportBraillePrepDocx,
      handleExportBraillePrepText,
      handleExportBrailleBrf,
      getTviExportOptions
    };
  }

  window.AlloModules.PacketExports = Object.freeze({ createHandlers, TVI_EXPORT_OPTIONS });
})();

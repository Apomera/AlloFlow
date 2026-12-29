/**
 * AlloFlow — Firestore Sync Module
 *
 * Pure history-data helpers that prepare items for cloud (Firestore) write
 * and rehydrate them on read. Extracted from AlloFlowANTI.txt as part of
 * the ongoing CDN modularization effort.
 *
 * Scope (intentional): pure functions only. Stateful Firestore I/O like
 * saveToCloud, fetchCloudHistory, loadLocalData stays in the monolith
 * for now because they hold hard React state dependencies; a follow-up
 * refactor can decouple them and land them here.
 *
 * Loaded by AlloFlowANTI.txt via loadModule('FirestoreSync', ...). The
 * monolith declares no-op shims at top of file and swaps them via
 * window._upgradeFirestoreSync() on module load.
 */
(function () {
  'use strict';
  const _win = (typeof window !== 'undefined' && window && (typeof window === 'object' || typeof window === 'function')) ? window : null;
  if (!_win) return;
  if (_win.AlloModules && typeof _win.AlloModules === 'object' && _win.AlloModules.FirestoreSync) {
    if (typeof console !== 'undefined' && console && typeof console.log === 'function') {
      console.log('[CDN] FirestoreSyncModule already loaded, skipping');
    }
    return;
  }

  function _isUnsafeProtoKey(k) {
    return k === '__proto__' || k === 'constructor' || k === 'prototype';
  }

  function _isPlainObj(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === null || proto === Object.prototype || Object.getPrototypeOf(proto) === null;
  }

  function _fsStr(value) {
    if (value == null || typeof value === 'symbol') return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
    if (typeof value === 'boolean') return String(value);
    try { return String(value); } catch (_) { return ''; }
  }

  function _fsSafeMaxBytes(raw, fallback) {
    let n = NaN;
    if (typeof raw === 'number') n = raw;
    else if (typeof raw === 'string' && raw.trim() !== '') n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return fallback;
    return Math.max(1024, Math.min(fallback, Math.floor(n)));
  }

  // Recursive object sanitizer. Firestore rejects fields with `undefined`
  // values; this strips them (preserves `null`, dates, arrays) and guards cycles.
  function stripUndefined(obj, seen) {
    if (obj === null || obj === undefined) return obj;
    if (typeof obj !== 'object' || obj instanceof Date) return obj;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(obj)) return visited.get(obj);
    if (Array.isArray(obj)) {
      const outArr = [];
      visited.set(obj, outArr);
      for (let i = 0; i < obj.length; i++) outArr.push(stripUndefined(obj[i], visited));
      return outArr;
    }
    const outObj = {};
    visited.set(obj, outObj);
    Object.entries(obj).forEach(([k, v]) => {
      if (v === undefined || _isUnsafeProtoKey(k)) return;
      outObj[k] = stripUndefined(v, visited);
    });
    return outObj;
  }

  // Persona transcripts, reflections, summaries, and read-aloud session
  // artifacts are device-private learning records. They must never be
  // serialized into Firestore history/session resource payloads.
  const PRIVATE_PERSONA_HISTORY_TYPES = new Set([
    'persona-transcript',
    'persona-reflection',
    'persona-summary',
    'persona-session',
    'persona-session-read-aloud',
  ]);

  function _tryParseJsonData(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || (trimmed[0] !== '{' && trimmed[0] !== '[')) return null;
    try {
      const parsed = JSON.parse(trimmed, _fsSafeJsonReviver);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function isPrivatePersonaHistoryItem(item) {
    if (!item || typeof item !== 'object') return false;
    const parsedData = typeof item.data === 'string' ? _tryParseJsonData(item.data) : null;
    const dataObj = (item.data && typeof item.data === 'object') ? item.data : parsedData;
    const candidateTypes = [
      item.type,
      item.artifactType,
      dataObj && typeof dataObj === 'object' ? dataObj.type : '',
      dataObj && typeof dataObj === 'object' ? dataObj.artifactType : '',
    ];
    return candidateTypes.some(candidate =>
      typeof candidate === 'string' && PRIVATE_PERSONA_HISTORY_TYPES.has(candidate.trim().toLowerCase())
    );
  }

  function _isStudentArtifactForLiveSession(item) {
    if (!item || typeof item !== 'object') return false;
    const parsedData = typeof item.data === 'string' ? _tryParseJsonData(item.data) : null;
    const dataObj = (item.data && typeof item.data === 'object') ? item.data : parsedData;
    if (dataObj && !Array.isArray(dataObj) && (dataObj.submissionCopy === true || dataObj.isStudentSubmission === true)) return true;
    const types = [
      item.type,
      item.artifactType,
      dataObj && !Array.isArray(dataObj) ? dataObj.type : '',
      dataObj && !Array.isArray(dataObj) ? dataObj.artifactType : '',
    ];
    return types.some(candidate => {
      if (typeof candidate !== 'string') return false;
      const norm = candidate.trim().toLowerCase();
      return norm === 'fluency-record' || norm === 'socratic-checkin' || /-submission$/.test(norm);
    });
  }

  // Memory Aid practice/retrieval attempts are private student learning
  // evidence. Older resource versions embedded them in cards (and some
  // imported payloads wrapped those cards more deeply), so boundary cleanup
  // must be recursive rather than tied to one legacy schema shape.
  const PRIVATE_MEMORY_AID_EVIDENCE_KEYS = new Set([
    'practiceAttempts',
    'retrievalAttempts',
  ]);

  // Teacher working data on Memory Aid cards: the advisory web-search fact
  // check (verdicts, correction prose, source URLs) and the AI visual critique.
  // It is stripped at the LIVE-SESSION boundary only, so students never receive
  // it, but it stays in the teacher's own cloud history (sanitizeHistoryForCloud
  // must NOT call this, or the teacher loses their check on another device).
  const TEACHER_ONLY_MEMORY_AID_CARD_KEYS = ['factCheck', 'visualCheck'];
  function stripMemoryAidTeacherWorkingData(item) {
    if (!isMemoryAidBoundaryNode(item)) return item;
    let data = item.data;
    let parsedFromString = false;
    if (typeof data === 'string') {
      const parsed = _tryParseJsonData(data);
      if (parsed && !Array.isArray(parsed)) {
        data = parsed;
        parsedFromString = true;
      }
    }
    if (!data || typeof data !== 'object' || !Array.isArray(data.cards)) return item;
    let changed = false;
    const cards = data.cards.map(card => {
      if (!card || typeof card !== 'object' || Array.isArray(card)) return card;
      if (!TEACHER_ONLY_MEMORY_AID_CARD_KEYS.some(key => Object.prototype.hasOwnProperty.call(card, key))) return card;
      changed = true;
      const next = { ...card };
      TEACHER_ONLY_MEMORY_AID_CARD_KEYS.forEach(key => { delete next[key]; });
      return next;
    });
    if (!changed) return item;
    const out = { ...item, data: { ...data, cards } };
    if (parsedFromString) delete out.dataEncoding;
    return out;
  }

  function _fsSafeJsonReviver(key, val) {
    return (key === '__proto__' || key === 'constructor' || key === 'prototype') ? undefined : val;
  }

  function stripMemoryAidPracticeEvidence(value, seen) {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    if (!Array.isArray(value) && !_isPlainObj(value)) return value;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(value)) return visited.get(value);
    const cleaned = Array.isArray(value) ? [] : {};
    visited.set(value, cleaned);
    Object.entries(value).forEach(([key, nestedValue]) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return;
      if (PRIVATE_MEMORY_AID_EVIDENCE_KEYS.has(key)) return;
      cleaned[key] = stripMemoryAidPracticeEvidence(nestedValue, visited);
    });
    return cleaned;
  }

  function isMemoryAidBoundaryNode(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    return [value.type, value.artifactType].some(candidate =>
      typeof candidate === 'string'
      && candidate.trim().toLowerCase().replace(/[\s_]+/g, '-') === 'memory-aid'
    );
  }

  // A Memory Aid can travel either as the history item itself or nested in a
  // lesson/import envelope. Walk neutral containers without treating their
  // similarly named fields as private, then strip the complete subtree only
  // after a resource node identifies itself as a Memory Aid.
  function sanitizeMemoryAidResourceForBoundary(value, seen) {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    if (!Array.isArray(value) && !_isPlainObj(value)) return value;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(value)) return visited.get(value);
    if (isMemoryAidBoundaryNode(value)) {
      if (typeof value.data === 'string') {
        const parsedMa = _tryParseJsonData(value.data);
        if (parsedMa) {
          const nextMa = { ...value, data: parsedMa };
          delete nextMa.dataEncoding;
          return stripMemoryAidPracticeEvidence(nextMa, visited);
        }
      }
      return stripMemoryAidPracticeEvidence(value, visited);
    }
    const cleaned = Array.isArray(value) ? [] : {};
    visited.set(value, cleaned);
    Object.entries(value).forEach(([key, nestedValue]) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return;
      cleaned[key] = sanitizeMemoryAidResourceForBoundary(nestedValue, visited);
    });
    return cleaned;
  }

  // Strip large/binary fields (image URLs, sceneImage blobs, avatars) from
  // history items before writing to Firestore. Keeps the rest of the item
  // intact so reload-from-cloud preserves structure even if visuals are
  // regenerated locally.
  function sanitizeHistoryForCloud(historyItems) {
    if (!Array.isArray(historyItems)) return [];
    const stripInvList = (list) => Array.isArray(list) ? list.map(inv => {
        if (!inv || typeof inv !== 'object') return inv;
        const { image, ...iRest } = inv;
        return iRest;
    }) : list;
    const cleaned = historyItems.filter(item => item && typeof item === 'object' && !isPrivatePersonaHistoryItem(item)).map(rawItem => {
        const safeItem = normalizeReadingRoleMetadata(sanitizeMemoryAidResourceForBoundary(rawItem));
        const item = normalizeReadingPreservation(typeof safeItem.data === 'string'
          ? { ...safeItem, dataEncoding: safeItem.dataEncoding === 'json-text/v1' ? 'json-text/v1' : 'text/v1' }
          : safeItem);
        if (item.type === 'glossary' && Array.isArray(item.data)) {
            const cleanData = item.data.map(gItem => {
                if (!gItem || typeof gItem !== 'object') return gItem;
                const { image, ...rest } = gItem;
                return rest;
            });
            return { ...item, data: cleanData };
        }
        if (item.type === 'image' && item.data && item.data.imageUrl) {
            const { imageUrl, ...rest } = item.data;
            return { ...item, data: { ...rest, imageUrl: null } };
        }
        if (item.type === 'adventure' && item.data) {
             if (typeof item.data !== 'object') return item;
             const { sceneImage, ...rest } = item.data;
             const cleanInventory = stripInvList(rest.inventory);
             let cleanSnapshot = null;
             if (rest.snapshot && typeof rest.snapshot === 'object') {
                 cleanSnapshot = {
                     xp: rest.snapshot.xp,
                     gold: rest.snapshot.gold,
                     energy: rest.snapshot.energy,
                     level: rest.snapshot.level,
                     xpToNextLevel: rest.snapshot.xpToNextLevel,
                     stats: rest.snapshot.stats,
                     turnCount: rest.snapshot.turnCount,
                     climax: rest.snapshot.climax,
                     debateMomentum: rest.snapshot.debateMomentum,
                     missionReportDismissed: rest.snapshot.missionReportDismissed,
                     inventory: Array.isArray(rest.snapshot.inventory) ? stripInvList(rest.snapshot.inventory) : cleanInventory,
                     // The current scene and its art. Without these the student
                     // receives an adventure with no picture and no scene text:
                     // glossary keeps its shape and loses one `image` leaf, but
                     // this allowlist used to drop sceneImage and currentScene
                     // wholesale, so there was nothing left for the asset
                     // uploader or the mailbox serializer to restore.
                     // sceneImage is nulled here like every other binary and is
                     // re-attached downstream (session_assets ref, or the mailbox
                     // pack), exactly as glossary's term images are.
                     currentScene: rest.snapshot.currentScene,
                     sceneImage: null,
                 };
             }
             return { ...item, data: { ...rest, sceneImage: null, inventory: cleanInventory, snapshot: cleanSnapshot } };
        }
        const stripPersonaNode = (p) => {
             if (!p || typeof p !== 'object' || Array.isArray(p)) return p;
             const { avatarUrl, chatHistory, savedDialogue, ...rest } = p;
             return rest;
        };
        if (item.type === 'persona') {
             let pData = item.data;
             if (typeof pData === 'string') {
                 try {
                     const parsedP = JSON.parse(pData, _fsSafeJsonReviver);
                     if (Array.isArray(parsedP)) pData = parsedP.map(stripPersonaNode);
                     else if (parsedP && typeof parsedP === 'object') pData = stripPersonaNode(parsedP);
                 } catch (_) {}
             } else if (Array.isArray(pData)) {
                 pData = pData.map(stripPersonaNode);
             } else if (pData && typeof pData === 'object') {
                 pData = stripPersonaNode(pData);
             }
             return { ...item, data: pData };
        }
        if (item.type === 'fluency-record') {
             // Strip the raw read-aloud voice clip before it reaches Firestore.
             // A child's recorded voice is biometric-class data and must never
             // auto-sync to the cloud; the scored result (metrics/wordData/
             // feedback) is kept so reload-from-cloud still shows the record.
             const stripVoice = (node, seenV) => {
                 if (!node || typeof node !== 'object' || node instanceof Date) return node;
                 const vis = (seenV instanceof WeakMap) ? seenV : new WeakMap();
                 if (vis.has(node)) return vis.get(node);
                 if (Array.isArray(node)) {
                     const arr = [];
                     vis.set(node, arr);
                     for (let i = 0; i < node.length; i++) arr.push(stripVoice(node[i], vis));
                     return arr;
                 }
                 const outV = {};
                 vis.set(node, outV);
                 Object.entries(node).forEach(([k, v]) => {
                     if (_isUnsafeProtoKey(k) || k === 'audioRecording' || k === 'mimeType') return;
                     outV[k] = stripVoice(v, vis);
                 });
                 return outV;
             };
             let fData = item.data;
             if (typeof fData === 'string') {
                 try {
                     const parsedF = JSON.parse(fData, _fsSafeJsonReviver);
                     if (parsedF && typeof parsedF === 'object') fData = stripVoice(parsedF);
                 } catch (_) {}
             } else if (fData && typeof fData === 'object') {
                 fData = stripVoice(fData);
             }
             return { ...item, data: fData };
        }
        return item;
    });
    return fitArtworkToBudget(cleaned);
  }

  // ── Generated artwork vs the Firestore document cap ──────────────────────
  // Firestore rejects a document over 1 MiB. Generated artwork is stored inline
  // as base64 data URLs and dwarfs everything else in a history item: measured
  // through the real optimizeImage path (400px, q0.7 JPEG), one furnished
  // 16-locus Memory Palace is ~425 KB, or ~850 KB with Relief depth maps on. Two
  // or three saved palaces therefore push a teacher's history past the cap and
  // the whole sync write fails — taking the mnemonics, mastery schedule and
  // student-built loci down with the pictures.
  //
  // Generated artwork is regenerable; uploaded Memory Aid originals are not.
  // When the payload will not fit, shed generated/legacy art oldest-first, then
  // uploaded originals only if still necessary. Uploaded omissions keep a small
  // local-only provenance marker. The authored lesson and learning data remain.
  const CLOUD_ART_BUDGET_BYTES = 850 * 1024;

  const MEMORY_AID_UPLOADED_VISUAL_OMISSION = Object.freeze({
    schemaVersion: 1,
    asset: 'visual',
    reason: 'cloud-artwork-budget',
    originalSource: 'uploaded',
    availability: 'originating-device-only',
    message: 'Uploaded visual omitted from cloud sync; the local original was not changed.'
  });

  // Generated art is shed FIRST because it can be recreated. Say so in the
  // copy itself: previously it vanished with only a console warning, so a
  // teacher on a second device saw pictureless cards and no explanation.
  const MEMORY_AID_REGENERABLE_VISUAL_OMISSION = Object.freeze({
    schemaVersion: 1,
    asset: 'visual',
    reason: 'cloud-artwork-budget',
    originalSource: 'ai-generated',
    availability: 'regenerable',
    message: 'AI visual omitted from this cloud copy to fit artwork storage limits. Regenerate it here, or open the device where it was created.'
  });

  function stripMemoryAidCardArtwork(cards, mode) {
    if (!Array.isArray(cards)) return { value: cards, changed: false };
    let changed = false;
    const value = cards.map(card => {
      if (!card || typeof card !== 'object' || Array.isArray(card)) return card;
      const hasVisualImage = typeof card.visualImage === 'string' && !!card.visualImage;
      const hasLegacyImage = typeof card.imageUrl === 'string' && !!card.imageUrl;
      if (!hasVisualImage && !hasLegacyImage) return card;
      const uploaded = _fsStr(card.visualSource).trim().toLowerCase() === 'uploaded';
      if ((mode === 'regenerable' && uploaded) || (mode === 'uploaded' && !uploaded)) return card;
      const next = { ...card };
      if (hasVisualImage) delete next.visualImage;
      if (hasLegacyImage) delete next.imageUrl;
      next.visualSyncOmission = uploaded
        ? { ...MEMORY_AID_UPLOADED_VISUAL_OMISSION }
        : { ...MEMORY_AID_REGENERABLE_VISUAL_OMISSION };
      // The description named a picture this copy no longer carries.
      if (!uploaded) { delete next.visualAlt; delete next.visualAltSource; }
      changed = true;
      return next;
    });
    return { value: changed ? value : cards, changed };
  }

  function stripMemoryAidArtworkInEnvelopes(value, mode, insideMemoryAid, seen) {
    if (!value || typeof value !== 'object' || value instanceof Date) {
      return { value, changed: false };
    }
    const visited = (seen instanceof WeakSet) ? seen : new WeakSet();
    if (visited.has(value)) return { value, changed: false };
    visited.add(value);
    try {
      if (Array.isArray(value)) {
        let changed = false;
        const next = value.map(entry => {
          const result = stripMemoryAidArtworkInEnvelopes(entry, mode, insideMemoryAid, visited);
          changed = changed || result.changed;
          return result.value;
        });
        return { value: changed ? next : value, changed };
      }
      if (!_isPlainObj(value)) return { value, changed: false };
      const explicitlyTyped = typeof value.type === 'string' || typeof value.artifactType === 'string';
      const inMemoryAid = isMemoryAidBoundaryNode(value)
        ? true
        : (explicitlyTyped ? false : insideMemoryAid === true);
      let next = value;
      let changed = false;
      Object.keys(value).forEach(key => {
        if (_isUnsafeProtoKey(key)) return;
        const result = inMemoryAid && key === 'cards'
          ? stripMemoryAidCardArtwork(value[key], mode)
          : stripMemoryAidArtworkInEnvelopes(value[key], mode, inMemoryAid, visited);
        if (!result.changed) return;
        if (!changed) {
          next = {};
          Object.keys(value).forEach(k => { if (!_isUnsafeProtoKey(k)) next[k] = value[k]; });
        }
        next[key] = result.value;
        changed = true;
      });
      return { value: next, changed };
    } finally {
      visited.delete(value);
    }
  }

  // Whole-store artwork that lives beside its own metadata. Removing the store's
  // image maps leaves labels, mnemonics, mastery, themes and student-built rooms
  // and loci untouched — a palace that reloads without pictures still walks, and
  // the frames fall back to their numbered cards. Memory Aid nodes may be nested
  // in lesson/resource envelopes, so their card art is found through the same
  // type/artifactType boundary used by the privacy sanitizer.
  function stripHeavyArtwork(item, options) {
    const config = options && typeof options === 'object' ? options : {};
    const memoryAidMode = ['regenerable', 'uploaded'].includes(config.memoryAidMode)
      ? config.memoryAidMode
      : 'all';
    const stripGenericArtwork = config.stripGenericArtwork !== false;
    const data = item && item.data;
    if (!item || typeof item !== 'object') return item;
    let touched = false;
    let nextItem = item;
    let next = data;
    const palace = data && typeof data === 'object' && !Array.isArray(data)
      ? data.memoryPalace
      : null;
    // `covered` holds the illustration a decorative stamp is sitting on, so it is
    // base64 too and has to go with the rest of the artwork.
    if (stripGenericArtwork && palace && typeof palace === 'object' && (palace.images || palace.depths || palace.covered)) {
      if (!touched) next = { ...data };
      const { images, depths, covered, ...keep } = palace;
      next.memoryPalace = keep;
      touched = true;
    }
    if (stripGenericArtwork && data && typeof data === 'object' && !Array.isArray(data) && data.conceptArt) {
      if (!touched) next = { ...data };
      delete next.conceptArt;
      touched = true;
    }
    if (touched) nextItem = { ...item, data: next };
    const memoryResult = stripMemoryAidArtworkInEnvelopes(nextItem, memoryAidMode, false);
    return memoryResult.changed ? memoryResult.value : nextItem;
  }

  // Pictures beside word supports (original and adapted readings). The written
  // supports always stay; only the pictures, which a teacher can choose again.
  function stripReadingSupportPictures(item) {
    if (!item || typeof item !== 'object') return item;
    let next = item;
    ['readingSupports', 'adaptedReadingSupports'].forEach(key => {
      const envelope = item[key];
      if (!envelope || typeof envelope !== 'object' || !Array.isArray(envelope.annotations) || !envelope.annotations.some(entry => entry && entry.image)) return;
      if (next === item) next = { ...item };
      next[key] = { ...envelope, annotations: envelope.annotations.map(entry => {
        if (!entry || !entry.image) return entry;
        const { image, ...rest } = entry;
        return rest;
      }) };
    });
    return next;
  }

  function fitArtworkToBudget(items) {
    if (!Array.isArray(items)) return items;
    let size = estimateJsonBytes(items);
    if (!Number.isFinite(size) || size <= CLOUD_ART_BUDGET_BYTES) return items;
    const out = items.slice();
    const droppedIndexes = new Set();
    const stripPass = (lighten) => {
      // History is appended, so index 0 is the oldest within each priority.
      for (let i = 0; i < out.length && size > CLOUD_ART_BUDGET_BYTES; i++) {
        const lighter = lighten(out[i]);
        if (lighter === out[i]) continue;
        out[i] = lighter;
        droppedIndexes.add(i);
        size = estimateJsonBytes(out);
      }
    };
    // AI-generated, AI-refined, and legacy/unknown visuals can be recreated.
    // Remove those (and the existing generic artwork stores), then word-support
    // pictures, before touching a learner or teacher's uploaded original.
    stripPass(item => stripHeavyArtwork(item, { memoryAidMode: 'regenerable', stripGenericArtwork: true }));
    if (size > CLOUD_ART_BUDGET_BYTES) stripPass(stripReadingSupportPictures);
    if (size > CLOUD_ART_BUDGET_BYTES) stripPass(item => stripHeavyArtwork(item, { memoryAidMode: 'uploaded', stripGenericArtwork: false }));
    if (droppedIndexes.size) {
      try {
        _win.__alloLastCloudArtDrop = { items: droppedIndexes.size, bytesAfter: size };
        if (typeof _win.warnLog === 'function') {
          _win.warnLog(`[FirestoreSync] Cloud payload over budget — omitted artwork from ${droppedIndexes.size} history item(s) to fit. Uploaded Memory Aid omissions retain local-only provenance.`);
        }
      } catch (e) { /* diagnostics only */ }
    }
    return out;
  }

  // This is a budget for the resource manifest, not the Firestore hard cap.
  // Media and full resource bodies live in session_assets; leave substantial
  // headroom for roster, poll, group, and presence fields in the session doc.
  const SESSION_RESOURCE_SYNC_MAX_BYTES = 256 * 1024;
  const SESSION_RESOURCE_STRING_MAX_CHARS = 120000;
  const SESSION_BINARY_FIELD_RE = /(?:image|imageUrl|sceneImage|avatarUrl|audio|audioRecording|recording|blob|base64|dataUrl)$/i;

  function estimateJsonBytes(value) {
    try {
      const json = JSON.stringify(value == null ? null : value);
      if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(json).length;
      return json.length;
    } catch (e) {
      return Infinity;
    }
  }

  function trimSessionString(value) {
    if (typeof value !== 'string') return value;
    if (/^\s*(?:data:|blob:)/i.test(value)) return null;
    if (value.length <= SESSION_RESOURCE_STRING_MAX_CHARS) return value;
    return value.slice(0, SESSION_RESOURCE_STRING_MAX_CHARS) + '\n\n[Trimmed for live session sync. Open the teacher pack for the full resource.]';
  }

  function sanitizeSessionValue(value, keyName, seen) {
    if (value == null) return value;
    if (typeof value === 'string') {
      if (SESSION_BINARY_FIELD_RE.test(_fsStr(keyName)) && value.length > 512) return null;
      return trimSessionString(value);
    }
    if (typeof value !== 'object' || value instanceof Date) return value;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(value)) return visited.get(value);
    if (Array.isArray(value)) {
      const arr = [];
      visited.set(value, arr);
      for (let i = 0; i < value.length; i++) arr.push(sanitizeSessionValue(value[i], keyName, visited));
      return arr;
    }
    const out = {};
    visited.set(value, out);
    Object.keys(value).forEach(key => {
      if (_isUnsafeProtoKey(key)) return;
      const v = value[key];
      if (v === undefined) return;
      if (SESSION_BINARY_FIELD_RE.test(key) && (typeof v === 'string' || typeof v === 'object')) {
        out[key] = null;
        return;
      }
      // Canonical reading strings can legitimately begin with data:/blob:.
      // Keep exact text within the same existing string budget; oversized
      // sources become unavailable rather than a falsely preserved excerpt.
      const canonicalReadingText = key === 'data' && value.type === 'simplified' && typeof v === 'string';
      const canonicalSnapshotText = key === 'text' && value.schemaVersion === 1
        && typeof value.fingerprint === 'string' && typeof v === 'string';
      if (canonicalReadingText || canonicalSnapshotText) {
        out[key] = v.length <= SESSION_RESOURCE_STRING_MAX_CHARS ? v
          : (canonicalReadingText && !value.sourceSnapshot ? trimSessionString(v) : null);
        return;
      }
      out[key] = sanitizeSessionValue(v, key, visited);
    });
    return normalizeReadingPreservation(normalizeReadingRoleMetadata(out), 'live-session-size-limit');
  }

  function normalizePersistedInstructionalText(item) {
    if (!item || typeof item !== 'object') return null;
    const config = item.config && typeof item.config === 'object' ? item.config : {};
    const raw = item.instructionalText || config.instructionalText || item.textProfile || config.textProfile || null;
    const isTextArtifact = item.type === 'analysis' || item.type === 'simplified';
    if (!raw && !isTextArtifact) return null;
    const inferredForm = item.type === 'simplified' ? 'adapted' : 'original';
    let value = raw;
    try {
      const api = _win.AlloModules && _win.AlloModules.InstructionalContext;
      if (raw && api && typeof api.normalizeInstructionalText === 'function') value = api.normalizeInstructionalText(raw, { defaultForm: inferredForm });
      else if (!raw && api && typeof api.getInstructionalText === 'function') value = api.getInstructionalText(item);
    } catch (e) { value = raw; }
    if (!value && item.type === 'analysis' && item.data && (item.data.originalText || item.data.rawEnglishText)) {
      value = { role: 'primary', form: 'original', designationSource: 'workflow-default' };
    }
    value = value && typeof value === 'object' ? value : {};
    const role = ['primary', 'supplemental', 'unspecified'].includes(value.role) ? value.role : 'unspecified';
    const form = ['original', 'same-text-supported', 'adapted'].includes(value.form) ? value.form : inferredForm;
    const auth = value.replacementAuthorization && typeof value.replacementAuthorization === 'object'
      ? value.replacementAuthorization : {};
    const authorized = form === 'adapted' && auth.authorized === true && auth.source === 'educator';
    const complexity = value.complexity && typeof value.complexity === 'object' ? value.complexity : {};
    return stripUndefined({
      schemaVersion: 1,
      role,
      form,
      sourceArtifactId: value.sourceArtifactId == null ? null : _fsStr(value.sourceArtifactId),
      primaryArtifactId: value.primaryArtifactId == null ? null : _fsStr(value.primaryArtifactId),
      designationSource: ['educator', 'workflow-default', 'legacy-inferred'].includes(value.designationSource)
        ? value.designationSource : 'legacy-inferred',
      replacementAuthorization: { authorized, source: authorized ? 'educator' : 'none' },
      complexity: {
        requestedGrade: complexity.requestedGrade || item.targetGradeLevel || config.grade || '',
        calibrationTarget: complexity.calibrationTarget || '',
        measuredGrade: complexity.measuredGrade != null
          ? complexity.measuredGrade
          : (item.localStats && item.localStats.gradeLevel != null ? item.localStats.gradeLevel : null),
        method: complexity.method || (item.localStats ? 'flesch-kincaid' : ''),
        status: complexity.status || '',
        contentFingerprint: complexity.contentFingerprint || '',
        measuredAt: complexity.measuredAt || null,
        language: complexity.language || config.language || '',
      },
    });
  }

  // Persist one normalized role at each boundary, including the default on
  // fresh analyses. Source-role metadata is separate from adaptation intent.
  function normalizeReadingRoleMetadata(item) {
    if (!item || typeof item !== 'object' || !['analysis', 'simplified'].includes(item.type)) return item;
    const profile = normalizePersistedInstructionalText(item);
    const api = _win.AlloModules && _win.AlloModules.InstructionalContext;
    const rawSource = item.sourceInstructionalText || (item.config && item.config.sourceInstructionalText);
    let sourceProfile;
    if (api && typeof api.getSourceInstructionalText === 'function') {
      sourceProfile = api.getSourceInstructionalText({ ...item, instructionalText: profile });
    } else {
      const sourceValue = profile.form !== 'adapted' ? profile : (rawSource || {
        role: profile.role === 'primary' && profile.replacementAuthorization.authorized ? 'supplemental' : 'primary',
        designationSource: 'workflow-default'
      });
      sourceProfile = normalizePersistedInstructionalText({ type: 'analysis', instructionalText: sourceValue });
      sourceProfile = { ...sourceProfile, form: 'original', replacementAuthorization: { authorized: false, source: 'none' } };
    }
    const configuredFamily = item.sourceFamilyId || (item.config && item.config.sourceFamilyId);
    const fallbackFamily = (item.type === 'analysis' && profile.form !== 'adapted' ? item.id : null)
      || (item.sourceSnapshot && item.sourceSnapshot.sourceArtifactId)
      || profile.sourceArtifactId || profile.primaryArtifactId || (profile.form !== 'adapted' ? item.id : null);
    const familyId = api && typeof api.getReadingSourceFamilyId === 'function'
      ? api.getReadingSourceFamilyId({ ...item, instructionalText: profile }) : configuredFamily || fallbackFamily;
    const unitValue = item.unitId !== undefined ? item.unitId : item.config && item.config.unitId;
    const unitStr = unitValue == null ? '' : _fsStr(unitValue);
    const unitId = !unitStr || ['all', 'uncategorized', ''].includes(unitStr) ? null : unitStr.slice(0, 160);
    const next = { ...item, instructionalText: profile, sourceInstructionalText: sourceProfile, unitId };
    const familyStr = familyId ? _fsStr(familyId).trim().slice(0, 200) : '';
    if (familyStr) next.sourceFamilyId = familyStr;
    if (item.config && typeof item.config === 'object') {
      next.config = { ...item.config, instructionalText: { ...profile } };
      if (rawSource) next.config.sourceInstructionalText = { ...sourceProfile };
      delete next.config.textProfile;
    }
    delete next.textProfile;
    return next;
  }

  // FirestoreSync can load before InstructionalContext. Keep the same exact
  // identity check here so late module loading cannot grant preservation.
  function validReadingSnapshot(item) {
    const snapshot = item && item.sourceSnapshot;
    if (!snapshot || snapshot.schemaVersion !== 1 || typeof snapshot.text !== 'string') return null;
    const api = _win.AlloModules && _win.AlloModules.InstructionalContext;
    if (api && typeof api.getSourceSnapshot === 'function') return api.getSourceSnapshot(item);
    let hash = 2166136261;
    for (let i = 0; i < snapshot.text.length; i++) {
      hash ^= snapshot.text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const fingerprint = 'source-utf16-v1-' + (hash >>> 0).toString(16).padStart(8, '0') + '-' + snapshot.text.length;
    if (snapshot.fingerprint !== fingerprint) return null;
    const provenance = snapshot.provenance && typeof snapshot.provenance === 'object' ? snapshot.provenance : {};
    return {
      schemaVersion: 1, text: snapshot.text, fingerprint,
      language: (_fsStr(snapshot.language) || 'English').slice(0, 80),
      format: (_fsStr(snapshot.format) || 'plain-text').slice(0, 80),
      sourceArtifactId: snapshot.sourceArtifactId == null ? null : _fsStr(snapshot.sourceArtifactId).slice(0, 160),
      capturedAt: _fsStr(snapshot.capturedAt).slice(0, 80),
      provenance: {
        selection: (_fsStr(provenance.selection) || 'selected-text').slice(0, 100),
        origin: (_fsStr(provenance.origin) || 'selected-source').slice(0, 100),
        note: _fsStr(provenance.note).slice(0, 600)
      }
    };
  }

  function hasOwnReadingSnapshot(item) {
    return !!item && Object.prototype.hasOwnProperty.call(item, 'sourceSnapshot');
  }

  function normalizeReadingPreservation(item, failureReason) {
    if (!item || typeof item !== 'object' || item.type !== 'simplified') return item;
    const profile = normalizePersistedInstructionalText(item);
    const snapshot = validReadingSnapshot(item);
    const claimedOriginal = profile && profile.form === 'same-text-supported';
    const hasSnapshot = Object.prototype.hasOwnProperty.call(item, 'sourceSnapshot');
    let canonicalData = item.data;
    if (item.dataEncoding === 'json-text/v1') {
      // An explicit envelope must decode, even when its raw bytes match a snapshot.
      canonicalData = null;
      try { const decoded = typeof item.data === 'string' ? JSON.parse(item.data, _fsSafeJsonReviver) : null; if (typeof decoded === 'string') canonicalData = decoded; } catch (_) { /* invalid envelope stays unverified */ }
    }
    const sameText = !!snapshot && typeof canonicalData === 'string' && canonicalData === snapshot.text;
    const missingSharedBody = failureReason === 'live-session-size-limit' && hasOwnReadingSnapshot(item) && typeof item.data !== 'string';
    let out = item;
    if (snapshot) out = { ...out, sourceSnapshot: snapshot };
    if ((hasSnapshot && !snapshot) || (claimedOriginal && !sameText) || missingSharedBody) {
      out = { ...out };
      if (!snapshot) delete out.sourceSnapshot;
      delete out.readingSupports;
      const reason = failureReason || (!snapshot ? 'source-snapshot-unavailable' : 'source-text-mismatch');
      out.readingSourceAvailability = { status: 'unavailable', reason };
      if (failureReason === 'live-session-size-limit') {
        out.syncTruncated = true;
        out.syncNotice = 'This reading exceeds live session limits. Open the teacher device or a complete exported pack.';
      }
      if (claimedOriginal) {
        const downgraded = {
          ...profile, form: 'adapted', role: 'unspecified', designationSource: 'legacy-inferred',
          replacementAuthorization: { authorized: false, source: 'none' }
        };
        out.instructionalText = downgraded;
        if (out.config && typeof out.config === 'object') {
          out.config = { ...out.config, instructionalText: { ...downgraded } };
          delete out.config.textProfile;
        }
        delete out.textProfile;
        out.readingPreservation = { status: 'unavailable', reason };
      }
    } else if (claimedOriginal) {
      out = { ...out, instructionalText: { ...profile, replacementAuthorization: { authorized: false, source: 'none' } } };
      if (out.config && typeof out.config === 'object') {
        out.config = { ...out.config, instructionalText: { ...out.instructionalText } };
        delete out.config.textProfile;
      }
      delete out.textProfile;
    }
    const api = _win.AlloModules && _win.AlloModules.InstructionalContext;
    if (snapshot && out.readingSupports && api && typeof api.validateReadingSupports === 'function') {
      out = { ...out, readingSupports: api.validateReadingSupports(out, out.readingSupports) };
    }
    return out;
  }

  function compactSessionResource(item) {
    const data = item && item.data && typeof item.data === 'object' ? item.data : {};
    const instructionalText = normalizePersistedInstructionalText(item);
    const itemConfig = item && item.config && typeof item.config === 'object' ? item.config : {};
    return normalizeReadingPreservation(stripUndefined({
      id: item && item.id,
      type: item && item.type,
      title: (item && item.title) || data.title || data.main || 'Shared resource',
      subtitle: (item && item.subtitle) || data.subtitle || data.gradeLevel || data.language || '',
      config: Object.keys(itemConfig).length ? {
        grade: itemConfig.grade,
        language: itemConfig.language,
        standards: itemConfig.standards,
        standardsContext: itemConfig.standardsContext,
        instructionalContext: itemConfig.instructionalContext,
      } : undefined,
      instructionalContext: item && (item.instructionalContext || itemConfig.instructionalContext),
      standardsContext: item && item.standardsContext,
      instructionalText: instructionalText || undefined,
      localStats: item && item.localStats,
      targetGradeLevel: item && item.targetGradeLevel,
      sourceProvenance: item && item.sourceProvenance,
      sourceInstructionalText: item && item.sourceInstructionalText,
      sourceFamilyId: item && item.sourceFamilyId,
      unitId: item && item.unitId,
      syncTruncated: true,
      syncNotice: 'This resource was too large for the live session document. Open the teacher device or exported pack for the full version.',
      readingSourceAvailability: item && item.sourceSnapshot ? { status: 'unavailable', reason: 'live-session-size-limit' } : undefined,
    }), 'live-session-size-limit');
  }

  // Live students receive only adapted word help the teacher has shown. Hidden
  // or stale help never enters the session document; no validator, no help.
  function withStudentWordHelpOnly(item) {
    if (!item || typeof item !== 'object' || !Object.prototype.hasOwnProperty.call(item, 'adaptedReadingSupports')) return item;
    const api = _win.AlloModules && _win.AlloModules.InstructionalContext;
    const help = api && typeof api.studentAdaptedReadingSupports === 'function'
      ? api.studentAdaptedReadingSupports(item, item.adaptedReadingSupports) : null;
    const out = { ...item };
    if (help) out.adaptedReadingSupports = help; else delete out.adaptedReadingSupports;
    return out;
  }

  // Teacher working data never enters the session document. A quiz fact check
  // stays only when students could already see it as an explanation.
  // Mirrors _alloStripTeacherOnlyFields in live_aac_source.jsx.
  const TEACHER_ONLY_RESOURCE_KEYS = ['teacherNotes', 'facilitationNotes', 'visualCheck', 'distractorQuality', 'distractorReview', 'sourceEvidence', 'contentReview', 'lessonPath'];
  // A "Start blank" resource the teacher has not filled in yet never reaches students.
  function isUnfilledBlankDraft(item) {
    if (!item || !item.lessonPath || !item.lessonPath.seed || item.lessonPath.seed.kind !== 'blank') return false;
    const minimum = _win.AlloModules && _win.AlloModules.GenDispatcher && _win.AlloModules.GenDispatcher.hasMinimumContent;
    return typeof minimum === 'function' ? !minimum(item.type, item.data) : true;
  }
  function studentFactCheck(node) {
    const text = typeof node.factCheck === 'string' ? node.factCheck : '';
    if (!text.trim() || typeof node.question !== 'string') return '';
    const quality = _win.AlloModules && _win.AlloModules.QuizView && _win.AlloModules.QuizView.keyQuality;
    if (quality && typeof quality.studentExplanation === 'function') {
      try { return quality.studentExplanation(node, true) ? text : ''; } catch (_) { return ''; }
    }
    const check = node.keyCheck && typeof node.keyCheck === 'object' ? node.keyCheck : null;
    if (check && (['confirmed', 'unclear'].indexOf(check.status) < 0 || _fsStr(check.checkedKey) !== _fsStr(node.correctAnswer))) return '';
    return /\[\[\s*KEY\s*:\s*DISPUTED|CORRECTION\s*\/\s*WARNING|Actual Correct Answer/i.test(text) ? '' : text;
  }
  function stripTeacherOnlyResourceFields(value, memoryAid, seen, appliedChallenge) {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    if (!Array.isArray(value) && !_isPlainObj(value)) return value;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(value)) return visited.get(value);
    const scope = !!memoryAid || isMemoryAidBoundaryNode(value);
    const inApplied = !!appliedChallenge || (!Array.isArray(value) && [value.type, value.artifactType].some(t => typeof t === 'string' && t.trim().toLowerCase().replace(/[\s_]+/g, '-') === 'applied-challenge'));
    const out = Array.isArray(value) ? [] : {};
    visited.set(value, out);
    const explanation = !Array.isArray(value) && !scope && Object.prototype.hasOwnProperty.call(value, 'factCheck') ? studentFactCheck(value) : '';
    Object.entries(value).forEach(([key, nested]) => {
      if (_isUnsafeProtoKey(key)) return;
      if (TEACHER_ONLY_RESOURCE_KEYS.indexOf(key) >= 0) return;
      if (inApplied && (key === 'sourceExcerpt' || key === 'qualityReview')) return;
      // KWL teacher examples: keep the branch (the student prompt renders), not its items.
      if (value.teacherExample === true && (key === 'items' || key === 'items_en') && Array.isArray(nested)) { out[key] = []; return; }
      if (key === 'factCheck') { if (explanation) out.factCheck = explanation; return; }
      if (key === 'keyCheck') {
        if (explanation && nested && typeof nested === 'object' && nested.status === 'confirmed' && (nested.checkedKey == null || typeof nested.checkedKey !== 'object') && _fsStr(nested.checkedKey) === _fsStr(value.correctAnswer)) out.keyCheck = { status: 'confirmed', checkedKey: nested.checkedKey };
        return;
      }
      if (key === 'data' && typeof nested === 'string' && !Array.isArray(value) && value.type !== 'simplified') {
        const parsedNested = _tryParseJsonData(nested);
        if (parsedNested) {
          out[key] = stripTeacherOnlyResourceFields(parsedNested, scope, visited, inApplied);
          delete out.dataEncoding;
          return;
        }
      }
      out[key] = stripTeacherOnlyResourceFields(nested, scope, visited, inApplied);
    });
    return out;
  }

  // Research working records and private appendices never cross the learner
  // boundary. A missing evidence helper withholds the record, not the reading.
  function sanitizeStudentResearchResource(value, seen) {
    const appendix = /^#{1,6}[ \t]+(?:Your Document References|Research Review)[ \t]*:?[ \t]*\r?$/mi;
    const api = _win.AlloModules && (_win.AlloModules.StudentSources || _win.AlloModules.TextPipelineHelpers?.studentSources);
    const publicText = (text, record) => {
      try {
        if (typeof api?.publicText === 'function') return api.publicText(text, record);
      } catch (_) {}
      const marker = appendix.exec(text);
      return marker ? text.slice(0, marker.index).trimEnd() : text;
    };
    if (typeof value === 'string') return publicText(value, null);
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    if (!Array.isArray(value) && !_isPlainObj(value)) return value;
    const report = value.version === 1 && (Array.isArray(value.supplied) && Array.isArray(value.citedIds)
      || Array.isArray(value.items) && value.sourceDecisions && Array.isArray(value.activity));
    if (report) return undefined;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(value)) return visited.get(value);
    const out = Array.isArray(value) ? [] : {};
    visited.set(value, out);
    let reading = typeof value.data === 'string' ? value.data : typeof value.text === 'string' ? value.text : null;
    let decoded = false, withholdEncodedReading = false;
    if (value.type === 'simplified' && value.dataEncoding === 'json-text/v1' && typeof value.data === 'string') {
      try { const parsed = JSON.parse(value.data, _fsSafeJsonReviver); if (typeof parsed === 'string') { reading = parsed; decoded = true; } } catch (_) {}
      withholdEncodedReading = !decoded && /(?:^|\\n|\\u000[aAdD]|")#{1,6}[ \t]+(?:Your Document References|Research Review)/i.test(value.data);
      if (withholdEncodedReading) reading = null;
    }
    let record = null;
    if (reading !== null && (value.type === 'simplified' || value.studentSources) && typeof api?.sanitize === 'function' && typeof api?.forText === 'function') {
      try { record = api.sanitize(api.forText(value.studentSources, reading)); } catch (_) {}
    }
    Object.entries(value).forEach(([key, nested]) => {
      if (_isUnsafeProtoKey(key)) return;
      if (key === 'data' && withholdEncodedReading) return;
      if (['researchEvidence', 'researchPacket', 'reviewedResearch', 'researchConfig', 'studentSources'].includes(key)) return;
      if (key === 'sourceProvenance' && nested && typeof nested === 'object'
        && ['signature', 'researchEvidence', 'researchPacket', 'reviewedResearch'].some(field => Object.prototype.hasOwnProperty.call(nested, field))) return;
      if (key === 'sourceSnapshot' && nested && typeof nested.text === 'string' && appendix.test(nested.text)) return;
      if (key === 'sourceSnapshot' && nested && typeof nested === 'object' && !Array.isArray(nested)) {
        if (visited.has(nested)) {
          out[key] = visited.get(nested);
          return;
        }
        const snapOut = {};
        visited.set(nested, snapOut);
        Object.entries(nested).forEach(([sk, sv]) => {
          if (_isUnsafeProtoKey(sk) || sk === 'signature' || sk === 'preview') return;
          if (typeof sv === 'string') {
            snapOut[sk] = publicText(sv, null);
          } else {
            const safeSnapVal = sanitizeStudentResearchResource(sv, visited);
            if (safeSnapVal !== undefined) snapOut[sk] = safeSnapVal;
          }
        });
        out[key] = snapOut;
        return;
      }
      if (['generationInputText', 'fromText'].includes(key) && typeof nested === 'string' && appendix.test(nested)) return;
      if (typeof nested === 'string') {
        out[key] = publicText(key === 'data' && decoded ? reading : nested, record);
      } else {
        const safe = sanitizeStudentResearchResource(nested, visited);
        if (safe !== undefined) out[key] = safe;
      }
    });
    if (decoded) out.dataEncoding = 'text/v1';
    if (record) out.studentSources = record;
    return normalizeReadingPreservation(out, 'student-research-privacy');
  }

  // A quiz the teacher marked graded reaches the session without its key:
  // answers, per-option correctness, explanations, answer guides, fact checks
  // and rubrics stay on the teacher's copy, which live quizzes grade against.
  // Mirrors withholdGradedQuizKeys in live_aac_source.jsx.
  const GRADED_KEY_FIELDS = ['correctAnswer', 'correctAnswers', 'correctIndex', 'correctIndices', 'correct', 'correctEvidence', 'expectedEvidence', 'correctValue', 'tolerance', 'acceptableUnits',
    'expectedAnswer', 'expectedFill', 'acceptableAlternatives', 'rubric', 'sampleAnswer', 'exemplarAnswer', 'modelAnswer', 'referenceAnswer', 'answer', 'answerKey',
    'explanation', 'answerExplanation', 'rationale', 'feedback', 'optionFeedback', 'transferPrompt', 'transferCriteria', 'factCheck', 'keyCheck', 'distractorQuality', 'sourceEvidence', 'contentReview',
    'intentionallyWrongIndex', 'orderingPrinciple', 'wrongPairIndex', 'correctPartnerForWrong', 'correctOrder', 'correctSequence'];
  const GRADED_OPTION_FIELDS = ['isCorrect', 'correct', 'isAnswer', 'feedback', 'explanation', 'rationale'];
  // Sequence Sense items in their displayed order: canonical order is the key.
  // Mirrors QuizLiveAggregators.sequenceDisplayForm.
  function _deterministicSequenceFallbackOrder(question) {
    const items = question && Array.isArray(question.items) ? question.items : null;
    if (!items || items.length < 2) return null;
    const seedStr = String(question.id || question.question || items.map(v => String(v == null ? '' : v)).join('|'));
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const perm = items.map((_, idx) => idx);
    for (let i = perm.length - 1; i > 0; i--) {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      const j = h % (i + 1);
      const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
    }
    if (perm.every((val, idx) => val === idx)) {
      perm.push(perm.shift());
    }
    return perm;
  }
  function sequenceDisplayOrder(question) {
    const items = (question.type || question.itemType) === 'sequence-sense' && Array.isArray(question.items) ? question.items : null;
    if (!items || items.length < 2) return question;
    let order = question.presentedOrder;
    const valid = Array.isArray(order) && order.length === items.length && new Set(order).size === items.length
      && order.every(value => Number.isInteger(value) && value >= 0 && value < items.length);
    if (!valid) {
      if (question.itemsInDisplayOrder === true) return question;
      order = _deterministicSequenceFallbackOrder(question);
      if (!order) return question;
    }
    const out = { ...question, presentedOrder: order.map((_, index) => index), itemsInDisplayOrder: true };
    ['items', 'items_en', 'itemImageUrls', 'itemImageAltTexts', 'itemImagePrompts'].forEach(field => {
      if (Array.isArray(question[field]) && question[field].length === order.length) out[field] = order.map(index => question[field][index]);
    });
    return out;
  }
  // teacher-release copies are withheld too; a release made for this exact
  // version (feedbackReleaseKeys) rides along so learners get their feedback.
  function withholdGradedQuizKeys(resource, seen) {
    if (!resource || typeof resource !== 'object' || resource instanceof Date) return resource;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(resource)) return visited.get(resource);
    if (Array.isArray(resource)) {
      const arr = [];
      visited.set(resource, arr);
      for (let i = 0; i < resource.length; i++) arr.push(withholdGradedQuizKeys(resource[i], visited));
      return arr;
    }
    const isQuiz = typeof resource.type === 'string' && resource.type.trim().toLowerCase() === 'quiz';
    let rawData = isQuiz ? resource.data : null;
    if (isQuiz && typeof rawData === 'string') {
      try {
        const parsedQuiz = JSON.parse(rawData, _fsSafeJsonReviver);
        if (parsedQuiz && typeof parsedQuiz === 'object' && !Array.isArray(parsedQuiz)) rawData = parsedQuiz;
      } catch (_) {}
    }
    const data = isQuiz && rawData && typeof rawData === 'object' && !Array.isArray(rawData) ? rawData : null;
    if (!data) {
      let changed = false;
      const walked = {};
      visited.set(resource, walked);
      Object.entries(resource).forEach(([k, v]) => {
        if (_isUnsafeProtoKey(k)) return;
        const nextV = withholdGradedQuizKeys(v, visited);
        if (nextV !== v) changed = true;
        walked[k] = nextV;
      });
      return changed ? walked : resource;
    }
    const omit = (value, fields) => Object.fromEntries(Object.entries(value).filter(([key]) => !_isUnsafeProtoKey(key) && fields.indexOf(key) < 0));
    const settings = data.deliverySettings && typeof data.deliverySettings === 'object' ? data.deliverySettings : {};
    // Match QuizView. An unrecognized teacher setting must never include an answer key.
    const timing = typeof settings.feedbackTiming === 'string' ? settings.feedbackTiming.trim().toLowerCase() : '';
    if (!timing.startsWith('teacher')) {
      return Object.prototype.hasOwnProperty.call(data, 'feedbackReleaseKeys') ? { ...omit(resource, []), data: omit(data, ['feedbackReleaseKeys']) } : resource;
    }
    const release = data.feedbackReleaseKeys;
    // Only a release for the current version ships: an edit after release
    // must not send the old key to new learners. No signer -> withheld.
    const quality = _win.AlloModules && _win.AlloModules.QuizView && _win.AlloModules.QuizView.keyQuality;
    const released = timing === 'teacher-release' && release && typeof release === 'object' && typeof release.signature === 'string'
      && release.signature === settings.feedbackReleasedFor && Array.isArray(release.questions)
      && !!quality && typeof quality.feedbackSignature === 'function' && typeof quality.releaseKeyVersion === 'function'
      && (() => { try { return quality.feedbackSignature(data) === release.signature && quality.releaseKeyVersion(data) === release.keyVersion; } catch (_) { return false; } })();
    const questions = Array.isArray(data.questions) ? data.questions.map(question => {
      if (!question || typeof question !== 'object' || Array.isArray(question)) return question;
      const kept = omit(question, GRADED_KEY_FIELDS);
      ['options', 'answerOptions', 'evidenceOptions'].forEach(field => {
        if (Array.isArray(kept[field])) kept[field] = kept[field].map(option => option && typeof option === 'object' && !Array.isArray(option) ? omit(option, GRADED_OPTION_FIELDS) : option);
      });
      return sequenceDisplayOrder(kept);
    }) : data.questions;
    const safeRelease = released ? omit(release, []) : null;
    const out = { ...omit(resource, []), data: { ...omit(data, ['answerKey', 'distractorReview', 'feedbackReleaseKeys', 'contentReview']), ...(safeRelease ? { feedbackReleaseKeys: safeRelease } : {}), questions, answerKeysWithheld: true } };
    visited.set(resource, out);
    return out;
  }

  // Resources where the teacher enabled "Hide translations from students" ship
  // without companion *_en fields in student payloads so learners cannot inspect
  // them in DevTools or offline packs. Mirrors withholdHiddenTranslations in live_aac_source.jsx.
  const TRANSLATION_LOCK_RESOURCE_TYPES = ['quiz', 'sentence-frames', 'outline', 'timeline', 'faq'];
  function _stripCompanionTranslationFields(value, seen) {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(value)) return visited.get(value);
    if (Array.isArray(value)) {
      const arr = [];
      visited.set(value, arr);
      for (let i = 0; i < value.length; i++) arr.push(_stripCompanionTranslationFields(value[i], visited));
      return arr;
    }
    const out = {};
    visited.set(value, out);
    Object.entries(value).forEach(([k, v]) => {
      if (_isUnsafeProtoKey(k) || /_en$/.test(k) || ((k === 'translation' || k === 'trans') && typeof v === 'string')) return;
      out[k] = _stripCompanionTranslationFields(v, visited);
    });
    return out;
  }

  function withholdHiddenTranslations(resource, seen) {
    if (!resource || typeof resource !== 'object' || resource instanceof Date) return resource;
    const visited = (seen instanceof WeakMap) ? seen : new WeakMap();
    if (visited.has(resource)) return visited.get(resource);
    if (Array.isArray(resource)) {
      const arr = [];
      visited.set(resource, arr);
      for (let i = 0; i < resource.length; i++) arr.push(withholdHiddenTranslations(resource[i], visited));
      return arr;
    }
    const rType = typeof resource.type === 'string' ? resource.type.trim().toLowerCase() : '';
    if (TRANSLATION_LOCK_RESOURCE_TYPES.indexOf(rType) >= 0 && Object.prototype.hasOwnProperty.call(resource, 'data')) {
      let rawData = resource.data;
      const wasString = typeof rawData === 'string';
      if (wasString) {
        try {
          const parsed = JSON.parse(rawData, _fsSafeJsonReviver);
          if (parsed && typeof parsed === 'object') rawData = parsed;
        } catch (_) {}
      }
      const dataHidden = !Array.isArray(rawData) && rawData && typeof rawData === 'object' && rawData.deliverySettings && rawData.deliverySettings.hideTranslations === true;
      const cfgHidden = rType === 'faq' && ((resource.config && resource.config.deliverySettings && resource.config.deliverySettings.hideTranslations === true) || (resource.deliverySettings && resource.deliverySettings.hideTranslations === true));
      if (dataHidden || cfgHidden) {
        const strippedData = rawData && typeof rawData === 'object' ? _stripCompanionTranslationFields(rawData) : rawData;
        const safeResource = Object.fromEntries(Object.entries(resource).filter(([k]) => !_isUnsafeProtoKey(k)));
        const out = { ...safeResource, data: wasString && strippedData && typeof strippedData === 'object' ? JSON.stringify(strippedData) : strippedData };
        visited.set(resource, out);
        return out;
      }
      return resource;
    }
    let changed = false;
    const walked = {};
    visited.set(resource, walked);
    Object.entries(resource).forEach(([k, v]) => {
      if (_isUnsafeProtoKey(k)) return;
      const nextV = withholdHiddenTranslations(v, visited);
      if (nextV !== v) changed = true;
      walked[k] = nextV;
    });
    return changed ? walked : resource;
  }

  function prepareSessionResourcesForWrite(resources, options) {
    const maxBytes = _fsSafeMaxBytes(options && options.maxBytes, SESSION_RESOURCE_SYNC_MAX_BYTES);
    const source = (Array.isArray(resources) ? resources : []).filter(item => !isUnfilledBlankDraft(item) && !_isStudentArtifactForLiveSession(item)).map(item => withStudentWordHelpOnly(item)).map(item => withholdHiddenTranslations(withholdGradedQuizKeys(item)));
    const cleaned = stripUndefined(sanitizeHistoryForCloud(source).map(item => sanitizeStudentResearchResource(stripTeacherOnlyResourceFields(sanitizeSessionValue(stripMemoryAidTeacherWorkingData(item), 'resource')))));
    const kept = [];
    let droppedCount = 0;

    for (let i = cleaned.length - 1; i >= 0; i--) {
      const candidate = [cleaned[i]].concat(kept);
      if (estimateJsonBytes(candidate) <= maxBytes || kept.length === 0) {
        kept.unshift(cleaned[i]);
      } else {
        droppedCount += 1;
      }
    }

    while (kept.length > 1 && estimateJsonBytes(kept) > maxBytes) {
      kept.shift();
      droppedCount += 1;
    }

    if (kept.length === 1 && estimateJsonBytes(kept) > maxBytes) {
      kept[0] = compactSessionResource(kept[0]);
    }

    if (estimateJsonBytes(kept) > maxBytes) {
      droppedCount += kept.length;
      kept.length = 0;
    }

    const byteLength = estimateJsonBytes(kept);
    return {
      resources: kept,
      originalCount: source.length,
      keptCount: kept.length,
      droppedCount,
      byteLength,
      maxBytes,
      overLimit: byteLength > maxBytes,
    };
  }
  // Parse JSON-stringified `data` and `gameData` fields on history items
  // returning from cloud. Tolerates malformed input (filters non-object
  // items, swallows JSON parse errors). Uses the global warnLog (set up
  // earlier in monolith init) for the gameData parse-error path.
  function hydrateHistory(items) {
      if (!Array.isArray(items)) return [];
      return items.filter(item => item && typeof item === 'object').map(item => {
          let parsedData = item.data;
          // Keep failed explicit reading envelopes marked through refresh/reshare.
          // Only legacy, unmarked prose may use a snapshot to skip JSON decoding.
          let unresolvedReadingEnvelope = item.type === 'simplified' && item.dataEncoding === 'json-text/v1';
          if (unresolvedReadingEnvelope) {
              try {
                  const decoded = typeof parsedData === 'string' ? JSON.parse(parsedData, _fsSafeJsonReviver) : null;
                  if (typeof decoded === 'string') { parsedData = decoded; unresolvedReadingEnvelope = false; }
              } catch (_) { /* preserve the declared encoding for the received preview */ }
          } else if (typeof parsedData === 'string' && item.dataEncoding !== 'text/v1') {
              // A saved snapshot disambiguates even a quoted JSON passage.
              const exactSnapshot = validReadingSnapshot(item);
              if (!exactSnapshot || exactSnapshot.text !== parsedData) {
                  try {
                      const result = JSON.parse(parsedData, _fsSafeJsonReviver);
                      const serializedText = item.dataEncoding === 'json-text/v1';
                      if (serializedText) {
                          if (typeof result === 'string') parsedData = result;
                      } else if (item.type === 'simplified') {
                          // Legacy text was JSON-stringified once. Raw numbers,
                          // null, arrays and JSON-looking prose must stay strings.
                          if (typeof result === 'string') parsedData = result;
                      } else {
                          parsedData = result;
                      }
                  } catch (e) {
                  }
              }
          }
          let parsedGameData = item.gameData;
          let parsedGameDataOk = false;
          if (typeof parsedGameData === 'string') {
              try {
                  parsedGameData = JSON.parse(parsedGameData, _fsSafeJsonReviver);
                  parsedGameDataOk = true;
              } catch(e) {
                  if (typeof _win.warnLog === 'function') {
                      _win.warnLog('Caught error:', e?.message || e);
                  }
              }
          }
          const hydratedItem = {
              ...item,
              data: parsedData,
              gameData: parsedGameDataOk ? parsedGameData : item.gameData,
              ...(typeof parsedData === 'string' && !unresolvedReadingEnvelope ? { dataEncoding: 'text/v1' } : {})
          };
          const boundarySafeItem = normalizeReadingPreservation(normalizeReadingRoleMetadata(sanitizeMemoryAidResourceForBoundary(hydratedItem)));
          const instructionalText = normalizePersistedInstructionalText(boundarySafeItem);
          return instructionalText ? { ...boundarySafeItem, instructionalText } : boundarySafeItem;
      });
  }

  // Mirror to window.* so monolith's existing shim references can be
  // upgraded by _upgradeFirestoreSync().
  try {
    _win.stripUndefined = stripUndefined;
    _win.stripMemoryAidPracticeEvidence = stripMemoryAidPracticeEvidence;
    _win.sanitizeMemoryAidResourceForBoundary = sanitizeMemoryAidResourceForBoundary;
    _win.sanitizeHistoryForCloud = sanitizeHistoryForCloud;
    _win.hydrateHistory = hydrateHistory;
    _win.estimateJsonBytes = estimateJsonBytes;
    _win.stripHeavyArtwork = stripHeavyArtwork;
    _win.fitArtworkToBudget = fitArtworkToBudget;
    _win.stripReadingSupportPictures = stripReadingSupportPictures;
    _win.prepareSessionResourcesForWrite = prepareSessionResourcesForWrite;
    _win.stripTeacherOnlyResourceFields = stripTeacherOnlyResourceFields;
    _win.sanitizeStudentResearchResource = sanitizeStudentResearchResource;
    _win.withholdGradedQuizKeys = withholdGradedQuizKeys;
    _win.withholdHiddenTranslations = withholdHiddenTranslations;
    _win.normalizePersistedInstructionalText = normalizePersistedInstructionalText;
    _win.normalizeReadingPreservation = normalizeReadingPreservation;
    _win.normalizeReadingRoleMetadata = normalizeReadingRoleMetadata;
    // Exposed for the student-pack serializer (mailbox/QR channels): packs must
    // apply the SAME binary-null + string-trim pass the Firebase session path
    // gets, instead of narrowing items to a five-field allowlist.
    _win.sanitizeSessionValue = sanitizeSessionValue;

    // Trigger the monolith's swap-in of shim references.
    if (typeof _win._upgradeFirestoreSync === 'function') {
      _win._upgradeFirestoreSync();
    }

    if (!_win.AlloModules || typeof _win.AlloModules !== 'object') _win.AlloModules = {};
    _win.AlloModules.FirestoreSync = true;
    if (typeof console !== 'undefined' && console && typeof console.log === 'function') {
      console.log('[CDN] FirestoreSync loaded');
    }
  } catch (_) {}
})();

// Word clip lookup, shard caching and WAV conversion. One client per host.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.WordAudioShardClient) return;
  window.AlloModules.WordAudioShardClient = function createWordAudioShardClient({
    bankUrls: _AUDIO_BANK_URLS, normalize: _normalizeShardWord, audioUri: _WORD_SHARD_AUDIO_URI_RE, canPlayWebm
  }) {
    const FORMAT = 'alloflow-word-audio-index/1';
    const FILE_RE = /^[a-z0-9_][a-z0-9_-]*\.json$/;
    const hasOwn = Object.prototype.hasOwnProperty;
    const ensureSlash = (u) => typeof u === 'string' && u.trim() ? (u.trim().endsWith('/') ? u.trim() : u.trim() + '/') : '';
    const isPlainObj = (v) => !!(v && typeof v === 'object' && !Array.isArray(v));
    const abortErr = (msg) => { const e = new Error(msg || 'The operation was aborted.'); e.name = 'AbortError'; return e; };
    const raceSig = (p, sig) => {
        if (!sig) return p;
        if (sig.aborted) return Promise.reject(abortErr());
        return new Promise((resolve, reject) => {
            let done = false;
            const cleanup = () => { if (typeof sig.removeEventListener === 'function') sig.removeEventListener('abort', onAbort); };
            const onAbort = () => { if (done) return; done = true; cleanup(); reject(abortErr()); };
            if (typeof sig.addEventListener === 'function') sig.addEventListener('abort', onAbort, { once: true });
            Promise.resolve(p).then(
                (v) => { if (!done) { done = true; cleanup(); resolve(v); } },
                (err) => { if (!done) { done = true; cleanup(); reject(err); } }
            );
        });
    };
    const makeLru = (max, onEvict) => {
        const m = new Map();
        return {
            get(k) { if (!m.has(k)) return undefined; const v = m.get(k); m.delete(k); m.set(k, v); return v; },
            set(k, v) {
                if (m.has(k)) { const prev = m.get(k); m.delete(k); if (onEvict && prev !== v) { try { onEvict(k, prev); } catch (_) {} } }
                else if (m.size >= max) { const ok = m.keys().next().value; const ov = m.get(ok); m.delete(ok); if (onEvict) { try { onEvict(ok, ov); } catch (_) {} } }
                m.set(k, v);
                return v;
            }
        };
    };
    const resolveBases = (opts = {}) => {
        const out = [];
        const seen = Object.create(null);
        const push = (raw) => { const s = ensureSlash(raw); if (s && !seen[s]) { seen[s] = true; out.push(s); } };
        if (typeof opts.baseUrls === 'string') { push(opts.baseUrls); if (out.length) return out; }
        else if (Array.isArray(opts.baseUrls) && opts.baseUrls.length) { opts.baseUrls.forEach(push); if (out.length) return out; }
        const loc = typeof window !== 'undefined' ? window.location : null;
        const href = String(loc?.href || '');
        const host = String(loc?.hostname || '');
        const isCanvas = /^(?:blob:|about:)/i.test(href) || host === 'null' || /(?:^|\.)(?:googleusercontent\.com|gstatic\.com|gemini\.google\.com)$/i.test(host);
        if (!isCanvas && !opts.cdnOnly) { if (opts.relativeBase) push(opts.relativeBase); else { push('word_audio_shards/'); push('../word_audio_shards/'); } }
        const localOffline = !!(typeof window !== 'undefined' && (
            (window.__ALLO_LOCAL_BOX && opts.offlineOnly)
            || window.__alloOfflineOnly === true
            || window.__alloQrStudentMode === true
            || window._alloQrBlocked === true
        ));
        if (!localOffline) {
            const ov = ensureSlash(typeof window !== 'undefined' ? window._ALLOFLOW_CDN_BASE : '');
            if (ov) push(/\/word_audio_shards\/$/i.test(ov) ? ov : ov + 'word_audio_shards/');
            push('https://alloflow-cdn.pages.dev/word_audio_shards/');
            if (typeof _AUDIO_BANK_URLS !== 'undefined' && Array.isArray(_AUDIO_BANK_URLS)) {
                _AUDIO_BANK_URLS.forEach((u) => push(String(u || '').replace(/audio_bank\.json$/, 'word_audio_shards/')));
            }
        }
        return out;
    };
    let indexData = null, inFlightIndex = null, lastIndexFailAt = 0, resolvedBase = '';
    const inFlightShards = new Map();
    const shardCache = makeLru(32);
    const wavCache = makeLru(256);
    const inFlightWav = new Map();
    const blobCache = makeLru(128, (_, u) => { try { if (typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(u); } catch (_) {} });
    const getFetch = (opts) => opts?.fetch || (typeof window !== 'undefined' && window.fetch) || (typeof fetch === 'function' ? fetch : null);
    const safeJsonParse = (raw) => JSON.parse(String(raw || '').replace(/^\uFEFF/, ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    const fetchJson = async (rel, bases, opts, valid, sig) => {
        const f = getFetch(opts);
        if (typeof f !== 'function') throw new Error('fetch unavailable');
        const timeoutMs = (opts && typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0) ? opts.timeoutMs : 15000;
        let lastErr = null;
        for (const base of bases) {
            if (sig?.aborted) throw abortErr();
            const url = base + rel;
            let ctrl = null, timer = null, onExtAbort = null;
            const hasAbort = typeof AbortController === 'function';
            if (hasAbort) {
                ctrl = new AbortController();
                if (sig) {
                    onExtAbort = () => { try { ctrl.abort(); } catch (_) {} };
                    if (typeof sig.addEventListener === 'function') sig.addEventListener('abort', onExtAbort, { once: true });
                }
                timer = setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, timeoutMs);
            }
            const effSig = ctrl ? ctrl.signal : sig;
            try {
                const fetchInit = { credentials: 'omit', referrerPolicy: 'no-referrer' };
                if (effSig) fetchInit.signal = effSig;
                const res = await raceSig(f(url, fetchInit), effSig);
                if (!res || !res.ok) { lastErr = new Error('HTTP ' + (res ? res.status : 'error')); continue; }
                const parsed = typeof res.text === 'function' ? safeJsonParse(await raceSig(res.text(), effSig)) : await raceSig(res.json(), effSig);
                if (valid && !valid(parsed)) { lastErr = new Error('Invalid schema'); continue; }
                return { data: parsed, base };
            } catch (err) {
                if (sig?.aborted) throw abortErr();
                if (err?.name === 'AbortError' && !timer) throw err;
                lastErr = err;
            } finally {
                if (timer) clearTimeout(timer);
                if (sig && onExtAbort && typeof sig.removeEventListener === 'function') sig.removeEventListener('abort', onExtAbort);
            }
        }
        throw lastErr || new Error('Fetch failed');
    };
    const isValidIndex = (d) => isPlainObj(d) && d.format === FORMAT && isPlainObj(d.words) && isPlainObj(d.shards);
    const loadIndex = (options = {}) => {
        const sig = options.signal;
        if (sig?.aborted) return Promise.reject(abortErr());
        const force = !!options.force, retry = !!(options.retry || force);
        if (indexData && !force) return Promise.resolve(indexData);
        if (!retry && lastIndexFailAt && (Date.now() - lastIndexFailAt) < 10000 && !inFlightIndex) return Promise.resolve(null);
        if (inFlightIndex && !force) return raceSig(inFlightIndex, sig);
        const bases = resolveBases(options);
        const p = (async () => {
            try {
                const r = await fetchJson('index.json', bases, options, isValidIndex, sig);
                indexData = r.data; resolvedBase = r.base; lastIndexFailAt = 0; return indexData;
            } catch (err) {
                if (err?.name === 'AbortError') throw err;
                lastIndexFailAt = Date.now(); return null;
            } finally {
                if (inFlightIndex === p) inFlightIndex = null;
            }
        })();
        inFlightIndex = p;
        return raceSig(p, sig);
    };
    const shardFileFor = (norm) => {
        if (!indexData || !norm || !hasOwn.call(indexData.words, norm)) return '';
        const sid = indexData.words[norm];
        if (typeof sid !== 'string' || !hasOwn.call(indexData.shards, sid)) return '';
        const file = indexData.shards[sid]?.file || '';
        return FILE_RE.test(file) ? file : '';
    };
    const loadShard = async (file, opts = {}) => {
        const sig = opts.signal;
        if (sig?.aborted) throw abortErr();
        if (!FILE_RE.test(file)) return null;
        const hit = shardCache.get(file);
        if (hit) return { data: hit, fetched: false };
        if (inFlightShards.has(file)) return { data: await raceSig(inFlightShards.get(file), sig), fetched: false };
        let bases = resolveBases(opts);
        if (resolvedBase && bases.indexOf(resolvedBase) > 0) bases = [resolvedBase, ...bases.filter((b) => b !== resolvedBase)];
        const p = (async () => {
            try {
                const r = await fetchJson(file, bases, opts, isPlainObj, sig);
                shardCache.set(file, r.data);
                return r.data;
            } catch (err) {
                if (err?.name === 'AbortError') throw err;
                return null;
            } finally {
                if (inFlightShards.get(file) === p) inFlightShards.delete(file);
            }
        })();
        inFlightShards.set(file, p);
        return { data: await raceSig(p, sig), fetched: true };
    };
    const decodeAudio = (buf, opts) => {
        if (typeof opts?.decodeAudioData === 'function') return opts.decodeAudioData(buf);
        const Off = (typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext)) || (typeof OfflineAudioContext === 'function' ? OfflineAudioContext : null);
        if (typeof Off === 'function') return new Off(1, 1, 24000).decodeAudioData(buf);
        const Ctx = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || (typeof AudioContext === 'function' ? AudioContext : null);
        if (typeof Ctx === 'function') {
            const ctx = new Ctx();
            return Promise.resolve(ctx.decodeAudioData(buf)).finally(() => { try { Promise.resolve(ctx.close?.()).catch(() => {}); } catch (_) {} });
        }
        return null;
    };
    const encodeWavUri = (audioBuf) => {
        const sr = Math.max(8000, Math.round(audioBuf.sampleRate || 24000));
        const chs = Math.max(1, audioBuf.numberOfChannels || 1);
        const len = audioBuf.length || 0;
        const dataBytes = len * 2;
        const buf = new ArrayBuffer(44 + dataBytes);
        const v = new DataView(buf);
        const wr = (off, str) => { for (let i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i) & 0xff); };
        wr(0, 'RIFF'); v.setUint32(4, 36 + dataBytes, true); wr(8, 'WAVE'); wr(12, 'fmt ');
        v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
        wr(36, 'data'); v.setUint32(40, dataBytes, true);
        const arrs = [];
        for (let c = 0; c < chs; c++) arrs.push(audioBuf.getChannelData(c));
        let pos = 44;
        for (let i = 0; i < len; i++) {
            let sum = 0;
            for (let c = 0; c < chs; c++) sum += arrs[c][i] || 0;
            const s = Math.max(-1, Math.min(1, sum / chs));
            v.setInt16(pos, s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), true);
            pos += 2;
        }
        const bytes = new Uint8Array(buf);
        if (typeof Buffer === 'function' && typeof btoa !== 'function') return 'data:audio/wav;base64,' + Buffer.from(bytes).toString('base64');
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x4000) bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + 0x4000, bytes.length)));
        return 'data:audio/wav;base64,' + btoa(bin);
    };
    const toWavUri = async (norm, rawUri, opts) => {
        const hit = wavCache.get(norm);
        if (hit) return hit;
        const m = _WORD_SHARD_AUDIO_URI_RE.exec(rawUri);
        if (!m) return null;
        if (/^audio\/(?:x-)?wav/i.test(m[1])) { wavCache.set(norm, rawUri); return rawUri; }
        const cleaned = m[2].replace(/\s+/g, '');
        const bytes = typeof atob === 'function' ? Uint8Array.from(atob(cleaned), (c) => c.charCodeAt(0)) : new Uint8Array(Buffer.from(cleaned, 'base64'));
        const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        const dec = decodeAudio(ab, opts);
        if (!dec) { if (opts.ensureWav) throw new Error('Audio decoder unavailable'); return rawUri; }
        const audioBuf = await raceSig(Promise.resolve(dec), opts.signal);
        if (opts.signal?.aborted) throw abortErr();
        const wav = encodeWavUri(audioBuf);
        wavCache.set(norm, wav);
        return wav;
    };
    const toBlob = (key, uri) => {
        const hit = blobCache.get(key);
        if (hit) return hit;
        const m = _WORD_SHARD_AUDIO_URI_RE.exec(uri);
        if (!m || typeof Blob !== 'function' || typeof URL === 'undefined' || !URL.createObjectURL) return null;
        const cleaned = m[2].replace(/\s+/g, '');
        const bytes = typeof atob === 'function' ? Uint8Array.from(atob(cleaned), (c) => c.charCodeAt(0)) : new Uint8Array(Buffer.from(cleaned, 'base64'));
        const url = URL.createObjectURL(new Blob([bytes], { type: m[1].toLowerCase() }));
        blobCache.set(key, url);
        return url;
    };
    const getWordClip = async (word, options = {}) => {
        const sig = options.signal;
        if (sig?.aborted) throw abortErr();
        const norm = _normalizeShardWord(word, options);
        if (!norm) return null;
        if (!(await loadIndex(options))) return null;
        if (sig?.aborted) throw abortErr();
        const file = shardFileFor(norm);
        if (!file) return null;
        const loaded = await loadShard(file, options);
        if (sig?.aborted) throw abortErr();
        const shard = loaded?.data;
        if (!shard || !hasOwn.call(shard, norm)) return null;
        const raw = shard[norm];
        if (typeof raw !== 'string' || !_WORD_SHARD_AUDIO_URI_RE.test(raw)) return null;
        const wantWav = !!(options.ensureWav || (options.autoWavForSafari !== false && !canPlayWebm(options)));
        const out = wantWav ? await toWavUri(norm, raw, options) : raw;
        if (!out) return null;
        if (sig?.aborted) throw abortErr();
        return options.asBlobUrl ? toBlob((/^data:audio\/wav/i.test(out) ? 'wav:' : 'raw:') + norm, out) : out;
    };
    const prefetchWords = async (words, options = {}) => {
        const sig = options.signal;
        if (sig?.aborted) throw abortErr();
        const list = words ? Array.from(words) : [];
        if (!(await loadIndex(options))) return { loaded: 0, missing: list.length, shardsFetched: 0, totalShardsNeeded: 0, ok: false };
        const byShard = new Map();
        let missing = 0;
        for (const w of list) {
            const norm = _normalizeShardWord(w, options);
            const file = norm ? shardFileFor(norm) : '';
            if (!file) { missing += 1; continue; }
            if (!byShard.has(file)) byShard.set(file, []);
            byShard.get(file).push(norm);
        }
        const files = Array.from(byShard.keys());
        let cursor = 0, loadedCount = 0, shardsFetched = 0;
        const concurrency = typeof options.concurrency === 'number' && options.concurrency >= 1 ? Math.min(12, Math.floor(options.concurrency)) : 4;
        const worker = async () => {
            while (cursor < files.length) {
                if (sig?.aborted) throw abortErr();
                const file = files[cursor++];
                const res = await loadShard(file, options);
                const shard = res?.data;
                if (res?.fetched && shard) shardsFetched += 1;
                for (const norm of byShard.get(file)) {
                    if (shard && hasOwn.call(shard, norm) && typeof shard[norm] === 'string' && _WORD_SHARD_AUDIO_URI_RE.test(shard[norm])) loadedCount += 1;
                    else missing += 1;
                }
            }
        };
        await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, worker));
        return { loaded: loadedCount, missing, shardsFetched, totalShardsNeeded: files.length, ok: true };
    };
    const ensurePlayableUri = async (rawUri, opts = {}) => {
        if (typeof rawUri !== 'string' || !rawUri) return rawUri || null;
        if (!/^data:audio\/webm/i.test(rawUri)) return rawUri;
        const needWav = !!(opts.forceWav || opts.ensureWav || !canPlayWebm(opts));
        if (!needWav) return rawUri;
        const cacheKey = 'uri:' + rawUri.length + ':' + rawUri.slice(24, 64) + ':' + rawUri.slice(-24);
        const hit = wavCache.get(cacheKey);
        if (hit) return hit;
        if (inFlightWav.has(cacheKey)) return inFlightWav.get(cacheKey);
        const p = (async () => {
            try {
                const wav = await toWavUri(cacheKey, rawUri, opts);
                return wav || rawUri;
            } catch (_) {
                return rawUri;
            } finally {
                if (inFlightWav.get(cacheKey) === p) inFlightWav.delete(cacheKey);
            }
        })();
        inFlightWav.set(cacheKey, p);
        return p;
    };
    return {
        loadIndex,
        hasWordSync: (w, o) => indexData ? shardFileFor(_normalizeShardWord(w, o)) !== '' : null,
        getWordClip,
        prefetchWords,
        canPlayWebm,
        ensurePlayableUri,
    };
  };
})();

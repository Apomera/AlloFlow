// tts_source.jsx — Text-to-Speech orchestration for AlloFlow
// Extracted from AlloFlowANTI.txt on 2026-04-24.
//
// Three functions: fetchTTSBytes (Gemini TTS API call), callTTS (main orchestrator
// with Gemini → Kokoro/Piper fallback cascade), callTTSDirect (bot-queue variant).
//
// Module-level state (queue, botQueue, urlCache, rateLimitedUntil) is passed in as
// a shared mutable `state` object so:
//  1. The factory can mutate it across calls (queue.then chain, rate-limit updates)
//  2. window.__clearAlloTtsCacheForWord (set up in monolith) can still touch the same
//     urlCache Map — preserves Word Sounds "regenerate this word" behavior.
//
// React state (leveledTextLanguage, currentUiLanguage, _aiUserConfig, ai) is accessed
// via getter callbacks so the factory always reads fresh values without re-binding.
const createTTS = (deps) => {
    const {
        state,              // { queue, botQueue, urlCache, rateLimitedUntil }
        apiKey, getApiKey, GEMINI_MODELS, AVAILABLE_VOICES, _isCanvasEnv,
        languageToTTSCode, isGlobalMuted,
        warnLog, debugLog,
        // Dynamic getters for React-state-dependent values
        getLeveledTextLanguage, getCurrentUiLanguage, getAiUserConfig, getAi,
        getSelectedVoice, getAvailableVoices,
        // React callback
        setShowKokoroOfferModal,
    } = deps;
    const _secretsLockedOrFenced = () => {
        try {
            if (typeof window === 'undefined') return false;
            if (window.__alloAiSecretsLocked === true) return true;
            if (typeof window.__alloPastedAiKeyFenceActive === 'function' && window.__alloPastedAiKeyFenceActive() === true) return true;
            return false;
        } catch (_) {
            return true;
        }
    };
    const _getApiKey = () => {
        if (_secretsLockedOrFenced()) return '';
        try {
            const live = typeof getApiKey === 'function' ? getApiKey() : apiKey;
            return typeof live === 'string' ? live : (live ? String(live) : '');
        } catch (_) {
            return '';
        }
    };
    const _validateTtsModelId = (model) => {
        const id = String(model == null ? '' : model).replace(/^models\//, '').trim();
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/.test(id) || id === '.' || id === '..') {
            const error = new Error('Invalid TTS model identifier.');
            error.code = 'allo/invalid-model';
            error.isFatal = true;
            throw error;
        }
        return id;
    };
    // A retired Gemini TTS model answers 404. Its successor is tried once per session.
    const TTS_MODEL_SUCCESSORS = { 'gemini-2.5-flash-preview-tts': 'gemini-3.8-flash-tts' };
    const _liveTtsModel = (model) => {
        const id = String(model == null ? '' : model).replace(/^models\//, '').trim();
        const swap = state.ttsModelSwap;
        return (swap && swap.from === id && swap.to) || model;
    };
    // True when a 404 on this model should be retried on its successor.
    const _swapRetiredTtsModel = (failed) => {
        const swap = state.ttsModelSwap;
        if (swap && swap.to === failed) {
            state.ttsModelSwap = { from: swap.from, to: '' };
            console.warn('[TTS] ' + failed + ' also answered 404. Back to ' + swap.from + '.');
            return false;
        }
        if (swap || !Object.prototype.hasOwnProperty.call(TTS_MODEL_SUCCESSORS, failed)) return false;
        state.ttsModelSwap = { from: failed, to: TTS_MODEL_SUCCESSORS[failed] };
        console.warn('[TTS] ' + failed + ' answered 404. Using ' + state.ttsModelSwap.to + ' for this session.');
        return true;
    };

    // The managed AI v1 contract permits reviewed text inference only. These
    // legacy speech routes bypass AIProvider, so enforce its media denial at
    // the actual transport too, including after a queued request resumes.
    // Match the existing policy's absent/null behavior; never use a browser
    // preference as district approval. Local/device speech remains available.
    // Student AI off (owner decision 2026-11-04): learners get no cloud voice.
    // Prepared clips play first in each surface. An on-device engine (Kokoro,
    // Piper) already on this device may still read. A separate foreground
    // Listen action can ask for a local Heart Fast download. Otherwise
    // callers receive the existing "no URL" result and read aloud with the
    // device voice (speechSynthesis). Teachers never carry this flag.
    const _studentCloudTtsOff = () => {
        try { return typeof window !== 'undefined' && window.__alloStudentAiDisabled === true; } catch (_) { return true; }
    };
    const _assertTtsNotOffOrMuted = () => {
        try {
            if (typeof isGlobalMuted === 'function' && isGlobalMuted()) {
                const mutedError = new Error('Audio is muted.');
                mutedError.code = 'TTS_DISABLED';
                throw mutedError;
            }
            if (typeof window !== 'undefined' && ((typeof window.__alloIsTtsOff === 'function' && window.__alloIsTtsOff()) || (typeof window.__alloIsTtsDisabled === 'function' && window.__alloIsTtsDisabled()))) {
                const offError = new Error('Text-to-speech is turned off.');
                offError.code = 'TTS_DISABLED';
                throw offError;
            }
            const cfg = typeof getAiUserConfig === 'function' ? getAiUserConfig() : null;
            if (cfg && cfg.ttsProvider === 'off') {
                const offError = new Error('Text-to-speech is turned off.');
                offError.code = 'TTS_DISABLED';
                throw offError;
            }
        } catch (err) {
            if (err && err.code === 'TTS_DISABLED') throw err;
        }
    };
    const _studentDeviceVoiceRoute = (fn, voiceName, text) => {
        _ttsTrace(fn + ':student-device-voice', { chars: String(text || '').length });
        try { window.__ttsLastRoute = { at: Date.now(), fn: fn, voice: String(voiceName || ''), route: 'student-device-voice', detail: 'studentAiDisabled' }; } catch (_) {}
        return null;
    };
    const _assertCloudTtsAllowed = () => {
        if (_studentCloudTtsOff()) {
            const studentError = new Error('Student AI is off. Read aloud with the device voice.');
            studentError.code = 'BROWSER_TTS_REQUIRED';
            studentError.useBrowserTts = true;
            studentError.studentAiOff = true;
            throw studentError;
        }
        if (typeof window !== 'undefined') {
            if (window.__alloOfflineOnly === true) {
                const offlineError = new Error('Offline mode is active. Use a local or device voice.');
                offlineError.code = 'BROWSER_TTS_REQUIRED';
                offlineError.useBrowserTts = true;
                offlineError.offlineOnly = true;
                throw offlineError;
            }
            const qr = window.__alloQrStudentMode;
            const qrBlocked = window._alloQrBlocked === true || qr === true || (qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok'));
            if (qrBlocked) {
                const qrError = new Error('Cloud speech is unavailable in Student QR mode. Use a local or device voice.');
                qrError.code = 'BROWSER_TTS_REQUIRED';
                qrError.useBrowserTts = true;
                qrError.qrBlocked = true;
                throw qrError;
            }
            if (window.__alloAiSecretsLocked === true) {
                const lockedError = new Error('Cloud speech is unavailable while AI keys are locked. Use a local or device voice.');
                lockedError.code = 'BROWSER_TTS_REQUIRED';
                lockedError.useBrowserTts = true;
                lockedError.secretsLocked = true;
                throw lockedError;
            }
        }
        if (typeof window === 'undefined' || window.ALLOFLOW_MANAGED_AI_POLICY == null) return;
        const error = new Error('Cloud speech is not approved by the managed AI deployment. Use a local or device voice.');
        error.code = 'managed-ai-blocked';
        throw error;
    };
    const _isManagedTtsBlocked = error => error?.code === 'managed-ai-blocked';
    const _ttsDiagnosticCode = error => _isManagedTtsBlocked(error) ? 'managed-ai-blocked'
        : error?.name === 'AbortError' ? 'aborted' : error?.code === 'tts-http-error' ? 'tts-http-error' : 'speech-request-failed';

    const DEFAULT_GEMINI_VOICE = 'Kore';
    const _voiceId = (value) => {
        if (typeof value === 'string') return value.trim();
        if (value && typeof value === 'object' && typeof value.voice === 'string') return value.voice.trim();
        return '';
    };
    const _liveGeminiVoices = () => {
        let voices = null;
        try { if (typeof getAvailableVoices === 'function') voices = getAvailableVoices(); } catch (_) {}
        try {
            if (!Array.isArray(voices) || voices.length === 0) {
                const config = window.AlloModules && window.AlloModules.VoiceConfig;
                if (config && Array.isArray(config.AVAILABLE_VOICES)) voices = config.AVAILABLE_VOICES;
            }
        } catch (_) {}
        if ((!Array.isArray(voices) || voices.length === 0) && Array.isArray(AVAILABLE_VOICES)) voices = AVAILABLE_VOICES;
        return (Array.isArray(voices) ? voices : []).map((voice) => {
            if (typeof voice === 'string') return voice.trim();
            return voice && typeof voice.id === 'string' ? voice.id.trim() : '';
        }).filter(Boolean);
    };
    const _liveSelectedVoice = () => {
        let selected = '';
        try { if (typeof getSelectedVoice === 'function') selected = _voiceId(getSelectedVoice()); } catch (_) {}
        try { if (!selected && typeof window !== 'undefined') selected = _voiceId(window.__alloSelectedVoice); } catch (_) {}
        return selected || DEFAULT_GEMINI_VOICE;
    };
    const _resolveRequestedVoice = (voiceName) => _voiceId(voiceName) || _liveSelectedVoice();
    const _resolveGeminiVoice = (voiceName) => {
        const requested = _voiceId(voiceName);
        const selected = _liveSelectedVoice();
        const voices = _liveGeminiVoices();
        // VoiceConfig is asynchronous. While its catalog is still empty,
        // preserve the caller's explicit/selected name instead of declaring
        // every valid Gemini voice invalid and silently substituting Puck.
        if (voices.length === 0) return requested || selected || DEFAULT_GEMINI_VOICE;
        const canonical = (candidate) => voices.find((voice) => voice.toLowerCase() === String(candidate || '').toLowerCase());
        return canonical(requested) || canonical(selected) || canonical(DEFAULT_GEMINI_VOICE) || DEFAULT_GEMINI_VOICE;
    };
    // Cloud voices need the full pronunciation profile, while local Piper
    // routing needs only the base language. Keep those identities separate so
    // French (France) and French (Canada) never share generated audio, without
    // handing a human dialect label to languageToTTSCode.
    const _normalizeTtsSpeechProfile = (languageValue, localeValue, dialectValue) => {
        const supplied = languageValue && typeof languageValue === 'object' ? languageValue : null;
        const clean = (value, maxLength) => String(value == null ? '' : value)
            .trim().replace(/\s+/g, ' ').slice(0, maxLength);
        let baseLanguage = clean(supplied ? supplied.baseLanguage : languageValue, 80) || 'English';
        let inferredDialect = '';
        const parenthetical = baseLanguage.match(/^(.+?)\s*\(([^()]*)\)\s*$/);
        if (parenthetical) {
            baseLanguage = clean(parenthetical[1], 80) || 'English';
            inferredDialect = clean(parenthetical[2], 80);
        }
        let locale = clean(localeValue || (supplied && supplied.locale), 40).replace(/_/g, '-');
        if (locale) {
            try {
                if (typeof Intl !== 'undefined' && typeof Intl.getCanonicalLocales === 'function') {
                    locale = Intl.getCanonicalLocales(locale)[0] || '';
                }
            } catch (_) {
                locale = '';
            }
            if (locale && !/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(locale)) locale = '';
            if (locale && !(typeof Intl !== 'undefined' && typeof Intl.getCanonicalLocales === 'function')) {
                locale = locale.split('-').map((part, index) => {
                    if (index === 0) return part.toLowerCase();
                    if (/^[A-Za-z]{2}$/.test(part)) return part.toUpperCase();
                    if (/^[A-Za-z]{4}$/.test(part)) return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
                    return part;
                }).join('-');
            }
        }
        const dialect = clean(dialectValue || (supplied && supplied.dialect) || inferredDialect, 80);
        const cacheIdentity = (!locale && !dialect)
            ? baseLanguage
            : [baseLanguage.toLocaleLowerCase(), locale.toLowerCase(), dialect.toLocaleLowerCase()].join('\u241f');
        return { baseLanguage, locale, dialect, cacheIdentity };
    };
    const _cloudTtsPrompt = (textValue, speechProfile) => {
        const profile = _normalizeTtsSpeechProfile(speechProfile);
        const isPlainEnglish = /^english$/i.test(profile.baseLanguage) && !profile.locale && !profile.dialect;
        if (isPlainEnglish) return textValue;
        const qualifiers = [];
        if (profile.locale) qualifiers.push('locale ' + profile.locale);
        if (profile.dialect) qualifiers.push('the ' + profile.dialect + ' dialect or regional variety');
        const qualifierText = qualifiers.length ? ' using ' + qualifiers.join(' and ') : '';
        return 'Pronounce the following ' + profile.baseLanguage + ' text' + qualifierText
            + ' with native ' + profile.baseLanguage + ' phonology: ' + textValue;
    };

    // Effective cloud-TTS key. Two ways a "key" can be a lie (both field-hit
    // 2026-07-06 on desktop): the bundler's old 'desktop-user-provided'
    // sentinel (truthy placeholder nothing recognized), and a real-looking key
    // Google rejects (__ttsGeminiAuthFailed latches on the first key-invalid
    // 400). Either way the cloud leg is unusable and keyless routing — local
    // Kokoro reroute + skip-doomed-calls — must engage.
    const _cloudKeyUsable = () => {
        const liveKey = _getApiKey();
        if (!liveKey || liveKey === 'desktop-user-provided') return false;
        if (typeof window !== 'undefined' && window.__ttsGeminiAuthFailed) return false;
        return true;
    };

    // The auth latch must be able to RECOVER: a Canvas-injected token can be
    // rejected mid-session and then rotate back to valid. Any successful
    // Gemini fetch proves the key works again, so clear the latch (and the
    // Canvas probe cooldown) the moment real bytes come back.
    const _noteGeminiSuccess = () => {
        // Real bytes came back, so the earlier deadline was a blip, not a slow
        // path. Clear the strike so the NEXT slow response gets its retry too
        // instead of inheriting a strike from ten minutes ago.
        ttsTimeoutStrikes = 0;
        if (state.timeoutRetryAt) {
            state.timeoutRetryAt = 0;
            _ttsTrace('calltts:timeout-recovered', null);
        }
        if (typeof window !== 'undefined' && window.__ttsGeminiAuthFailed) {
            window.__ttsGeminiAuthFailed = false;
            state.authRetryAt = 0;
            _ttsTrace('calltts:auth-recovered', null);
        }
    };

    // pcmToWav is inlined here (not injected) because it's a pure conversion
    // utility with no external deps. Keeps the module self-contained and avoids
    // a TDZ trap from the monolith's pcmToWav being component-scoped.
    const pcmToWav = (pcmData, sampleRate = 24000) => {
        const headerLength = 44;
        const dataLength = pcmData.length;
        const buffer = new ArrayBuffer(headerLength + dataLength);
        const view = new DataView(buffer);
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, dataLength, true);
        const pcmBytes = new Uint8Array(pcmData);
        const wavBytes = new Uint8Array(buffer, 44);
        wavBytes.set(pcmBytes);
        return buffer;
    };

    // ── urlCache ownership + bounded eviction (2026-07-17) ────────────────
    // The cache OWNS its blob URLs: playback must never revoke a URL that is
    // still cached (playSequence used to releaseBlob() after each segment
    // while the cache retained the string — every replay then got a dead
    // blob: URL and burned 1s+2s+4s retries). Ownership contract:
    //  • all cache writes go through _cacheSet (Map insertion order = LRU);
    //  • eviction is the ONLY place a cache-owned URL is revoked;
    //  • hosts ask window.__alloTtsCacheOwnsUrl(url) before revoking any
    //    blob URL that may have come from callTTS.
    const URL_CACHE_MAX_ENTRIES = 150;
    const _cacheSet = (key, url) => {
        if (state.urlCache.has(key)) {
            const replacedUrl = state.urlCache.get(key);
            state.urlCache.delete(key);
            try {
                if (replacedUrl && replacedUrl !== url && String(replacedUrl).indexOf('blob:') === 0) URL.revokeObjectURL(replacedUrl);
            } catch (_) {}
        }
        state.urlCache.set(key, url);
        while (state.urlCache.size > URL_CACHE_MAX_ENTRIES) {
            const oldestKey = state.urlCache.keys().next().value;
            const oldestUrl = state.urlCache.get(oldestKey);
            state.urlCache.delete(oldestKey);
            try {
                if (oldestUrl && String(oldestUrl).indexOf('blob:') === 0) URL.revokeObjectURL(oldestUrl);
            } catch (_) {}
        }
    };
    const _externalTtsOwners = () => {
        const owners = [];
        try { const ai = getAi && getAi(); if (ai) owners.push(ai); } catch (_) {}
        try { if (window._kokoroFastTTS) owners.push(window._kokoroFastTTS); } catch (_) {}
        try { if (window._kokoroTTS) owners.push(window._kokoroTTS); } catch (_) {}
        try { if (window._piperTTS) owners.push(window._piperTTS); } catch (_) {}
        return owners;
    };
    try {
        window.__alloIsTtsOff = () => {
            try {
                const cfg = typeof getAiUserConfig === 'function' ? getAiUserConfig() : null;
                return !!(cfg && cfg.ttsProvider === 'off');
            } catch (_) {
                return false;
            }
        };
        window.__alloTtsCacheOwnsUrl = (url) => {
            if (!url) return false;
            for (const cached of state.urlCache.values()) { if (cached === url) return true; }
            return _externalTtsOwners().some((owner) => {
                try { return typeof owner.ownsUrl === 'function' && owner.ownsUrl(url); } catch (_) { return false; }
            });
        };
        window.__alloInvalidateTtsUrl = (url) => {
            if (!url) return false;
            let invalidated = false;
            for (const [key, cached] of Array.from(state.urlCache.entries())) {
                if (cached === url) { state.urlCache.delete(key); invalidated = true; }
            }
            for (const owner of _externalTtsOwners()) {
                try {
                    if (typeof owner.invalidateUrl === 'function' && owner.invalidateUrl(url)) invalidated = true;
                } catch (_) {}
            }
            try { if (String(url).indexOf('blob:') === 0) URL.revokeObjectURL(url); } catch (_) {}
            return invalidated;
        };
    } catch (_) {}

    // ── TTS diagnostics trace (2026-07-19) ────────────────────────────────
    // Bounded ring buffer of routing/latency events at window.__alloTtsTrace.
    // The karaoke overlay's "Copy diagnostics" button snapshots it, so a
    // stuck or silent read-aloud can be diagnosed from a paste instead of a
    // remote debugger. Events are cheap plain objects; never throws.
    const TTS_TRACE_MAX = 150;
    const _ttsTrace = (event, detail) => {
        try {
            const buffer = window.__alloTtsTrace || (window.__alloTtsTrace = []);
            buffer.push({ at: Date.now(), event: event, detail: detail || null });
            while (buffer.length > TTS_TRACE_MAX) buffer.shift();
        } catch (_) {}
    };
    // A hung cloud request must fail loudly, not wedge the serialized TTS
    // queue forever (each lane is one promise chain — one stalled fetch used
    // to block EVERY later sentence, which read as "TTS is stuck").
    // Tiered budgets (2026-07-20 field trace): real generations complete in
    // 1.9–5.5s, but the Canvas proxy can HANG ~60s before failing with a 401.
    // At the old 60s ceiling one zombie request cost a minute of dead air per
    // retry; 12s interactive / 25s background kills zombies while covering
    // slow-but-real generations with room to spare.
    const TTS_FETCH_TIMEOUT_INTERACTIVE_MS = 12000;
    const TTS_FETCH_TIMEOUT_MS = 25000;
    // One hard deadline is enough evidence that the cloud path is too slow for
    // current playback. Prefer local/browser audio briefly instead of waiting
    // through the same deadline two more times.
    const TTS_TIMEOUT_COOLDOWN_MS = 60000;
    // A first hard deadline can be one slow response rather than a slow path,
    // and arming the cooldown on it pushed a full minute of playback onto the
    // browser voice. Retry once, THEN believe it.
    let ttsTimeoutStrikes = 0;
    // Which Gemini failures are worth a second attempt. The old inline list was
    // 401/403/503/"Transient Error"/"empty result", which quietly excluded the
    // two most common real-world flakes: fetchTTSBytes throws a bare
    // `API Error: 500 …` for every 5xx that is not 503, and a dropped
    // connection surfaces as the browser's own TypeError ("Failed to fetch" /
    // "NetworkError" / "Load failed"). Neither was retried, so a single blip on
    // a school network sent the whole passage to the browser voice.
    // Deliberately NOT here: 429, missing/invalid key, and model refusals —
    // those are answers, not flakes, and retrying them only adds latency.
    const _isRetryableTtsError = (message) => {
        const msg = String(message || '');
        if (/\b(401|403|500|502|503|504|522|524)\b/.test(msg)) return true;
        if (msg.includes('Transient Error')) return true;
        if (msg.includes('empty result')) return true;
        if (msg.includes('No audio data received')) return true;
        return /failed to fetch|networkerror|network error|load failed|connection|socket hang up|econnreset|err_network/i.test(msg);
    };
    // Waking an already-downloaded Kokoro means decoding ~88MB into WASM. This
    // is now a STALL budget, not a total budget: how long the loader may sit
    // without its progress moving before the current utterance stops waiting.
    // See ensureKokoroTts for why the total-time version broke every first
    // request.
    const KOKORO_ENSURE_TIMEOUT_MS = 15000;
    // Absolute ceiling on one utterance's wait, however healthy the progress
    // looks. Past this the load continues in the background and serves the
    // next sentence.
    const KOKORO_ENSURE_MAX_MS = 60000;
    // In-flight joins older than this are presumed wedged and REPLACED —
    // background joiners must not inherit a zombie either.
    const CALLTTS_JOIN_MAX_AGE_MS = 20000;

    // Some Canvas host/proxy fetch implementations do not settle when their
    // AbortSignal fires. An abort-only watchdog therefore left the serialized
    // TTS lane occupied until the proxy's own ~60s 401 response, even though
    // playback had already moved on. Race the request against a real rejecting
    // deadline so the queue is always released on time. The original promise
    // remains observed by this wrapper, so a late rejection cannot become an
    // unhandled promise rejection or mutate the settled caller.
    const awaitTtsHardDeadline = (promise, timeoutMs, onTimeout, message, signal) => new Promise((resolve, reject) => {
        let settled = false;
        let timer = null;
        const cleanup = () => {
            if (timer !== null) clearTimeout(timer);
            try { signal?.removeEventListener?.('abort', rejectAborted); } catch (_) {}
        };
        const finish = (fn, value) => {
            if (settled) return;
            settled = true;
            cleanup();
            fn(value);
        };
        const rejectAborted = () => {
            const error = new Error('TTS request aborted');
            error.name = 'AbortError';
            finish(reject, error);
        };
        timer = setTimeout(() => {
            if (settled) return;
            try { if (typeof onTimeout === 'function') onTimeout(); } catch (_) {}
            finish(reject, new Error(message || ('TTS request timed out after ' + timeoutMs + 'ms')));
        }, timeoutMs);
        if (signal) {
            try {
                if (signal.aborted) rejectAborted();
                else signal.addEventListener('abort', rejectAborted, { once: true });
            } catch (_) {}
        }
        Promise.resolve(promise).then(
            value => finish(resolve, value),
            error => finish(reject, error)
        );
    });
    const fetchTTSBytes = (text, voiceName, speed = 1, language = 'English', signal = null, requestPriority = 'normal', requestedModel = GEMINI_MODELS?.tts) => {
        _assertCloudTtsAllowed();
        const _ttsProvider = typeof getAiUserConfig === 'function' ? (getAiUserConfig()?.ttsProvider || 'auto') : 'auto';
        if (_ttsProvider === 'off') {
            const offError = new Error('Text-to-speech is turned off.');
            offError.code = 'TTS_DISABLED';
            throw offError;
        }
        if (String(_resolveRequestedVoice(voiceName) || '').toLowerCase() === 'browser' || _ttsProvider === 'browser') {
            const browserError = new Error('Browser device voice cannot be fetched as audio bytes.');
            browserError.code = 'BROWSER_TTS_REQUIRED';
            browserError.useBrowserTts = true;
            throw browserError;
        }
        // Resolve against the LIVE catalog: TTS can initialize before VoiceConfig.
        const safeVoice = _resolveGeminiVoice(voiceName);
        const speechProfile = _normalizeTtsSpeechProfile(language);
        if (safeVoice !== voiceName) console.warn(`[TTS] Voice "${voiceName}" is not a valid Gemini voice. Falling back to "${safeVoice}".`);
        debugLog("[fetchTTSBytes] characters:", String(text || '').length, "lang:", speechProfile.cacheIdentity);
        // Foreground read-aloud must not wait behind speculative/bulk preloads.
        // Keep one serialized lane for interactive playback and one for normal
        // background work. This deliberately caps cloud concurrency at two while
        // preventing a Word Sounds/glossary warm-up backlog from making a Play
        // click appear frozen. Each lane preserves the existing settle gap.
        const queueSlot = requestPriority === 'interactive' ? 'interactiveQueue' : 'queue';
        if (!state[queueSlot] || typeof state[queueSlot].then !== 'function') {
            state[queueSlot] = Promise.resolve();
        }
        _ttsTrace('fetch:enqueue', {
            slot: queueSlot,
            voice: safeVoice,
            lang: speechProfile.cacheIdentity,
            chars: String(text || '').length,
        });
        const queuedTask = state[queueSlot].then(async () => {
            _assertCloudTtsAllowed();
            _assertTtsNotOffOrMuted();
            const taskStartedAt = Date.now();
            // Watchdog: abort the network call after the lane's time budget.
            // Chained with the caller's signal; a watchdog abort is rethrown
            // as a REGULAR error (not AbortError) so retry/fallback engage
            // instead of being treated as a user cancel.
            const fetchTimeoutMs = requestPriority === 'interactive' ? TTS_FETCH_TIMEOUT_INTERACTIVE_MS : TTS_FETCH_TIMEOUT_MS;
            let watchdogFired = false;
            const watchdogController = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const callerAbortHandler = () => { try { watchdogController?.abort(); } catch (_) {} };
            if (signal && watchdogController) {
                try {
                    if (signal.aborted) watchdogController.abort();
                    else signal.addEventListener('abort', callerAbortHandler, { once: true });
                } catch (_) {}
            }
            const fetchSignal = watchdogController ? watchdogController.signal : (signal || undefined);
            const rethrowWatchdog = (err) => {
                if (watchdogFired && err && err.name === 'AbortError') {
                    return new Error('TTS Transient Error (timeout after ' + Math.round(fetchTimeoutMs / 1000) + 's)');
                }
                return err;
            };
            try {
                // bare: the retry after Gemini read the word framing aloud (see the length check below).
                const attempt = async (bare) => {
            const safeRequestedModel = _validateTtsModelId(_liveTtsModel(requestedModel));
            const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${safeRequestedModel}:generateContent`;
            const url = baseUrl;
            const decodeBase64 = (base64) => {
                 const binaryString = window.atob(base64);
                 const len = binaryString.length;
                 const bytes = new Uint8Array(len);
                 for (let j = 0; j < len; j++) bytes[j] = binaryString.charCodeAt(j);
                 return bytes;
            };
            // Guard: callers can pass a missing field; undefined.length threw here and
            // was pointlessly retried. Normalize; empty text fails fast, non-retryable.
            text = (text == null ? '' : String(text));
            if (!text.trim()) throw new Error('TTS Empty Text');
            const framedWord = !bare && text.length > 2 && text.length <= 5;
            let promptText = bare ? text : text.length <= 2 ? `Say the sound: ${text}` : (framedWord ? `Please say the word: ${text}` : text);
            promptText = promptText.replace(/^\s*\d+\.\s+/gm, '');
            promptText = promptText.replace(/^\s*[-*•]\s+/gm, '');
            // Strip markdown emphasis markers — Gemini TTS reads them literally
            // (`**bold**` becomes "asterisk asterisk bold asterisk asterisk").
            // Strip in pair-aware order: bold (**…**) before italic (*…*) so
            // the inner-pair regex doesn't half-consume the outer pair. Same
            // for underscore-style emphasis. Backtick code spans → drop ticks.
            promptText = promptText.replace(/\*\*([^*]+)\*\*/g, '$1');
            promptText = promptText.replace(/__([^_]+)__/g, '$1');
            promptText = promptText.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1$2');
            promptText = promptText.replace(/(^|[^_])_([^_\n]+)_(?!_)/g, '$1$2');
            promptText = promptText.replace(/~~([^~]+)~~/g, '$1');
            promptText = promptText.replace(/`([^`\n]+)`/g, '$1');
            // Markdown links [text](url) — read only the visible text
            promptText = promptText.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
            // Heading hashes at line start (#, ##, ### ...) — drop the marker
            promptText = promptText.replace(/^#{1,6}\s+/gm, '');
            promptText = promptText.replace(/\n{2,}/g, '. ');
            promptText = promptText.replace(/\n/g, ', ');
            promptText = promptText.replace(/\s{2,}/g, ' ').trim();
            promptText = _cloudTtsPrompt(promptText, speechProfile);
            const payload = {
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                responseModalities: ["AUDIO"],
                // Read-aloud FIDELITY temperature (2026-07-06). Gemini TTS is a
                // GENERATIVE model — at the default (~1.0) or even 0.7 it has
                // latitude to paraphrase or DROP words, which on repetitive
                // leveled text surfaced as e.g. 'The teacher says, "Jump up
                // high."' being spoken as a truncated fragment. The text sent
                // is provably intact (splitter + preprocessing verified), so
                // the drift is the model's sampling. 0.2 strongly favors reading
                // the words verbatim — the priority for a struggling reader
                // tracking along. Personas keep 0.7 (callTTSDirect) for
                // expressive delivery. Gated so a 400 rejecting the field
                // disables it globally (see below).
                ...(state.ttsTemperatureUnsupported ? {} : { temperature: 0.2 }),
                speechConfig: {
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: safeVoice } }
                }
              }
            };
            // Abort fast-path: if the caller already aborted before we got
            // here (the queue can hold a request behind 10+ Word Sounds
            // preloads), throw an AbortError immediately rather than starting
            // a fetch we'll just cancel. The matching check after fetch
            // catches signals that fire while the fetch is in flight.
            if (signal && signal.aborted) {
              const err = new Error('TTS aborted by caller');
              err.name = 'AbortError';
              throw err;
            }
            try {
              const fetchStartedAt = Date.now();
              _assertCloudTtsAllowed();
              _assertTtsNotOffOrMuted();
              const liveKey = _getApiKey();
              const response = await awaitTtsHardDeadline(fetch(url, {
                method: 'POST',
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                redirect: 'error',
                headers: { 'Content-Type': 'application/json', ...(liveKey ? { 'x-goog-api-key': liveKey } : {}) },
                body: JSON.stringify(payload),
                signal: fetchSignal
              }), fetchTimeoutMs, () => {
                watchdogFired = true;
                try { watchdogController?.abort(); } catch (_) {}
              }, 'TTS Transient Error (timeout after ' + Math.round(fetchTimeoutMs / 1000) + 's)', signal);
              if (!response.ok) {
                if (response.status === 429) {
                  state.rateLimitedUntil = Date.now() + 60000;
                  console.warn("[TTS] Rate limited (429). 60s cooldown activated.");
                  throw new Error("TTS Rate Limited (429)");
                }
                if (response.status === 401 || response.status === 503) {
                  console.warn(`[TTS] Transient error (${response.status}). Caller will retry...`);
                  throw new Error(`TTS Transient Error (${response.status})`);
                }
                if (response.status === 404 && _swapRetiredTtsModel(safeRequestedModel)) {
                  const retired = new Error('TTS Transient Error (404 model retired)');
                  retired.ttsModelRetired = true;
                  throw retired;
                }
                const errorBody = await awaitTtsHardDeadline(response.text(), Math.max(1, fetchTimeoutMs - (Date.now() - fetchStartedAt)), () => {
                  watchdogFired = true;
                  try { watchdogController?.abort(); } catch (_) {}
              }, "TTS Transient Error (timeout reading response body)", signal);
                if (response.status === 400 && !state.ttsTemperatureUnsupported && /temperature/i.test(errorBody)) {
                    state.ttsTemperatureUnsupported = true;
                    console.warn('[TTS] API rejected temperature param — disabled; caller retry will go without it.');
                    throw new Error('TTS Transient Error (400 temperature)');
                }
                if (response.status === 400 && /API key not valid|API_KEY_INVALID/i.test(errorBody)) {
                    // Key-invalid latch: this key will NEVER work — flip the whole
                    // session to keyless routing (local Kokoro serves; no more doomed calls).
                    try { window.__ttsGeminiAuthFailed = true; } catch (_) {}
                    console.warn("[TTS]" + " cloud TTS key rejected — switching this session to the local voice.");
                }
                console.error("[TTS] API Error; HTTP status:", response.status);
                const httpError = new Error(`API Error: ${response.status}`);
                httpError.code = 'tts-http-error';
                throw httpError;
              }
              const data = await awaitTtsHardDeadline(response.json(), Math.max(1, fetchTimeoutMs - (Date.now() - fetchStartedAt)), () => {
                  watchdogFired = true;
                  try { watchdogController?.abort(); } catch (_) {}
              }, "TTS Transient Error (timeout reading response body)", signal);
              if (data.promptFeedback?.blockReason) throw new Error(`TTS Content Blocked: ${data.promptFeedback.blockReason}`);
              if (data.candidates?.[0]?.finishReason === 'OTHER') {
                  warnLog("Gemini Model Refusal (finishReason: OTHER). Caller retry budget will handle it.");
                  throw new Error("Gemini TTS model refused");
              }
              const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data && (!p.inlineData.mimeType || /^audio\//i.test(p.inlineData.mimeType)));
              const base64Audio = part?.inlineData?.data;
              if (!base64Audio) {
                  console.error("[TTS] No audio data in response; candidate count:", Array.isArray(data.candidates) ? data.candidates.length : 0);
                  throw new Error("No audio data received.");
              }
              const bytes = decodeBase64(base64Audio);
              if (!bytes.length || bytes.length % 2) throw new Error("Invalid Gemini PCM audio payload");
              // 16-bit mono PCM at 24 kHz: a short word with its silences stays well under 1.45 s; the
              // framing read aloud ("please say the word theme") runs longer.
              if (framedWord && bytes.length / 48000 > 1.45) {
                  const readAloud = new Error("Gemini read the word framing aloud");
                  readAloud.wordFramingRead = true;
                  throw readAloud;
              }
              _noteGeminiSuccess();
              return { bytes, base64: base64Audio };
            } catch (err) {
              console.warn("[TTS] Gemini TTS Fetch Error:", _ttsDiagnosticCode(err));
              throw err;
            }
                };
                // One immediate retry when the model was just swapped for its successor.
                const attemptLive = async (bare) => {
                    try { return await attempt(bare); } catch (retired) {
                        if (!retired || !retired.ttsModelRetired) throw retired;
                        return attempt(bare);
                    }
                };
                let taskResult;
                try {
                    taskResult = await attemptLive(false);
                } catch (framingError) {
                    if (!framingError || !framingError.wordFramingRead) throw framingError;
                    _ttsTrace('fetch:word-framing-retry', { chars: text.length });
                    taskResult = await attemptLive(true);
                }
                _ttsTrace('fetch:ok', { ms: Date.now() - taskStartedAt, voice: safeVoice });
                return taskResult;
            } catch (taskError) {
                const mapped = rethrowWatchdog(taskError);
                _ttsTrace('fetch:fail', {
                    ms: Date.now() - taskStartedAt,
                    error: _ttsDiagnosticCode(mapped),
                    aborted: !!(mapped && mapped.name === 'AbortError'),
                });
                throw mapped;
            } finally {
                try { signal?.removeEventListener?.('abort', callerAbortHandler); } catch (_) {}
            }
        });
        // Inter-request breathing room — the Word Sounds preload fires 10+
        // TTS requests back-to-back through this queue, and the Canvas proxy
        // rotates auth tokens fast enough that a request can land mid-
        // rotation and come back 401. The 150ms settle gap lives on the QUEUE
        // (before the next serialized fetch), not on the caller's await —
        // moving it off the critical path (2026-07-17) shaves 150ms from
        // every time-to-first-audio without changing inter-request spacing.
        state[queueSlot] = queuedTask.catch(() => {}).then(() => new Promise(r => setTimeout(r, 150)));
        if (!signal) return queuedTask;
        return new Promise((resolve, reject) => {
            const cleanup = () => { try { signal.removeEventListener('abort', rejectAborted); } catch (_) {} };
            const rejectAborted = () => {
                cleanup();
                const error = new Error('TTS request aborted');
                error.name = 'AbortError';
                reject(error);
            };
            if (signal.aborted) return rejectAborted();
            try { signal.addEventListener('abort', rejectAborted, { once: true }); } catch (_) {}
            queuedTask.then(
                (value) => { cleanup(); resolve(value); },
                (error) => { cleanup(); reject(error); }
            );
        });
    };

    // ONE voice-prefix test and ONE local-TTS text cleaner for all four
    // routing sites (Canvas/non-Canvas x callTTS/callTTSDirect). The copies
    // had already drifted: the short chains lacked the Dr./Mr./decimal-point
    // pronunciation rules the Canvas chain applies.
    const KOKORO_VOICE_PREFIX = /^(af_|am_|bf_|bm_)/i;
    const FAST_KOKORO_VOICE_ID = 'af_heart_fast';
    const _isFastKokoroVoice = (voice) => /^(?:af_|am_|bf_|bm_)[a-z0-9_]+_fast$/i.test(String(voice || '').trim());
    const _resolveFastKokoroVoice = (voice) => (_isFastKokoroVoice(voice) ? String(voice).trim().toLowerCase() : FAST_KOKORO_VOICE_ID);
    // Choice B (default): keep Gemini Cloud first in Canvas when quota is healthy;
    // route to Heart Fast (~2.3 MB on-device) when explicitly selected, on 429/quota
    // fallback, offline/keyless/local-TTS, or Student AI-Off (when already saved).
    // Flip to `true` (Choice A) to route English Auto to Heart Fast first everywhere.
    const PREFER_FAST_LOCAL_ENGLISH_IN_AUTO = false;
    const cleanTextForLocalTTS = (raw, lang) => {
        let s = String(raw == null ? '' : raw)
            .replace(/\u00A0/g, ' ')
            .replace(/^\s*#{1,6}\s+/gm, '')
            .replace(/^\s*\d+\.\s+/gm, '')
            .replace(/^\s*[-*\u2022\u25AA\u25B8]\s+/gm, '')
            .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
            .replace(/__([^_\n]+?)__/g, '$1')
            .replace(/(^|[\s([{"'\u201C\u2018])\*([^\s*][^*\n]*?[^\s*]|\S)\*(?=[\s.,!?;:)\]}"'\u201D\u2019]|$)/g, '$1$2')
            .replace(/\x60([^\x60\n]+?)\x60/g, '$1')
            .replace(/\s*[\u2022\u25AA\u25B8]\s*/g, ', ')
            .replace(/\n{2,}/g, '. ')
            .replace(/\n/g, ', ');

        const isEnglish = !lang || /^en(?:[-_]|$)/i.test(String(lang).trim());
        if (isEnglish) {
            const SUB_DIGITS = {
                '\u2080': '0', '\u2081': '1', '\u2082': '2', '\u2083': '3', '\u2084': '4',
                '\u2085': '5', '\u2086': '6', '\u2087': '7', '\u2088': '8', '\u2089': '9',
            };
            s = s.replace(/[\u2080-\u2089]/g, (ch) => SUB_DIGITS[ch] || ch);
            s = s
                .replace(/\be\.g\.\s/gi, 'for example ')
                .replace(/\bi\.e\.\s/gi, 'that is ')
                .replace(/\betc\.\s/gi, 'etcetera ')
                .replace(/\bvs\.\s/gi, 'versus ')
                .replace(/\bDr\.\s/gi, 'Doctor ')
                .replace(/\bMr\.\s/gi, 'Mister ')
                .replace(/\bMrs\.\s/gi, 'Missus ')
                .replace(/\bMs\.\s/gi, 'Miss ')
                .replace(/\bSt\.\s/gi, 'Saint ')
                .replace(/(\d)\.\s+(\d)/g, '$1 point $2')
                .replace(/\bCO2\b/g, 'C O 2')
                .replace(/\bH2O2\b/g, 'H 2 O 2')
                .replace(/\bH2O\b/g, 'H 2 O')
                .replace(/\bO2\b/g, 'O 2')
                .replace(/\bO3\b/g, 'O 3')
                .replace(/\bN2\b/g, 'N 2')
                .replace(/\bCH4\b/g, 'C H 4')
                .replace(/\bSO2\b/g, 'S O 2')
                .replace(/\bNO2\b/g, 'N O 2');

            // Clock times & ratios
            s = s.replace(/(?<![:\d])([01]?\d|2[0-3]):([0-5]\d)(?![:\d])(\s*(?:a\.?m\.?|p\.?m\.?)\b)?/gi, (match, hrStr, minStr, mer) => {
                const hr = parseInt(hrStr, 10);
                const min = parseInt(minStr, 10);
                const suffix = mer || '';
                if (min === 0) return suffix ? (hr + suffix) : (hr + " o'clock");
                if (min < 10) return hr + ' oh ' + min + suffix;
                return hr + ' ' + min + suffix;
            });
            s = s.replace(/(?<![:\d])(\d{1,3}):(\d{1,3})(?![:\d])/g, '$1 to $2');

            // Temperatures & angles
            s = s.replace(/([-\u2212])?(\d+(?:\.\d+)?)\s*\u00B0\s*([CF])\b/g, (match, sign, num, unit) => {
                const prefix = sign ? 'minus ' : '';
                const deg = (num === '1' || num === '1.0') ? 'degree' : 'degrees';
                const scale = unit === 'C' ? 'Celsius' : 'Fahrenheit';
                return prefix + num + ' ' + deg + ' ' + scale;
            });
            s = s.replace(/([-\u2212])?(\d+(?:\.\d+)?)\s*\u00B0/g, (match, sign, num) => {
                const prefix = sign ? 'minus ' : '';
                const deg = (num === '1' || num === '1.0') ? 'degree' : 'degrees';
                return prefix + num + ' ' + deg;
            });
            s = s.replace(/\u00B0/g, ' degrees ');

            // Exponents & ranges
            s = s.replace(/([A-Za-z0-9)\]])\s*(?:\u00B2|\^2(?![\d]))/g, '$1 squared');
            s = s.replace(/([A-Za-z0-9)\]])\s*(?:\u00B3|\^3(?![\d]))/g, '$1 cubed');
            s = s.replace(/([A-Za-z0-9)\]])\^(\d+)/g, '$1 to the power of $2');
            s = s.replace(/\b((?:1\d|20)\d{2})\s*[-\u2013\u2014]\s*((?:1\d|20)\d{2})\b/g, '$1 to $2');
            s = s.replace(/\b(pages?|chapters?|lines?|grades?|questions?|problems?|items?|steps?)\s+(\d+)\s*[-\u2013\u2014]\s*(\d+)\b/gi, '$1 $2 to $3');

            // Mixed, proper, and improper K-12 fractions
            const FRAC_NUM = {
                1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five',
                6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
                11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen', 15: 'fifteen',
                16: 'sixteen', 17: 'seventeen', 18: 'eighteen', 19: 'nineteen', 20: 'twenty',
            };
            const FRAC_DEN = {
                2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'],
                5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'],
                8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'],
                12: ['twelfth', 'twelfths'], 16: ['sixteenth', 'sixteenths'], 100: ['hundredth', 'hundredths'],
            };
            const fmtFrac = (num, den) => (FRAC_NUM[num] && FRAC_DEN[den]) ? (FRAC_NUM[num] + ' ' + (num === 1 ? FRAC_DEN[den][0] : FRAC_DEN[den][1])) : null;
            s = s.replace(/(?<![\/\d])(\d+)\s+(\d{1,2})\/(\d{1,3})(?![\/\d])/g, (match, wholeStr, numStr, denStr) => {
                const num = parseInt(numStr, 10), den = parseInt(denStr, 10);
                if (num >= den) return match;
                const frac = fmtFrac(num, den);
                return frac ? (wholeStr + ' and ' + frac) : match;
            });
            s = s.replace(/(?<![\/\d])(\d{1,2})\/(\d{1,3})(?![\/\d])/g, (match, numStr, denStr) => {
                const frac = fmtFrac(parseInt(numStr, 10), parseInt(denStr, 10));
                return frac || match;
            });

            // Math symbols & operators
            s = s.replace(/\s*\u2260\s*/g, ' does not equal ');
            s = s.replace(/\s*\u2264\s*/g, ' is less than or equal to ');
            s = s.replace(/\s*\u2265\s*/g, ' is greater than or equal to ');
            s = s.replace(/\s*\u2248\s*/g, ' is approximately ');
            s = s.replace(/\u00B1\s*(\d+(?:\.\d+)?)/g, ' plus or minus $1');
            s = s.replace(/\s*\u00B1\s*/g, ' plus or minus ');
            s = s.replace(/\u221A\s*([A-Za-z0-9(]+)/g, ' the square root of $1');
            s = s.replace(/\u221A/g, ' square root of ');
            s = s.replace(/\u03C0/g, ' pi ');
            s = s.replace(/\s*\u00D7\s*/g, ' times ');
            s = s.replace(/(\d)\s*\*\s*(\d)/g, '$1 times $2');
            s = s.replace(/\s*\u00F7\s*/g, ' divided by ');
            s = s.replace(/(\d)\s*<\s*(?=[A-Za-z0-9(\[-])|([A-Za-z0-9)\]])\s*<\s*(?=\d)|([A-Za-z0-9)\]])\s+<\s+(?=[A-Za-z0-9(\[-])/g, (m, a, b, c) => (a || b || c) + ' is less than ');
            s = s.replace(/(\d)\s*>\s*(?=[A-Za-z0-9(\[-])|([A-Za-z0-9)\]])\s*>\s*(?=\d)|([A-Za-z0-9)\]])\s+>\s+(?=[A-Za-z0-9(\[-])/g, (m, a, b, c) => (a || b || c) + ' is greater than ');
            s = s.replace(/([A-Za-z0-9)\]])\s*\u2212\s*(?=[A-Za-z0-9(\[])/g, '$1 minus ');
            s = s.replace(/\u2212\s*(\d+(?:\.\d+)?)/g, 'minus $1');
            s = s.replace(/(\d)\s+-\s+(?=[A-Za-z0-9(\[])|([A-Za-z0-9)\]])\s+-\s+(?=\d)/g, (m, a, b) => (a || b) + ' minus ');
            s = s.replace(/([A-Za-z0-9)\]])\s*=\s*(?=[A-Za-z0-9(\[-])/g, '$1 equals ');
            s = s.replace(/([A-Za-z0-9)\]])\s+\+\s+(?=[A-Za-z0-9(\[])/g, '$1 plus ');
            s = s.replace(/\b(is|was|are|were)\s+([A-Za-z0-9.]+)\s+is\s+(less|greater|approximately)\b/gi, '$1 $2 $3');
        }
        return s.replace(/\s{2,}/g, ' ').trim();
    };
    const _isUsEnglishSpeechProfile = (profile) => {
        if (!profile) return false;
        const base = String(profile.baseLanguage || '').trim();
        if (!/^english$/i.test(base) && !/^en(?:[-_]us)?$/i.test(base)) return false;
        const loc = String(profile.locale || '').trim();
        if (loc && !/^en(?:[-_]us)?$/i.test(loc)) return false;
        const dial = String(profile.dialect || '').trim();
        if (dial && !/^(?:us|u\.s\.|u\.s\.a\.|usa|american|american english|general american)$/i.test(dial)) return false;
        return true;
    };
    const _tryWordShardAudio = async (rawText, profile, targetVoice, signal) => {
        if (typeof window === 'undefined' || typeof window.getWordShardAudio !== 'function') return null;
        if (String(targetVoice || '').trim().toLowerCase() !== 'af_heart') return null;
        if (!_isUsEnglishSpeechProfile(profile)) return null;
        const cleaned = cleanTextForLocalTTS(rawText).replace(/[\u2018\u2019\u02BC]/g, "'");
        if (!cleaned || /\s/.test(cleaned)) return null;
        const token = cleaned.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
        if (!token || !/^[A-Za-z][A-Za-z'-]*$/.test(token)) return null;
        if (signal && signal.aborted) {
            const abortErr = new Error('TTS request aborted');
            abortErr.name = 'AbortError';
            throw abortErr;
        }
        try {
            const clip = await window.getWordShardAudio(token, signal ? { signal } : undefined);
            if (signal && signal.aborted) {
                const abortErr = new Error('TTS request aborted');
                abortErr.name = 'AbortError';
                throw abortErr;
            }
            return clip || null;
        } catch (err) {
            if (err && err.name === 'AbortError') throw err;
            return null;
        }
    };
    const _isWordShardEligible = (rawText, callOpts) => {
        if (callOpts && callOpts.word === false) return false;
        if (callOpts && callOpts.word === true) return true;
        const trimmed = String(rawText == null ? '' : rawText).trim().replace(/[\u2018\u2019\u02BC]/g, "'");
        if (!trimmed || /\s/.test(trimmed) || /[.!?:;]$/.test(trimmed)) return false;
        return /^[A-Za-z][A-Za-z'-]{0,39}$/.test(trimmed);
    };
    // ── Spoken math pre-pass (2026-07-05) ──
    // Substitute delimited math ($x^2$, $$..$$, \(..\), \[..\]) with a spoken
    // rendering via Speech Rule Engine (sre_loader.js → window.AlloMathSpeech)
    // BEFORE the text forks to any synthesis leg — without this every engine
    // reads "dollar x caret two dollar". One shared pre-pass, same rationale
    // as cleanTextForLocalTTS (the per-leg copies drift). Fallback-safe: on
    // no-math / loader missing / SRE failure / timeout the original text is
    // returned untouched, so the worst case is exactly today's behaviour.
    const DELIMITED_MATH_SEGMENT_RE = /\$\$([^$]{1,400}?)\$\$|\\\[([\s\S]{1,400}?)\\\]|\\\(([\s\S]{1,300}?)\\\)|\$([^$\n]{1,200}?)\$/g;
    const MATHML_SEGMENT_RE = /<math\b[\s\S]{1,12000}?<\/math>/gi;
    // High-confidence undelimited plain-text math (equations with an operator + '=',
    // or fraction arithmetic like "1/2 + 3/4"). Tight boundaries avoid dates ("12/17/2026"),
    // grade bands ("K-12"), hyphenated words ("3-step"), prose slashes ("and/or"), and URLs.
    const UNDELIMITED_EQUATION_RE = /(?:^|[\s(])((?:\d+(?:\.\d+)?[a-zA-Z]|[a-zA-Z]|\d+(?:\/\d+)?)\s*[+\-×÷*]\s*(?:\d+(?:\.\d+)?[a-zA-Z]|[a-zA-Z]|\d+(?:\/\d+)?)\s*=\s*-?(?:\d+(?:\.\d+)?[a-zA-Z]|[a-zA-Z]|\d+(?:\/\d+)?)|[a-zA-Z]\s*=\s*-?(?:\d+(?:\.\d+)?[a-zA-Z]|\d+)\s*[+\-×÷*]\s*(?:\d+(?:\.\d+)?[a-zA-Z]|[a-zA-Z]|\d+))(?=[\s.,;:!?)]|$)/g;
    const UNDELIMITED_FRACTION_OP_RE = /(?:^|[\s(])(\d+\/\d+\s+[+\-×÷*]\s+\d+\/\d+(?:\s*=\s*\d+\/\d+)?)(?=[\s.,;:!?)]|$)/g;
    // Currency guard: "$5 and $10" or "$12.50 - $4.00" pairs into a bogus segment.
    // Accept delimited math carrying a LaTeX command, super/subscript, short '=',
    // or a short binary expression with no 3+ letter prose words.
    const _mathLooksReal = (content) => /\\[a-zA-Z]+|[\^_]/.test(content)
        || (/=/.test(content) && content.length <= 80)
        || (content.length <= 40 && !/[a-zA-Z]{3,}/.test(content) && /(?:[0-9a-zA-Z)\]])\s*[+\-*/<>≤≥≠×÷]\s*(?:[0-9a-zA-Z(\[])/.test(content));
    const _insideHtmlTag = (src, pos) => {
        const lt = src.lastIndexOf('<', pos);
        if (lt === -1) return false;
        const gt = src.lastIndexOf('>', pos);
        return lt > gt;
    };
    const _collectMathSpeechJobs = (src) => {
        const jobs = [];
        DELIMITED_MATH_SEGMENT_RE.lastIndex = 0;
        let match;
        while ((match = DELIMITED_MATH_SEGMENT_RE.exec(src))) {
            const body = (match[1] || match[2] || match[3] || match[4] || '').trim();
            if (body && _mathLooksReal(body)) jobs.push({ raw: match[0], body, off: match.index, end: match.index + match[0].length, priority: 2 });
            if (match[0] === '') DELIMITED_MATH_SEGMENT_RE.lastIndex += 1;
        }
        MATHML_SEGMENT_RE.lastIndex = 0;
        while ((match = MATHML_SEGMENT_RE.exec(src))) {
            jobs.push({ raw: match[0], body: match[0], off: match.index, end: match.index + match[0].length, priority: 3 });
            if (match[0] === '') MATHML_SEGMENT_RE.lastIndex += 1;
        }
        for (const re of [UNDELIMITED_EQUATION_RE, UNDELIMITED_FRACTION_OP_RE]) {
            re.lastIndex = 0;
            while ((match = re.exec(src))) {
                const expr = (match[1] || '').trim();
                if (!expr) continue;
                const exprOff = match.index + match[0].indexOf(expr);
                if (!_insideHtmlTag(src, exprOff)) {
                    jobs.push({ raw: expr, body: expr, off: exprOff, end: exprOff + expr.length, priority: 1 });
                }
                if (match[0] === '') re.lastIndex += 1;
            }
        }
        jobs.sort((a, b) => a.off - b.off || (b.priority - a.priority) || (b.end - a.end));
        const nonOverlapping = [];
        let coveredUntil = -1;
        jobs.forEach((job) => {
            if (job.off >= coveredUntil) {
                nonOverlapping.push(job);
                coveredUntil = job.end;
            }
        });
        return nonOverlapping;
    };
    const _mathToSpeakable = async (raw, language, speechOptions = null) => {
        try {
            const src = String(raw == null ? '' : raw);
            const jobs = _collectMathSpeechJobs(src);
            if (!jobs.length) return raw;
            if (!window.AlloMathSpeech && window.__alloLoadPlugin) {
                try { await window.__alloLoadPlugin('sre_loader.js'); } catch (_) {}
            }
            if (!window.AlloMathSpeech || typeof window.AlloMathSpeech.toSpeech !== 'function') return raw;
            const sharedOptions = (speechOptions && typeof speechOptions === 'object') ? speechOptions : {};
            const spoken = await Promise.all(jobs.map((job) => window.AlloMathSpeech.toSpeech(job.body, {
                ...sharedOptions,
                lang: language,
                timeoutMs: Number(sharedOptions.timeoutMs) > 0 ? Number(sharedOptions.timeoutMs) : 6000
            })));
            let out = '';
            let cursor = 0;
            jobs.forEach((job, index) => {
                out += src.slice(cursor, job.off);
                out += (spoken[index] && String(spoken[index]).trim())
                    ? (' ' + String(spoken[index]).trim() + ' ')
                    : job.raw;
                cursor = job.end;
            });
            out += src.slice(cursor);
            return out;
        } catch (_) { return raw; }
    };
    // De-dupe identical, non-cancellable cloud requests that arrive before the
    // first one has populated urlCache (for example, karaoke playback racing a
    // look-ahead warm). Requests carrying an AbortSignal stay independent so
    // one caller can never cancel audio another caller is awaiting.
    const callTTSInFlight = new Map();
    const waitForTtsDelay = (delayMs, signal) => {
        if (!signal) return new Promise(resolve => setTimeout(resolve, delayMs));
        if (signal.aborted) {
            const error = new Error('TTS request aborted');
            error.name = 'AbortError';
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => { cleanup(); resolve(); }, delayMs);
            const onAbort = () => {
                cleanup();
                const error = new Error('TTS request aborted');
                error.name = 'AbortError';
                reject(error);
            };
            const cleanup = () => {
                clearTimeout(timer);
                try { signal.removeEventListener('abort', onAbort); } catch (_) {}
            };
            try { signal.addEventListener('abort', onAbort, { once: true }); } catch (_) {}
        });
    };

    // Piper is the MULTILINGUAL fallback. For English the ladder is Gemini ->
// Kokoro -> the browser voice, and the browser voice is always present and
// needs no download, so pulling a Piper model mid-read only adds a failure
// surface (and a large fetch) on the one language that never needed it.
// Flip to true to restore Piper as an English fallback.
const PIPER_HANDLES_ENGLISH = false;
let piperLoadPromise = null;
    const ensurePiperTts = async () => {
        try {
            if (window._piperTTS) return window._piperTTS;
            if (typeof window.__loadPiperTTS !== 'function') return null;
            if (!piperLoadPromise) {
                piperLoadPromise = Promise.resolve(window.__loadPiperTTS())
                    .then(() => window._piperTTS || null)
                    .finally(() => { piperLoadPromise = null; });
            }
            return await piperLoadPromise;
        } catch (error) {
            console.warn('[TTS] Piper loader failed:', _ttsDiagnosticCode(error));
            return null;
        }
    };

    // Kokoro is the ENGLISH fallback, and it was only ever used when the engine
    // happened to be live already: every leg below tested `window._kokoroTTS`
    // and, finding nothing, returned null so the caller spoke through the
    // browser voice. A page refresh clears window._kokoroTTS while the ~88MB
    // model stays in device storage, so a learner who downloaded Kokoro still
    // got the robotic browser voice for the rest of the session.
    //
    // Loading an ALREADY-DOWNLOADED model is not a download, so it does not
    // touch the off-desktop no-auto-download policy (QR students on phones must
    // never pull 88MB unasked). hasKokoro() is the exact distinction: it reads
    // the model cache and fetches nothing. Desktop keeps its existing licence
    // to fetch, since that build ships expecting the local voice.
    let kokoroFastLoadPromise = null;
    const fastVoiceReady = (engine, id) => !!(engine?.ready && (typeof engine.isVoiceReady !== 'function' || engine.isVoiceReady(id)));
    const kokoroFastModelOnDevice = async (voiceId) => {
        try {
            if (voiceId ? fastVoiceReady(window._kokoroFastTTS, voiceId) : window._kokoroFastTTS?.ready) return true;
            const mc = window.AlloModules && window.AlloModules.AlloCommands && window.AlloModules.AlloCommands.modelCache;
            if (voiceId && typeof mc?.hasUrlLike === 'function') {
                // A saved Wren (or any other Fast voice) is not a saved Heart.
                const file = voiceId === FAST_KOKORO_VOICE_ID ? 'heart_v2g_noint8.onnx' : voiceId.split('_')[1] + '.onnx';
                return !!(await mc.hasUrlLike(['runtime_assets/tts/', file]));
            }
            if (!mc || typeof mc.hasKokoroFast !== 'function') return false;
            return !!(await mc.hasKokoroFast());
        } catch (_) { return false; }
    };
    const ensureKokoroFastTts = async (timeoutMs, signal, allowDownload, voiceId, allowStudentExplicitLoad = false, studentHeart = null) => {
        try {
            const throwIfCancelled = () => {
                if (!signal?.aborted) return;
                const error = new Error('TTS request aborted');
                error.name = 'AbortError';
                throw error;
            };
            throwIfCancelled();
            const targetVoice = _resolveFastKokoroVoice(voiceId);
            if (window._kokoroFastTTS && window._kokoroFastTTS.ready && (typeof window._kokoroFastTTS.isVoiceReady !== 'function' || window._kokoroFastTTS.isVoiceReady(targetVoice))) {
                return window._kokoroFastTTS;
            }
            if (typeof window.__loadKokoroFastTTS !== 'function') {
                return (window._kokoroFastTTS && window._kokoroFastTTS.ready) ? window._kokoroFastTTS : null;
            }
            // The foreground reader already checked the exact model with a
            // deadline. Do not wait on the storage bridge again here.
            const onDevice = studentHeart ? studentHeart === 'cached'
                : await kokoroFastModelOnDevice(_studentCloudTtsOff() ? targetVoice : undefined);
            throwIfCancelled();
            const canFetch = allowDownload === true && (!_studentCloudTtsOff() || allowStudentExplicitLoad === true);
            if (!onDevice && !canFetch && (!window._isDesktopBundledApp || _studentCloudTtsOff())) {
                _ttsTrace('calltts:kokoro-fast-not-on-device', null);
                return null;
            }
            if (!kokoroFastLoadPromise) {
                window.__kokoroFastTTSDownloading = true;
                const mode = studentHeart || (_studentCloudTtsOff() && !canFetch && targetVoice === FAST_KOKORO_VOICE_ID ? 'cached' : null);
                kokoroFastLoadPromise = Promise.resolve().then(() => {
                    throwIfCancelled();
                    return mode ? window.__loadKokoroFastTTS(null, targetVoice, { studentHeart: mode })
                        : window.__loadKokoroFastTTS(null, targetVoice);
                })
                    .then(() => (window._kokoroFastTTS && window._kokoroFastTTS.ready ? window._kokoroFastTTS : null))
                    .catch((error) => {
                        console.warn('[TTS] Heart Fast loader failed:', _ttsDiagnosticCode(error));
                        return null;
                    })
                    .finally(() => { kokoroFastLoadPromise = null; window.__kokoroFastTTSDownloading = false; });
            }
            const budget = Number.isFinite(timeoutMs) ? timeoutMs : 35000;
            const engine = await awaitTtsHardDeadline(kokoroFastLoadPromise, budget, null, 'Heart Fast voice preparation timed out', signal);
            return engine || null;
        } catch (error) {
            if (error?.name === 'AbortError') throw error;
            console.warn('[TTS] ensureKokoroFastTts failed:', _ttsDiagnosticCode(error));
            return null;
        }
    };
    let kokoroLoadPromise = null;
    const kokoroModelOnDevice = async () => {
        try {
            const mc = window.AlloModules && window.AlloModules.AlloCommands && window.AlloModules.AlloCommands.modelCache;
            if (!mc || typeof mc.hasKokoro !== 'function') return false;
            return !!(await mc.hasKokoro());
        } catch (_) { return false; }
    };
    // Lets a tool start the 20-45 s wake before its first sentence needs it.
    // Only an on-device model is woken: this path never starts a download.
    if (typeof window !== 'undefined') {
        window.__alloWarmOnDeviceKokoro = async () => ((await kokoroModelOnDevice()) ? ensureKokoroTts() : null);
    }
    const ensureKokoroTts = async (timeoutMs, signal) => {
        try {
            const throwIfCancelled = () => {
                if (!signal?.aborted) return;
                const error = new Error('TTS request aborted');
                error.name = 'AbortError';
                throw error;
            };
            throwIfCancelled();
            if (window._kokoroTTS && window._kokoroTTS.ready) return window._kokoroTTS;
            if (typeof window.__loadKokoroTTS !== 'function') return null;
            const onDevice = await kokoroModelOnDevice();
            throwIfCancelled();
            if (!onDevice && !window._isDesktopBundledApp) {
                _ttsTrace('calltts:kokoro-not-on-device', null);
                return null;
            }
            // Desktop may fetch the model, but a speaker waiting on a FIRST
            // 88MB download would sit in silence for minutes. Only the wake of
            // an on-device model is worth blocking a live utterance for; a
            // genuine download stays fire-and-forget, exactly as before, and
            // serves the sentences after it.
            const blocking = onDevice;
            if (!kokoroLoadPromise) {
                window.__kokoroTTSDownloading = true;
                kokoroLoadPromise = Promise.resolve(window.__loadKokoroTTS())
                    .then(() => (window._kokoroTTS && window._kokoroTTS.ready ? window._kokoroTTS : null))
                    .catch((error) => {
                        console.warn('[TTS] Kokoro loader failed:', _ttsDiagnosticCode(error));
                        return null;
                    })
                    .finally(() => { kokoroLoadPromise = null; window.__kokoroTTSDownloading = false; });
            }
            if (!blocking) {
                _ttsTrace('calltts:kokoro-background-download', null);
                return null;
            }
            // ── V2 (cold start): wait on PROGRESS, not on a stopwatch ──
            // A cached model still has to be read out of device storage,
            // decoded into WASM and warmed with one inference. On a school
            // laptop that is routinely 20-45s, so the old flat 15s deadline
            // expired on the FIRST request every time: that utterance fell
            // through to another engine (or, keyless with the browser-fallback
            // checkbox off, to silence), and only the SECOND request found
            // ready=true. That is exactly the "works on the second try"
            // report.
            //
            // A stopwatch cannot tell a slow-but-healthy wake from a wedged
            // one; forward progress can. Keep waiting while the loader is
            // still moving, give up only after it has been STALLED for the
            // stall budget, and cap the whole thing so nothing waits forever.
            const stallBudget = Number.isFinite(timeoutMs) ? timeoutMs : KOKORO_ENSURE_TIMEOUT_MS;
            // Cancelling one utterance stops its wait, while the shared model
            // wake can finish for later utterances without being discarded.
            const engine = await awaitTtsHardDeadline(Promise.race([
                kokoroLoadPromise,
                new Promise((resolve) => {
                    const startedAt = Date.now();
                    let lastPct = -1;
                    let lastMovedAt = startedAt;
                    const tick = setInterval(() => {
                        let pct = -1;
                        try { pct = Number(window._kokoroTTS && window._kokoroTTS.progress); } catch (_) {}
                        if (Number.isFinite(pct) && pct > lastPct) { lastPct = pct; lastMovedAt = Date.now(); }
                        const stalledFor = Date.now() - lastMovedAt;
                        const elapsed = Date.now() - startedAt;
                        if (stalledFor >= stallBudget || elapsed >= KOKORO_ENSURE_MAX_MS) {
                            clearInterval(tick);
                            resolve(undefined);
                        }
                    }, 500);
                    // The winning branch of the race leaves this interval
                    // running otherwise; kokoroLoadPromise always settles.
                    Promise.resolve(kokoroLoadPromise).catch(() => {}).then(() => clearInterval(tick));
                }),
            ]), KOKORO_ENSURE_MAX_MS + 1000, null, 'Local voice preparation timed out', signal);
            if (engine === undefined) {
                _ttsTrace('calltts:kokoro-ensure-timeout', { stallBudgetMs: stallBudget, maxMs: KOKORO_ENSURE_MAX_MS });
                return null;
            }
            return engine;
        } catch (error) {
            if (error?.name === 'AbortError') throw error;
            console.warn('[TTS] ensureKokoroTts failed:', _ttsDiagnosticCode(error));
            return null;
        }
    };

    // These backends already use the local/OpenAI-compatible speech ladder
    // in AIProvider. Keep reader and bot Auto routing consistent with it.
    const _usesLocalTtsBackend = (config) => ['ollama', 'localai', 'lmstudio', 'alloflow-local', 'openai', 'claude', 'custom'].includes(config?.backend);

    // Verified non-English languages shipped in piper_tts_loader.js PATH_MAP.
    const _PIPER_SUPPORTED_NON_EN = new Set([
        'ar', 'ca', 'cs', 'da', 'de', 'el', 'es', 'fa', 'fi', 'fr', 'hu', 'is', 'it',
        'ka', 'kk', 'ne', 'nl', 'no', 'pl', 'pt', 'ro', 'ru', 'sr', 'sv', 'sw',
        'tr', 'uk', 'vi', 'zh'
    ]);
    const _piperSupportsNonEn = (langCode) => {
        const base = String(langCode || '').trim().split(/[-_]/)[0].toLowerCase();
        if (!base || base === 'en') return false;
        if (window._piperTTS && typeof window._piperTTS.supportsLanguage === 'function') {
            return !!window._piperTTS.supportsLanguage(base);
        }
        return _PIPER_SUPPORTED_NON_EN.has(base);
    };
    const _piperSupportsLanguage = (langCode) => {
        const base = String(langCode || '').trim().split(/[-_]/)[0].toLowerCase();
        if (!base) return false;
        if (window._piperTTS && typeof window._piperTTS.supportsLanguage === 'function') {
            return !!window._piperTTS.supportsLanguage(base);
        }
        return base === 'en' || _PIPER_SUPPORTED_NON_EN.has(base);
    };
    // Opt-in preference: use local Piper WASM first when explicitly selected for
    // a language (including opt-in low-latency English via piperOutputLanguages.en),
    // or for non-English languages when preferOfflineNonEnglishVoice is enabled.
    // Unrequested automatic English fallback stays off (PIPER_HANDLES_ENGLISH = false).
    const _preferOfflineNonEnglishPiper = (langCode, requestedVoice) => {
        try {
            const code = String(langCode || '').trim().split(/[-_]/)[0].toLowerCase();
            if (!code || !_piperSupportsLanguage(code)) return false;
            const voiceStr = String(requestedVoice || '').trim().toLowerCase();
            if (voiceStr === 'piper:' + code) return true;
            let stored = {};
            try { stored = JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) || {}; } catch (_) {}
            const config = getAiUserConfig() || {};
            const selected = (stored.piperOutputLanguages ?? config.piperOutputLanguages)?.[code];
            if (code === 'en') return selected === true;
            if (!_piperSupportsNonEn(code)) return false;
            return typeof selected === 'boolean' ? selected : (stored.preferOfflineNonEnglishVoice ?? config.preferOfflineNonEnglishVoice) === true;
        } catch (_) { return false; }
    };

    // Student AI off: read with an on-device engine without sending anything
    // to cloud Gemini. English checks the 32K Word-Shard Bank first, then
    // Kokoro Fast (~2.3 MB, already loaded/cached or explicitly requested via
    // allowLocalNeuralLoad), then already-saved full Kokoro when a Kokoro voice
    // is chosen (never auto-downloading the ~88 MB full model). Non-English
    // uses Piper when already loaded/stored in OPFS, or on explicit
    // allowLocalNeuralLoad for supported languages. Anything else returns null:
    // the device voice reads.
    const _studentOnDeviceVoice = async (fn, text, voiceName, speed, languageValue, signal, streaming, word, allowWordShard = word, extraOpts = null) => {
        const voice = String(voiceName || '').trim();
        const provider = String((getAiUserConfig() || {}).ttsProvider || 'auto');
        if (voice.toLowerCase() === 'browser' || provider === 'off' || provider === 'browser') return null;
        const allowLocalNeuralLoad = !!(extraOpts && extraOpts.allowLocalNeuralLoad === true);
        const note = (route) => {
            _ttsTrace(fn + ':' + route, { chars: String(text || '').length });
            try { window.__ttsLastRoute = { at: Date.now(), fn: fn, voice: voice, route: route, detail: 'studentAiDisabled' }; } catch (_) {}
        };
        try {
            const profile = _normalizeTtsSpeechProfile(languageValue || getLeveledTextLanguage() || getCurrentUiLanguage() || 'English');
            const lang = String(languageToTTSCode(profile.baseLanguage) || 'en').split('-')[0].toLowerCase();
            const localText = cleanTextForLocalTTS(text);
            if (!localText.trim()) return null;
            if (lang === 'en') {
                if (_preferOfflineNonEnglishPiper('en', voice)) {
                    let enPiper = window._piperTTS;
                    if (!enPiper && typeof window.__loadPiperTTS === 'function') {
                        enPiper = await ensurePiperTts();
                    }
                    if (enPiper && typeof enPiper.isLanguageReady === 'function') {
                        const enPiperReady = enPiper.isLanguageReady('en')
                            || (typeof enPiper.isLanguageStored === 'function' && await enPiper.isLanguageStored('en'));
                        if (enPiperReady) {
                            const enPiperUrl = await enPiper.speak(localText, 'en', speed, { signal });
                            if (enPiperUrl) {
                                note('student-on-device-piper');
                                return enPiperUrl;
                            }
                        }
                    }
                }
                if ((word === true || allowWordShard === true) && (speed == null || Number(speed) === 1) && (!KOKORO_VOICE_PREFIX.test(voice) || voice.toLowerCase() === 'af_heart' || voice.toLowerCase() === 'af_heart_fast')) {
                    const shardUrl = await _tryWordShardAudio(localText, profile, 'af_heart', signal);
                    if (shardUrl) {
                        note('student-on-device-word-shard');
                        return shardUrl;
                    }
                }
                const isKokoroVoice = KOKORO_VOICE_PREFIX.test(voice);
                const isFastVoice = _isFastKokoroVoice(voice);
                const targetFastVoice = _resolveFastKokoroVoice(voice);
                const fastVoiceAllowed = isFastVoice
                    || (!(window._kokoroTTS && window._kokoroTTS.ready && isKokoroVoice)
                        && (await kokoroFastModelOnDevice(targetFastVoice)
                            || (allowLocalNeuralLoad && typeof window.__loadKokoroFastTTS === 'function')));
                if (fastVoiceAllowed) {
                    let fastEngine = window._kokoroFastTTS;
                    if (!fastVoiceReady(fastEngine, targetFastVoice) && typeof window.__loadKokoroFastTTS === 'function' && (allowLocalNeuralLoad || await kokoroFastModelOnDevice(targetFastVoice))) {
                        fastEngine = await ensureKokoroFastTts(undefined, signal, allowLocalNeuralLoad, targetFastVoice, allowLocalNeuralLoad);
                    }
                    if (fastVoiceReady(fastEngine, targetFastVoice)) {
                        const speakFn = streaming && typeof fastEngine.speakStreaming === 'function' ? fastEngine.speakStreaming : fastEngine.speak;
                        const url = await speakFn.call(fastEngine, localText, targetFastVoice, speed, word === true ? { signal, word: true } : { signal });
                        if (url) { note('student-on-device-kokoro-fast'); return url; }
                    }
                    if (isFastVoice) return null;
                }
                if (!isKokoroVoice) return null;
                if (!(window._kokoroTTS && window._kokoroTTS.ready)) {
                    if (typeof window.__loadKokoroTTS !== 'function' || !(await kokoroModelOnDevice())) return null;
                    await ensureKokoroTts(undefined, signal);
                }
                const kokoro = window._kokoroTTS;
                if (!kokoro || !kokoro.ready) return null;
                const speakFn = streaming && typeof kokoro.speakStreaming === 'function' ? kokoro.speakStreaming : kokoro.speak;
                const url = await speakFn.call(kokoro, localText, voice, speed, word === true ? { signal, word: true } : { signal });
                if (url) note('student-on-device-kokoro');
                return url || null;
            }
            let piper = window._piperTTS;
            if (!piper && typeof window.__loadPiperTTS === 'function') {
                piper = await ensurePiperTts();
            }
            if (!piper || typeof piper.speak !== 'function') return null;
            const piperReady = (typeof piper.isLanguageReady === 'function' && piper.isLanguageReady(lang))
                || (typeof piper.isLanguageStored === 'function' && await piper.isLanguageStored(lang));
            const piperAllowedToLoad = allowLocalNeuralLoad
                && (typeof piper.supportsLanguage === 'function' ? piper.supportsLanguage(lang) : _piperSupportsNonEn(lang));
            if (!piperReady && !piperAllowedToLoad) return null;
            const url = await piper.speak(localText, lang, speed, { signal });
            if (url) note('student-on-device-piper');
            return url || null;
        } catch (error) {
            if (error && error.name === 'AbortError') throw error;
            _ttsTrace(fn + ':student-on-device-failed', { error: _ttsDiagnosticCode(error) });
            return null;
        }
    };

    const callTTS = async (text, voiceName, speed = 1, maxRetriesOrOpts = 2, languageArg) => {
        if (isGlobalMuted()) {
            _ttsTrace('calltts:muted', { chars: String(text || '').length });
            return null;
        }
        if (text == null || !String(text).trim()) {
            console.warn('[TTS] Skipped: empty text (a caller passed a missing field)');
            _ttsTrace('calltts:empty-text', null);
            return null;
        }
        const _topTtsConfig = getAiUserConfig();
        if (_topTtsConfig && _topTtsConfig.ttsProvider === 'off') {
            _ttsTrace('calltts:provider-off', {
                chars: String(text || '').length
            });
            return null;
        }
        if (_studentCloudTtsOff()) {
            const studentOpts = (maxRetriesOrOpts && typeof maxRetriesOrOpts === 'object') ? maxRetriesOrOpts : {};
            const studentVoice = _resolveRequestedVoice(voiceName);
            const onDeviceUrl = await _studentOnDeviceVoice('calltts', text, studentVoice, speed, languageArg || studentOpts.language, studentOpts.signal || null, false, studentOpts.word === true, _isWordShardEligible(text, studentOpts), studentOpts);
            return onDeviceUrl || _studentDeviceVoiceRoute('calltts', studentVoice, text);
        }
        const _geminiModel = GEMINI_MODELS?.tts;
        var _requestedVoice = String(voiceName || '');
        voiceName = _resolveRequestedVoice(voiceName);
        var maxRetries = typeof maxRetriesOrOpts === 'number' ? maxRetriesOrOpts
            : (maxRetriesOrOpts && typeof maxRetriesOrOpts.maxRetries === 'number' ? maxRetriesOrOpts.maxRetries : 2);
        var _callOpts = (maxRetriesOrOpts && typeof maxRetriesOrOpts === 'object') ? maxRetriesOrOpts : {};
        // Force refresh is deliberately a strict, per-call boolean. It bypasses
        // only this request's exact cache key and still uses the caller's normal
        // retry ceiling, so regeneration cannot expand into an unbounded retry or
        // broad cache-clear operation. Keep the previous URL until replacement
        // synthesis succeeds; _cacheSet then revokes it atomically.
        var _forceRefresh = _callOpts.force === true;
        // word: true = one word (a word list item, a word to hear): Kokoro voices it with
        // its word recipe (said in a sentence and cut out); other text is unaffected.
        var _kokoroWordOpts = (kokoroOptions) => (_callOpts.word === true ? Object.assign({}, kokoroOptions || {}, { word: true }) : kokoroOptions);
        maxRetries = Math.max(0, Math.min(2, Math.floor(Number(maxRetries) || 0)));
        // When the caller omits the language, resolve it from app state the
        // same way callTTSDirect does — defaulting to 'English' made Kokoro
        // speak Spanish glossary terms with English phonology (and cache it).
        var _rawLanguage = languageArg || _callOpts.language || getLeveledTextLanguage() || getCurrentUiLanguage() || 'English';
        var _speechProfile = _normalizeTtsSpeechProfile(_rawLanguage, _callOpts.locale, _callOpts.dialect);
        var _language = _speechProfile.baseLanguage;
        // Word Sounds passes its language as a code ('en', 'en-US'): English too,
        // or a Kokoro lesson voice returned no clip for a word without one.
        var _isEnglish = /^english$/i.test(_language) || /^en(?:[-_][a-z0-9]{1,8})*$/i.test(_language);
        var _signal = _callOpts.signal || null;
        // Shared by one passage's sentences: { engine: null | 'kokoro' | 'fallback' }.
        var _kokoroLock = _callOpts.kokoroLock && typeof _callOpts.kokoroLock === 'object' ? _callOpts.kokoroLock : null;
        var _isAbortError = (e) => e && (e.name === 'AbortError' || /aborted/i.test(e.message || ''));
        var _resolvedProfileEmitted = false;
        var _resolutionProfile = (provider, engine, model, resolvedVoice, effectiveRate, extra) => {
            var profile = {
                provenanceVersion: 1,
                provider: provider,
                engine: engine,
                voice: _requestedVoice || voiceName,
                language: _speechProfile.cacheIdentity,
                synthesisRate: speed,
                effectiveSynthesisRate: effectiveRate == null ? 1 : effectiveRate,
                voiceResolverVersion: 2,
            };
            if (model) profile.model = model;
            if (resolvedVoice) profile.resolvedVoice = resolvedVoice;
            return Object.assign(profile, extra || {});
        };
        var _emitResolvedProfile = (url, profile) => {
            if (!url) return url;
            if (!_resolvedProfileEmitted && typeof _callOpts.onResolvedProfile === 'function') {
                _resolvedProfileEmitted = true;
                try { _callOpts.onResolvedProfile(profile || {}); } catch (_) {}
            }
            return url;
        };
        var _resolvedKokoroVoice = (requested) => {
            try {
                return window._kokoroTTS && typeof window._kokoroTTS.resolveVoice === 'function'
                    ? window._kokoroTTS.resolveVoice(requested)
                    : null;
            } catch (_) { return null; }
        };
        var _resolvedPiperVoice = (languageCode) => {
            try {
                var key = String(languageCode || '').split('-')[0].toLowerCase();
                var voice = window._piperTTS && window._piperTTS.voiceMap && window._piperTTS.voiceMap[key];
                return voice && voice.voiceId ? String(voice.voiceId) : null;
            } catch (_) { return null; }
        };
        // Provider policy is authoritative before math plugins or synthesis load.
        var _earlyTtsConfig = getAiUserConfig();
        var _earlyTtsProvider = (_earlyTtsConfig && _earlyTtsConfig.ttsProvider) || 'auto';
        if (_earlyTtsProvider === 'off' || _earlyTtsProvider === 'browser') {
            _ttsTrace(_earlyTtsProvider === 'off' ? 'calltts:provider-off' : 'calltts:browser-required', {
                chars: String(text || '').length,
            });
            return null;
        }
        // ── V6: the device voice is a narrator CHOICE, not only a fallback ──
        // "browser" is not a Gemini voice name, so _resolveGeminiVoice() used to
        // rewrite it to the default cloud voice and the cloud spoke instead —
        // picking it in the narrator panel did nothing. Signal the existing
        // browser-required contract instead: callers already treat that as
        // "speak this with speechSynthesis", and unlike a plain null it does not
        // depend on the browser-fallback checkbox. The trade Aaron is buying
        // here is deliberate: a plainer voice that starts instantly.
        if (String(voiceName || '').toLowerCase() === 'browser' && !_preferOfflineNonEnglishPiper(languageToTTSCode(_language), _requestedVoice)) {
            _ttsTrace('calltts:browser-voice-selected', { chars: String(text || '').length });
            const browserVoiceRequest = new Error('The device voice is selected for narration.');
            browserVoiceRequest.code = 'BROWSER_TTS_REQUIRED';
            browserVoiceRequest.useBrowserTts = true;
            throw browserVoiceRequest;
        }
        // Spoken math pre-pass (no-op unless delimited math is present)
        text = await _mathToSpeakable(text, _language, _callOpts.mathSpeech || null);
        _ttsTrace('calltts:start', {
            chars: String(text || '').length,
            voice: String(voiceName || ''),
            lang: _speechProfile.cacheIdentity,
            maxRetries: maxRetries,
            priority: _callOpts.priority || 'normal',
            reason: _callOpts.reason || null,
            force: _forceRefresh,
            signal: !!_signal,
            canvas: !!_isCanvasEnv,
        });
        // Prepared Word Sounds clips keep the explicitly selected local
        // provider across retries. Run before cloud caches and routing so an
        // older Gemini fallback can never satisfy a Kokoro-only request.
        if (_callOpts.allowProviderFallback === false && KOKORO_VOICE_PREFIX.test(voiceName)) {
            if (!_isEnglish) {
                _ttsTrace('calltts:selected-provider-unavailable', { provider: 'kokoro', language: _language });
                return null;
            }
            try {
                if (_isWordShardEligible(text, _callOpts) && (speed == null || Number(speed) === 1) && !_forceRefresh) {
                    const shardUrl = await _tryWordShardAudio(text, _speechProfile, voiceName, _signal);
                    if (shardUrl) {
                        _ttsTrace('calltts:word-shard-ok', { voice: 'af_heart' });
                        return _emitResolvedProfile(shardUrl,
                            _resolutionProfile('local', 'kokoro-word-shard', null, 'af_heart', 1));
                    }
                }
                if (_isFastKokoroVoice(voiceName)) {
                    const targetFastVoice = _resolveFastKokoroVoice(voiceName);
                    if (!window._kokoroFastTTS?.ready || (typeof window._kokoroFastTTS.isVoiceReady === 'function' && !window._kokoroFastTTS.isVoiceReady(targetFastVoice))) {
                        await ensureKokoroFastTts(undefined, _signal, true, targetFastVoice);
                    }
                    if (!window._kokoroFastTTS?.ready) return null;
                    const fastUrl = await window._kokoroFastTTS.speak(cleanTextForLocalTTS(text), targetFastVoice, speed, _kokoroWordOpts({ signal: _signal, force: _forceRefresh }));
                    if (!fastUrl) return null;
                    return _emitResolvedProfile(fastUrl,
                        _resolutionProfile('local', 'kokoro-fast-browser', null, targetFastVoice, 1));
                }
                if (!window._kokoroTTS?.ready) await ensureKokoroTts(undefined, _signal);
                if (!window._kokoroTTS?.ready) return null;
                const localUrl = await window._kokoroTTS.speak(cleanTextForLocalTTS(text), voiceName, speed, _kokoroWordOpts({ signal: _signal, force: _forceRefresh }));
                if (!localUrl) return null;
                return _emitResolvedProfile(localUrl,
                    _resolutionProfile('local', 'kokoro-browser', null, _resolvedKokoroVoice(voiceName), 1));
            } catch (error) {
                if (_isAbortError(error)) throw error;
                _ttsTrace('calltts:selected-provider-failed', { provider: 'kokoro', error: _ttsDiagnosticCode(error) });
                return null;
            }
        }
        // Local-neural-first fast path (e.g. Typing Lab word-on-space & Listen first):
        // English: 32K Word-Shard Bank (0 ms) -> Kokoro Fast (~2.3 MB) -> ready Kokoro.
        // Non-English: Piper WASM (already ready/stored, or on-demand when allowLocalNeuralLoad === true).
        // Respects ttsProvider === 'off'/'browser' and voice === 'browser' (checked above),
        // and never triggers an unasked 88 MB full-Kokoro download.
        if (_callOpts.preferLocalNeural === true) {
            const _allowLocalNeuralLoad = _callOpts.allowLocalNeuralLoad === true;
            const _preferLocalText = cleanTextForLocalTTS(text);
            if (_preferLocalText.trim()) {
                if (_isEnglish) {
                    if (_isWordShardEligible(_preferLocalText, _callOpts) && (speed == null || Number(speed) === 1) && !_forceRefresh) {
                        const _preferShardUrl = await _tryWordShardAudio(_preferLocalText, _speechProfile, 'af_heart', _signal);
                        if (_preferShardUrl) {
                            _ttsTrace('calltts:prefer-local-word-shard-ok', { voice: 'af_heart' });
                            return _emitResolvedProfile(
                                _preferShardUrl,
                                _resolutionProfile('local', 'kokoro-word-shard', null, 'af_heart', 1)
                            );
                        }
                    }
                    try {
                        const _preferFastVoice = _resolveFastKokoroVoice(voiceName);
                        const _preferFastReadyNow = !!(window._kokoroFastTTS && window._kokoroFastTTS.ready && (typeof window._kokoroFastTTS.isVoiceReady !== 'function' || window._kokoroFastTTS.isVoiceReady(_preferFastVoice)));
                        let _preferFastEngine = _preferFastReadyNow ? window._kokoroFastTTS : null;
                        if (!_preferFastEngine && typeof window.__loadKokoroFastTTS === 'function' && (_allowLocalNeuralLoad || await kokoroFastModelOnDevice() || window._isDesktopBundledApp)) {
                            _preferFastEngine = await ensureKokoroFastTts(undefined, _signal, _allowLocalNeuralLoad, _preferFastVoice, _allowLocalNeuralLoad);
                        }
                        if (_preferFastEngine && _preferFastEngine.ready) {
                            const _preferFastOpts = _signal ? { signal: _signal, force: _forceRefresh } : (_forceRefresh ? { force: true } : undefined);
                            const _preferFastUrl = await _preferFastEngine.speak(_preferLocalText, _preferFastVoice, speed, _kokoroWordOpts(_preferFastOpts));
                            if (_preferFastUrl) {
                                _ttsTrace('calltts:prefer-local-kokoro-fast-ok', { voice: _preferFastVoice });
                                return _emitResolvedProfile(
                                    _preferFastUrl,
                                    _resolutionProfile('local', 'kokoro-fast-browser', null, _preferFastVoice, 1)
                                );
                            }
                        }
                    } catch (preferFastErr) {
                        if (_isAbortError(preferFastErr)) throw preferFastErr;
                        _ttsTrace('calltts:prefer-local-kokoro-fast-fail', { error: _ttsDiagnosticCode(preferFastErr) });
                    }
                    try {
                        if (window._kokoroTTS && window._kokoroTTS.ready) {
                            const _preferKokoroVoice = KOKORO_VOICE_PREFIX.test(String(voiceName || '')) ? voiceName : 'af_heart';
                            const _preferKokoroOpts = _signal ? { signal: _signal, force: _forceRefresh } : (_forceRefresh ? { force: true } : undefined);
                            const _preferKokoroUrl = await window._kokoroTTS.speak(_preferLocalText, _preferKokoroVoice, speed, _kokoroWordOpts(_preferKokoroOpts));
                            if (_preferKokoroUrl) {
                                _ttsTrace('calltts:prefer-local-kokoro-ok', { voice: _preferKokoroVoice });
                                return _emitResolvedProfile(
                                    _preferKokoroUrl,
                                    _resolutionProfile('local', 'kokoro-browser', null, _resolvedKokoroVoice(_preferKokoroVoice), 1)
                                );
                            }
                        }
                    } catch (preferKokoroErr) {
                        if (_isAbortError(preferKokoroErr)) throw preferKokoroErr;
                        _ttsTrace('calltts:prefer-local-kokoro-fail', { error: _ttsDiagnosticCode(preferKokoroErr) });
                    }
                } else {
                    try {
                        const _preferPiperLang = String(languageToTTSCode(_language) || '').split('-')[0].toLowerCase();
                        if (_piperSupportsNonEn(_preferPiperLang)) {
                            const _preferPiper = window._piperTTS || (typeof window.__loadPiperTTS === 'function' ? await ensurePiperTts() : null);
                            if (_preferPiper && typeof _preferPiper.speak === 'function') {
                                const _preferPiperReady = (typeof _preferPiper.isLanguageReady === 'function' && _preferPiper.isLanguageReady(_preferPiperLang))
                                    || (typeof _preferPiper.isLanguageStored === 'function' && await _preferPiper.isLanguageStored(_preferPiperLang));
                                const _preferPiperCanLoad = _allowLocalNeuralLoad && (typeof _preferPiper.supportsLanguage === 'function' ? _preferPiper.supportsLanguage(_preferPiperLang) : true);
                                if (_preferPiperReady || _preferPiperCanLoad) {
                                    const _preferPiperUrl = await _preferPiper.speak(_preferLocalText, _preferPiperLang, speed, { signal: _signal, force: _forceRefresh });
                                    if (_preferPiperUrl) {
                                        _ttsTrace('calltts:prefer-local-piper-ok', { lang: _preferPiperLang });
                                        return _emitResolvedProfile(
                                            _preferPiperUrl,
                                            _resolutionProfile('local', 'piper-browser', null, _resolvedPiperVoice(_preferPiperLang), 1, {
                                                languageCode: _preferPiperLang
                                            })
                                        );
                                    }
                                }
                            }
                        }
                    } catch (preferPiperErr) {
                        if (_isAbortError(preferPiperErr)) throw preferPiperErr;
                        _ttsTrace('calltts:prefer-local-piper-fail', { error: _ttsDiagnosticCode(preferPiperErr) });
                    }
                }
            }
        }
        // Canvas: Gemini TTS (primary, expressive, multilingual) → Kokoro/Piper (offline fallback)
        if (_isCanvasEnv && _earlyTtsProvider !== 'local') {
            // Hoisted so the end-of-branch diagnostics trace can report the
            // last Gemini failure even though attempts run in a nested block.
            var canvasLastErr = null;
            var _kokoroVoicePrefix = /^(af_|am_|bf_|bm_)/i;
            var _isFastVoice = _isFastKokoroVoice(voiceName);
            var _isKokoroVoice = typeof voiceName === 'string' && _kokoroVoicePrefix.test(voiceName);
            if (_isKokoroVoice && !_isEnglish) {
                const _geminiVoice = _resolveGeminiVoice(voiceName);
                console.log('[TTS] Kokoro voice "' + voiceName + '" cannot pronounce ' + _language + ' — switching to Gemini "' + _geminiVoice + '" for this call');
                voiceName = _geminiVoice;
                _isKokoroVoice = false;
                _isFastVoice = false;
            }
            if (!_isKokoroVoice && _isEnglish && PREFER_FAST_LOCAL_ENGLISH_IN_AUTO && !_preferOfflineNonEnglishPiper(languageToTTSCode(_language), _requestedVoice)) {
                _isFastVoice = true;
                _isKokoroVoice = true;
            }
            if (_isKokoroVoice) {
                console.log('[Canvas TTS] ' + (_isFastVoice ? 'Heart Fast' : 'Kokoro') + ' voice selected (' + voiceName + ') — skipping Gemini, using on-device voice directly');
            }
            const _canvasPreferPiper = _preferOfflineNonEnglishPiper(languageToTTSCode(_language), _requestedVoice);
            if (_canvasPreferPiper) {
                if (_isKokoroVoice) _isKokoroVoice = false;
                console.log('[Canvas TTS] Offline Piper preference active (' + _language + ') — skipping Gemini, using Piper directly');
            }
            if (!_isKokoroVoice && !_canvasPreferPiper) voiceName = _resolveGeminiVoice(voiceName);
            // Match the non-Canvas cache key exactly, including language. The
            // previous Canvas branch wrote a shorter key and never read it, so
            // a warmed sentence was synthesized again when playback asked.
            const canvasCacheKey = JSON.stringify([String(text || ''), voiceName, _speechProfile.cacheIdentity, 'natural-rate-v1', _geminiModel]);
            if (!_isKokoroVoice && !_canvasPreferPiper && !_forceRefresh && state.urlCache.has(canvasCacheKey)) {
                debugLog('callTTS Canvas cache HIT; characters:', String(text || '').length);
                _ttsTrace('calltts:cache-hit', { chars: String(text || '').length, voice: voiceName });
                return _emitResolvedProfile(
                    state.urlCache.get(canvasCacheKey),
                    _resolutionProfile('gemini', 'gemini-tts', _geminiModel, voiceName, 1, { cacheHit: true })
                );
            }
            if (_isKokoroVoice || _canvasPreferPiper) {
                // Intentional fall-through to Kokoro/Piper block below.
            } else if (window.__ttsGeminiAuthFailed && Date.now() < (state.authRetryAt || 0)) {
                // The Canvas-injected key was 401-rejected this session. Every
                // Gemini attempt is doomed until the token rotates, and each
                // one costs the caller a full fetch budget while a ready local
                // engine sits idle (field log 2026-07-20: Edit-Audio hung
                // minutes across three doomed attempts). Skip straight to the
                // local fallback; a single probe re-tests Gemini per cooldown.
                canvasLastErr = new Error('Gemini auth latched — skipped (probe in ' + Math.max(0, Math.round(((state.authRetryAt || 0) - Date.now()) / 1000)) + 's)');
                _ttsTrace('calltts:canvas-skip-authfailed', { probeInMs: Math.max(0, (state.authRetryAt || 0) - Date.now()) });
            } else if (Date.now() < (state.timeoutRetryAt || 0)) {
                const timeoutCooldownMs = Math.max(0, state.timeoutRetryAt - Date.now());
                canvasLastErr = new Error('Gemini timeout cooldown; using local audio');
                _ttsTrace('calltts:canvas-skip-timeout', { untilMs: timeoutCooldownMs });
                console.warn('[Canvas TTS] Gemini timeout cooldown active; using local fallback');
            } else if (Date.now() >= state.rateLimitedUntil) {
                // Honor the caller's retry budget here just as the non-Canvas
                // path does below. Karaoke deliberately uses 0 retries for
                // look-ahead and 1 retry for active playback; the former
                // hard-coded three attempts could add several seconds before
                // the learner heard the local/browser fallback.
                let canvasMaxAttempts = Math.max(
                    1,
                    (Number.isFinite(maxRetries) ? Math.max(0, Math.floor(maxRetries)) : 2) + 1
                );
                if (window.__ttsGeminiAuthFailed) {
                    // Latched but the cooldown expired (or was never armed):
                    // this call is the PROBE. One attempt only, and arm the
                    // cooldown up front so a failed probe stays cheap for the
                    // next five minutes of callers.
                    state.authRetryAt = Date.now() + 5 * 60000;
                    canvasMaxAttempts = 1;
                    _ttsTrace('calltts:canvas-auth-probe', null);
                }
                canvasLastErr = null;
                const fetchCanvasTTSBytes = async () => {
                    if (_signal) return fetchTTSBytes(text, voiceName, speed, _speechProfile, _signal, _callOpts.priority, _geminiModel);
                    // A waiting learner must never be glued to someone else's
                    // possibly-wedged request (field trace 2026-07-20: a Canvas
                    // fetch hung 60s before its 401 and every playback retry
                    // JOINED that zombie — a minute of dead air per join).
                    // Interactive callers always issue their OWN request (still
                    // registered, so background callers can piggyback on the
                    // fast one); background callers join only entries younger
                    // than the stale ceiling.
                    const isInteractive = _callOpts.priority === 'interactive';
                    let entry = callTTSInFlight.get(canvasCacheKey);
                    const entryAge = entry ? Date.now() - entry.startedAt : 0;
                    if (!entry || isInteractive || _forceRefresh || entryAge > CALLTTS_JOIN_MAX_AGE_MS) {
                        if (entry && entryAge > CALLTTS_JOIN_MAX_AGE_MS) {
                            _ttsTrace('calltts:inflight-stale-replaced', { chars: String(text || '').length, ageMs: entryAge });
                        }
                        entry = { promise: fetchTTSBytes(text, voiceName, speed, _speechProfile, null, _callOpts.priority, _geminiModel), startedAt: Date.now() };
                        callTTSInFlight.set(canvasCacheKey, entry);
                    } else {
                        debugLog('callTTS Canvas in-flight JOIN; characters:', String(text || '').length);
                        _ttsTrace('calltts:inflight-join', { chars: String(text || '').length });
                    }
                    try {
                        return await entry.promise;
                    } finally {
                        if (callTTSInFlight.get(canvasCacheKey) === entry) {
                            callTTSInFlight.delete(canvasCacheKey);
                        }
                    }
                };
                for (let canvasAttempt = 0; canvasAttempt < canvasMaxAttempts; canvasAttempt++) {
                    try {
                        console.log(`[Canvas TTS] Attempting Gemini TTS${canvasAttempt > 0 ? ` (retry ${canvasAttempt})` : ''}; characters:`, String(text || '').length, 'voice:', voiceName);
                        const ttsResult = await fetchCanvasTTSBytes();
                        console.log('[Canvas TTS] fetchTTSBytes result:', ttsResult ? 'got audio (' + (ttsResult.bytes?.length || 0) + ' bytes)' : 'null');
                        if (ttsResult) {
                            // A joined caller may resume after the owner already
                            // converted these bytes and populated the URL cache.
                            if (!_forceRefresh && state.urlCache.has(canvasCacheKey)) {
                                return _emitResolvedProfile(
                                    state.urlCache.get(canvasCacheKey),
                                    _resolutionProfile('gemini', 'gemini-tts', _geminiModel, voiceName, 1, { cacheHit: true, joined: true })
                                );
                            }
                            const { bytes: pcmBytes } = ttsResult;
                            const wavBuffer = pcmToWav(pcmBytes);
                            const blob = new Blob([wavBuffer], { type: 'audio/wav' });
                            const url = URL.createObjectURL(blob);
                            _cacheSet(canvasCacheKey, url);
                            console.log('[Canvas TTS] ✅ Gemini TTS succeeded!');
                            return _emitResolvedProfile(
                                url,
                                _resolutionProfile('gemini', 'gemini-tts', _geminiModel, voiceName, 1, { cacheHit: false })
                            );
                        }
                        throw new Error('fetchTTSBytes returned empty result');
                    } catch (e) {
                        canvasLastErr = e;
                        const msg = e?.message || '';
                        _ttsTrace('calltts:canvas-attempt-fail', {
                            attempt: canvasAttempt + 1,
                            of: canvasMaxAttempts,
                            error: _ttsDiagnosticCode(e),
                        });
                        if (_isAbortError(e) || _isManagedTtsBlocked(e)) { throw e; } // cancellation or deployment denial must not downgrade
                        if (msg.includes('429') || msg.includes('Rate Limited')) {
                            state.rateLimitedUntil = Date.now() + 60000;
                            window.__ttsGeminiQuotaFailed = true;
                            console.warn('[Canvas TTS] Rate limited; using local fallback:', _ttsDiagnosticCode(e));
                            break;
                        }
                        if (msg.includes('Missing API Key')) {
                            window.__ttsGeminiAuthFailed = true;
                            console.warn('[Canvas TTS] Missing API key; using local fallback:', _ttsDiagnosticCode(e));
                            break;
                        }
                        const isDeadlineTimeout = msg.includes('timeout after');
                        if (isDeadlineTimeout) {
                            // A SINGLE slow response used to arm a 60s cooldown
                            // and break with zero retries, so one hiccup handed
                            // a full minute of reading to the browser voice.
                            // Spend one retry first; a second strike is evidence
                            // the path really is slow and still arms the cooldown.
                            ttsTimeoutStrikes += 1;
                            if (ttsTimeoutStrikes < 2 && canvasAttempt < canvasMaxAttempts - 1) {
                                _ttsTrace('calltts:canvas-timeout-retry', { strike: ttsTimeoutStrikes });
                                console.warn('[Canvas TTS] Gemini timed out — retrying once before the cooldown:', _ttsDiagnosticCode(e));
                                await waitForTtsDelay(600, _signal);
                                continue;
                            }
                            state.timeoutRetryAt = Date.now() + TTS_TIMEOUT_COOLDOWN_MS;
                            _ttsTrace('calltts:canvas-timeout-fallback', { cooldownMs: TTS_TIMEOUT_COOLDOWN_MS, strikes: ttsTimeoutStrikes });
                            console.warn('[Canvas TTS] Gemini timed out; using local fallback:', _ttsDiagnosticCode(e));
                            break;
                        }
                        // finishReason=OTHER is a completed model refusal, not a
                        // transport failure. Repeating the same text/voice
                        // immediately produced another 5-10 second refusal in
                        // the field trace; fall through to local/browser audio
                        // after the first response instead.
                        if (msg.includes('model refused')) {
                            _ttsTrace('calltts:canvas-model-refusal-fallback', null);
                            console.warn('[Canvas TTS] Gemini refused this utterance; using local fallback');
                            break;
                        }
                        const isTransient = _isRetryableTtsError(msg);
                        if (isTransient && canvasAttempt < canvasMaxAttempts - 1) {
                            const backoffMs = 800 * Math.pow(2, canvasAttempt);
                            console.warn(`[Canvas TTS] Transient error — retrying in ${backoffMs}ms (attempt ${canvasAttempt + 2}/${canvasMaxAttempts})`, _ttsDiagnosticCode(e));
                            await waitForTtsDelay(backoffMs, _signal);
                            continue;
                        }
                        console.warn('[Canvas TTS] Gemini unavailable after retries; using local fallback:', _ttsDiagnosticCode(e));
                        if (msg.includes('401') || msg.includes('403') || msg.includes('API key')) {
                            window.__ttsGeminiAuthFailed = true;
                        }
                        break;
                    }
                }
            } else {
                console.warn('[Canvas TTS] Gemini rate-limited, using local fallback');
                _ttsTrace('calltts:rate-limit-cooldown', { untilMs: Math.max(0, state.rateLimitedUntil - Date.now()) });
                window.__ttsGeminiQuotaFailed = true;
            }
            // Fallback: Heart Fast (~2.3 MB) / Kokoro (English) or Piper (multilingual) — works offline
            if (!window._kokoroFastTTS?.ready && !window._kokoroTTS?.ready && !window.__kokoroTTSDownloading && !window.__kokoroFastTTSDownloading) {
              if (!window.__kokoroOfferShown && !window.__kokoroOfferDeclined && (window.__ttsGeminiQuotaFailed || window.__ttsGeminiAuthFailed)) {
                window.__kokoroOfferShown = true;
                if (setShowKokoroOfferModal) setShowKokoroOfferModal(true);
              }
            }
            const ttsLang = languageToTTSCode(_language);
            const localTtsText = cleanTextForLocalTTS(text, ttsLang);
            if (!window._piperTTS && (ttsLang !== 'en' || _canvasPreferPiper)) {
                await ensurePiperTts();
            }
            if (ttsLang === 'en') {
                if (_canvasPreferPiper) {
                    try {
                        if (window._piperTTS && window._piperTTS.supportsLanguage?.('en')) {
                            const url = await window._piperTTS.speak(localTtsText, 'en', speed, { signal: _signal, force: _forceRefresh });
                            if (url) {
                                _ttsTrace('calltts:piper-en-selected-ok', null);
                                return _emitResolvedProfile(
                                    url,
                                    _resolutionProfile('local', 'piper-browser', null, _resolvedPiperVoice('en'), 1, {
                                        languageCode: 'en'
                                    })
                                );
                            }
                        }
                    } catch (e) {
                        if (_isAbortError(e)) throw e;
                        console.warn('[Canvas TTS] Piper en opt-in failed:', _ttsDiagnosticCode(e));
                        _ttsTrace('calltts:piper-en-selected-fail', { error: _ttsDiagnosticCode(e) });
                    }
                }
                try {
                    // Wake an already-downloaded engine rather than skipping
                    // straight to the browser voice. Piper has had this lazy
                    // ensure since it landed; Kokoro never did, so a refresh
                    // (which clears window._kokoroTTS but not the cached model)
                    // pinned English readers to the browser voice for the rest
                    // of the session. ensureKokoroTts is a no-op unless the
                    // model is genuinely on THIS device or we are the desktop
                    // build, so it cannot start a surprise 88MB download for a
                    // QR student on a phone.
                    // A passage that began on the fallback voice keeps it (see _kokoroLock).
                    const _kokoroLockedOut = _isKokoroVoice && _kokoroLock && _kokoroLock.engine === 'fallback';
                    if (_kokoroLockedOut) _ttsTrace('calltts:kokoro-locked', null);
                    const _canvasKokoroVoice = _kokoroVoicePrefix.test(String(voiceName || '')) ? voiceName : 'af_heart';
                    if (!_kokoroLockedOut && _isWordShardEligible(localTtsText, _callOpts) && (speed == null || Number(speed) === 1) && !_forceRefresh) {
                        const _canvasShardUrl = await _tryWordShardAudio(localTtsText, _speechProfile, _canvasKokoroVoice, _signal);
                        if (_canvasShardUrl) {
                            _ttsTrace('calltts:word-shard-ok', { voice: 'af_heart', fallbackFrom: _isKokoroVoice ? null : 'gemini' });
                            if (_isKokoroVoice && _kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'kokoro';
                            return _emitResolvedProfile(
                                _canvasShardUrl,
                                _resolutionProfile('local', 'kokoro-word-shard', null, 'af_heart', 1, {
                                    fallbackFrom: _isKokoroVoice ? null : 'gemini'
                                })
                            );
                        }
                    }
                    if (!_kokoroLockedOut && (_isFastVoice || (!_isKokoroVoice && (window._kokoroFastTTS?.ready || await kokoroFastModelOnDevice())))) {
                        try {
                            const targetFastVoice = _resolveFastKokoroVoice(voiceName);
                            if (!window._kokoroFastTTS?.ready || (typeof window._kokoroFastTTS.isVoiceReady === 'function' && !window._kokoroFastTTS.isVoiceReady(targetFastVoice))) {
                                await ensureKokoroFastTts(undefined, _signal, _isFastVoice, targetFastVoice);
                            }
                            if (window._kokoroFastTTS && window._kokoroFastTTS.ready) {
                                const fastOpts = _signal ? { signal: _signal, force: _forceRefresh } : (_forceRefresh ? { force: true } : undefined);
                                const fastUrl = await window._kokoroFastTTS.speak(localTtsText, targetFastVoice, speed, _kokoroWordOpts(fastOpts));
                                if (fastUrl) {
                                    _ttsTrace('calltts:kokoro-fast-ok', { voice: targetFastVoice, explicit: !!_isFastVoice });
                                    if (_isKokoroVoice && _kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'kokoro';
                                    return _emitResolvedProfile(
                                        fastUrl,
                                        _resolutionProfile('local', 'kokoro-fast-browser', null, targetFastVoice, 1, {
                                            fallbackFrom: _isFastVoice ? null : 'gemini'
                                        })
                                    );
                                }
                            }
                        } catch (fastErr) {
                            if (_isAbortError(fastErr)) throw fastErr;
                            console.warn('[Canvas TTS] Heart Fast failed — checking full Kokoro/fallback:', _ttsDiagnosticCode(fastErr));
                            _ttsTrace('calltts:kokoro-fast-fail', { error: _ttsDiagnosticCode(fastErr) });
                        }
                    }
                    if (!_kokoroLockedOut && !_isFastVoice && (!window._kokoroTTS || !window._kokoroTTS.ready)) await ensureKokoroTts(undefined, _signal);
                    if (!_kokoroLockedOut && !_isFastVoice && window._kokoroTTS && window._kokoroTTS.ready) {
                        // callTTS promises one COMPLETE playable URL. The streaming
                        // API returns only its first chunk and requires chainPlay,
                        // which karaoke and most read-aloud callers do not use.
                        // Kokoro only knows its own voice ids — a Gemini name
                        // ('Kore') passed through raw made the engine return
                        // nothing, SILENTLY, while ready (field log 2026-07-20).
                        const kokoroVoice = _kokoroVoicePrefix.test(String(voiceName || '')) ? voiceName : 'af_heart';
                        // Preserve the loader's ownership contract: a signal-free
                        // prewarm owns shareable background work, while an active
                        // request with an upstream signal remains cancellable.
                        // Manufacturing a controller for prewarm made every call
                        // look signal-owned, so Kokoro could not register it in
                        // its background in-flight map and active playback ran a
                        // duplicate generation.
                        const kokoroController = _signal && typeof AbortController !== 'undefined'
                            ? new AbortController()
                            : null;
                        const kokoroSpeakOptions = _signal
                            ? { signal: kokoroController?.signal || _signal, force: _forceRefresh }
                            : (_forceRefresh ? { force: true } : undefined);
                        let kokoroTimedOut = false;
                        const relayKokoroAbort = () => { try { kokoroController?.abort(); } catch (_) {} };
                        if (_signal && kokoroController) {
                            if (_signal.aborted) relayKokoroAbort();
                            else { try { _signal.addEventListener?.('abort', relayKokoroAbort, { once: true }); } catch (_) {} }
                        }
                        let kokoroTimer = null;
                        try {
                            const url = await Promise.race([
                                window._kokoroTTS.speak(localTtsText, kokoroVoice, speed, _kokoroWordOpts(kokoroSpeakOptions)),
                                new Promise((_, reject) => {
                                    kokoroTimer = setTimeout(() => {
                                        kokoroTimedOut = true;
                                        relayKokoroAbort();
                                        reject(new Error('kokoro fallback timeout (60s)'));
                                    }, 60000);
                                }),
                            ]);
                            if (url) {
                                _ttsTrace('calltts:kokoro-fallback-ok', { voice: kokoroVoice });
                                if (_isKokoroVoice && _kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'kokoro';
                                return _emitResolvedProfile(
                                    url,
                                    _resolutionProfile('local', 'kokoro-browser', null, _resolvedKokoroVoice(kokoroVoice), 1, {
                                        fallbackFrom: _isKokoroVoice ? null : 'gemini'
                                    })
                                );
                            }
                            _ttsTrace('calltts:kokoro-fallback-empty', { voice: kokoroVoice });
                        } catch (kokoroError) {
                            if (kokoroTimedOut) throw new Error('kokoro fallback timeout (60s)');
                            throw kokoroError;
                        } finally {
                            if (kokoroTimer) clearTimeout(kokoroTimer);
                            try { _signal?.removeEventListener?.('abort', relayKokoroAbort); } catch (_) {}
                        }
                    }
                } catch (e) {
                    if (_isAbortError(e)) throw e;
                    console.warn('[Canvas TTS] Kokoro fallback failed:', _ttsDiagnosticCode(e));
                    _ttsTrace('calltts:kokoro-fallback-fail', { error: _ttsDiagnosticCode(e) });
                }
                try {
                    if (PIPER_HANDLES_ENGLISH && window._piperTTS) {
                        const url = await window._piperTTS.speak(localTtsText, 'en', speed, { signal: _signal, force: _forceRefresh });
                        if (url) {
                            _ttsTrace('calltts:piper-fallback-ok', null);
                            if (_isKokoroVoice && _kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'fallback';
                            return _emitResolvedProfile(
                                url,
                                _resolutionProfile('local', 'piper-browser', null, _resolvedPiperVoice('en'), 1, {
                                    languageCode: 'en',
                                    fallbackFrom: 'gemini'
                                })
                            );
                        }
                    }
                } catch (e) {
                    if (_isAbortError(e)) throw e;
                    console.warn('[Canvas TTS] Piper en fallback failed:', _ttsDiagnosticCode(e));
                    _ttsTrace('calltts:piper-fallback-fail', { error: _ttsDiagnosticCode(e) });
                }
            } else {
                try {
                    if (window._piperTTS && window._piperTTS.supportsLanguage?.(ttsLang)) {
                        const url = await window._piperTTS.speak(localTtsText, ttsLang, speed, { signal: _signal, force: _forceRefresh });
                        if (url) {
                            _ttsTrace('calltts:piper-fallback-ok', { lang: ttsLang });
                            return _emitResolvedProfile(
                                url,
                                _resolutionProfile('local', 'piper-browser', null, _resolvedPiperVoice(ttsLang), 1, {
                                    languageCode: ttsLang,
                                    fallbackFrom: 'gemini'
                                })
                            );
                        }
                    }
                } catch (e) {
                    if (_isAbortError(e)) throw e;
                    console.warn('[Canvas TTS] Piper', ttsLang, 'fallback failed:', _ttsDiagnosticCode(e));
                    _ttsTrace('calltts:piper-fallback-fail', { lang: ttsLang, error: _ttsDiagnosticCode(e) });
                }
            }
            // Nothing on the Canvas cascade produced audio: the caller will
            // fall back to the device/browser voice. Record WHY we got here.
            _ttsTrace('calltts:canvas-null', {
                chars: String(text || '').length,
                lastError: canvasLastErr ? _ttsDiagnosticCode(canvasLastErr) : null,
                quotaFailed: !!window.__ttsGeminiQuotaFailed,
                authFailed: !!window.__ttsGeminiAuthFailed,
            });
            if (_isKokoroVoice && _kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'fallback';
            return null;
        }
        // ─── Desktop/Firebase: a selected Kokoro voice speaks through the local engine ───
        // The Canvas branch above has always routed af_/am_/bf_/bm_ voices to the
        // in-browser Kokoro engine, but this non-Canvas path sent them to the
        // AIProvider/Gemini instead: Gemini 400s on non-Gemini voice names, every
        // caller's catch lands on browser speechSynthesis, and the model that the
        // header picker downloads (and desktop/Firebase boot auto-loads) never speaks.
        var _kokoroDeferredToGemini = false;
        // Routing breadcrumb for the Setup Health card / diagnostics: which leg
        // actually served (or refused) the last read-aloud, and why.
        var _routeNote = function (route, detail) {
            try { window.__ttsLastRoute = { at: Date.now(), fn: 'callTTS', voice: String(voiceName || ''), route: route, detail: detail || '' }; } catch (_) {}
            // Same breadcrumb, durable form: the Setup Health card shows only
            // the LAST route; the trace keeps the sequence for diagnostics.
            _ttsTrace('route:' + route, { voice: String(voiceName || ''), detail: detail || '' });
        };
        // Keyless installs have NO usable cloud voice: once the local engine is
        // ready it should serve EVERY voice name (the engine's resolveVoice maps
        // Gemini names like 'Kore' to Kokoro equivalents). Without this, any
        // stale cloud voice name in storage pinned keyless users to the browser
        // voice even with a ready engine. Explicit 'browser' choice and
        // provider-managed TTS (Edge/off) are respected.
        var _cfgTtsEarly = getAiUserConfig();
        var _provTtsEarly = (_cfgTtsEarly && _cfgTtsEarly.ttsProvider) || 'auto';
        var _provIsLocalAI = _usesLocalTtsBackend(_cfgTtsEarly);
        // 'local' does NOT block Kokoro (field-caught 2026-07-06, the last bug
        // of the batch): the "Local TTS" setting predates the in-browser
        // engine and pointed only at self-hosted Kokoro-FastAPI (:8880) /
        // Edge-TTS (:5500) servers a desktop install doesn't run — picking
        // "Local TTS" ironically skipped the REAL local voice and landed on
        // the browser fallback. The in-browser engine is now the FIRST leg of
        // that cascade; the provider servers stay second for setups that run them.
        var _providerHandlesTts = _provTtsEarly === 'browser' || _provTtsEarly === 'off' || (_provTtsEarly === 'auto' && _provIsLocalAI);
        var _explicitPiperPreferred = _preferOfflineNonEnglishPiper(languageToTTSCode(_language), _requestedVoice);
        if (_explicitPiperPreferred && _provTtsEarly !== 'browser' && _provTtsEarly !== 'off') {
            try {
                const piper = window._piperTTS || await ensurePiperTts();
                const piperLanguage = languageToTTSCode(_language);
                if (piper?.supportsLanguage?.(piperLanguage)) {
                    const piperUrl = await piper.speak(cleanTextForLocalTTS(text, piperLanguage), piperLanguage, speed, { signal: _signal, force: _forceRefresh });
                    if (piperUrl) {
                        _routeNote('piper', 'local Piper voice selected: ' + piperLanguage);
                        return _emitResolvedProfile(
                            piperUrl,
                            _resolutionProfile('local', 'piper-browser', null, _resolvedPiperVoice(piperLanguage), 1, {
                                languageCode: piperLanguage
                            })
                        );
                    }
                }
            } catch (error) {
                if (_isAbortError(error)) throw error;
                _routeNote('piper-failed', _ttsDiagnosticCode(error));
            }
        }
        var _kokoroFastSelected = _isFastKokoroVoice(voiceName);
        var _kokoroPreferred = typeof voiceName === 'string' && KOKORO_VOICE_PREFIX.test(voiceName);
        var _localTtsChosen = (_provTtsEarly === 'local' || (_provTtsEarly === 'auto' && _provIsLocalAI)) && typeof voiceName === 'string' && voiceName !== 'browser';
        var _kokoroKeyless = !_isCanvasEnv && !_cloudKeyUsable() && !_providerHandlesTts && typeof voiceName === 'string' && voiceName !== 'browser';
        var _autoFastEnglish = PREFER_FAST_LOCAL_ENGLISH_IN_AUTO && _isEnglish && !_providerHandlesTts && typeof voiceName === 'string' && voiceName !== 'browser';
        if ((_kokoroPreferred || _localTtsChosen || _kokoroKeyless || _autoFastEnglish) && _isEnglish && !(_kokoroLock && _kokoroLock.engine === 'fallback') && _isWordShardEligible(text, _callOpts) && (speed == null || Number(speed) === 1) && !_forceRefresh) {
            const _targetKokoroVoice = _kokoroPreferred ? voiceName : 'af_heart';
            const _shardUrl = await _tryWordShardAudio(text, _speechProfile, _targetKokoroVoice, _signal);
            if (_shardUrl) {
                _routeNote('kokoro-word-shard', _kokoroPreferred ? 'kokoro voice selected' : 'keyless reroute');
                if (_kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'kokoro';
                return _emitResolvedProfile(
                    _shardUrl,
                    _resolutionProfile('local', 'kokoro-word-shard', null, 'af_heart', 1)
                );
            }
        }
        if (_kokoroPreferred || _localTtsChosen || _kokoroKeyless || _autoFastEnglish) {
            if (!_isEnglish) {
                console.log('[TTS] Kokoro voice "' + voiceName + '" cannot pronounce ' + _language + ' — deferring to cloud voices for this call');
                _routeNote('kokoro-skip', 'non-English content: ' + _language);
                _kokoroDeferredToGemini = true;
            } else if (_kokoroLock && _kokoroLock.engine === 'fallback') {
                // The passage began on another voice; switching mid-passage is worse than waiting.
                _routeNote('kokoro-locked', 'passage started on a fallback voice');
                _kokoroDeferredToGemini = true;
            } else if (_kokoroFastSelected || (!_kokoroPreferred && (window._kokoroFastTTS?.ready || await kokoroFastModelOnDevice() || (_autoFastEnglish && typeof window.__loadKokoroFastTTS === 'function')))) {
                try {
                    const targetFastVoice = _resolveFastKokoroVoice(voiceName);
                    const fastReadyNow = !!(window._kokoroFastTTS && window._kokoroFastTTS.ready && (typeof window._kokoroFastTTS.isVoiceReady !== 'function' || window._kokoroFastTTS.isVoiceReady(targetFastVoice)));
                    const fastEngine = fastReadyNow
                        ? window._kokoroFastTTS
                        : await ensureKokoroFastTts(undefined, _signal, _kokoroFastSelected || _autoFastEnglish, targetFastVoice);
                    if (fastEngine && fastEngine.ready) {
                        const fastUrl = await fastEngine.speak(cleanTextForLocalTTS(text), targetFastVoice, speed, _kokoroWordOpts({ signal: _signal, force: _forceRefresh }));
                        if (fastUrl) {
                            _routeNote('kokoro-fast', _kokoroFastSelected ? 'fast on-device voice selected' : 'keyless/local fast reroute');
                            if (_kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'kokoro';
                            return _emitResolvedProfile(
                                fastUrl,
                                _resolutionProfile('local', 'kokoro-fast-browser', null, targetFastVoice, 1)
                            );
                        }
                    }
                    _routeNote('kokoro-fast-empty', 'heart-fast returned no audio');
                    _kokoroDeferredToGemini = true;
                } catch (e) {
                    if (_isAbortError(e)) { throw e; }
                    console.warn('[TTS] Heart Fast engine failed — deferring to provider/cloud voices:', _ttsDiagnosticCode(e));
                    _kokoroDeferredToGemini = true;
                }
            } else if (window._kokoroTTS && window._kokoroTTS.ready) {
                try {
                    // Generic callTTS callers consume a single URL, so return a
                    // complete WAV instead of silently dropping later stream chunks.
                    // AlloBot keeps using callTTSDirect + chainPlay for true streaming.
                    const kokoroUrl = await window._kokoroTTS.speak(cleanTextForLocalTTS(text), voiceName, speed, _kokoroWordOpts({ signal: _signal, force: _forceRefresh }));
                    if (kokoroUrl) {
                        _routeNote('kokoro', _kokoroPreferred ? 'kokoro voice selected' : 'keyless reroute');
                        if (_kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'kokoro';
                        return _emitResolvedProfile(
                            kokoroUrl,
                            _resolutionProfile('local', 'kokoro-browser', null, _resolvedKokoroVoice(voiceName), 1)
                        );
                    }
                    _routeNote('kokoro-empty', 'engine returned no audio');
                    _kokoroDeferredToGemini = true; // engine returned nothing
                } catch (e) {
                    if (_isAbortError(e)) { throw e; }
                    console.warn('[TTS] Kokoro engine failed — deferring to provider/cloud voices:', _ttsDiagnosticCode(e));
                    _kokoroDeferredToGemini = true;
                }
            } else if (await ensureKokoroTts(undefined, _signal)) {
                // The engine was not live, but the model IS on this device (or
                // we are desktop), so wake it and speak now. Previously this
                // case only ever kicked a background load and returned, handing
                // the CURRENT utterance to the cloud or the browser voice —
                // which is what a learner actually hears.
                try {
                    const wokenUrl = await window._kokoroTTS.speak(cleanTextForLocalTTS(text), voiceName, speed, _kokoroWordOpts({ signal: _signal, force: _forceRefresh }));
                    if (wokenUrl) {
                        _routeNote('kokoro', 'engine woken from on-device model');
                        if (_kokoroLock && !_kokoroLock.engine) _kokoroLock.engine = 'kokoro';
                        return _emitResolvedProfile(
                            wokenUrl,
                            _resolutionProfile('local', 'kokoro-browser', null, _resolvedKokoroVoice(voiceName), 1)
                        );
                    }
                    _routeNote('kokoro-empty', 'woken engine returned no audio');
                    _kokoroDeferredToGemini = true;
                } catch (e) {
                    if (_isAbortError(e)) { throw e; }
                    console.warn('[TTS] Woken Kokoro engine failed — deferring to provider/cloud voices:', _ttsDiagnosticCode(e));
                    _kokoroDeferredToGemini = true;
                }
            } else if (window._isDesktopBundledApp) {
                // Engine missing OR loaded-but-never-ready: kick a background
                // (re)load for future calls. The ready gate matters — a failed
                // first init (e.g. the ~86MB voice download racing a multi-GB
                // LLM download on first desktop boot, or a truncated cache)
                // leaves window._kokoroTTS PRESENT with ready=false forever;
                // without re-init here every call silently lands on the
                // browser voice. __loadKokoroTTS re-runs init when not ready.
                // The configured provider still sees the ORIGINAL voice —
                // OpenAI-compatible local TTS servers (Kokoro-FastAPI) accept
                // af_* natively; only the Gemini leg needs a Gemini voice.
                if (window.__loadKokoroTTS && !window.__kokoroTTSDownloading) {
                    window.__kokoroTTSDownloading = true;
                    Promise.resolve(window.__loadKokoroTTS()).then(function () { window.__kokoroTTSDownloading = false; }, function () { window.__kokoroTTSDownloading = false; });
                }
                _routeNote('kokoro-not-ready', 'engine preparing — background (re)init kicked');
                _kokoroDeferredToGemini = true;
            } else {
                // Off-desktop (CDN student shell, hosted origins, Canvas) the
                // ~88MB engine must NEVER download without an explicit user
                // action (voice picker, offer modal, Word Sounds button) —
                // QR students on phones were getting silent model downloads.
                // This call falls through to provider/cloud/browser voices.
                _routeNote('kokoro-not-ready', 'engine not downloaded — automatic download is desktop-only');
                _kokoroDeferredToGemini = true;
            }
            if (_kokoroLock && !_kokoroLock.engine && _isEnglish && _kokoroDeferredToGemini) _kokoroLock.engine = 'fallback';
        }

        if (!_isEnglish && (_localTtsChosen || _kokoroKeyless || _preferOfflineNonEnglishPiper(languageToTTSCode(_language)))) {
            try {
                const piper = window._piperTTS || await ensurePiperTts();
                const piperLanguage = languageToTTSCode(_language);
                if (piper?.supportsLanguage?.(piperLanguage)) {
                    const piperUrl = await piper.speak(cleanTextForLocalTTS(text, piperLanguage), piperLanguage, speed, { signal: _signal, force: _forceRefresh });
                    if (piperUrl) {
                        _routeNote('piper', 'local multilingual fallback: ' + piperLanguage);
                        return _emitResolvedProfile(
                            piperUrl,
                            _resolutionProfile('local', 'piper-browser', null, _resolvedPiperVoice(piperLanguage), 1, {
                                languageCode: piperLanguage
                            })
                        );
                    }
                }
            } catch (error) {
                if (_isAbortError(error)) throw error;
                _routeNote('piper-failed', _ttsDiagnosticCode(error));
            }
        }

        // ─── AIProvider TTS routing ───────────────────────────────────
        const _aiUserConfig = getAiUserConfig();
        const _ai = getAi();
        const _ttsOvr = _aiUserConfig?.ttsProvider || 'auto';
        const _isLocalAI = _usesLocalTtsBackend(_aiUserConfig);
        if (_ttsOvr === 'local' || _ttsOvr === 'browser' || _ttsOvr === 'off' || (_ttsOvr === 'auto' && _isLocalAI)) {
            try {
                const result = await _ai.textToSpeech(text, { voice: voiceName, speed, language: _language, locale: _speechProfile.locale, dialect: _speechProfile.dialect, signal: _signal, force: _forceRefresh });
                _routeNote('provider', 'ttsProvider=' + _ttsOvr);
                return _emitResolvedProfile(
                    result,
                    _resolutionProfile(
                        (_ttsOvr === 'auto' && _isLocalAI) ? 'local' : _ttsOvr,
                        'ai-provider-' + ((_aiUserConfig && _aiUserConfig.backend) || 'custom'),
                        (_ai && _ai.models && _ai.models.tts) || (_aiUserConfig && _aiUserConfig.models && _aiUserConfig.models.tts) || null,
                        voiceName,
                        1
                    )
                );
            } catch (e) {
                if (_isAbortError(e)) throw e;
                if (e?.useBrowserTts || e?.code === 'BROWSER_TTS_REQUIRED' || _ttsOvr === 'browser') {
                    _routeNote('browser-required', 'ttsProvider=' + _ttsOvr);
                    return null;
                }
                if (_isManagedTtsBlocked(e)) throw e;
                console.warn('[callTTS] AIProvider TTS failed:', _ttsDiagnosticCode(e));
                if (_ttsOvr === 'local' || (_ttsOvr === 'auto' && _isLocalAI)) return null;
            }
        }
        if (_kokoroDeferredToGemini && KOKORO_VOICE_PREFIX.test(voiceName)) {
            voiceName = _resolveGeminiVoice(voiceName);
            console.warn('[TTS] Kokoro voice unavailable for this call — using Gemini "' + voiceName + '"');
        }
        voiceName = _resolveGeminiVoice(voiceName);
        const cacheKey = JSON.stringify([String(text || ''), voiceName, _speechProfile.cacheIdentity, 'natural-rate-v1', _geminiModel]);
        if (!_forceRefresh && state.urlCache.has(cacheKey)) {
            debugLog("⚡ callTTS cache HIT; characters:", String(text || '').length);
            return _emitResolvedProfile(
                state.urlCache.get(cacheKey),
                _resolutionProfile('gemini', 'gemini-tts', _geminiModel, voiceName, 1, { cacheHit: true })
            );
        }
        const localAfterGemini = async () => {
            if (_isEnglish) {
                const localVoice = KOKORO_VOICE_PREFIX.test(voiceName) ? voiceName : 'af_heart';
                if (_isWordShardEligible(text, _callOpts) && (speed == null || Number(speed) === 1) && !_forceRefresh) {
                    const shardUrl = await _tryWordShardAudio(cleanTextForLocalTTS(text), _speechProfile, localVoice, _signal);
                    if (shardUrl) return _emitResolvedProfile(shardUrl, _resolutionProfile('local', 'kokoro-word-shard', null, 'af_heart', 1, { fallbackFrom: 'gemini' }));
                }
                try {
                    if (window._kokoroFastTTS?.ready || await kokoroFastModelOnDevice()) {
                        if (!window._kokoroFastTTS?.ready) await ensureKokoroFastTts(undefined, _signal, false);
                        if (window._kokoroFastTTS?.ready) {
                            const fastUrl = await window._kokoroFastTTS.speak(cleanTextForLocalTTS(text), FAST_KOKORO_VOICE_ID, speed, _kokoroWordOpts({ signal: _signal, force: _forceRefresh }));
                            if (fastUrl) return _emitResolvedProfile(fastUrl, _resolutionProfile('local', 'kokoro-fast-browser', null, FAST_KOKORO_VOICE_ID, 1, { fallbackFrom: 'gemini' }));
                        }
                    }
                } catch (error) { if (_isAbortError(error)) throw error; }
                try {
                    if (!window._kokoroTTS?.ready) await ensureKokoroTts(undefined, _signal);
                    if (window._kokoroTTS?.ready) {
                        const url = await window._kokoroTTS.speak(cleanTextForLocalTTS(text), localVoice, speed, _kokoroWordOpts({ signal: _signal, force: _forceRefresh }));
                        if (url) return _emitResolvedProfile(url, _resolutionProfile('local', 'kokoro-browser', null, localVoice, 1, { fallbackFrom: 'gemini' }));
                    }
                } catch (error) { if (_isAbortError(error)) throw error; }
            }
        if (!_isEnglish) {
            try {
                const piperLast = window._piperTTS || await ensurePiperTts();
                const piperLastLanguage = languageToTTSCode(_language);
                if (piperLast?.supportsLanguage?.(piperLastLanguage)) {
                    const piperLastUrl = await piperLast.speak(cleanTextForLocalTTS(text, piperLastLanguage), piperLastLanguage, speed, { signal: _signal, force: _forceRefresh });
                    if (piperLastUrl) {
                        _routeNote('piper', 'cloud voice declined; local multilingual voice served ' + piperLastLanguage);
                        return _emitResolvedProfile(
                            piperLastUrl,
                            _resolutionProfile('local', 'piper-browser', null, _resolvedPiperVoice(piperLastLanguage), 1, {
                                languageCode: piperLastLanguage,
                                fallbackFrom: 'gemini'
                            })
                        );
                    }
                }
            } catch (piperLastError) {
                if (_isAbortError(piperLastError)) throw piperLastError;
                // Piper reports its own failures to the console and returns
                // null; a raw engine message must never reach a learner.
                _routeNote('piper-failed', 'local multilingual voice could not serve this sentence');
            }
        }
            return null;
        };
        if (Date.now() < state.rateLimitedUntil) {
            return localAfterGemini();
        }
        // Keyless install (desktop Built-in Engine, no cloud account): the
        // Gemini TTS leg can NEVER succeed — every attempt is a guaranteed
        // 400 + retries + an error-report entry. Skip it silently (one log
        // per session); callers fall to the browser voice until Kokoro is up.
        if (!_isCanvasEnv && !_cloudKeyUsable()) {
            if (typeof window !== 'undefined' && !window.__ttsKeylessLogged) {
                window.__ttsKeylessLogged = true;
                console.log('[TTS] No cloud TTS key — cloud voice skipped; local Kokoro/browser voices handle read-aloud.');
            }
            _routeNote('keyless-skip', 'no cloud key; caller falls back to the browser voice');
            return null;
        }
        const fetchSharedTTSBytes = async () => {
            if (_signal) return fetchTTSBytes(text, voiceName, speed, _speechProfile, _signal, _callOpts.priority, _geminiModel);
            // Same zombie-protection as the Canvas branch: interactive callers
            // never join, background callers never join a stale entry.
            const isInteractive = _callOpts.priority === 'interactive';
            let entry = callTTSInFlight.get(cacheKey);
            const entryAge = entry ? Date.now() - entry.startedAt : 0;
            if (!entry || isInteractive || _forceRefresh || entryAge > CALLTTS_JOIN_MAX_AGE_MS) {
                entry = { promise: fetchTTSBytes(text, voiceName, speed, _speechProfile, null, _callOpts.priority, _geminiModel), startedAt: Date.now() };
                callTTSInFlight.set(cacheKey, entry);
            } else {
                debugLog('callTTS in-flight JOIN; characters:', String(text || '').length);
            }
            try {
                return await entry.promise;
            } finally {
                if (callTTSInFlight.get(cacheKey) === entry) callTTSInFlight.delete(cacheKey);
            }
        };
        let lastError = null;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                const ttsResult = await fetchSharedTTSBytes();
                if (!ttsResult) { throw new Error("[TTS] fetchTTSBytes returned no audio data"); }
                // The owner of a joined request may already have cached its URL.
                if (!_forceRefresh && state.urlCache.has(cacheKey)) {
                    return _emitResolvedProfile(
                        state.urlCache.get(cacheKey),
                        _resolutionProfile('gemini', 'gemini-tts', _geminiModel, voiceName, 1, { cacheHit: true, joined: true })
                    );
                }
                const { bytes: pcmBytes } = ttsResult;
                const wavBuffer = pcmToWav(pcmBytes);
                const blob = new Blob([wavBuffer], { type: 'audio/wav' });
                const url = URL.createObjectURL(blob);
                _cacheSet(cacheKey, url);
                return _emitResolvedProfile(
                    url,
                    _resolutionProfile('gemini', 'gemini-tts', _geminiModel, voiceName, 1, { cacheHit: false })
                );
            } catch (e) {
                lastError = e;
                if (_isAbortError(e) || _isManagedTtsBlocked(e)) { throw e; } // cancellation or deployment denial must not retry
                if (e && e.code === 'TTS_DISABLED') { return null; }
                if (e.message?.includes('Missing API Key')) {
                    throw e;
                }
                const isRateLimit = e.message?.includes('429') || e.message?.includes('Rate Limited');
                if (isRateLimit) {
                    state.rateLimitedUntil = Date.now() + 60000;
                    console.warn(`[TTS] ⚠️ Attempt ${attempt + 1} got 429 — 60s cooldown activated, skipping remaining retries.`);
                    break;
                }
                if (attempt < maxRetries) {
                    const delay = 1000 * (attempt + 1);
                    console.warn(`[TTS-Bot] ⚠️ Attempt ${attempt + 1} failed, will retry...`, _ttsDiagnosticCode(e));
                    await waitForTtsDelay(delay, _signal);
                }
            }
        }
        warnLog("[TTS] All retries exhausted; characters:", String(text || '').length, 'code:', _ttsDiagnosticCode(lastError));
        // ── V4: non-English had no engine between the cloud and the checkbox ──
        // English fails soft: Gemini -> Kokoro -> browser, and Kokoro is tried
        // inside this function. Every other language went Gemini -> (nothing) ->
        // the "Browser-voice fallback" checkbox, which is off by default. So
        // when Gemini declined a Spanish sentence the learner got silence, and
        // ticking a checkbox labelled "browser voice" appeared to be what made
        // Gemini work. It never was: it was the only remaining leg.
        //
        // Piper is the multilingual local engine and it was already installed,
        // but it was only reachable from the Canvas branch and from keyless /
        // "Local TTS" installs. Reach it from the cloud path too, so the
        // checkbox goes back to meaning what it says.
        const localUrl = await localAfterGemini();
        if (localUrl) return localUrl;
        throw lastError;
    };

    const callTTSDirect = async (text, voiceName, speed = 1, maxRetries = 2) => {
        const _directModel = GEMINI_MODELS?.tts;
        if (isGlobalMuted()) return null;
        if (text == null || !String(text).trim()) { console.warn('[TTS] Skipped: empty text'); return null; }
        const _topDirectConfig = getAiUserConfig();
        if (_topDirectConfig && _topDirectConfig.ttsProvider === 'off') return null;
        if (_studentCloudTtsOff()) {
            const studentOpts = (maxRetries && typeof maxRetries === 'object') ? maxRetries : {};
            const studentVoice = _resolveRequestedVoice(voiceName);
            const onDeviceUrl = await _studentOnDeviceVoice('callttsdirect', text, studentVoice, speed, studentOpts.language, studentOpts.signal || null, true, studentOpts.word === true, _isWordShardEligible(text, studentOpts), studentOpts);
            return onDeviceUrl || _studentDeviceVoiceRoute('callttsdirect', studentVoice, text);
        }
        var _directOpts = (maxRetries && typeof maxRetries === 'object') ? maxRetries : {};
        maxRetries = typeof maxRetries === 'number' ? maxRetries
            : (typeof _directOpts.maxRetries === 'number' ? _directOpts.maxRetries : 2);
        maxRetries = Math.max(0, Math.min(2, Number(maxRetries) || 0));
        var _directSignal = _directOpts.signal || null;
        if (_directSignal?.aborted) {
            const abortError = new Error('TTS request aborted');
            abortError.name = 'AbortError';
            throw abortError;
        }
        var _directLanguage = _directOpts.language || getLeveledTextLanguage() || getCurrentUiLanguage() || 'English';
        var _isDirectAbortError = (e) => e && (e.name === 'AbortError' || /aborted/i.test(e.message || ''));
        var _directTtsConfig = getAiUserConfig();
        var _directTtsProvider = (_directTtsConfig && _directTtsConfig.ttsProvider) || 'auto';
        if (_directTtsProvider === 'off' || _directTtsProvider === 'browser') return null;
        // Spoken math pre-pass (no-op unless delimited LaTeX or MathML is present).
        text = await _mathToSpeakable(
            text,
            _directLanguage,
            _directOpts.mathSpeech || null
        );
        voiceName = _resolveRequestedVoice(voiceName);
        if (String(voiceName).toLowerCase() === 'browser' && !_preferOfflineNonEnglishPiper(languageToTTSCode(_directLanguage), voiceName)) return null;
        if (!_isCanvasEnv || _directTtsProvider === 'local') {
            const piperLanguage = languageToTTSCode(_directLanguage);
            if (_preferOfflineNonEnglishPiper(piperLanguage, voiceName)) {
                try {
                    const piper = window._piperTTS || await ensurePiperTts();
                    const url = await piper?.speak?.(cleanTextForLocalTTS(text, piperLanguage), piperLanguage, speed, { signal: _directSignal });
                    if (url) return url;
                } catch (error) {
                    if (_isDirectAbortError(error)) throw error;
                }
                if (String(voiceName).toLowerCase() === 'browser') return null;
            }
        }
        // ─── Canvas: Gemini TTS first → Kokoro/Piper fallback (same cascade as callTTS) ─────
        if (_isCanvasEnv && _directTtsProvider !== 'local') {
            const _directLangCode = languageToTTSCode(_directLanguage);
            const _directPreferPiper = _preferOfflineNonEnglishPiper(_directLangCode, voiceName);
            const selectedKokoroVoice = !_directPreferPiper && KOKORO_VOICE_PREFIX.test(voiceName) && _directLangCode === 'en';
            if (selectedKokoroVoice) {
                _ttsTrace('callttsdirect:kokoro-selected', { voice: voiceName });
            } else if (_directPreferPiper) {
                _ttsTrace('callttsdirect:piper-selected', { lang: _directLangCode });
            } else if (window.__ttsGeminiAuthFailed && Date.now() < (state.authRetryAt || 0)) {
                _ttsTrace('callttsdirect:canvas-skip-authfailed', { probeInMs: Math.max(0, state.authRetryAt - Date.now()) });
            } else if (Date.now() < (state.timeoutRetryAt || 0)) {
                _ttsTrace('callttsdirect:canvas-skip-timeout', { untilMs: Math.max(0, state.timeoutRetryAt - Date.now()) });
            } else if (Date.now() >= state.rateLimitedUntil) {
                // Match callTTS's Canvas resilience (field-caught 2026-07-06): the
                // Canvas proxy rotates auth tokens fast enough that a request can
                // transiently 401/503, and the generative TTS model occasionally
                // refuses a short bot line. This path had NO retry (unlike callTTS),
                // so a single blip dropped AlloBot straight to the browser voice
                // even though Gemini was available — the "sometimes browser TTS"
                // regression. Retry transient errors before giving up.
                const botCanvasMaxAttempts = window.__ttsGeminiAuthFailed ? 1 : Math.min(2, maxRetries + 1);
                if (window.__ttsGeminiAuthFailed) state.authRetryAt = Date.now() + 5 * 60000;
                for (let botAttempt = 0; botAttempt < botCanvasMaxAttempts; botAttempt++) {
                    try {
                const botCanvasGeminiVoice = _resolveGeminiVoice(voiceName);
                        const _canvasDirectProfile = _normalizeTtsSpeechProfile(_directLanguage, _directOpts.locale, _directOpts.dialect);
                        const canvasCacheKey = JSON.stringify([String(text || ''), botCanvasGeminiVoice, _canvasDirectProfile.cacheIdentity, 'natural-rate-v1', _directModel]);
                        if (state.urlCache && state.urlCache.has(canvasCacheKey)) {
                            return state.urlCache.get(canvasCacheKey);
                        }
                        const ttsResult = await fetchTTSBytes(text, botCanvasGeminiVoice, speed, _canvasDirectProfile, _directSignal, 'interactive', _directModel);
                        if (ttsResult) {
                            const { bytes: pcmBytes } = ttsResult;
                            const wavBuffer = pcmToWav(pcmBytes);
                            const blob = new Blob([wavBuffer], { type: 'audio/wav' });
                            const url = URL.createObjectURL(blob);
                            _cacheSet(canvasCacheKey, url);
                            return url;
                        }
                        throw new Error('fetchTTSBytes returned empty result');
                    } catch (e) {
                        if (_isDirectAbortError(e) || _isManagedTtsBlocked(e)) throw e;
                        if (e && e.code === 'TTS_DISABLED') return null;
                        const msg = e?.message || '';
                        if (msg.includes('429') || msg.includes('Rate Limited')) {
                            state.rateLimitedUntil = Date.now() + 60000;
                            console.warn('[callTTSDirect] Gemini rate-limited — falling back to local:', _ttsDiagnosticCode(e));
                            break;
                        }
                        const isDeadlineTimeout = msg.includes('timeout after');
                        if (isDeadlineTimeout) {
                            state.timeoutRetryAt = Date.now() + TTS_TIMEOUT_COOLDOWN_MS;
                            _ttsTrace('callttsdirect:canvas-timeout-fallback', { cooldownMs: TTS_TIMEOUT_COOLDOWN_MS });
                            console.warn('[callTTSDirect] Gemini timed out; using local fallback:', _ttsDiagnosticCode(e));
                            break;
                        }
                        // Bot lines keep their extra tolerance for a one-off
                        // model refusal (a short greeting often succeeds on the
                        // second ask, unlike a whole passage sentence).
                        const isTransient = _isRetryableTtsError(msg) || msg.includes('model refused');
                        if (isTransient && botAttempt < botCanvasMaxAttempts - 1) {
                            const backoffMs = 800 * Math.pow(2, botAttempt);
                            console.warn(`[callTTSDirect] Transient Gemini error — retrying in ${backoffMs}ms (attempt ${botAttempt + 2}/${botCanvasMaxAttempts})`, _ttsDiagnosticCode(e));
                            await waitForTtsDelay(backoffMs, _directSignal);
                            continue;
                        }
                        console.warn('[callTTSDirect] Gemini TTS failed after retries, falling back to local:', _ttsDiagnosticCode(e));
                        break;
                    }
                }
            }
            const ttsLang = languageToTTSCode(_directLanguage);
            if (!window._piperTTS && (ttsLang !== 'en' || _directPreferPiper)) {
                await ensurePiperTts();
            }
            const cleanedText = cleanTextForLocalTTS(text, ttsLang);
            if (ttsLang === 'en') {
                if (_directPreferPiper) {
                    try {
                        if (window._piperTTS && window._piperTTS.supportsLanguage?.('en')) {
                            const url = await window._piperTTS.speak(cleanedText, 'en', speed, { signal: _directSignal });
                            if (url) return url;
                        }
                    } catch (e) { if (_isDirectAbortError(e)) throw e; console.warn('[callTTSDirect] Piper en opt-in failed:', _ttsDiagnosticCode(e)); }
                }
                try {
                    const directFastSelected = _isFastKokoroVoice(voiceName);
                    if (directFastSelected || window._kokoroFastTTS?.ready || await kokoroFastModelOnDevice()) {
                        const targetFastVoice = _resolveFastKokoroVoice(voiceName);
                        if (!window._kokoroFastTTS?.ready || (typeof window._kokoroFastTTS.isVoiceReady === 'function' && !window._kokoroFastTTS.isVoiceReady(targetFastVoice))) {
                            await ensureKokoroFastTts(undefined, _directSignal, directFastSelected, targetFastVoice);
                        }
                        if (window._kokoroFastTTS && window._kokoroFastTTS.ready) {
                            const url = await window._kokoroFastTTS.speakStreaming(cleanedText, targetFastVoice, speed, { signal: _directSignal });
                            if (url) return url;
                        }
                    }
                } catch (e) { if (_isDirectAbortError(e)) throw e; console.warn('[callTTSDirect] Heart Fast failed:', _ttsDiagnosticCode(e)); }
                try {
                    // Same lazy wake as callTTS: an on-device model should serve
                    // bot lines too instead of losing them to the browser voice.
                    if (!_isFastKokoroVoice(voiceName)) {
                        if (!window._kokoroTTS || !window._kokoroTTS.ready) await ensureKokoroTts(undefined, _directSignal);
                        if (window._kokoroTTS && window._kokoroTTS.ready) {
                            const url = await window._kokoroTTS.speakStreaming(cleanedText, voiceName, speed, { signal: _directSignal });
                            if (url) return url;
                        }
                    }
                } catch (e) { if (_isDirectAbortError(e)) throw e; console.warn('[callTTSDirect] Kokoro failed:', _ttsDiagnosticCode(e)); }
                try {
                    if (PIPER_HANDLES_ENGLISH && window._piperTTS) {
                        const url = await window._piperTTS.speak(cleanedText, 'en', speed, { signal: _directSignal });
                        if (url) return url;
                    }
                } catch (e) { if (_isDirectAbortError(e)) throw e; console.warn('[callTTSDirect] Piper en fallback failed:', _ttsDiagnosticCode(e)); }
            } else {
                try {
                    if (window._piperTTS && window._piperTTS.supportsLanguage?.(ttsLang)) {
                        const url = await window._piperTTS.speak(cleanedText, ttsLang, speed, { signal: _directSignal });
                        if (url) return url;
                    }
                } catch (e) { if (_isDirectAbortError(e)) throw e; console.warn('[callTTSDirect] Piper', ttsLang, 'failed:', _ttsDiagnosticCode(e)); }
            }
            return null;
        }
        // ─── Desktop/Firebase: selected Kokoro voice → local engine (same fix as callTTS) ───
        var _routeNoteBot = function (route, detail) {
            try { window.__ttsLastRoute = { at: Date.now(), fn: 'callTTSDirect', voice: String(voiceName || ''), route: route, detail: detail || '' }; } catch (_) {}
        };
        // Keyless: the local engine serves ANY bot voice name once ready
        // (resolveVoice maps Gemini names) — same reroute as callTTS.
        var _botCfgTts = getAiUserConfig();
        var _botProvTts = (_botCfgTts && _botCfgTts.ttsProvider) || 'auto';
        var _botProvLocalAI = _usesLocalTtsBackend(_botCfgTts);
        // Same as callTTS: ttsProvider 'local' PREFERS the in-browser engine
        // (first cascade leg), never blocks it.
        var _botProviderHandles = _botProvTts === 'browser' || _botProvTts === 'off' || (_botProvTts === 'auto' && _botProvLocalAI);
        var _botKokoroEligible = (typeof voiceName === 'string' && KOKORO_VOICE_PREFIX.test(voiceName))
            || ((_botProvTts === 'local' || (_botProvTts === 'auto' && _botProvLocalAI)) && typeof voiceName === 'string' && voiceName !== 'browser')
            || (!_isCanvasEnv && !_cloudKeyUsable() && !_botProviderHandles && typeof voiceName === 'string' && voiceName !== 'browser');
        if (_botKokoroEligible) {
            const botKokoroLang = languageToTTSCode(_directLanguage);
            const botFastSelected = _isFastKokoroVoice(voiceName);
            if (botKokoroLang === 'en' && (botFastSelected || (!KOKORO_VOICE_PREFIX.test(voiceName) && (window._kokoroFastTTS?.ready || await kokoroFastModelOnDevice())))) {
                try {
                    const targetFastVoice = _resolveFastKokoroVoice(voiceName);
                    const fastBotReady = !!(window._kokoroFastTTS && window._kokoroFastTTS.ready && (typeof window._kokoroFastTTS.isVoiceReady !== 'function' || window._kokoroFastTTS.isVoiceReady(targetFastVoice)));
                    const fastBotEngine = fastBotReady
                        ? window._kokoroFastTTS
                        : await ensureKokoroFastTts(undefined, _directSignal, botFastSelected, targetFastVoice);
                    if (fastBotEngine && fastBotEngine.ready) {
                        const fastBotUrl = await fastBotEngine.speakStreaming(cleanTextForLocalTTS(text), targetFastVoice, speed, { signal: _directSignal });
                        if (fastBotUrl) { _routeNoteBot('kokoro-fast'); return fastBotUrl; }
                    }
                } catch (e) {
                    if (_isDirectAbortError(e)) throw e;
                    console.warn('[callTTSDirect] Heart Fast engine failed - deferring to provider/cloud:', _ttsDiagnosticCode(e));
                    _routeNoteBot('kokoro-fast-failed', _ttsDiagnosticCode(e));
                }
            }
            if (botKokoroLang === 'en' && !botFastSelected && ((window._kokoroTTS && window._kokoroTTS.ready) || await ensureKokoroTts(undefined, _directSignal))) {
                try {
                    const kokoroBotUrl = await window._kokoroTTS.speakStreaming(cleanTextForLocalTTS(text), voiceName, speed, { signal: _directSignal });
                    if (kokoroBotUrl) { _routeNoteBot('kokoro'); return kokoroBotUrl; }
                } catch (e) {
                    if (_isDirectAbortError(e)) throw e;
                    console.warn('[callTTSDirect] Kokoro engine failed - deferring to provider/cloud:', _ttsDiagnosticCode(e));
                    _routeNoteBot('kokoro-failed', _ttsDiagnosticCode(e));
                }
                if (_directSignal?.aborted) {
                    const abortError = new Error('TTS request aborted');
                    abortError.name = 'AbortError';
                    throw abortError;
                }
            } else if (botKokoroLang === 'en' && window._isDesktopBundledApp) {
                // Missing or never-ready engine: background (re)init, same as
                // callTTS — a failed first init otherwise pins every bot line
                // to the browser voice with no path back to Kokoro. Desktop
                // only: off-desktop the engine never downloads without an
                // explicit user action (same policy as callTTS above).
                if (window.__loadKokoroTTS && !window.__kokoroTTSDownloading) {
                    window.__kokoroTTSDownloading = true;
                    Promise.resolve(window.__loadKokoroTTS()).then(function () { window.__kokoroTTSDownloading = false; }, function () { window.__kokoroTTSDownloading = false; });
                }
            }
            // No rewrite here: the configured provider accepts af_* names
            // (Kokoro-FastAPI); the safeVoice guard below maps any non-Gemini
            // voice to the selected/default voice for the Gemini fallback leg.
        }

        // ─── AIProvider TTS routing (same as callTTS) ─────────────────
        const _aiUserConfig = getAiUserConfig();
        const _ai = getAi();
        const _ttsOvrBot = _aiUserConfig?.ttsProvider || 'auto';
        const _isLocalAIBot = _usesLocalTtsBackend(_aiUserConfig);
        if (_ttsOvrBot === 'local' || _ttsOvrBot === 'browser' || _ttsOvrBot === 'off' || (_ttsOvrBot === 'auto' && _isLocalAIBot)) {
            try {
                const _directProviderProfile = _normalizeTtsSpeechProfile(_directLanguage, _directOpts.locale, _directOpts.dialect);
                return await _ai.textToSpeech(text, {
                    voice: voiceName,
                    speed,
                    language: _directProviderProfile.baseLanguage || _directLanguage,
                    locale: _directProviderProfile.locale,
                    dialect: _directProviderProfile.dialect,
                    signal: _directSignal
                });
            } catch (e) {
                if (_isDirectAbortError(e)) throw e;
                if (e?.useBrowserTts || e?.code === 'BROWSER_TTS_REQUIRED' || _ttsOvrBot === 'browser') {
                    _routeNoteBot('browser-required', 'ttsProvider=' + _ttsOvrBot);
                    return null;
                }
                if (_isManagedTtsBlocked(e)) throw e;
                console.warn('[callTTSDirect] AIProvider TTS failed:', _ttsDiagnosticCode(e));
                if (_ttsOvrBot === 'local' || (_ttsOvrBot === 'auto' && _isLocalAIBot)) return null;
            }
        }
        if (Date.now() < state.rateLimitedUntil) {
            console.warn("[TTS-Bot] Skipping — global rate-limit cooldown active for", Math.round((state.rateLimitedUntil - Date.now()) / 1000), "more seconds");
            return null;
        }
        // Same keyless short-circuit as callTTS: no key = guaranteed 400 from
        // the Gemini leg, so don't burn retries or pollute the error report.
        if (!_isCanvasEnv && !_cloudKeyUsable()) {
            if (typeof window !== 'undefined' && !window.__ttsKeylessLogged) {
                window.__ttsKeylessLogged = true;
                console.log('[TTS-Bot] No cloud TTS key — cloud voice skipped; local Kokoro/browser voices handle speech.');
            }
            return null;
        }
        const safeVoice = _resolveGeminiVoice(voiceName);
        if (safeVoice !== voiceName) console.warn(`[TTS-Bot] Voice "${voiceName}" is not a valid Gemini voice. Falling back to "${safeVoice}".`);
        const _directSpeechProfile = _normalizeTtsSpeechProfile(_directLanguage, _directOpts.locale, _directOpts.dialect);
        const _directIsPlainEnglish = /^english$/i.test(_directSpeechProfile.baseLanguage) && !_directSpeechProfile.locale && !_directSpeechProfile.dialect;
        console.log("[TTS-Bot] 🎤 callTTSDirect called:", { characters: String(text || '').length, voice: safeVoice, speed, lang: _directSpeechProfile.cacheIdentity });
        const cacheKey = JSON.stringify([String(text || ''), safeVoice, _directSpeechProfile.cacheIdentity, 'natural-rate-v1', _directModel]);
        if (state.urlCache.has(cacheKey)) {
            console.log("[TTS-Bot] ⚡ Cache HIT; characters:", String(text || '').length);
            return state.urlCache.get(cacheKey);
        }
        let lastError = null;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                console.log(`[TTS-Bot] ⏳ Entering bot queue (attempt ${attempt + 1}/${maxRetries + 1})...`);
                if (attempt > 0) {
                    const backoffDelay = 3000 * attempt;
                    console.log(`[TTS-Bot] ⏳ Waiting ${backoffDelay}ms before retry...`);
                    await waitForTtsDelay(backoffDelay, _directSignal);
                }
                const queuedTask = (state.botQueue || Promise.resolve()).then(async () => {
                    _assertCloudTtsAllowed();
                    _assertTtsNotOffOrMuted();
                    console.log("[TTS-Bot] 🔄 Queue slot acquired, making API call...");
                    const safeDirectModel = _validateTtsModelId(_liveTtsModel(_directModel));
                    const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${safeDirectModel}:generateContent`;
                    const url = baseUrl;
                    const decodeBase64 = (base64) => {
                         const binaryString = window.atob(base64);
                         const len = binaryString.length;
                         const bytes = new Uint8Array(len);
                         for (let j = 0; j < len; j++) bytes[j] = binaryString.charCodeAt(j);
                         return bytes;
                    };
                    const _directPromptText = _directIsPlainEnglish
                        ? ((text.length > 10 ? 'Read the following text aloud naturally, do not perform sound effects or noises: ' : '') + text)
                        : _cloudTtsPrompt(text, _directSpeechProfile);
                    const payload = {
                      contents: [{ parts: [{ text: _directPromptText }] }],
                      generationConfig: {
                        responseModalities: ["AUDIO"],
                        ...(state.ttsTemperatureUnsupported ? {} : { temperature: 0.7 }),
                        speechConfig: {
                          voiceConfig: { prebuiltVoiceConfig: { voiceName: safeVoice } }
                        }
                      }
                    };
                    if (_directSignal?.aborted) {
                        const abortError = new Error('TTS request aborted');
                        abortError.name = 'AbortError';
                        throw abortError;
                    }
                    const fetchController = new AbortController();
                    let fetchTimedOut = false;
                    const onDirectAbort = () => { try { fetchController.abort(); } catch (_) {} };
                    try { _directSignal?.addEventListener?.('abort', onDirectAbort, { once: true }); } catch (_) {}
                    const fetchStartedAt = Date.now();
                    let response;
                    try {
                        _assertCloudTtsAllowed();
                        _assertTtsNotOffOrMuted();
                        const liveKey = _getApiKey();
                        response = await awaitTtsHardDeadline(fetch(url, {
                          method: 'POST',
                          credentials: 'omit',
                          referrerPolicy: 'no-referrer',
                          redirect: 'error',
                          headers: { 'Content-Type': 'application/json', ...(liveKey ? { 'x-goog-api-key': liveKey } : {}) },
                          body: JSON.stringify(payload),
                          signal: fetchController.signal,
                        }), TTS_FETCH_TIMEOUT_INTERACTIVE_MS, () => {
                            fetchTimedOut = true;
                            try { fetchController.abort(); } catch (_) {}
                        }, 'Direct TTS request timed out', _directSignal);
                    } catch (fetchError) {
                        if (_directSignal?.aborted) {
                            const abortError = new Error('TTS request aborted');
                            abortError.name = 'AbortError';
                            throw abortError;
                        }
                        if (fetchTimedOut) throw new Error('Direct TTS request timed out');
                        throw fetchError;
                    } finally {
                        try { _directSignal?.removeEventListener?.('abort', onDirectAbort); } catch (_) {}
                    }
                    console.log("[TTS-Bot] API response HTTP status:", response.status);
                    const remainingBodyMs = () => Math.max(1, TTS_FETCH_TIMEOUT_INTERACTIVE_MS - (Date.now() - fetchStartedAt));
                    if (!response.ok) {
                      if (response.status === 429) {
                        state.rateLimitedUntil = Date.now() + 60000;
                        console.warn("[TTS-Bot] ❌ Rate limited (429). 60s cooldown activated.");
                        throw new Error("TTS Rate Limited (429)");
                      }
                      if (response.status === 401 || response.status === 503) {
                        console.warn(`[TTS-Bot] ❌ Transient error (${response.status}). Will retry...`);
                        throw new Error(`TTS Transient Error (${response.status})`);
                      }
                      if (response.status === 404 && _swapRetiredTtsModel(safeDirectModel)) throw new Error('TTS Transient Error (404 model retired)');
                      const errorBody = await awaitTtsHardDeadline(
                        response.text().catch(() => ''),
                        remainingBodyMs(),
                        () => { fetchTimedOut = true; try { fetchController.abort(); } catch (_) {} },
                        'Direct TTS error body timed out',
                        _directSignal
                      ).catch(() => '');
                      if (response.status === 400 && !state.ttsTemperatureUnsupported && /temperature/i.test(errorBody)) {
                          state.ttsTemperatureUnsupported = true;
                          console.warn('[TTS-Bot] API rejected temperature param — disabled; retry will go without it.');
                          throw new Error('TTS Transient Error (400 temperature)');
                      }
                      if (response.status === 400 && /API key not valid|API_KEY_INVALID/i.test(errorBody)) {
                    // Key-invalid latch: this key will NEVER work — flip the whole
                    // session to keyless routing (local Kokoro serves; no more doomed calls).
                    try { window.__ttsGeminiAuthFailed = true; } catch (_) {}
                    console.warn("[TTS-Bot]" + " cloud TTS key rejected — switching this session to the local voice.");
                }
                      console.error("[TTS-Bot] ❌ API Error; HTTP status:", response.status);
                      const httpError = new Error(`API Error: ${response.status}`);
                      httpError.code = 'tts-http-error';
                      throw httpError;
                    }
                    const data = await awaitTtsHardDeadline(
                      response.json(),
                      remainingBodyMs(),
                      () => { fetchTimedOut = true; try { fetchController.abort(); } catch (_) {} },
                      'Direct TTS JSON body timed out',
                      _directSignal
                    );
                    if (data.promptFeedback?.blockReason) {
                        console.error("[TTS-Bot] ❌ Content blocked by the provider.");
                        throw new Error(`TTS Content Blocked: ${data.promptFeedback.blockReason}`);
                    }
                    if (data.candidates?.[0]?.finishReason === 'OTHER') {
                        console.warn("[TTS-Bot] ❌ Gemini Model Refusal (finishReason: OTHER).");
                        throw new Error("Gemini TTS model refused");
                    }
                    const parts = Array.isArray(data.candidates?.[0]?.content?.parts) ? data.candidates[0].content.parts : [];
                    const part = parts.find(p => p?.inlineData?.data && (!p.inlineData.mimeType || /^audio\//i.test(p.inlineData.mimeType))) || parts.find(p => p?.inlineData?.data);
                    const base64Audio = part?.inlineData?.data;
                    if (!base64Audio) {
                        console.error("[TTS-Bot] ❌ No audio data in response.");
                        throw new Error("No audio data received.");
                    }
                    console.log("[TTS-Bot] ✅ Audio data received, decoding...");
                    const bytes = decodeBase64(base64Audio);
                    if (!bytes.length || bytes.length % 2 !== 0) {
                        throw new Error("Invalid PCM audio payload.");
                    }
                    _noteGeminiSuccess();
                    return { bytes, base64: base64Audio };
                });
                state.botQueue = queuedTask.catch(() => {});
                const ttsResult = await awaitTtsHardDeadline(queuedTask, TTS_FETCH_TIMEOUT_INTERACTIVE_MS + 15000, null, 'Direct TTS queue wait timed out', _directSignal);
                if (!ttsResult) { throw new Error("[TTS-Bot] fetchTTSBytes returned no audio data"); }
                const { bytes: pcmBytes } = ttsResult;
                const wavBuffer = pcmToWav(pcmBytes);
                const blob = new Blob([wavBuffer], { type: 'audio/wav' });
                const url = URL.createObjectURL(blob);
                _cacheSet(cacheKey, url);
                console.log("[TTS-Bot] ✅ Bot speech generated via dedicated queue; characters:", String(text || '').length);
                return url;
            } catch (e) {
                if (_isDirectAbortError(e) || _isManagedTtsBlocked(e)) throw e;
                if (e && e.code === 'TTS_DISABLED') return null;
                if (typeof window !== 'undefined' && window.__ttsGeminiAuthFailed) return null;

                lastError = e;
                const errMsg = String(e?.message || '');
                if (errMsg.includes('Missing API Key')) {
                    console.error("[TTS-Bot] ❌ Missing API Key, aborting.");
                    throw e;
                }
                if (errMsg.includes('429') || errMsg.includes('Rate Limited')) {
                    console.warn('[TTS-Bot] Stopping retries during 429 cooldown.');
                    break;
                }
                if (attempt < maxRetries) {
                    console.warn(`[TTS-Bot] ⚠️ Attempt ${attempt + 1} failed, will retry with backoff...`, _ttsDiagnosticCode(e));
                }
            }
        }
        // If an on-device engine is already loaded, fall back to it cleanly instead of failing.
        try {
            const _fallbackLangCode = typeof languageToTTSCode === 'function' ? languageToTTSCode(_directSpeechProfile.baseLanguage) : 'en';
            const _fallbackText = cleanTextForLocalTTS(text, _fallbackLangCode);
            if (_fallbackLangCode === 'en' && typeof window !== 'undefined' && window._kokoroTTS?.ready && !_directSignal?.aborted) {
                const kokoroUrl = await window._kokoroTTS.speak(_fallbackText, voiceName, speed, { signal: _directSignal });
                if (kokoroUrl) return kokoroUrl;
            }
            if (typeof window !== 'undefined' && window._piperTTS?.ready && window._piperTTS.supportsLanguage?.(_fallbackLangCode) && !_directSignal?.aborted) {
                const piperUrl = await window._piperTTS.speak(_fallbackText, _fallbackLangCode, speed, { signal: _directSignal });
                if (piperUrl) return piperUrl;
            }
        } catch (localErr) {
            if (_isDirectAbortError(localErr)) throw localErr;
        }
        console.error("[TTS-Bot] ❌ All retries exhausted after backoff:", _ttsDiagnosticCode(lastError));
        throw lastError;
    };

    // Only the foreground reader calls this, after it has tried the teacher's
    // recording. A warm-up, automatic speech or background request never asks.
    const prepareStudentReadAloud = async ({ voice, language, signal, addToast }) => {
        const heart = FAST_KOKORO_VOICE_ID;
        const isCurrent = () => {
            const provider = String(getAiUserConfig()?.ttsProvider || 'auto').trim().toLowerCase();
            return !signal?.aborted && window.__alloLearnerRoleActive === true
                && !isGlobalMuted?.() && !window.__alloIsGlobalMuted?.() && !window.__alloIsTtsOff?.()
                && provider !== 'off' && provider !== 'browser' && (provider === 'auto' || _studentCloudTtsOff());
        };
        const canDownload = () => isCurrent() && window.__alloOfflineOnly !== true && window.__alloAiSecretsLocked !== true
            && window.navigator?.onLine !== false && window.AlloModules?.AlloCommands?.modelCache?.policy?.() !== 'off';
        if (!isCurrent() || !/^(?:english\b|en(?:[-_]|$))/i.test(String(language || '').trim())
            || /^(?:browser|piper:)/i.test(voice || '') || window._isIOSCanvasEnv || window.__alloForceIosCanvas
            || typeof window.__loadKokoroFastTTS !== 'function' || typeof window.__alloCreateVerifiedWorker !== 'function'
            || typeof window.Worker !== 'function' || typeof WebAssembly === 'undefined'
            || state.studentVoicePending || fastVoiceReady(window._kokoroFastTTS, _resolveFastKokoroVoice(voice))) return;
        if (state.studentVoiceDeclined) return 'browser';
        state.studentVoicePending = true;
        try {
            // QR student links defer AlloCommands, which owns the model cache
            // and routes binary files through AlloFlow Device Storage.
            if (!window.AlloModules?.AlloCommands?.modelCache) {
                const load = () => window.__alloPromoteModule('AlloCommands');
                await awaitTtsHardDeadline(window.__alloEnsureLazyModule('AlloCommands', load, 'AlloCommands'), 6000, null, null, signal);
            }
            if (!isCurrent() || !window.AlloModules?.AlloCommands?.modelCache) return;
            const checkCache = check => awaitTtsHardDeadline(check, 6000, null, 'Voice storage check timed out', signal);
            if (KOKORO_VOICE_PREFIX.test(voice) && !_isFastKokoroVoice(voice) && await checkCache(kokoroModelOnDevice())) return;
            if (_isFastKokoroVoice(voice) && voice !== heart && await checkCache(kokoroFastModelOnDevice(voice))) return;
            if (await checkCache(kokoroFastModelOnDevice(heart))) {
                const cached = await ensureKokoroFastTts(undefined, signal, false, heart, false, 'cached');
                if (fastVoiceReady(cached, heart)) return heart;
            }
            if (!canDownload() || typeof setShowKokoroOfferModal !== 'function' || window.__kokoroFastTTSDownloading) return;
            if (!window.AlloModules?.KokoroOfferModal?.KokoroOfferModal) {
                await awaitTtsHardDeadline(window.__alloEnsureLazyModule('KokoroOfferModal', '__alloLazyKokoroOfferModal', 'KokoroOfferModal'), 6000, null, null, signal);
            }
            if (!canDownload() || !window.AlloModules?.KokoroOfferModal?.KokoroOfferModal) return;
            // Do not place a synthesis timeout on a student's choice.
            const accepted = await new Promise(resolve => {
                let settled = false;
                const cancel = () => studentChoice(null);
                const studentChoice = value => {
                    if (settled) return;
                    settled = true;
                    signal?.removeEventListener('abort', cancel);
                    setShowKokoroOfferModal(current => current?.studentChoice === studentChoice ? false : current);
                    if (value === false) state.studentVoiceDeclined = true;
                    resolve(value === true);
                };
                signal?.addEventListener('abort', cancel, { once: true });
                setShowKokoroOfferModal({ studentChoice });
            });
            if (!accepted || !canDownload()) return 'browser';
            const loaded = await ensureKokoroFastTts(undefined, signal, true, heart, true, 'download');
            if (!isCurrent()) return;
            if (fastVoiceReady(loaded, heart)) {
                window.__alloSelectVoice?.(heart);
                return heart;
            }
            const key = 'voice_engine.student_choice_failed';
            const fallbackMsg = 'Heart Fast could not load. Using the device voice.';
            const message = window.__alloT?.(key, fallbackMsg);
            addToast?.(message && message !== key ? message : fallbackMsg, 'info');
            return 'browser';
        } catch (error) {
            if (error?.name !== 'AbortError') _ttsTrace('student-voice:unavailable', null);
            return 'browser';
        } finally {
            state.studentVoicePending = false;
        }
    };

    return { fetchTTSBytes, callTTS, callTTSDirect, prepareStudentReadAloud };
};

// One instance per shared speech player. The host retains the public API,
// browser speech and session identity even before this script is available.
const createSpeechPlayback = ({
    callTTS, isGlobalMuted, isCurrent, markPlaying, _speechRate, _speechVolume,
    _finishIfCurrent, _failIfCurrent, _browserFallback, _localized, _toast
}) => {
    let _audio = null;
    let _attemptCleanup = null;
    let _prefetchActive = 0;
    const _prefetchInFlight = new Map();
    const _prefetchQueue = [];
    const _PREFETCH_CONCURRENCY = 2;
    const _PREFETCH_QUEUE_LIMIT = 8;
    const _PREFETCH_MAX_CHARS = 600;
    const _canPrefetch = (request) => {
        if (!request || !request.text.trim() || request.text.length > _PREFETCH_MAX_CHARS) return false;
        if (typeof callTTS !== 'function') return false;
        try { if (isGlobalMuted()) return false; } catch (e) { return false; }
        const nav = window.navigator || {};
        if (nav.onLine === false) return false;
        const connection = nav.connection || nav.mozConnection || nav.webkitConnection;
        if (connection && (connection.saveData || /^(?:slow-)?2g$/i.test(String(connection.effectiveType || '')))) return false;
        if (window.document && window.document.visibilityState === 'hidden') return false;
        return true;
    };
    const _prefetchAbortError = () => {
        const error = new Error('TTS prefetch aborted');
        error.name = 'AbortError';
        return error;
    };
    let _drainingPrefetch = false;
    const _settlePrefetch = (entry, url) => {
        if (!entry || entry.settled) return;
        entry.settled = true;
        if (entry.started) _prefetchActive = Math.max(0, _prefetchActive - 1);
        if (_prefetchInFlight.get(entry.key) === entry) _prefetchInFlight.delete(entry.key);
        entry.resolve(url || null);
        _drainPrefetchQueue();
    };
    const _cancelPrefetchIfUnused = (entry) => {
        if (!entry || entry.settled || entry.owners > 0 || entry.foreground > 0) return;
        try { entry.controller.abort(); } catch (e) {}
        _settlePrefetch(entry, null);
    };
    const _drainPrefetchQueue = () => {
        if (_drainingPrefetch) return;
        _drainingPrefetch = true;
        try {
            while (_prefetchActive < _PREFETCH_CONCURRENCY && _prefetchQueue.length) {
                const entry = _prefetchQueue.shift();
                if (!entry || entry.settled) continue;
                if ((entry.owners < 1 && entry.foreground < 1) || !_canPrefetch(entry.request)) {
                    try { entry.controller.abort(); } catch (e) {}
                    _settlePrefetch(entry, null);
                    continue;
                }
                entry.started = true;
                _prefetchActive += 1;
                Promise.resolve().then(() => callTTS(entry.request.text, entry.request.voice, 1, {
                    maxRetries: 0,
                    language: entry.request.language,
                    locale: entry.request.locale,
                    dialect: entry.request.dialect,
                    signal: entry.controller.signal,
                    priority: 'low',
                    reason: entry.reason,
                    force: false
                })).then((url) => _settlePrefetch(entry, url)).catch(() => _settlePrefetch(entry, null));
            }
        } finally {
            _drainingPrefetch = false;
        }
    };
    // Cache-only warm-up. This never constructs Audio, changes player state, or
    // emits allo-speech-state. Identical callers share one request and receive
    // a small cancellation handle; foreground speak() can promote the same work.
    const prefetch = (request, o) => {
        const noOp = () => ({ key: request.key, promise: Promise.resolve(null), cancel: () => {} });
        if (!_canPrefetch(request)) return noOp();
        let entry = _prefetchInFlight.get(request.key);
        if (!entry) {
            if (_prefetchInFlight.size >= _PREFETCH_QUEUE_LIMIT) return noOp();
            entry = {
                key: request.key,
                request,
                reason: String(o.reason || 'shared-player-prefetch').slice(0, 80),
                controller: new AbortController(),
                owners: 0,
                foreground: 0,
                started: false,
                settled: false,
                resolve: null,
                promise: null
            };
            entry.promise = new Promise((resolve) => { entry.resolve = resolve; });
            _prefetchInFlight.set(entry.key, entry);
            _prefetchQueue.push(entry);
        }
        entry.owners += 1;
        let cancelled = false;
        const cancel = () => {
            if (cancelled) return;
            cancelled = true;
            entry.owners = Math.max(0, entry.owners - 1);
            _cancelPrefetchIfUnused(entry);
        };
        _drainPrefetchQueue();
        return { key: entry.key, promise: entry.promise, cancel };
    };
    const _awaitPrefetch = (entry, signal) => {
        entry.foreground += 1;
        _drainPrefetchQueue();
        let wait = entry.promise;
        if (signal) {
            wait = new Promise((resolve, reject) => {
                if (signal.aborted) { reject(_prefetchAbortError()); return; }
                let finished = false;
                const cleanup = () => { try { signal.removeEventListener('abort', onAbort); } catch (e) {} };
                const onAbort = () => {
                    if (finished) return;
                    finished = true;
                    cleanup();
                    reject(_prefetchAbortError());
                };
                try { signal.addEventListener('abort', onAbort, { once: true }); } catch (e) {}
                entry.promise.then((url) => {
                    if (finished) return;
                    finished = true;
                    cleanup();
                    resolve(url);
                });
            });
        }
        return wait.finally(() => {
            entry.foreground = Math.max(0, entry.foreground - 1);
            _cancelPrefetchIfUnused(entry);
        });
    };
    const _cancelAllPrefetches = () => {
        Array.from(_prefetchInFlight.values()).forEach((entry) => {
            entry.owners = 0;
            _cancelPrefetchIfUnused(entry);
        });
    };

    const stop = () => {
        const cleanup = _attemptCleanup;
        _attemptCleanup = null;
        if (cleanup) cleanup();
        if (_audio) { try { _audio.pause(); } catch (e) {} _audio = null; }
    };
    const updatePreferences = ({ rate, volume }) => {
        if (!_audio) return;
        try {
            _audio.playbackRate = _speechRate(rate);
            _audio.volume = _speechVolume(volume);
        } catch (_) {}
    };
    const _invalidateUrl = (url) => {
        try { if (typeof window.__alloInvalidateTtsUrl === 'function') window.__alloInvalidateTtsUrl(url); } catch (e) {}
    };
    const _playAudioUrl = (url, id, rate, text, locale, volume, waitForEnd) => new Promise((resolve) => {
        if (!isCurrent(id)) { resolve(false); return; }
        const audio = new Audio(url);
        let settled = false;
        let started = false;
        let terminal = false;
        let cancelled = false;
        let startTimer = null;
        const settle = (value) => { if (settled) return; settled = true; resolve(value); };
        const detach = () => {
            if (startTimer) { clearTimeout(startTimer); startTimer = null; }
            audio.onended = null;
            audio.onerror = null;
            audio.onplaying = null;
        };
        const cancelAttempt = () => {
            if (cancelled) return;
            cancelled = true;
            detach();
            settle(false);
        };
        const release = () => { if (_attemptCleanup === cancelAttempt) _attemptCleanup = null; };
        const shouldInvalidate = (error) => {
            const name = String(error && error.name || '');
            return name !== 'AbortError' && name !== 'NotAllowedError';
        };
        const reportFailure = () => {
            if (!isCurrent(id)) return;
            const message = _localized('toasts.tts_failed', 'Read-aloud failed. Please try again.');
            _failIfCurrent(id, message);
            _toast(message, 'error');
        };
        const fallbackAfterStart = () => {
            _browserFallback(text, id, rate, locale, volume).then((ok) => {
                if (!ok) reportFailure();
            }).catch(reportFailure);
        };
        const mediaFailure = (error) => {
            if (cancelled || terminal) return;
            terminal = true;
            release();
            detach();
            try { audio.pause(); } catch (e) {}
            if (_audio === audio) _audio = null;
            if (!isCurrent(id)) { settle(false); return; }
            if (shouldInvalidate(error)) _invalidateUrl(url);
            if (!started || waitForEnd) { settle(false); return; }
            fallbackAfterStart();
        };
        _attemptCleanup = cancelAttempt;
        startTimer = setTimeout(() => {
            const error = new Error('Audio playback start timed out');
            error.name = 'TimeoutError';
            mediaFailure(error);
        }, 12000);
        audio.playbackRate = _speechRate(rate);
        audio.volume = _speechVolume(volume);
        _audio = audio;
        audio.onended = () => {
            if (cancelled || terminal) return;
            terminal = true;
            release();
            detach();
            if (_audio === audio) _audio = null;
            if (!started) { settle(false); return; }
            if (waitForEnd) { settle(true); return; }
            _finishIfCurrent(id);
        };
        audio.onerror = mediaFailure;
        const onPlaybackStart = () => {
            if (cancelled || terminal || started) return;
            if (!isCurrent(id)) {
                cancelAttempt();
                try { audio.pause(); } catch (e) {}
                return;
            }
            started = true;
            if (startTimer) { clearTimeout(startTimer); startTimer = null; }
            markPlaying(id);
            if (!waitForEnd) settle(true);
        };
        audio.onplaying = onPlaybackStart;
        try { Promise.resolve(audio.play()).then(onPlaybackStart).catch(mediaFailure); }
        catch (e) { mediaFailure(e); }
    });
    const _splitKokoroChunks = (raw) => {
        const norm = String(raw || '').replace(/([!?])\.+/g, '$1').trim();
        if (!norm) return [];
        const parts = norm.match(/(?:\b(?:Dr|Mr|Mrs|Ms|St|Jr|Sr|Prof|vs|Inc|Ltd|Co|etc)\.(?!$)|\b(?:[a-z]\.){2,}(?!$)|\b[A-Za-z0-9]\.(?=\s+\S)|\.(?=\d)|[^.!?])+(?:[.!?]+|$)\s*/gi);
        const rawList = parts ? parts.map((s) => s.trim()).filter((s) => s.length > 1) : [norm];
        const merged = [];
        for (let i = 0; i < rawList.length; i++) {
            const cur = rawList[i];
            if (merged.length && cur.length < 20) merged[merged.length - 1] += ' ' + cur;
            else merged.push(cur);
        }
        return merged.length ? merged : [norm];
    };
    const play = async (request, o, id, signal) => {
        const { text, language, locale } = request;
        let voice = request.voice;
        const { rate, volume } = o;
        // This player is also used for automatic feedback and narration.
        // A real button action (or an explicit caller signal) distinguishes
        // foreground Listen from a timer or a speculative request.
        const event = window.event;
        const manual = o.userInitiated === true || (o.userInitiated !== false && event?.isTrusted
            && /^(click|keydown|pointerup|touchend)$/.test(event.type));
        if (manual && window.__alloLearnerRoleActive === true && typeof window.__alloPrepareStudentReadAloud === 'function') {
            const choice = await window.__alloPrepareStudentReadAloud({ voice, language, signal, addToast: _toast });
            if (signal?.aborted || !isCurrent(id) || choice === 'browser') return null;
            if (choice) voice = choice;
        }
        const isKokoroStreaming = typeof callTTS === 'function'
            && /^(?:af|am|bf|bm)_/i.test(String(voice || ''))
            && /^(?:english$|en(?:[-_]|$))/i.test(String(language || 'English').trim())
            && window._kokoroTTS && window._kokoroTTS.ready
            && text.length > 120;
        const streamChunks = isKokoroStreaming ? _splitKokoroChunks(text) : [];
        if (streamChunks.length >= 2) {
            const retries = Number.isFinite(Number(o.maxRetries)) ? Math.max(0, Math.min(2, Math.floor(Number(o.maxRetries)))) : 1;
            const fetchChunk = (chunkText) => callTTS(chunkText, voice, 1, {
                maxRetries: retries, language, locale, dialect: request.dialect,
                signal, priority: o.priority || 'interactive',
                reason: o.reason || 'shared-player', force: o.force === true
            });
            let nextPromise = fetchChunk(streamChunks[0]);
            let playedAny = false;
            for (let ci = 0; ci < streamChunks.length; ci++) {
                const chunkUrl = await nextPromise;
                if (!isCurrent(id)) return null;
                if (!chunkUrl) {
                    if (!playedAny) break;
                    const rest = streamChunks.slice(ci).join(' ');
                    if (await _browserFallback(rest, id, rate, locale, volume)) return id;
                    _finishIfCurrent(id);
                    return id;
                }
                nextPromise = (ci + 1 < streamChunks.length)
                    ? fetchChunk(streamChunks[ci + 1]).catch(() => null)
                    : null;
                const isLast = ci === streamChunks.length - 1;
                const ok = await _playAudioUrl(chunkUrl, id, rate, streamChunks[ci], locale, volume, !isLast);
                if (!isCurrent(id)) return null;
                if (!ok) {
                    if (!playedAny) break;
                    const rest = streamChunks.slice(ci).join(' ');
                    if (await _browserFallback(rest, id, rate, locale, volume)) return id;
                    _finishIfCurrent(id);
                    return id;
                }
                playedAny = true;
                if (isLast) return id;
            }
        }
        let url = null;
        const warmEntry = o.force === true || voice !== request.voice ? null : _prefetchInFlight.get(request.key);
        if (warmEntry) {
            url = await _awaitPrefetch(warmEntry, signal);
            if (!isCurrent(id)) return null;
        }
        if (!url && typeof callTTS === 'function') {
            const retries = Number.isFinite(Number(o.maxRetries)) ? Math.max(0, Math.min(2, Math.floor(Number(o.maxRetries)))) : 1;
            url = await callTTS(text, voice, 1, {
                maxRetries: retries,
                language,
                locale,
                dialect: request.dialect,
                signal,
                priority: o.priority || 'interactive',
                reason: o.reason || 'shared-player',
                force: o.force === true
            });
        }
        if (!isCurrent(id)) return null;
        if (url) {
            const ok = await _playAudioUrl(url, id, rate, text, locale, volume);
            if (ok) return id;
        }
        return null;
    };
    return { play, prefetch, stop, updatePreferences, cancelPrefetches: _cancelAllPrefetches };
};

// Registration shim — attach factory + trigger monolith's _upgradeTTS().
if (typeof window !== 'undefined') {
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.createSpeechPlayback = createSpeechPlayback;
    window.AlloModules.createTTS = createTTS;
    window.AlloModules.TTS = true;
    console.log('[TTS] Factory registered');
    if (typeof window._upgradeTTS === 'function') {
        window._upgradeTTS();
    }
}

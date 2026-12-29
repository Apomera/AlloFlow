var _alloE2PropT = null;
function _alloE2T(key, fallback, params) {
  var fn = (typeof _alloE2PropT === 'function' ? _alloE2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
// large_file_source.jsx — Chunked audio/video transcription CDN module
// Extracted from AlloFlowANTI.txt 2026-04-21 (Option A continuation).
// Contents:
//   1. LargeFileHandler — object with audio chunking + WAV encoding methods
//   2. LargeFileTranscriptionModal — React.memo component for progress UI
//
// Dependencies on monolith globals:
//   - getGlobalAudioContext() — expected on window (monolith exposes it)
//   - React — provided by the host page
//
// Published on window.AlloModules:
//   - window.AlloModules.LargeFileHandler (the object itself)
//   - window.AlloModules.LargeFileTranscriptionModal (the component)
//   - window.AlloModules.LargeFileModule = true (duplicate-load guard)

// Resolve getGlobalAudioContext from monolith at module-parse time. Falls
// through to window lookup if not yet assigned. The host page's monolith
// (AlloFlowANTI.txt) defines this function at module scope.
var _cachedFallbackAudioCtx = null;
var getGlobalAudioContext = (typeof window !== 'undefined' && window.getGlobalAudioContext)
    ? window.getGlobalAudioContext
    : (function() {
        if (typeof window !== 'undefined' && typeof window.getGlobalAudioContext === 'function') {
            return window.getGlobalAudioContext();
        }
        if (_cachedFallbackAudioCtx && _cachedFallbackAudioCtx.state !== 'closed') {
            return _cachedFallbackAudioCtx;
        }
        var Ctx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
        try {
            _cachedFallbackAudioCtx = Ctx ? new Ctx() : null;
        } catch (_) {
            _cachedFallbackAudioCtx = null;
        }
        return _cachedFallbackAudioCtx;
    });

function _normLargeFileOverlapWord(w) {
    return String(w || '').toLowerCase().replace(/^[^a-z0-9\u00C0-\u024F]+|[^a-z0-9\u00C0-\u024F]+$/gi, '');
}
function _dedupeLargeFileOverlap(existing, incoming) {
    if (typeof window !== 'undefined' && window.AlloFlowVoice && typeof window.AlloFlowVoice.dedupeOverlapText === 'function') {
        return window.AlloFlowVoice.dedupeOverlapText(existing, incoming);
    }
    const left = String(existing || '').trim();
    const right = String(incoming || '').trim();
    if (!left) return right;
    if (!right) return left;
    const leftWords = left.split(/\s+/);
    const rightWords = right.split(/\s+/);
    const maxCheck = Math.min(8, leftWords.length, rightWords.length);
    let overlap = 0;
    for (let k = maxCheck; k >= 1; k--) {
        let matched = true;
        for (let i = 0; i < k; i++) {
            const a = _normLargeFileOverlapWord(leftWords[leftWords.length - k + i]);
            const b = _normLargeFileOverlapWord(rightWords[i]);
            if (!a || a !== b) { matched = false; break; }
        }
        if (matched) {
            if (k === 1 && _normLargeFileOverlapWord(rightWords[0]).length < 3) continue;
            overlap = k;
            break;
        }
    }
    const tail = rightWords.slice(overlap).join(' ');
    return tail ? (left + ' ' + tail) : left;
}
function _isGeminiAudioAllowed(transcribeChunk) {
    if (transcribeChunk && transcribeChunk._alloQrBlocked === true) return false;
    if (typeof window === 'undefined') return true;
    if (
        window.__alloStudentAiDisabled === true ||
        window.__alloAiSecretsLocked === true ||
        window.__alloQrStudentMode === true ||
        window._alloQrBlocked === true ||
        window.__alloOfflineOnly === true ||
        (window.ALLOFLOW_MANAGED_AI_POLICY && window.ALLOFLOW_MANAGED_AI_POLICY.enabled === false)
    ) {
        return false;
    }
    if (typeof window.__alloAiUsable === 'function') {
        return !!window.__alloAiUsable('audio', transcribeChunk);
    }
    const voice = window.AlloFlowVoice;
    if (voice && typeof voice.getGeminiAudioCapability === 'function') {
        try {
            const cap = voice.getGeminiAudioCapability({ callGeminiAudio: transcribeChunk });
            if (cap && cap.available === false) return false;
        } catch (_) {}
    }
    return true;
}

function _pcm16kToWavBlob(samples, sampleRate = 16000) {
    if (typeof window !== 'undefined' && window.AlloFlowVoice && typeof window.AlloFlowVoice.pcmToWavBlob === 'function') {
        return window.AlloFlowVoice.pcmToWavBlob(samples, sampleRate);
    }
    const input = samples instanceof Float32Array ? samples : new Float32Array(samples || []);
    const rate = Math.max(8000, Math.round(Number(sampleRate) || 16000));
    const dataLength = input.length * 2;
    const wavBuffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(wavBuffer);
    const writeString = (offset, str) => {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, dataLength, true);
    for (let k = 0; k < input.length; k++) {
        const s = Math.max(-1, Math.min(1, input[k]));
        view.setInt16(44 + k * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return new Blob([wavBuffer], { type: 'audio/wav' });
}

const LargeFileHandler = {
    CHUNK_DURATION_SECONDS: 240,
    CHUNK_OVERLAP_SECONDS: 2,
    TARGET_SAMPLE_RATE: 16000,
    MAX_CHUNK_SIZE_BYTES: 15 * 1024 * 1024,
    MAX_RETAINED_AUDIO_BYTES: 30 * 1024 * 1024,
    MAX_FILE_SIZE_BYTES: 500 * 1024 * 1024,
    MAX_AUDIO_DURATION_SECONDS: 4 * 3600,
    preferredBackend: 'whisper',
    isProcessing: false,
    cancelRequested: false,
    getDefaultBackend() {
        try {
            const voice = typeof window !== 'undefined' ? window.AlloFlowVoice : null;
            if (voice && typeof voice.isIosCanvasVoiceSurface === 'function' && voice.isIosCanvasVoiceSurface()) {
                return 'gemini';
            }
        } catch (_) {}
        return 'whisper';
    },
    dedupeOverlapText(existing, incoming) {
        return _dedupeLargeFileOverlap(existing, incoming);
    },
    extractChunkPcm16k(audioBuffer, startSec, endSec) {
        if (!audioBuffer || typeof audioBuffer.getChannelData !== 'function') {
            throw new Error('Invalid audio buffer.');
        }
        const sampleRate = Number(audioBuffer.sampleRate);
        if (!Number.isFinite(sampleRate) || sampleRate < 1000 || sampleRate > 384000) {
            throw new Error('Unsupported audio sample rate.');
        }
        const totalLength = Math.max(0, Math.floor(Number(audioBuffer.length) || 0));
        const startSample = Math.max(0, Math.min(totalLength, Math.floor(Math.max(0, Number(startSec) || 0) * sampleRate)));
        const endSample = Math.max(startSample, Math.min(totalLength, Math.floor(Math.max(0, Number(endSec) || audioBuffer.duration || 0) * sampleRate)));
        const sliceLen = endSample - startSample;
        if (sliceLen <= 0) return new Float32Array(0);
        const channelCount = Math.min(32, Math.max(1, Math.floor(Number(audioBuffer.numberOfChannels) || 1)));
        const mono = new Float32Array(sliceLen);
        if (channelCount === 1) {
            mono.set(audioBuffer.getChannelData(0).subarray(startSample, endSample));
        } else {
            const channels = Array.from({ length: channelCount }, (_, ch) => audioBuffer.getChannelData(ch));
            const inv = 1 / channelCount;
            for (let i = 0; i < sliceLen; i++) {
                let sum = 0;
                for (let ch = 0; ch < channelCount; ch++) sum += channels[ch][startSample + i] || 0;
                mono[i] = sum * inv;
            }
        }
        const targetRate = this.TARGET_SAMPLE_RATE;
        if (sampleRate === targetRate) return mono;
        const ratio = targetRate / sampleRate;
        const outLen = Math.max(1, Math.floor(sliceLen * ratio));
        const out = new Float32Array(outLen);
        for (let i = 0; i < outLen; i++) {
            const srcIdx = i / ratio;
            const lo = Math.floor(srcIdx);
            const hi = Math.min(lo + 1, sliceLen - 1);
            const frac = srcIdx - lo;
            out[i] = mono[lo] * (1 - frac) + mono[hi] * frac;
        }
        return out;
    },
    needsChunking(file) {
        return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size > this.MAX_CHUNK_SIZE_BYTES);
    },
    getFileType(file) {
        if (!file || typeof file !== 'object') return 'unknown';
        const type = typeof file.type === 'string' ? file.type.toLowerCase() : '';
        if (type.startsWith('audio/')) return 'audio';
        if (type.startsWith('video/')) return 'video';
        if (type === 'application/pdf') return 'pdf';
        const name = typeof file.name === 'string' ? file.name : '';
        const dotIdx = name.lastIndexOf('.');
        const ext = dotIdx >= 0 ? name.slice(dotIdx + 1).toLowerCase() : '';
        if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'].includes(ext)) return 'audio';
        if (['mp4', 'webm', 'mov', 'avi'].includes(ext)) return 'video';
        if (ext === 'pdf') return 'pdf';
        return 'unknown';
    },
    readFileAsArrayBuffer(file) {
        if (!file) return Promise.reject(new Error('No media file selected.'));
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.onabort = () => reject(new Error('File read was aborted'));
            reader.readAsArrayBuffer(file);
        });
    },
    formatDuration(seconds) {
        if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return '0s';
        const mins = Math.floor(seconds / 60);
        const secs = Math.round(seconds % 60);
        if (mins === 0) return `${secs}s`;
        return `${mins}m ${secs}s`;
    },
    async _decodeMediaFile(file, readMessage, onProgress = () => {}) {
        const reportProgress = (cur, tot, msg) => {
            if (typeof onProgress === 'function') {
                try { onProgress(cur, tot, msg); } catch (_) {}
            }
        };
        if (!file) {
            throw new Error('No media file selected.');
        }
        if (typeof file.size === 'number' && (!Number.isFinite(file.size) || file.size < 0 || file.size > this.MAX_FILE_SIZE_BYTES)) {
            throw new Error('File exceeds the 500 MB large-file safety limit.');
        }
        if (this.cancelRequested) {
            throw new Error('Cancelled');
        }
        reportProgress(0, 1, readMessage);
        const arrayBuffer = await this.readFileAsArrayBuffer(file);
        if (this.cancelRequested) {
            throw new Error('Cancelled');
        }
        if (!arrayBuffer || typeof arrayBuffer.byteLength !== 'number' || arrayBuffer.byteLength > this.MAX_FILE_SIZE_BYTES) {
            throw new Error('File exceeds the 500 MB large-file safety limit.');
        }
        const audioCtx = getGlobalAudioContext();
        if (!audioCtx) {
            throw new Error('Web Audio API not supported');
        }
        reportProgress(0, 1, 'Decoding audio...');
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        if (this.cancelRequested) {
            throw new Error('Cancelled');
        }
        if (!audioBuffer || typeof audioBuffer.duration !== 'number') {
            throw new Error('Invalid audio buffer.');
        }
        const totalDuration = audioBuffer.duration;
        if (!Number.isFinite(totalDuration) || totalDuration < 0 || totalDuration > this.MAX_AUDIO_DURATION_SECONDS) {
            throw new Error('Audio duration exceeds the 4-hour processing limit.');
        }
        return { audioCtx, audioBuffer };
    },
    async transcribeAudioBuffer(audioCtx, audioBuffer, options = {}) {
        const opts = options || {};
        const backend = opts.backend === 'gemini' ? 'gemini' : 'whisper';
        const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : () => {};
        const reportProgress = (cur, tot, msg) => {
            try { onProgress(cur, tot, msg); } catch (_) {}
        };
        const totalDuration = audioBuffer.duration;
        const sampleRate = audioBuffer.sampleRate;
        const numberOfChannels = audioBuffer.numberOfChannels;
        if (!Number.isFinite(sampleRate) || sampleRate < 1000 || sampleRate > 384000) {
            throw new Error('Unsupported audio sample rate.');
        }
        if (!Number.isFinite(numberOfChannels) || numberOfChannels < 1 || numberOfChannels > 32) {
            throw new Error('Unsupported audio channel count.');
        }
        const chunkSec = Math.max(10, Number(opts.chunkDurationSeconds) || this.CHUNK_DURATION_SECONDS);
        const overlapSec = Math.max(0, Math.min(10, opts.overlapSeconds == null ? this.CHUNK_OVERLAP_SECONDS : Number(opts.overlapSeconds)));
        const chunkCount = Math.max(1, Math.ceil(totalDuration / chunkSec));

        if (backend === 'gemini') {
            const transcribeChunk = opts.transcribeChunk;
            if (typeof transcribeChunk !== 'function') {
                throw new Error('Transcription handler is required.');
            }
            if (!_isGeminiAudioAllowed(transcribeChunk)) {
                throw new Error('AI transcription is unavailable right now.');
            }
            reportProgress(0, chunkCount, `Preparing ${chunkCount} chunks for Gemini Audio...`);
            let combined = '';
            const segments = [];
            for (let i = 0; i < chunkCount; i++) {
                if (this.cancelRequested) throw new Error('Cancelled');
                reportProgress(i + 1, chunkCount, `Transcribing chunk ${i + 1} of ${chunkCount} with Gemini...`);
                const startSec = Math.max(0, i * chunkSec - (i > 0 ? overlapSec : 0));
                const endSec = Math.min(totalDuration, (i + 1) * chunkSec);
                const startSample = Math.floor(startSec * sampleRate);
                const endSample = Math.min(Math.floor(endSec * sampleRate), audioBuffer.length);
                const chunkLength = endSample - startSample;
                if (chunkLength <= 0) continue;
                const chunkBuffer = audioCtx.createBuffer(numberOfChannels, chunkLength, sampleRate);
                for (let channel = 0; channel < numberOfChannels; channel++) {
                    const sourceData = audioBuffer.getChannelData(channel);
                    const destData = chunkBuffer.getChannelData(channel);
                    destData.set(sourceData.subarray(startSample, startSample + chunkLength));
                }
                const wavBlob = this.audioBufferToWav(chunkBuffer);
                const base64 = await this.blobToBase64(wavBlob);
                if (this.cancelRequested) throw new Error('Cancelled');
                const chunkTranscript = await transcribeChunk(base64, 'audio/wav');
                if (this.cancelRequested) throw new Error('Cancelled');
                const text = typeof chunkTranscript === 'string' ? chunkTranscript.trim() : String(chunkTranscript || '').trim();
                combined = _dedupeLargeFileOverlap(combined, text);
                segments.push({ index: i, startSec, endSec, text });
            }
            return { transcript: combined, duration: totalDuration, backend: 'gemini', segments };
        }

        // Local Whisper backend (private, on-device, zero cloud upload).
        const voice = typeof window !== 'undefined' ? window.AlloFlowVoice : null;
        const lang = opts.lang || (voice && typeof voice.loadPreference === 'function' ? voice.loadPreference().lang : 'en-US') || 'en-US';
        const tier = opts.tier || (voice && typeof voice.loadPreference === 'function' ? voice.loadPreference().whisperTier : 'tiny') || 'tiny';
        const localHandler = typeof opts.transcribeLocalChunk === 'function' ? opts.transcribeLocalChunk : null;
        if (!localHandler) {
            if (!voice || typeof voice.transcribeAudio !== 'function') {
                throw new Error('Local Whisper engine is not loaded yet.');
            }
            if (typeof voice.isIosCanvasVoiceSurface === 'function' && voice.isIosCanvasVoiceSurface()) {
                throw new Error('Local Whisper is paused on iPhone/iPad inside Gemini Canvas. Choose Gemini Audio or use a desktop browser.');
            }
            if (typeof voice.preloadWhisper === 'function') {
                const alreadyReady = typeof voice.isWhisperPrepared === 'function' && voice.isWhisperPrepared(tier, { lang });
                if (!alreadyReady) {
                    reportProgress(0, chunkCount, 'Downloading Local Whisper model (~39–73 MB once)...');
                }
                await voice.preloadWhisper(tier, { lang });
            }
        }
        reportProgress(0, chunkCount, `Preparing ${chunkCount} chunks for Local Whisper...`);
        const retainAudioBlobs = opts.retainAudioBlobs === true;
        const maxRetainedAudioBytes = (typeof opts.maxRetainedAudioBytes === 'number' && Number.isFinite(opts.maxRetainedAudioBytes) && opts.maxRetainedAudioBytes >= 0)
            ? opts.maxRetainedAudioBytes
            : this.MAX_RETAINED_AUDIO_BYTES;
        let retainedAudioBytes = 0;
        let combined = '';
        const segments = [];
        for (let i = 0; i < chunkCount; i++) {
            if (this.cancelRequested) throw new Error('Cancelled');
            reportProgress(i + 1, chunkCount, `Transcribing chunk ${i + 1} of ${chunkCount} on this device...`);
            const startSec = Math.max(0, i * chunkSec - (i > 0 ? overlapSec : 0));
            const endSec = Math.min(totalDuration, (i + 1) * chunkSec);
            const pcm = this.extractChunkPcm16k(audioBuffer, startSec, endSec);
            if (!pcm.length) continue;
            const res = localHandler
                ? await localHandler(pcm, { index: i, startSec, endSec, lang, tier })
                : await voice.transcribeAudio(null, { engine: 'whisper', tier, lang, pcm });
            if (this.cancelRequested) throw new Error('Cancelled');
            const rawText = typeof res === 'string' ? res : (res && typeof res.transcript === 'string' ? res.transcript : '');
            const text = rawText.trim();
            combined = _dedupeLargeFileOverlap(combined, text);
            const seg = { id: 'upload-seg-' + (i + 1), index: i, startSec, endSec, text };
            if (retainAudioBlobs) {
                const estBytes = 44 + pcm.length * 2;
                if (retainedAudioBytes + estBytes <= maxRetainedAudioBytes) {
                    const wavBlob = _pcm16kToWavBlob(pcm, this.TARGET_SAMPLE_RATE);
                    const blobBytes = (wavBlob && typeof wavBlob.size === 'number') ? wavBlob.size : estBytes;
                    if (wavBlob && retainedAudioBytes + blobBytes <= maxRetainedAudioBytes) {
                        retainedAudioBytes += blobBytes;
                        seg.blob = wavBlob;
                        seg.mimeType = 'audio/wav';
                    }
                }
            }
            segments.push(seg);
        }
        return { transcript: combined, duration: totalDuration, backend: 'whisper', segments };
    },
    async _chunkAndTranscribeAudioBuffer(audioCtx, audioBuffer, transcribeChunk, onProgress = () => {}, options = {}) {
        const backend = options && options.backend ? options.backend : 'gemini';
        return await this.transcribeAudioBuffer(audioCtx, audioBuffer, {
            ...(options || {}),
            backend,
            transcribeChunk,
            onProgress
        });
    },
    async processMediaFile(file, options = {}) {
        if (this.isProcessing) {
            throw new Error('Another large file is already being processed.');
        }
        this.isProcessing = true;
        this.cancelRequested = false;
        try {
            const isVideo = this.getFileType(file) === 'video';
            const readMsg = isVideo ? 'Extracting audio from video...' : 'Reading file...';
            const { audioCtx, audioBuffer } = await this._decodeMediaFile(file, readMsg, options.onProgress);
            const selectedBackend = options.backend || this.preferredBackend || this.getDefaultBackend();
            return await this.transcribeAudioBuffer(audioCtx, audioBuffer, {
                backend: selectedBackend,
                retainAudioBlobs: options.retainAudioBlobs != null ? !!options.retainAudioBlobs : (selectedBackend === 'whisper'),
                maxRetainedAudioBytes: options.maxRetainedAudioBytes,
                chunkDurationSeconds: options.chunkDurationSeconds,
                overlapSeconds: options.overlapSeconds,
                transcribeChunk: options.transcribeChunk,
                transcribeLocalChunk: options.transcribeLocalChunk,
                onProgress: options.onProgress,
                lang: options.lang,
                tier: options.tier
            });
        } finally {
            this.isProcessing = false;
        }
    },
    async processAudioFile(file, transcribeChunk, onProgress = () => {}) {
        if (this.isProcessing) {
            throw new Error('Another large file is already being processed.');
        }
        this.isProcessing = true;
        this.cancelRequested = false;
        try {
            const { audioCtx, audioBuffer } = await this._decodeMediaFile(file, 'Reading file...', onProgress);
            return await this._chunkAndTranscribeAudioBuffer(audioCtx, audioBuffer, transcribeChunk, onProgress);
        } finally {
            this.isProcessing = false;
        }
    },
    audioBufferToWav(buffer) {
        if (!buffer || typeof buffer.getChannelData !== 'function') {
            throw new Error('Invalid audio buffer.');
        }
        const originalSampleRate = Number(buffer.sampleRate);
        if (!Number.isFinite(originalSampleRate) || originalSampleRate < 1000 || originalSampleRate > 384000) {
            throw new Error('Unsupported audio sample rate.');
        }
        const targetSampleRate = this.TARGET_SAMPLE_RATE;
        const format = 1;
        const bitDepth = 16;
        const numChannels = 1;
        const originalLength = Math.max(0, Math.floor(Number(buffer.length) || 0));
        const maxOriginalSamples = Math.ceil(originalSampleRate * this.MAX_AUDIO_DURATION_SECONDS);
        if (originalLength > maxOriginalSamples) {
            throw new Error('Audio buffer exceeds the 4-hour processing limit.');
        }
        const monoData = new Float32Array(originalLength);
        const channelCount = Math.min(32, Math.max(1, Math.floor(Number(buffer.numberOfChannels) || 1)));
        const channels = Array.from({ length: channelCount }, (_, ch) => buffer.getChannelData(ch));
        if (channelCount === 1) {
            monoData.set(channels[0].subarray(0, originalLength));
        } else {
            const invChannels = 1 / channelCount;
            for (let i = 0; i < originalLength; i++) {
                let sum = 0;
                for (let ch = 0; ch < channelCount; ch++) {
                    sum += channels[ch][i] || 0;
                }
                monoData[i] = sum * invChannels;
            }
        }
        const resampleRatio = targetSampleRate / originalSampleRate;
        const maxResampledSamples = targetSampleRate * this.MAX_AUDIO_DURATION_SECONDS;
        const newLength = originalLength > 0 ? Math.min(maxResampledSamples, Math.floor(originalLength * resampleRatio)) : 0;
        const resampledData = new Float32Array(newLength);
        if (originalLength > 0) {
            for (let i = 0; i < newLength; i++) {
                const srcIndex = i / resampleRatio;
                const srcIndexFloor = Math.floor(srcIndex);
                const srcIndexCeil = Math.min(srcIndexFloor + 1, originalLength - 1);
                const fraction = srcIndex - srcIndexFloor;
                resampledData[i] = monoData[srcIndexFloor] * (1 - fraction) + monoData[srcIndexCeil] * fraction;
            }
        }
        const dataLength = resampledData.length * (bitDepth / 8);
        const wavBuffer = new ArrayBuffer(44 + dataLength);
        const view = new DataView(wavBuffer);
        const writeString = (offset, str) => {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        };
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, format, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, targetSampleRate, true);
        view.setUint32(28, targetSampleRate * numChannels * (bitDepth / 8), true);
        view.setUint16(32, numChannels * (bitDepth / 8), true);
        view.setUint16(34, bitDepth, true);
        writeString(36, 'data');
        view.setUint32(40, dataLength, true);
        let offset = 44;
        for (let i = 0; i < resampledData.length; i++) {
            const sample = Math.max(-1, Math.min(1, resampledData[i]));
            view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
            offset += 2;
        }
        return new Blob([wavBuffer], { type: 'audio/wav' });
    },
    blobToBase64(blob) {
        if (!blob) return Promise.reject(new Error('No blob provided for base64 conversion'));
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result;
                const commaIdx = typeof dataUrl === 'string' ? dataUrl.indexOf(',') : -1;
                if (commaIdx < 0) {
                    reject(new Error('Failed to convert to base64'));
                    return;
                }
                resolve(dataUrl.slice(commaIdx + 1));
            };
            reader.onerror = () => reject(new Error('Failed to convert to base64'));
            reader.onabort = () => reject(new Error('Base64 conversion was aborted'));
            reader.readAsDataURL(blob);
        });
    },
    cancel() {
        this.cancelRequested = true;
    },
    async extractAudioFromVideo(videoFile, onProgress = () => {}) {
        const { audioBuffer } = await this._decodeMediaFile(videoFile, 'Extracting audio from video...', onProgress);
        const wavBlob = this.audioBufferToWav(audioBuffer);
        const rawBase = String((videoFile && videoFile.name) || 'video')
            .replace(/[\u0000-\u001F\u007F]/g, '')
            .replace(/[/\\]/g, '_')
            .replace(/\.[^.]+$/, '')
            .replace(/^\.+/, '')
            .trim()
            .slice(0, 120);
        const audioFileName = (rawBase || 'video') + '.wav';
        return new File([wavBlob], audioFileName, { type: 'audio/wav' });
    },
    async processVideoFile(file, transcribeChunk, onProgress = () => {}) {
        if (this.isProcessing) {
            throw new Error('Another large file is already being processed.');
        }
        this.isProcessing = true;
        this.cancelRequested = false;
        try {
            const { audioCtx, audioBuffer } = await this._decodeMediaFile(file, 'Extracting audio from video...', onProgress);
            return await this._chunkAndTranscribeAudioBuffer(audioCtx, audioBuffer, transcribeChunk, onProgress);
        } finally {
            this.isProcessing = false;
        }
    }
};

var _LARGE_FILE_A11Y_CSS = "[data-large-file-modal] button,[data-large-file-modal] [role='button'],[data-large-file-modal] a,[data-large-file-modal] input,[data-large-file-modal] select,[data-large-file-modal] textarea,[data-large-file-modal] summary{touch-action:manipulation;}"
    + "[data-large-file-modal] button:focus-visible,[data-large-file-modal] [role='button']:focus-visible,[data-large-file-modal] a:focus-visible,[data-large-file-modal] input:focus-visible,[data-large-file-modal] select:focus-visible,[data-large-file-modal] textarea:focus-visible,[data-large-file-modal] summary:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] :focus-visible,[data-large-file-modal][data-reading-theme='highContrast'] :focus-visible{outline:2px solid #ffff00 !important;outline-offset:2px !important;}"
    + "@media screen{"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal],[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']){background:var(--allo-rt-bg,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;font-family:var(--allo-font-family,inherit);line-height:var(--allo-line-height,inherit);letter-spacing:var(--allo-letter-spacing,inherit);}"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] :is(.bg-white,.bg-slate-50,.bg-slate-100,.bg-amber-50,.bg-amber-100,[class*='bg-slate-50/'],[class*='bg-emerald-50/'],[class*='bg-indigo-50/'],fieldset,details,label),[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) :is(.bg-white,.bg-slate-50,.bg-slate-100,.bg-amber-50,.bg-amber-100,[class*='bg-slate-50/'],[class*='bg-emerald-50/'],[class*='bg-indigo-50/'],fieldset,details,label){background:var(--allo-rt-surface,var(--allo-rt-bg,#ffffff)) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] label:is(.border-emerald-600,.border-indigo-600),[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) label:is(.border-emerald-600,.border-indigo-600){background:var(--allo-rt-surface-raised,var(--allo-rt-surface,#ffffff)) !important;border-color:var(--allo-rt-accent,#4338ca) !important;}"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] :is(h2,p,span,strong,legend,summary),[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) :is(h2,p,span,strong,legend,summary){color:var(--allo-rt-fg,#0f172a) !important;}"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] :is(.text-slate-600,.text-slate-700),[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) :is(.text-slate-600,.text-slate-700){color:var(--allo-rt-muted,var(--allo-rt-fg,#334155)) !important;}"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] .text-indigo-700,[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) .text-indigo-700{color:var(--allo-rt-accent,#4338ca) !important;}"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] button:where(:not(.bg-indigo-600):not(.bg-indigo-700)),[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) button:where(:not(.bg-indigo-600):not(.bg-indigo-700)){background:var(--allo-rt-surface,var(--allo-rt-bg,#ffffff)) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}"
    + "html body :is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] button:is(.bg-indigo-600,.bg-indigo-700),html body [data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) button:is(.bg-indigo-600,.bg-indigo-700){background:#3730a3 !important;background-color:#3730a3 !important;color:#ffffff !important;border-color:#312e81 !important;}"
    + "html body :is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] button:is(.bg-indigo-600,.bg-indigo-700) *,html body [data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) button:is(.bg-indigo-600,.bg-indigo-700) *{color:#ffffff !important;}"
    + ":is([data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast'])) [data-large-file-modal] [role='progressbar'],[data-large-file-modal][data-reading-theme]:not([data-reading-theme='']):not([data-reading-theme='default']):not([data-reading-theme='dark']):not([data-reading-theme='highContrast']) [role='progressbar']{background:var(--allo-rt-surface-raised,#e2e8f0) !important;border:1px solid var(--allo-rt-border,#cbd5e1) !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal],[data-large-file-modal][data-reading-theme='dark']{background:#0f172a !important;color:#f8fafc !important;border-color:#334155 !important;color-scheme:dark;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] :is(.bg-white,.bg-slate-50,.bg-slate-100,[class*='bg-slate-50/'],[class*='bg-emerald-50/'],[class*='bg-indigo-50/'],fieldset,details,label),[data-large-file-modal][data-reading-theme='dark'] :is(.bg-white,.bg-slate-50,.bg-slate-100,[class*='bg-slate-50/'],[class*='bg-emerald-50/'],[class*='bg-indigo-50/'],fieldset,details,label){background:#1e293b !important;color:#f8fafc !important;border-color:#475569 !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] :is(.bg-amber-50,.bg-amber-100),[data-large-file-modal][data-reading-theme='dark'] :is(.bg-amber-50,.bg-amber-100){background:#2b2110 !important;color:#fef3c7 !important;border-color:#b45309 !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] :is(.bg-amber-50,.bg-amber-100) *,[data-large-file-modal][data-reading-theme='dark'] :is(.bg-amber-50,.bg-amber-100) *{color:#fef3c7 !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] label:is(.border-emerald-600,.border-indigo-600),[data-large-file-modal][data-reading-theme='dark'] label:is(.border-emerald-600,.border-indigo-600){background:#172554 !important;border-color:#818cf8 !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] :is(h2,p,span,strong,legend,summary),[data-large-file-modal][data-reading-theme='dark'] :is(h2,p,span,strong,legend,summary){color:#f8fafc !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] .text-slate-600,[data-large-file-modal][data-reading-theme='dark'] .text-slate-600{color:#cbd5e1 !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] .text-indigo-700,[data-large-file-modal][data-reading-theme='dark'] .text-indigo-700{color:#a5b4fc !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] button:where(:not(.bg-indigo-600):not(.bg-indigo-700)),[data-large-file-modal][data-reading-theme='dark'] button:where(:not(.bg-indigo-600):not(.bg-indigo-700)){background:#1e293b !important;color:#f8fafc !important;border-color:#64748b !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] button:is(.bg-indigo-600,.bg-indigo-700),[data-large-file-modal][data-reading-theme='dark'] button:is(.bg-indigo-600,.bg-indigo-700){background:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] button:is(.bg-indigo-600,.bg-indigo-700) *,[data-large-file-modal][data-reading-theme='dark'] button:is(.bg-indigo-600,.bg-indigo-700) *{color:#ffffff !important;}"
    + ":is(.theme-dark,html.dark,.dark,[data-reading-theme='dark']) [data-large-file-modal] [role='progressbar'],[data-large-file-modal][data-reading-theme='dark'] [role='progressbar']{background:#334155 !important;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal],[data-large-file-modal][data-reading-theme='highContrast']{background:#000000 !important;color:#ffffff !important;border:2px solid #ffffff !important;color-scheme:dark;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] :is(.bg-white,.bg-slate-50,.bg-slate-100,.bg-amber-50,.bg-amber-100,[class*='bg-slate-50/'],[class*='bg-emerald-50/'],[class*='bg-indigo-50/'],fieldset,details,label),[data-large-file-modal][data-reading-theme='highContrast'] :is(.bg-white,.bg-slate-50,.bg-slate-100,.bg-amber-50,.bg-amber-100,[class*='bg-slate-50/'],[class*='bg-emerald-50/'],[class*='bg-indigo-50/'],fieldset,details,label){background:#000000 !important;color:#ffffff !important;border:2px solid #ffffff !important;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] label:is(.border-emerald-600,.border-indigo-600),[data-large-file-modal][data-reading-theme='highContrast'] label:is(.border-emerald-600,.border-indigo-600){border-color:#ffff00 !important;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] :is(h2,p,span,strong,legend,summary),[data-large-file-modal][data-reading-theme='highContrast'] :is(h2,p,span,strong,legend,summary){color:#ffffff !important;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] .text-indigo-700,[data-large-file-modal][data-reading-theme='highContrast'] .text-indigo-700{color:#ffff00 !important;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] button:where(:not(.bg-indigo-600):not(.bg-indigo-700)),[data-large-file-modal][data-reading-theme='highContrast'] button:where(:not(.bg-indigo-600):not(.bg-indigo-700)){background:#000000 !important;color:#ffffff !important;border:2px solid #ffffff !important;}"
    + "html body :is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] button:is(.bg-indigo-600,.bg-indigo-700),html body [data-large-file-modal][data-reading-theme='highContrast'] button:is(.bg-indigo-600,.bg-indigo-700){background:#ffff00 !important;background-color:#ffff00 !important;color:#000000 !important;border:2px solid #ffffff !important;}"
    + "html body :is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] button:is(.bg-indigo-600,.bg-indigo-700) *,html body [data-large-file-modal][data-reading-theme='highContrast'] button:is(.bg-indigo-600,.bg-indigo-700) *{color:#000000 !important;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] [role='progressbar'],[data-large-file-modal][data-reading-theme='highContrast'] [role='progressbar']{background:#000000 !important;border:2px solid #ffffff !important;}"
    + ":is(.theme-contrast,[data-reading-theme='highContrast']) [data-large-file-modal] [role='progressbar'] > div,[data-large-file-modal][data-reading-theme='highContrast'] [role='progressbar'] > div{background:#ffff00 !important;background-image:none !important;}"
    + "}"
    + "@media (forced-colors: active){[data-large-file-modal][role='dialog']{border:2px solid CanvasText !important;}[data-large-file-modal] button:focus-visible,[data-large-file-modal] [role='button']:focus-visible,[data-large-file-modal] a:focus-visible,[data-large-file-modal] input:focus-visible,[data-large-file-modal] select:focus-visible,[data-large-file-modal] textarea:focus-visible,[data-large-file-modal] summary:focus-visible{outline:2px solid Highlight;outline-offset:2px;}}"
    + "@media (prefers-reduced-motion: reduce){[data-large-file-modal] *,[data-large-file-modal] *::before,[data-large-file-modal] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}"
    + "@media print{[data-large-file-backdrop],[data-large-file-modal]{display:none !important;}}";
function _ensureLargeFileA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('large-file-module-a11y')) return;
    const st = document.createElement('style');
    st.id = 'large-file-module-a11y';
    st.textContent = _LARGE_FILE_A11Y_CSS;
    document.head.appendChild(st);
}
try { _ensureLargeFileA11yCss(); } catch (_) {}

const LargeFileTranscriptionModal = React.memo(({
    isOpen,
    file,
    onClose: rawOnClose = () => {},
    onConfirm = () => {},
    onBackendChange,
    geminiAvailable,
    progress,
    totalChunks,
    status,
    isProcessing,
    t
}) => { if (typeof t === 'function') _alloE2PropT = t; 
    const dialogRef = React.useRef(null);
    const dragFromInsideRef = React.useRef(false);
    const processingRef = React.useRef(isProcessing);
    const closeRef = React.useRef(rawOnClose);
    processingRef.current = isProcessing;
    closeRef.current = rawOnClose;

    const voice = typeof window !== 'undefined' ? window.AlloFlowVoice : null;
    const iosCanvas = !!(voice && typeof voice.isIosCanvasVoiceSurface === 'function' && voice.isIosCanvasVoiceSurface());
    const caps = voice && typeof voice.getCapabilities === 'function' ? voice.getCapabilities() : {};
    const desktopWhisper = !!caps.desktopWhisper;
    const whisperTier = (voice && typeof voice.loadPreference === 'function' ? voice.loadPreference().whisperTier : 'tiny') || 'tiny';
    const whisperLang = (voice && typeof voice.loadPreference === 'function' ? voice.loadPreference().lang : 'en-US') || 'en-US';
    const whisperCached = !!(desktopWhisper || (voice && typeof voice.preparedWhisperTier === 'function' && voice.preparedWhisperTier(whisperTier, whisperLang)));
    const canGemini = typeof geminiAvailable === 'boolean' ? geminiAvailable : _isGeminiAudioAllowed(null);

    const [backend, setBackend] = React.useState(() => {
        const def = iosCanvas && canGemini ? 'gemini' : 'whisper';
        LargeFileHandler.preferredBackend = def;
        return def;
    });

    React.useEffect(() => {
        if (!isOpen) return;
        const next = iosCanvas && canGemini ? 'gemini' : 'whisper';
        setBackend(next);
        LargeFileHandler.preferredBackend = next;
        if (typeof onBackendChange === 'function') onBackendChange(next);
    }, [isOpen, iosCanvas, canGemini]);

    const selectBackend = (next) => {
        if (isProcessing) return;
        setBackend(next);
        LargeFileHandler.preferredBackend = next;
        if (typeof onBackendChange === 'function') onBackendChange(next);
    };

    const lfMountedRef = React.useRef(true);
    const lfBionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
    const bionicOn = !!lfBionicHookRef.current();
    const bt = (str) => (bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string') ? window.__alloBionicReact(str) : str;
    const [readingTheme, setReadingTheme] = React.useState(() => {
        try {
            return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
                ? ((window.__alloReadingSettings.get() || {}).readingTheme || 'default')
                : 'default';
        } catch (_) { return 'default'; }
    });
    const [rsReady, setRsReady] = React.useState(() => {
        try {
            return typeof window !== 'undefined' && (
                (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
                !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
            );
        } catch (_) { return false; }
    });
    const [isSpeaking, setIsSpeaking] = React.useState(false);
    const speakingRef = React.useRef(false);
    const isLfGlobalMuted = () => {
        if (typeof window === 'undefined') return false;
        if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
        return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
    };
    const stopLfSpeech = React.useCallback(() => {
        speakingRef.current = false;
        if (lfMountedRef.current) setIsSpeaking(false);
        try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
        try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
    }, []);
    const stopLfSpeechRef = React.useRef(stopLfSpeech);
    stopLfSpeechRef.current = stopLfSpeech;
    const handleLfClose = () => {
        dragFromInsideRef.current = false;
        stopLfSpeechRef.current?.();
        if (typeof closeRef.current === 'function') closeRef.current();
    };
    const onClose = () => {
        if (dragFromInsideRef.current) {
            dragFromInsideRef.current = false;
            return;
        }
        handleLfClose();
    };
    React.useEffect(() => {
        lfMountedRef.current = true;
        const syncRs = () => {
            try {
                if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
                    setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
                }
                const avail = typeof window !== 'undefined' && (
                    (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
                    !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
                );
                setRsReady(avail);
            } catch (_) {}
        };
        const onMute = () => { if (isLfGlobalMuted()) stopLfSpeech(); };
        const onSpeechState = (ev) => {
            if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
                speakingRef.current = false;
                if (lfMountedRef.current) setIsSpeaking(false);
            }
        };
        syncRs();
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('alloflow:reading-settings-changed', syncRs);
            window.addEventListener('alloflow:module-registry-changed', syncRs);
            window.addEventListener('alloflow-mute-changed', onMute);
            window.addEventListener('allo-speech-state', onSpeechState);
        }
        return () => {
            lfMountedRef.current = false;
            if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
                window.removeEventListener('alloflow:reading-settings-changed', syncRs);
                window.removeEventListener('alloflow:module-registry-changed', syncRs);
                window.removeEventListener('alloflow-mute-changed', onMute);
                window.removeEventListener('allo-speech-state', onSpeechState);
            }
            if (speakingRef.current) stopLfSpeech();
        };
    }, [stopLfSpeech]);
    const openLfReadingSettings = () => {
        try {
            if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(); return; }
            if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') window.AlloModules.UIFontLibrary.openReadingSettings();
        } catch (_) {}
    };
    const toggleLfSpeech = () => {
        if (speakingRef.current) { stopLfSpeech(); return; }
        if (isLfGlobalMuted()) return;
        // Strictly static FERPA-safe guidance: never speaks file.name, live status, or transcript text.
        const text = _alloE2T('large_file.listen_guide', 'Large media files are split into four-minute chunks for reliable transcription. Choose Local Whisper to keep audio privately on this device, or optional Gemini Audio when configured. File names are never read aloud.');
        speakingRef.current = true;
        setIsSpeaking(true);
        try {
            if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
                const p = window.AlloSpeechPlayer.speak(text, {
                    onEnd: () => { speakingRef.current = false; if (lfMountedRef.current) setIsSpeaking(false); },
                    onError: () => { speakingRef.current = false; if (lfMountedRef.current) setIsSpeaking(false); },
                });
                if (p && typeof p.then === 'function') p.then(() => { speakingRef.current = false; if (lfMountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (lfMountedRef.current) setIsSpeaking(false); });
                return;
            }
            if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
                window.speechSynthesis.cancel();
                const u = new window.SpeechSynthesisUtterance(text);
                u.onend = () => { speakingRef.current = false; if (lfMountedRef.current) setIsSpeaking(false); };
                u.onerror = () => { speakingRef.current = false; if (lfMountedRef.current) setIsSpeaking(false); };
                window.speechSynthesis.speak(u);
                return;
            }
        } catch (_) {}
        speakingRef.current = false;
        if (lfMountedRef.current) setIsSpeaking(false);
    };
    const canOpenLfReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
    const isVisible = Boolean(isOpen && file);

    React.useEffect(() => {
        if (!isVisible || typeof document === 'undefined' || typeof window === 'undefined') return undefined;
        _ensureLargeFileA11yCss();
        const dialog = dialogRef.current;
        if (!dialog) return undefined;
        const previousFocus = document.activeElement;
        const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
        const trap = { root: dialog };
        trapStack.push(trap);
        const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
        const getFocusable = () => Array.from(dialog.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
        )).filter((element) => {
            if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
            const closedDetails = element.closest('details:not([open])');
            if (closedDetails && !(element.tagName === 'SUMMARY' && element.parentElement === closedDetails)) return false;
            if (typeof window.getComputedStyle === 'function') {
                for (let node = element; node && node !== dialog.parentElement; node = node.parentElement) {
                    const style = window.getComputedStyle(node);
                    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
                }
            }
            const hasLayout = typeof dialog.getBoundingClientRect === 'function' && (dialog.getBoundingClientRect().width > 0 || dialog.getBoundingClientRect().height > 0);
            if (hasLayout && typeof element.getClientRects === 'function' && element.getClientRects().length === 0) return false;
            return true;
        });
        (getFocusable()[0] || dialog).focus();
        const onKeyDown = (event) => {
            if (event.defaultPrevented) return;
            if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
            if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
            if (!isTopTrap()) return;
            if (event.key === 'Escape') {
                try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
                if (dialog.querySelector('[data-large-file-listen="true"][aria-pressed="true"]')) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (typeof stopLfSpeechRef.current === 'function') stopLfSpeechRef.current();
                    return;
                }
                const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
                if (openDetails && dialog.contains(openDetails)) {
                    event.preventDefault();
                    event.stopPropagation();
                    openDetails.open = false;
                    const sum = openDetails.querySelector(':scope > summary');
                    if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
                    return;
                }
                if (!processingRef.current) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (typeof stopLfSpeechRef.current === 'function') stopLfSpeechRef.current();
                    if (typeof closeRef.current === 'function') closeRef.current();
                }
                return;
            }
            if (event.key !== 'Tab') return;
            const focusable = getFocusable();
            if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!dialog.contains(document.activeElement)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            } else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            const wasTopTrap = isTopTrap();
            const trapIndex = trapStack.indexOf(trap);
            if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
            if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
        };
    }, [isVisible]);

    if (!isVisible) return null;
    const safeFileSize = (typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0) ? file.size : 0;
    const fileSizeMB = (safeFileSize / (1024 * 1024)).toFixed(1);
    const estimatedChunks = Math.max(1, Math.ceil(safeFileSize / (15 * 1024 * 1024)));
    const chunkTotal = Math.max(0, Number(totalChunks) || 0);
    const chunkProgress = Math.max(0, Math.min(chunkTotal, Number(progress) || 0));
    const progressPercent = chunkTotal > 0 ? Math.round((chunkProgress / chunkTotal) * 100) : 0;
    const progressValueText = chunkTotal > 0
        ? `${chunkProgress} of ${chunkTotal} chunks, ${progressPercent}%`
        : (status || 'Preparing transcription');
    const isVideo = LargeFileHandler.getFileType(file) === 'video';
    return (
        <div
            data-large-file-backdrop="true"
            className="fixed inset-0 z-[99999] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200 motion-reduce:animate-none no-print print:hidden"
            role="presentation"
            onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { dragFromInsideRef.current = true; return; } dragFromInsideRef.current = (e.target !== e.currentTarget); }}
            onClick={() => { if (!isProcessing) onClose(); }}
        >
            <div
                ref={dialogRef}
                tabIndex={-1}
                className="allo-docsuite bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full max-h-[calc(100vh-2rem)] overflow-y-auto relative border-4 border-indigo-100 transition-all animate-in zoom-in-95 duration-200 motion-reduce:animate-none motion-reduce:transition-none"
                data-large-file-modal="true" data-help-key="large_file_panel" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} role="dialog" aria-modal="true" aria-labelledby="large-file-modal-title" aria-describedby="large-file-description" aria-busy={isProcessing} onClick={e => e.stopPropagation()}
            >
                <button
                    type="button"
                    aria-label={t?.('common.close') || 'Close'}
                    onClick={handleLfClose} data-help-key="dashboard_close_btn"
                    disabled={isProcessing}
                    className="absolute top-4 end-4 min-w-11 min-h-11 p-2 inline-flex items-center justify-center rounded-full text-slate-600 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span className="text-xl" aria-hidden="true">{'\u00D7'}</span>
                </button>
                <div className="flex items-center gap-3 mb-4 pe-10">
                    <div className="bg-amber-100 p-3 rounded-full">
                        <span className="text-2xl" aria-hidden="true">{isVideo ? '\uD83C\uDFAC' : '\uD83C\uDFB5'}</span>
                    </div>
                    <div>
                        <h2 id="large-file-modal-title" className="text-lg font-black text-slate-800">
                            {isVideo
                                ? (t?.('large_file.title_video') || 'Large Video File Detected')
                                : (t?.('large_file.title') || 'Large Audio File Detected')}
                        </h2>
                        <p className="text-sm text-slate-600 font-medium break-words">{file.name || _alloE2T("large_file.ui.untitled_media_file", "Untitled media file")}</p>
                    </div>
                </div>
                <div data-large-file-header-actions="true" onKeyDown={(e) => {
                    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                    const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
                    const cur = btns.indexOf(e.target);
                    if (cur < 0 || btns.length < 2) return;
                    let rtl = false;
                    try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                    let next = cur;
                    if (e.key === 'Home') next = 0;
                    else if (e.key === 'End') next = btns.length - 1;
                    else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
                    else next = (cur - 1 + btns.length) % btns.length;
                    e.preventDefault();
                    btns[next]?.focus();
                }} className="flex flex-wrap items-center gap-1.5 mb-3">
                    {canOpenLfReadingSettings && (
                        <button
                            type="button"
                            data-large-file-reading-settings="true"
                            data-help-key="large_file_reading_settings"
                            aria-haspopup="dialog"
                            onClick={openLfReadingSettings}
                            aria-label={_alloE2T('reading_settings.title', 'Reading settings')}
                            title={_alloE2T('reading_settings.title', 'Reading settings')}
                            className="min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600"
                        ><span aria-hidden="true">{_alloE2T('reading_settings.abbr', 'Aa')}</span></button>
                    )}
                    <button
                        type="button"
                        data-large-file-listen="true"
                        data-help-key="large_file_listen"
                        aria-pressed={isSpeaking}
                        onClick={toggleLfSpeech}
                        className={`min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600 ${isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
                    >{isSpeaking ? _alloE2T('common.stop', 'Stop') : _alloE2T('common.listen', 'Listen')}</button>
                </div>
                <div id="large-file-description" className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                    <p className="text-sm text-amber-950 leading-relaxed">
                        {bt(isVideo
                            ? (t?.('large_file.description_video') ||
                                `This video is ${fileSizeMB} MB. The audio will be extracted and split into ~${estimatedChunks} smaller 4-minute chunks for transcription, then combined.`)
                            : (t?.('large_file.description') ||
                                `This file is ${fileSizeMB} MB and exceeds the 20MB limit for direct transcription. It will be split into ~${estimatedChunks} smaller 4-minute chunks and transcribed separately, then combined.`))}
                    </p>
                </div>
                <fieldset className="mb-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2" disabled={isProcessing}>
                    <legend className="px-1 text-xs font-bold uppercase tracking-wider text-slate-700">
                        {t?.('large_file.engine_legend') || 'Transcription Engine'}
                    </legend>
                    <label className={`min-h-11 flex items-start gap-2.5 rounded-lg border p-2.5 cursor-pointer ${backend === 'whisper' ? 'border-emerald-600 bg-emerald-50/70' : 'border-slate-200 bg-white'} ${iosCanvas ? 'opacity-60 cursor-not-allowed' : ''}`}>
                        <input
                            type="radio"
                            name="large-file-backend"
                            value="whisper"
                            checked={backend === 'whisper'}
                            disabled={isProcessing || iosCanvas}
                            onChange={() => selectBackend('whisper')}
                            className="mt-0.5 h-4 w-4 accent-emerald-700"
                        />
                        <span className="text-xs leading-snug text-slate-800">
                            <strong className="block text-slate-900">{_alloE2T("large_file.ui.local_whisper_default_private_offline", "Local Whisper (Default · Private & Offline)")}</strong>{_alloE2T("large_file.ui.runs_on_your_device_audio_never", "Runs on your device; audio never leaves your device and uses no API key.")}</span>
                    </label>
                    <label className={`min-h-11 flex items-start gap-2.5 rounded-lg border p-2.5 ${canGemini ? 'cursor-pointer' : 'opacity-80 cursor-not-allowed'} ${backend === 'gemini' ? 'border-indigo-600 bg-indigo-50/70' : 'border-slate-200 bg-white'}`}>
                        <input
                            type="radio"
                            name="large-file-backend"
                            value="gemini"
                            checked={backend === 'gemini'}
                            disabled={isProcessing || !canGemini}
                            onChange={() => selectBackend('gemini')}
                            className="mt-0.5 h-4 w-4 accent-indigo-700"
                        />
                        <span className="text-xs leading-snug text-slate-800">
                            <strong className="block text-slate-900">{_alloE2T("large_file.ui.gemini_audio_cloud_optional", "Gemini Audio (Cloud · Optional)")}</strong>
                            {canGemini
                                ? _alloE2T("large_file.ui.no_model_download_stronger_on_technical", "No model download; stronger on technical jargon, accents, and noisy multi-speaker audio. Sends 4-minute audio chunks to Gemini.")
                                : _alloE2T("large_file.ui.unavailable_right_now_requires_a_configured", "Unavailable right now (requires a configured Gemini API key with AI audio enabled).")}
                        </span>
                    </label>
                </fieldset>
                {backend === 'whisper' && !whisperCached && !iosCanvas && (
                    <div data-testid="large-file-whisper-warning" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                        <strong>{_alloE2T("large_file.ui.first_time_download_notice", "First-time download notice:")}</strong> {_alloE2T("large_file.ui.local_whisper_is_not_cached_on", "Local Whisper is not cached on this device yet. Starting will download the on-device speech model once (~39–73 MB, ~1–2 min), then keep it offline for future recordings. Your audio stays on this device.")}</div>
                )}
                {iosCanvas && (
                    <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                        <strong>{_alloE2T("large_file.ui.iphone_ipad_canvas_notice", "iPhone/iPad Canvas notice:")}</strong> {_alloE2T("large_file.ui.local_whisper_is_paused_inside_gemini", "Local Whisper is paused inside Gemini Canvas to prevent page reloads. Use Gemini Audio here or open AlloFlow in a desktop browser.")}</div>
                )}
                <details data-testid="large-file-engine-guide" className="mb-4 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700">
                    <summary className="min-h-11 flex items-center cursor-pointer font-bold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded">{_alloE2T("large_file.ui.strengths_of_local_whisper_vs_gemini", "Strengths of Local Whisper vs. Gemini — and why use both")}</summary>
                    <div className="mt-2 space-y-2 leading-relaxed">
                        <p><strong>{_alloE2T("large_file.ui.local_whisper", "Local Whisper:")}</strong> {_alloE2T("large_file.ui.private_audio_never_leaves_your_device", "Private (audio never leaves your device), works offline after a one-time download, costs zero API quota, and handles long verbatim recordings reliably.")}</p>
                        <p><strong>{_alloE2T("large_file.ui.gemini_audio", "Gemini Audio:")}</strong> {_alloE2T("large_file.ui.no_model_download_stronger_on_domain", "No model download; stronger on domain vocabulary, proper nouns, accented speech, noisy classrooms, and punctuation.")}</p>
                        <p><strong>{_alloE2T("large_file.ui.why_use_both_cross_triangulation", "Why use both (Cross-Triangulation):")}</strong> {_alloE2T("large_file.ui.transcribe_privately_with_local_whisper_firs", "Transcribe privately with Local Whisper first, then optionally verify against audio with Gemini in Dictation Studio to flag only substantive word discrepancies (homophones, names, or technical terms) with 5-second local audio replay.")}</p>
                    </div>
                </details>
                {isProcessing && (
                    <div className="mb-4" role="status" aria-live="polite" aria-atomic="true">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                                {status || 'Processing...'}
                            </span>
                            <span className="text-xs font-bold text-indigo-700">
                                {chunkProgress}/{chunkTotal} ({progressPercent}%)
                            </span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-label={status || _alloE2T("large_file.ui.transcription_progress", "Transcription progress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={chunkTotal > 0 ? progressPercent : undefined} aria-valuetext={progressValueText}>
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 ease-out motion-reduce:transition-none"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>
                )}
                <div data-large-file-footer-actions="true" onKeyDown={(e) => {
                    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                    const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
                    const cur = btns.indexOf(e.target);
                    if (cur < 0 || btns.length < 2) return;
                    let rtl = false;
                    try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                    let next = cur;
                    if (e.key === 'Home') next = 0;
                    else if (e.key === 'End') next = btns.length - 1;
                    else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
                    else next = (cur - 1 + btns.length) % btns.length;
                    e.preventDefault();
                    btns[next]?.focus();
                }} className="flex flex-col sm:flex-row gap-3 justify-end">
                    <button
                        type="button"
                        onClick={handleLfClose}
                        disabled={isProcessing}
                        className="min-h-11 px-4 py-2 rounded-lg text-slate-700 font-bold hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {t?.('common.cancel') || 'Cancel'}
                    </button>
                    <button
                        type="button"
                        onClick={() => { if (!isProcessing) onConfirm(); }}
                        aria-disabled={isProcessing}
                        aria-busy={isProcessing}
                        className={`min-h-11 px-6 py-2 bg-indigo-700 text-white font-bold rounded-xl hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-700 transition-colors motion-reduce:transition-none shadow-md flex items-center justify-center gap-2 ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isProcessing ? (
                            <>
                                <span className="animate-spin motion-reduce:animate-none" aria-hidden="true">{'\u23F3'}</span>
                                {t?.('modals.large_file.processing') || 'Transcribing...'}
                            </>
                        ) : (
                            <>
                                <span aria-hidden="true">{'\u2728'}</span>
                                {t?.('modals.large_file.confirm') || 'Start Chunked Transcription'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
});


// ─── Registration ───────────────────────────────────────────────────────────
if (typeof window !== 'undefined') {
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.LargeFileHandler = LargeFileHandler;
    window.AlloModules.LargeFileTranscriptionModal = LargeFileTranscriptionModal;
}
if (typeof console !== 'undefined' && console.log) console.log('[LargeFileModule] LargeFileHandler + LargeFileTranscriptionModal registered.');

/**
 * kokoro_fast_tts_loader.js — AlloFlow Fast On-Device English TTS Provider (10 Voices)
 *
 * Runs 10 Apache-2.0 distilled ONNX voices (Heart Fast ~2.3 MB from Kokoro-82M / Paradee-8M,
 * plus 9 Phonon-distilled US/UK voices ~5.3–6.5 MB each loaded lazily on demand)
 * on AlloFlow's existing verified onnxruntime-web 1.21.0 WASM graph (`ort121`)
 * with the pure-JS PLX2 + misaki-lite English G2P frontend (no eSpeak GPL,
 * no closed WASM binaries, zero new runtime engine).
 *
 * Upstream Apache-2.0 attributions (see runtime_assets/tts/NOTICE.txt):
 *   - mesm-tts by mesmer.tools (Apache-2.0): Heart v2g_noint8.onnx, 9 Phonon voices, PLX2, misaki-lite
 *   - Paradee-8M v1.1 by Sahil Mahendrakar (Apache-2.0): Heart distillation architecture
 *   - Kokoro-82M & misaki by hexgrad (Apache-2.0): af_heart teacher & English G2P lexicon
 *   - Gradium phonon-31m-en & Kyutai Pocket TTS (Apache-2.0): 9 Phonon teacher voices
 *
 * Exposes: window._kokoroFastTTS = { init(onProgress, voiceId), isVoiceReady(voiceId),
 *   speak(text, voice, speed, options), speakStreaming(text, voice, speed, options),
 *   stop(), dispose(), ownsUrl(url), invalidateUrl(url), play(url, speed, volume),
 *   resolveVoice(v), supportsLanguage(lang), normalizeText(text), voices, ready, loading, progress }
 */
(function () {
    'use strict';

    if (typeof window === 'undefined') return;
    if (window._kokoroFastTTS) return;

    const DEFAULT_FAST_VOICE_ID = 'af_heart_fast';
    const FAST_VOICE_LIST = Object.freeze([
        {
                "id": "af_heart_fast",
                "name": "Heart Fast",
                "label": "⚡ Heart Fast — Recommended (Warm female, US · ~2.3 MB)",
                "sizeLabel": "~2.3 MB",
                "lang": "en"
        },
        {
                "id": "af_hadley_fast",
                "name": "Hadley Fast",
                "label": "⚡ Hadley Fast — Calm female (US · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "af_everly_fast",
                "name": "Everly Fast",
                "label": "⚡ Everly Fast — Soft female (US · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "af_wren_fast",
                "name": "Wren Fast",
                "label": "⚡ Wren Fast — Clear female (US · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "am_trevor_fast",
                "name": "Trevor Fast",
                "label": "⚡ Trevor Fast — Lively male (US · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "am_miles_fast",
                "name": "Miles Fast",
                "label": "⚡ Miles Fast — Resonant male (US · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "bf_bryony_fast",
                "name": "Bryony Fast",
                "label": "⚡ Bryony Fast — Warm female (UK · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "bf_maeve_fast",
                "name": "Maeve Fast",
                "label": "⚡ Maeve Fast — Bright female (UK · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "bm_hugh_fast",
                "name": "Hugh Fast",
                "label": "⚡ Hugh Fast — Gentle male (UK · ~5.3 MB)",
                "sizeLabel": "~5.3 MB",
                "lang": "en"
        },
        {
                "id": "bm_edwin_fast",
                "name": "Edwin Fast",
                "label": "⚡ Edwin Fast — Crisp male (UK · ~6.5 MB)",
                "sizeLabel": "~6.5 MB",
                "lang": "en"
        }
].map((v) => Object.freeze(v)));
    const ASSETS = Object.freeze({
        "model": {
                "id": "af_heart_fast",
                "name": "Heart Fast",
                "sizeLabel": "~2.3 MB",
                "gainDb": 2.4,
                "optLevel": "all",
                "path": "runtime_assets/tts/heart_v2g_noint8.onnx",
                "bytes": 2292607,
                "sha256": "067ba764ad9a35e05c6f11e70fca793d58edce221776a8a61dc18a3fd0723006",
                "contentType": "application/octet-stream"
        },
        "lexicon": {
                "path": "runtime_assets/tts/us.plx2",
                "bytes": 487707,
                "sha256": "a3e44ebb3d2c72cd6ac8cbd5b41382bfab169346486e1a44fc782718adee25ab",
                "contentType": "application/octet-stream"
        },
        "tokenizer": {
                "path": "runtime_assets/tts/tokenizer.json",
                "bytes": 3497,
                "sha256": "77a02c8e164413299b4b4c403b14f8e0e1c1b727db4d46a09d6327b861060a34",
                "contentType": "application/json"
        },
        "voices": {
                "af_heart_fast": {
                        "id": "af_heart_fast",
                        "name": "Heart Fast",
                        "sizeLabel": "~2.3 MB",
                        "gainDb": 2.4,
                        "optLevel": "all",
                        "path": "runtime_assets/tts/heart_v2g_noint8.onnx",
                        "bytes": 2292607,
                        "sha256": "067ba764ad9a35e05c6f11e70fca793d58edce221776a8a61dc18a3fd0723006",
                        "contentType": "application/octet-stream"
                },
                "af_hadley_fast": {
                        "id": "af_hadley_fast",
                        "name": "Hadley Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": 2.2,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/hadley.onnx",
                        "bytes": 5340541,
                        "sha256": "045069a58980ad74e141f6f61eb2a0611841dbba5a45a1fa7aac8eed17a4b2dc",
                        "contentType": "application/octet-stream"
                },
                "af_everly_fast": {
                        "id": "af_everly_fast",
                        "name": "Everly Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": 1.7,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/everly.onnx",
                        "bytes": 5340541,
                        "sha256": "5f3240766efd56333f4be0c3a52bddc8e9c3438d37707abf96ed5c8e770875ca",
                        "contentType": "application/octet-stream"
                },
                "af_wren_fast": {
                        "id": "af_wren_fast",
                        "name": "Wren Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": 1.4,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/wren.onnx",
                        "bytes": 5340533,
                        "sha256": "3b9485e8d546b437ede4c1b31d04879d0378e2167585647775e146ebf0522e93",
                        "contentType": "application/octet-stream"
                },
                "am_trevor_fast": {
                        "id": "am_trevor_fast",
                        "name": "Trevor Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": 1.2,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/trevor.onnx",
                        "bytes": 5340541,
                        "sha256": "ff8f8fba5fc1f2436e37d54c3cc7fe40499d35c5e3373dfe55e25168573cba1f",
                        "contentType": "application/octet-stream"
                },
                "am_miles_fast": {
                        "id": "am_miles_fast",
                        "name": "Miles Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": 2.8,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/miles.onnx",
                        "bytes": 5340540,
                        "sha256": "ef9d59b43885b8806b100773fae52c086abc2d5afb59c4fcf3e93644856f22b6",
                        "contentType": "application/octet-stream"
                },
                "bf_bryony_fast": {
                        "id": "bf_bryony_fast",
                        "name": "Bryony Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": 0.1,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/bryony.onnx",
                        "bytes": 5340541,
                        "sha256": "80c0f9e939e64220806622bf9c86d35330fde1dd72bbdb8e535094d94f57d1ab",
                        "contentType": "application/octet-stream"
                },
                "bf_maeve_fast": {
                        "id": "bf_maeve_fast",
                        "name": "Maeve Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": 1.4,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/maeve.onnx",
                        "bytes": 5340540,
                        "sha256": "c690e522715d142f37f99bec07e1dbe8b7a2f2197b15a55514ee66910f2eeeb1",
                        "contentType": "application/octet-stream"
                },
                "bm_hugh_fast": {
                        "id": "bm_hugh_fast",
                        "name": "Hugh Fast",
                        "sizeLabel": "~5.3 MB",
                        "gainDb": -1.8,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/hugh.onnx",
                        "bytes": 5340539,
                        "sha256": "36db3b18dcdfe1e5bf7e0bd4828a0d2e7cd80556e2b8cdd03ca3026434457232",
                        "contentType": "application/octet-stream"
                },
                "bm_edwin_fast": {
                        "id": "bm_edwin_fast",
                        "name": "Edwin Fast",
                        "sizeLabel": "~6.5 MB",
                        "gainDb": -1.8,
                        "optLevel": "basic",
                        "path": "runtime_assets/tts/edwin.onnx",
                        "bytes": 6503216,
                        "sha256": "4a6953592d78f0b23dda16c96a7f343d919bfc6cf84baa1cccf661b9bf25e234",
                        "contentType": "application/octet-stream"
                }
        }
});
    const VOICE_BY_ID = ASSETS.voices;
    const SHORT_NAME_TO_ID = Object.freeze({
        heart: 'af_heart_fast', hadley: 'af_hadley_fast', everly: 'af_everly_fast', wren: 'af_wren_fast',
        trevor: 'am_trevor_fast', miles: 'am_miles_fast', bryony: 'bf_bryony_fast', maeve: 'bf_maeve_fast',
        hugh: 'bm_hugh_fast', edwin: 'bm_edwin_fast',
    });

    const SUPPORTED_LANGS = new Set(['en']);
    const CHUNK_THRESHOLD = 360;
    const INIT_STALL_TIMEOUT_MS = 35000;
    const MAX_CACHE_ENTRIES = 120;
    const CDN_ORIGIN = 'https://alloflow-cdn.pages.dev';
    const FALLBACK_CDN_ORIGIN = 'https://apomera.github.io/AlloFlow';

    function resolveVoice(voice) {
        const raw = String(voice || '').trim().toLowerCase();
        if (raw && Object.prototype.hasOwnProperty.call(VOICE_BY_ID, raw)) return raw;
        if (raw && Object.prototype.hasOwnProperty.call(SHORT_NAME_TO_ID, raw)) return SHORT_NAME_TO_ID[raw];
        return DEFAULT_FAST_VOICE_ID;
    }

    function isIosCanvasRuntime() {
        try {
            if (window.__alloForceIosCanvas === true) return true;
            if (window.__alloForceIosCanvas === false) return false;
            const ua = String((typeof navigator !== 'undefined' && navigator.userAgent) || '');
            const isIOS = /iPad|iPhone|iPod/i.test(ua)
                || (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1);
            if (!isIOS) return false;
            const href = String((window.location && window.location.href) || '');
            const isCanvas = window.__isCanvasEnv === true
                || (typeof document !== 'undefined' && !!(document.documentElement && document.documentElement.dataset && document.documentElement.dataset.canvasEnv === 'true'))
                || href.indexOf('scf.usercontent.goog') !== -1
                || href.indexOf('googleusercontent.com') !== -1
                || href.indexOf('blob:') === 0
                || href === 'about:srcdoc';
            return isCanvas;
        } catch (_) {
            return false;
        }
    }

    function _isDesktopBundledApp() {
        try {
            if (window._isDesktopBundledApp === true) return true;
            const loc = window.location || {};
            return /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(loc.hostname || '')
                && String(loc.pathname || '').indexOf('/app/') === 0;
        } catch (_) {
            return false;
        }
    }

    function _isOfflineOnlyPolicy() {
        try {
            return window.__alloOfflineOnly === true
                || window.__alloStudentAiDisabled === true
                || window.__alloAiSecretsLocked === true;
        } catch (_) {
            return false;
        }
    }

    function _assetCandidates(relPath, studentHeart) {
        const urls = [];
        const desktop = _isDesktopBundledApp();
        const offlineOnly = _isOfflineOnlyPolicy();
        try {
            const href = String((window.location && window.location.href) || '');
            if (/^https?:\/\//i.test(href)) {
                urls.push(new URL(relPath, href).href);
                if (!desktop) urls.push(new URL('/' + relPath, href).href);
            }
        } catch (_) {}
        // A packaged desktop still uses only its own files. The worker
        // checks consent and the exact Heart asset before any remote fetch.
        if (!desktop && (!offlineOnly || studentHeart === 'download' || studentHeart === 'cached')) {
            urls.push(CDN_ORIGIN + '/' + relPath);
            urls.push(FALLBACK_CDN_ORIGIN + '/' + relPath);
        }
        return Array.from(new Set(urls));
    }

    function _isAllowedCacheUrl(url) {
        if (typeof url !== 'string' || url.length > 2048 || /[\x00-\x20\x7f]/.test(url)) return false;
        if (url.indexOf(CDN_ORIGIN + '/runtime_assets/tts/') === 0) return true;
        if (url.indexOf(FALLBACK_CDN_ORIGIN + '/runtime_assets/tts/') === 0) return true;
        try {
            const parsed = new URL(url);
            const loc = window.location;
            if (loc && parsed.origin === loc.origin && parsed.pathname.indexOf('/runtime_assets/tts/') !== -1) return true;
        } catch (_) {}
        return false;
    }

    function normalizeK12SpeechText(rawText) {
        let s = String(rawText || '');
        if (!s) return '';
        s = s.replace(/\u00A0/g, ' ');

        // Strip stray Markdown emphasis/code markers without breaking arithmetic like 3 * 4
        s = s.replace(/^\s*#{1,6}\s+/gm, '');
        s = s.replace(/\*\*([^*\n]+?)\*\*/g, '$1');
        s = s.replace(/__([^_\n]+?)__/g, '$1');
        s = s.replace(/(^|[\s([{"'\u201C\u2018])\*([^\s*][^*\n]*?[^\s*]|\S)\*(?=[\s.,!?;:)\]}"'\u201D\u2019]|$)/g, '$1$2');
        s = s.replace(/\x60([^\x60\n]+?)\x60/g, '$1');
        s = s.replace(/^\s*[\u2022\u25AA\u25B8]\s*/gm, '');
        s = s.replace(/\s*[\u2022\u25AA\u25B8]\s*/g, ', ');

        // Normalize Unicode subscript digits (e.g. CO₂, H₂O) before formula/math expansion
        const SUB_DIGITS = {
            '\u2080': '0', '\u2081': '1', '\u2082': '2', '\u2083': '3', '\u2084': '4',
            '\u2085': '5', '\u2086': '6', '\u2087': '7', '\u2088': '8', '\u2089': '9',
        };
        s = s.replace(/[\u2080-\u2089]/g, (ch) => SUB_DIGITS[ch] || ch);

        const acronyms = [
            [/\bIEPs\b/g, 'I E Ps'],
            [/\bIEP\b/g, 'I E P'],
            [/\bUDL\b/g, 'U D L'],
            [/\bELLs\b/g, 'E L Ls'],
            [/\bELL\b/g, 'E L L'],
            [/\bMTSS\b/g, 'M T S S'],
            [/\bRTI\b/g, 'R T I'],
            [/\bSEL\b/g, 'S E L'],
            [/\bELA\b/g, 'E L A'],
            [/\bAAC\b/g, 'A A C'],
            [/\bPBIS\b/g, 'P B I S'],
            [/\bADHD\b/g, 'A D H D'],
            [/\bASD\b/g, 'A S D'],
            [/\bWWII\b/g, 'World War Two'],
            [/\bWWI\b/g, 'World War One'],
            [/\bLGBTQ\+/g, 'L G B T Q plus'],
            [/\bLGBTQ\b/g, 'L G B T Q'],
            [/\bUSA\b/g, 'U S A'],
            [/\bCO2\b/g, 'C O 2'],
            [/\bH2O2\b/g, 'H 2 O 2'],
            [/\bH2O\b/g, 'H 2 O'],
            [/\bO2\b/g, 'O 2'],
            [/\bO3\b/g, 'O 3'],
            [/\bN2\b/g, 'N 2'],
            [/\bCH4\b/g, 'C H 4'],
            [/\bSO2\b/g, 'S O 2'],
            [/\bNO2\b/g, 'N O 2'],
        ];
        for (const [re, rep] of acronyms) s = s.replace(re, rep);

        const abbrevs = [
            [/\bJr\.(?=\s+[A-Z]|$)/g, 'Junior.'],
            [/\bJr\.(?=\s|[,;:!?])/g, 'Junior'],
            [/\bSr\.(?=\s+[A-Z]|$)/g, 'Senior.'],
            [/\bSr\.(?=\s|[,;:!?])/g, 'Senior'],
            [/\bpp\.\s*(\d)/gi, 'pages $1'],
            [/\bp\.\s*(\d)/gi, 'page $1'],
            [/\bvs\.(?=\s)/gi, 'versus'],
            [/\betc\.(?=\s+[A-Z]|$)/g, 'et cetera.'],
            [/\betc\.(?=\s|[,;:!?])/g, 'et cetera'],
            [/\bLt\.(?=\s)/g, 'Lieutenant'],
            [/\bCdr\.(?=\s)/g, 'Commander'],
            [/\bCapt\.(?=\s)/g, 'Captain'],
            [/\bSgt\.(?=\s)/g, 'Sergeant'],
            [/\bProf\.(?=\s)/g, 'Professor'],
            [/\bGov\.(?=\s)/g, 'Governor'],
            [/\bSen\.(?=\s)/g, 'Senator'],
            [/\bRep\.(?=\s)/g, 'Representative'],
            [/\bDept\.(?=\s)/g, 'Department'],
            [/\bFig\.\s*(\d)/g, 'Figure $1'],
            [/\bCh\.\s*(\d)/g, 'Chapter $1'],
            [/\bNo\.\s*(\d)/g, 'Number $1'],
        ];
        for (const [re, rep] of abbrevs) s = s.replace(re, rep);

        // Clock times (e.g. 8:30 a.m., 8:05, 8:00) & ratios (e.g. 3:4)
        s = s.replace(/(?<![:\d])([01]?\d|2[0-3]):([0-5]\d)(?![:\d])(\s*(?:a\.?m\.?|p\.?m\.?)\b)?/gi, (match, hrStr, minStr, mer) => {
            const hr = parseInt(hrStr, 10);
            const min = parseInt(minStr, 10);
            const suffix = mer || '';
            if (min === 0) return suffix ? (hr + suffix) : (hr + " o'clock");
            if (min < 10) return hr + ' oh ' + min + suffix;
            return hr + ' ' + min + suffix;
        });
        s = s.replace(/(?<![:\d])(\d{1,3}):(\d{1,3})(?![:\d])/g, '$1 to $2');

        // Temperatures & angles (e.g. 100°C, 212°F, 90°, −5°C)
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

        // Exponents & superscripts (e.g. r², x³, 10^4)
        s = s.replace(/([A-Za-z0-9)\]])\s*(?:\u00B2|\^2(?![\d]))/g, '$1 squared');
        s = s.replace(/([A-Za-z0-9)\]])\s*(?:\u00B3|\^3(?![\d]))/g, '$1 cubed');
        s = s.replace(/([A-Za-z0-9)\]])\^(\d+)/g, '$1 to the power of $2');

        // Year ranges & numeric ranges (before subtraction so 1914-1918 reads "1914 to 1918")
        s = s.replace(/\b((?:1\d|20)\d{2})\s*[-\u2013\u2014]\s*((?:1\d|20)\d{2})\b/g, '$1 to $2');
        s = s.replace(/\b(pages?|chapters?|lines?|grades?|questions?|problems?|items?|steps?)\s+(\d+)\s*[-\u2013\u2014]\s*(\d+)\b/gi, '$1 $2 to $3');

        // Mixed numbers, proper fractions, and improper fractions
        const FRAC_NUM = {
            1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five',
            6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
            11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen', 15: 'fifteen',
            16: 'sixteen', 17: 'seventeen', 18: 'eighteen', 19: 'nineteen', 20: 'twenty',
        };
        const FRAC_DEN = {
            2: ['half', 'halves'],
            3: ['third', 'thirds'],
            4: ['fourth', 'fourths'],
            5: ['fifth', 'fifths'],
            6: ['sixth', 'sixths'],
            7: ['seventh', 'sevenths'],
            8: ['eighth', 'eighths'],
            9: ['ninth', 'ninths'],
            10: ['tenth', 'tenths'],
            12: ['twelfth', 'twelfths'],
            16: ['sixteenth', 'sixteenths'],
            100: ['hundredth', 'hundredths'],
        };
        const formatFraction = (num, den) => {
            if (!FRAC_NUM[num] || !FRAC_DEN[den]) return null;
            return FRAC_NUM[num] + ' ' + (num === 1 ? FRAC_DEN[den][0] : FRAC_DEN[den][1]);
        };
        s = s.replace(/(?<![\/\d])(\d+)\s+(\d{1,2})\/(\d{1,3})(?![\/\d])/g, (match, wholeStr, numStr, denStr) => {
            const num = parseInt(numStr, 10);
            const den = parseInt(denStr, 10);
            if (num >= den) return match;
            const frac = formatFraction(num, den);
            return frac ? (wholeStr + ' and ' + frac) : match;
        });
        s = s.replace(/(?<![\/\d])(\d{1,2})\/(\d{1,3})(?![\/\d])/g, (match, numStr, denStr) => {
            const num = parseInt(numStr, 10);
            const den = parseInt(denStr, 10);
            const frac = formatFraction(num, den);
            return frac || match;
        });

        // Math symbols & operators (avoiding HTML tags and prose hyphens)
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

        return s.replace(/[ \t]{2,}/g, ' ').trim();
    }

    function kokoroWordRecipe() {
        'use strict';
        const GENTLE = Object.freeze({ floor: 0.003, beforeSeconds: 0.06, afterSeconds: 0.12, fadeInSeconds: 0.005, fadeOutSeconds: 0.03 });
        const CUT = Object.freeze({ frameSeconds: 0.01, hopSeconds: 0.005, quietDb: -40, minGapSeconds: 0.1, rivalRatio: 0.7, minRatio: 0.6, maxRatio: 1.8,
            minPrefixSeconds: 0.25, minWordSeconds: 0.12, settleSeconds: 0.02, prefixTolerance: 0.3 });
        const LOUDNESS = Object.freeze({ target: -20, ceiling: -1.5, maxGainDb: 12 });
        const GATES = Object.freeze({ minSeconds: 0.25, maxSeconds: 2.5, under: 0.28, over: 0.45, minPeak: 0.2, minRms: 0.05, maxRms: 0.16, minAudibleSeconds: 0.08,
            maxClippedFraction: 0.0005, maxTailRatio: 0.02, minSourceTailSeconds: 0.06, minSourceLeadSeconds: 0.01, encodedDurationSlack: 0.08 });
        const RECIPE_GATES = Object.freeze(Object.assign({}, GATES, { minRms: 0.02, offsetSeconds: 0.09, maxSeconds: 3.4, over: 0.75 }));
        const CARRIERS = Object.freeze(['Here is the word... {word}.', 'The word is... {word}.']);
        const CARRIER_SLOT = '{word}';
        const CALIBRATION_WORDS = Object.freeze(['man', 'sun', 'top']);
        const assert = (condition, message) => { if (!condition) throw new Error(message); };
        const viewOf = raw => (raw instanceof ArrayBuffer ? new DataView(raw) : new DataView(raw.buffer, raw.byteOffset, raw.byteLength));
        const tagAt = (view, offset) => String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
        function readPcm(raw) {
            const view = viewOf(raw);
            assert(view.byteLength >= 46 && tagAt(view, 0) === 'RIFF' && tagAt(view, 36) === 'data', 'Expected loader PCM WAV');
            assert(view.getUint16(20, true) === 1 && view.getUint16(22, true) === 1 && view.getUint16(34, true) === 16, 'Expected mono 16-bit PCM');
            const rate = view.getUint32(24, true), length = Math.min(view.getUint32(40, true), view.byteLength - 44) >> 1;
            const samples = new Float32Array(length);
            for (let i = 0; i < length; i++) samples[i] = view.getInt16(44 + i * 2, true) / 32768;
            return { rate, samples };
        }
        function pcmToWav(samples, rate) {
            const n = samples.length, wav = new ArrayBuffer(44 + n * 2), view = new DataView(wav), ints = new Int16Array(n);
            const put = (offset, text) => { for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i)); };
            put(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt ');
            view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true);
            view.setUint16(32, 2, true); view.setUint16(34, 16, true); put(36, 'data'); view.setUint32(40, n * 2, true);
            for (let i = 0; i < n; i++) { ints[i] = Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32768))); view.setInt16(44 + i * 2, ints[i], true); }
            return { wav, samples: ints };
        }
        const peakOf = samples => { let peak = 0; for (let i = 0; i < samples.length; i++) { const a = Math.abs(samples[i]); if (a > peak) peak = a; } return peak; };
        function soundEdges(samples, floorValue, from = 0, to = samples.length) {
            let first = from, last = to - 1;
            while (first < to && Math.abs(samples[first]) < floorValue) first++;
            while (last >= first && Math.abs(samples[last]) < floorValue) last--;
            return first < to && last >= first ? { first, last } : null;
        }
        function marginClip(samples, rate, first, last, limits = {}) {
            const lower = limits.lower == null ? 0 : limits.lower, upper = limits.upper == null ? samples.length : limits.upper;
            const start = Math.max(lower, first - Math.round(rate * GENTLE.beforeSeconds));
            const end = Math.min(upper, last + 1 + Math.round(rate * GENTLE.afterSeconds));
            const count = end - start, out = new Float32Array(count);
            const fadeIn = Math.min(Math.round(rate * GENTLE.fadeInSeconds), Math.floor(count / 2), first - start);
            const fadeOut = Math.min(Math.round(rate * GENTLE.fadeOutSeconds), Math.floor(count / 2), end - 1 - last);
            for (let i = 0; i < count; i++) {
                let gain = 1;
                if (fadeIn > 0 && i < fadeIn) gain = 0.5 - 0.5 * Math.cos(Math.PI * i / fadeIn);
                if (fadeOut > 0 && i >= count - fadeOut) gain = Math.min(gain, 0.5 - 0.5 * Math.cos(Math.PI * (count - 1 - i) / fadeOut));
                out[i] = samples[start + i] * gain;
            }
            return { float: out, start, end, first, last, rate, sourceDurationSeconds: samples.length / rate, trimmedLeadingSeconds: start / rate, trimmedTrailingSeconds: (samples.length - end) / rate,
                sourceLeadSilenceSeconds: (first - lower) / rate, sourceTailSilenceSeconds: (upper - 1 - last) / rate };
        }
        function asTrimmed(clip) { const { wav, samples } = pcmToWav(clip.float, clip.rate); return Object.assign({}, clip, { wav, samples }); }
        function quietRuns(samples, rate) {
            const size = Math.round(rate * CUT.frameSeconds), hop = Math.round(rate * CUT.hopSeconds);
            const frames = Math.max(0, Math.floor((samples.length - size) / hop) + 1), rms = new Float64Array(frames);
            let loudest = 0;
            for (let f = 0; f < frames; f++) {
                let sum = 0;
                for (let i = f * hop, end = f * hop + size; i < end; i++) sum += samples[i] * samples[i];
                rms[f] = Math.sqrt(sum / size);
                if (rms[f] > loudest) loudest = rms[f];
            }
            const limit = loudest * Math.pow(10, CUT.quietDb / 20);
            let firstLoud = -1, lastLoud = -1;
            for (let f = 0; f < frames; f++) if (rms[f] >= limit) { if (firstLoud < 0) firstLoud = f; lastLoud = f; }
            const runs = [];
            for (let f = firstLoud + 1; f < lastLoud; f++) {
                if (rms[f] >= limit) continue;
                let g = f;
                while (g + 1 < lastLoud && rms[g + 1] < limit) g++;
                const from = (f - 1) * hop + size, to = (g + 1) * hop;
                runs.push({ from, to, seconds: Math.max(0, to - from) / rate });
                f = g;
            }
            return { runs, speechFrom: firstLoud < 0 ? 0 : firstLoud * hop, speechTo: lastLoud < 0 ? samples.length : lastLoud * hop + size, frames, hop, size };
        }
        function cutCarrier(raw, { bareSeconds = 0, prefixSeconds = 0 } = {}) {
            const { rate, samples } = readPcm(raw);
            const failures = [];
            const peak = peakOf(samples);
            if (!(peak > 0)) return { ok: false, failures: ['the take is silent'] };
            const found = quietRuns(samples, rate);
            const long = found.runs.filter(run => run.seconds >= CUT.minGapSeconds);
            if (!long.length) return { ok: false, failures: ['no clear pause before the word (no quiet stretch of 100 ms)'], runs: found.runs };
            const gap = long.reduce((best, run) => (run.seconds > best.seconds ? run : best), long[0]);
            const rivals = long.filter(run => run !== gap && run.seconds >= gap.seconds * CUT.rivalRatio);
            if (rivals.length) failures.push('two pauses look alike (' + Math.round(gap.seconds * 1000) + ' ms and ' + Math.round(rivals[0].seconds * 1000) + ' ms)');
            const later = long.filter(run => run.from > gap.from);
            if (later.length) failures.push('another pause after the cut (' + Math.round(later[0].seconds * 1000) + ' ms): the cut may hold more than the word');
            const before = (gap.from - found.speechFrom) / rate;
            if (before < CUT.minPrefixSeconds) failures.push('the pause comes too early (' + before.toFixed(2) + ' s after the first sound)');
            if (prefixSeconds > 0 && Math.abs(before - prefixSeconds) > prefixSeconds * CUT.prefixTolerance) {
                failures.push('the pause is not where this sentence puts it (' + before.toFixed(2) + ' s after the first sound, usually ' + prefixSeconds.toFixed(2) + ' s)');
            }
            const floorValue = peak * GENTLE.floor, win = Math.max(1, Math.round(rate * 0.005)), needQuiet = Math.round(CUT.settleSeconds / 0.005);
            const loudIn = (a, b) => { for (let i = Math.max(0, a); i < Math.min(samples.length, b); i++) if (Math.abs(samples[i]) >= floorValue) return true; return false; };
            let best = null;
            for (let at = gap.from, from = -1; at + win <= gap.to + win; at += win) {
                const quiet = at + win <= gap.to && !loudIn(at, at + win);
                if (quiet && from < 0) from = at;
                if (!quiet && from >= 0) { if (!best || at - from > best.to - best.from) best = { from, to: at }; from = -1; }
            }
            if (!best || best.to - best.from < needQuiet * win) return { ok: false, failures: failures.concat(['the sentence runs into the word: no 20 ms under -50 dB in the pause']), gap };
            const carrierEnd = best.from;
            const after = soundEdges(samples, floorValue, best.to, samples.length);
            if (!after) return { ok: false, failures: failures.concat(['nothing after the pause']), gap };
            const own = { first: after.first, last: after.last };
            const lower = Math.min(own.first, carrierEnd + Math.min(Math.round(rate * CUT.settleSeconds), Math.floor((best.to - best.from) / 2)));
            const clip = marginClip(samples, rate, own.first, own.last, { lower });
            const wordSeconds = (own.last + 1 - own.first) / rate;
            if (wordSeconds < CUT.minWordSeconds) failures.push('the cut is too short (' + wordSeconds.toFixed(2) + ' s)');
            const ratio = bareSeconds > 0 ? wordSeconds / bareSeconds : 0;
            if (bareSeconds > 0 && (ratio < CUT.minRatio || ratio > CUT.maxRatio)) failures.push('the cut is ' + ratio.toFixed(2) + ' x the bare word (' + wordSeconds.toFixed(2) + ' s against ' + bareSeconds.toFixed(2) + ' s): outside 0.6 to 1.8');
            let remnant = 0;
            for (let i = clip.start; i < own.first; i++) if (Math.abs(samples[i]) >= floorValue) remnant++;
            if (remnant > Math.round(rate * 0.002)) failures.push('sound from the sentence is left in front of the word');
            if (own.first - clip.start < Math.round(rate * 0.01)) failures.push('the pause leaves under 10 ms of quiet before the word');
            return { ok: !failures.length, failures, clip: failures.length ? null : asTrimmed(clip), wordSeconds, ratio, gap: { seconds: gap.seconds, before }, beforeSeconds: (own.first - clip.start) / rate,
                afterSeconds: (clip.end - 1 - own.last) / rate, runs: found.runs.length };
        }
        function measurePcm(samples, rate) {
            const n = samples.length;
            let peakInt = 0, squares = 0, audible = 0, clipped = 0;
            for (let i = 0; i < n; i++) {
                const a = Math.abs(samples[i]);
                if (a > peakInt) peakInt = a;
                squares += samples[i] * samples[i];
                if (a > 327) audible++;
                if (a >= 32736) clipped++;
            }
            const floor = peakInt * 0.01;
            let first = 0, last = n - 1;
            while (first < last && Math.abs(samples[first]) < floor) first++;
            while (last > first && Math.abs(samples[last]) < floor) last--;
            const tail = Math.min(n, Math.round(rate * 0.03));
            let tailSquares = 0;
            for (let i = n - tail; i < n; i++) tailSquares += samples[i] * samples[i];
            return { durationSeconds: n / rate, sampleRate: rate, peak: peakInt / 32768, rms: n ? Math.sqrt(squares / n) / 32768 : 0,
                audibleSeconds: audible / rate, clippedFraction: n ? clipped / n : 0, leadSilenceSeconds: n ? first / rate : 0, tailSilenceSeconds: n ? (n - 1 - last) / rate : 0,
                tailRms: tail ? Math.sqrt(tailSquares / tail) / 32768 : 0 };
        }
        const expectedSeconds = sounds => 0.415 + 0.046 * sounds;
        function checkClip(trimmed, sounds, gates = GATES) {
            const m = measurePcm(trimmed.samples, trimmed.rate);
            const failures = [];
            const seconds = value => value.toFixed(2) + ' s';
            if (m.durationSeconds < gates.minSeconds || m.durationSeconds > gates.maxSeconds) failures.push('duration ' + seconds(m.durationSeconds) + ' is outside 0.25 to 2.5 s');
            else if (sounds > 0) {
                const expected = expectedSeconds(sounds) + (gates.offsetSeconds || 0);
                if (m.durationSeconds < expected - gates.under || m.durationSeconds > expected + gates.over) {
                    failures.push('duration ' + seconds(m.durationSeconds) + ' is not plausible for ' + sounds + ' sounds (' + seconds(Math.max(gates.minSeconds, expected - gates.under)) + ' to ' + seconds(expected + gates.over) + ')');
                }
            }
            if (m.peak < gates.minPeak || m.rms < gates.minRms || m.audibleSeconds < gates.minAudibleSeconds) failures.push((gates === GATES ? 'silent or much quieter than the bank (peak ' : 'silent or far too quiet (peak ') + m.peak.toFixed(3) + ', rms ' + m.rms.toFixed(3) + ')');
            else if (m.rms > gates.maxRms) failures.push('much louder than the bank (rms ' + m.rms.toFixed(3) + '; its clips are near 0.09)');
            if (m.clippedFraction > gates.maxClippedFraction || m.peak >= 0.999) failures.push('clipping (' + (m.clippedFraction * 100).toFixed(2) + '% of samples at full scale)');
            if (m.peak > 0 && m.tailRms / m.peak > gates.maxTailRatio) failures.push('the end is cut off (the last 30 ms are not quiet)');
            else if (trimmed.sourceTailSilenceSeconds < gates.minSourceTailSeconds) failures.push('the end is cut off (the voice stopped ' + Math.round(trimmed.sourceTailSilenceSeconds * 1000) + ' ms after the last sound)');
            if (trimmed.sourceLeadSilenceSeconds < gates.minSourceLeadSeconds) failures.push('the start is cut off (sound from the first sample)');
            return { ok: !failures.length, failures, measures: m };
        }
        function kWeighted(samples, rate) {
            const run = (input, b, a) => {
                const out = new Float64Array(input.length);
                let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
                for (let i = 0; i < input.length; i++) {
                    const x = input[i], y = b[0] * x + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
                    x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] = y;
                }
                return out;
            };
            let K = Math.tan(Math.PI * 1681.974450955533 / rate);
            const Q = 0.7071752369554196, Vh = Math.pow(10, 3.999843853973347 / 20), Vb = Math.pow(Vh, 0.4996667741545416), a0 = 1 + K / Q + K * K;
            const shelf = run(samples, [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]);
            K = Math.tan(Math.PI * 38.13547087602444 / rate);
            const Q2 = 0.5003270373238773, d = 1 + K / Q2 + K * K;
            return run(shelf, [1, -2, 1], [1, 2 * (K * K - 1) / d, (1 - K / Q2 + K * K) / d]);
        }
        function loudnessOf(samples, rate, from = 0, to = samples.length) {
            const weighted = kWeighted(samples, rate);
            const size = Math.round(rate * 0.4), step = Math.round(rate * 0.1), blocks = [];
            const meanSquare = (a, b) => { let sum = 0; for (let i = a; i < b; i++) sum += weighted[i] * weighted[i]; return sum / Math.max(1, b - a); };
            if (to - from <= size) blocks.push(meanSquare(from, to));
            else for (let a = from; a + size <= to; a += step) blocks.push(meanSquare(a, a + size));
            const lufs = z => -0.691 + 10 * Math.log10(z);
            const absolute = blocks.filter(z => z > 0 && lufs(z) > -70);
            if (!absolute.length) return -Infinity;
            const mean = list => list.reduce((s, z) => s + z, 0) / list.length;
            const gate = lufs(mean(absolute)) - 10;
            const relative = absolute.filter(z => lufs(z) > gate);
            return lufs(mean(relative.length ? relative : absolute));
        }
        function truePeakDb(samples) {
            const taps = 16, phases = 4, kernel = [];
            for (let p = 1; p < phases; p++) {
                const row = [], t = p / phases;
                for (let k = -taps + 1; k <= taps; k++) {
                    const x = k - t, sinc = x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
                    const window = 0.5 + 0.5 * Math.cos(Math.PI * x / taps);
                    row.push(sinc * window);
                }
                kernel.push(row);
            }
            let peak = peakOf(samples);
            for (let i = 0; i < samples.length - 1; i++) {
                for (const row of kernel) {
                    let sum = 0;
                    for (let k = -taps + 1, j = 0; k <= taps; k++, j++) { const at = i + k; if (at >= 0 && at < samples.length) sum += samples[at] * row[j]; }
                    if (Math.abs(sum) > peak) peak = Math.abs(sum);
                }
            }
            return 20 * Math.log10(Math.max(peak, 1e-9));
        }
        function normalizeLoudness(trimmed, options = {}) {
            const target = options.target == null ? LOUDNESS.target : options.target, ceiling = options.ceiling == null ? LOUDNESS.ceiling : options.ceiling;
            const float = trimmed.float || Float32Array.from(trimmed.samples, v => v / 32768);
            const edges = trimmed.first != null && trimmed.start != null ? { first: trimmed.first - trimmed.start, last: trimmed.last - trimmed.start } : soundEdges(float, peakOf(float) * GENTLE.floor);
            const from = edges ? edges.first : 0, to = edges ? edges.last + 1 : float.length;
            const before = loudnessOf(float, trimmed.rate, from, to);
            const peakBefore = truePeakDb(float);
            let gainDb = target - before, limited = false;
            if (peakBefore + gainDb > ceiling) { gainDb = ceiling - peakBefore; limited = true; }
            const failures = [];
            if (!Number.isFinite(before)) failures.push('no loudness to measure');
            else if (Math.abs(gainDb) > LOUDNESS.maxGainDb) failures.push('needs ' + gainDb.toFixed(1) + ' dB to reach ' + target + ' LUFS: not like the other clips');
            const gain = Math.pow(10, (Number.isFinite(gainDb) ? gainDb : 0) / 20), out = new Float32Array(float.length);
            for (let i = 0; i < float.length; i++) out[i] = float[i] * gain;
            const { wav, samples } = pcmToWav(out, trimmed.rate);
            return { ok: !failures.length, failures, wav, samples, float: out, gainDb, limited, loudnessBefore: before, loudnessAfter: before + gainDb, truePeakBefore: peakBefore, truePeakAfter: peakBefore + gainDb };
        }
        function wordPhonemes(takePhonemes, prefixPhonemes) {
            const text = String(takePhonemes || '');
            const prefix = String(prefixPhonemes || '');
            const rest = prefix && text.startsWith(prefix) ? text.slice(prefix.length) : text;
            return rest.replace(/[.!?,;:…\s]+$/, '').replace(/^[.,;:…\s]+/, '').trim();
        }
        const carrierText = (template, word) => String(template).split(CARRIER_SLOT).join(word);
        // Not in the generator (it read sound counts from the word list): the
        // count of sounds in the phonemizer's reading, a diphthong or an
        // affricate counted once, stress and length marks not at all.
        function soundCount(phonemes) {
            const text = String(phonemes || '').replace(/[ˈˌːˑ.!?,;:…\s'"-]/g, '');
            const joined = text.replace(/eɪ|aɪ|ɔɪ|aʊ|oʊ|əʊ|tʃ|dʒ|ʧ|ʤ|ɪə|eə|ʊə/g, '#');
            return Array.from(joined).length;
        }
        // The time the bare word sounds for, from its sound count: the line the
        // generator's duration check uses (0.415 s + 0.046 s a sound, a clip with
        // 30 + 60 ms margins), less those margins. The app has no bare take to
        // measure, so the cut is held against this instead.
        const bareSecondsFor = sounds => (sounds > 0 ? expectedSeconds(sounds) - 0.09 : 0);
        function commonPrefixPhonemes(strings) {
            let common = strings.length ? strings[0] : '';
            for (const text of strings.slice(1)) { let n = 0; while (n < common.length && n < text.length && common[n] === text[n]) n++; common = common.slice(0, n); }
            common = common.slice(0, common.lastIndexOf(' ') + 1).trim();
            return common || null;
        }
        const median = values => { const sorted = values.slice().sort((a, b) => a - b), mid = sorted.length >> 1; return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2; };
        // One carrier take -> the finished clip, or the reasons it was refused:
        // the cut, the reading, the clip checks and the loudness step, in the
        // generator's order (voiceWordCarrier + finishClip, less the encoder).
        function finishTake(take, context) {
            let cut;
            try { cut = cutCarrier(take.wav, { bareSeconds: context.bareSeconds || 0, prefixSeconds: context.prefixSeconds || 0 }); }
            catch (error) { return { ok: false, failures: [error.message] }; }
            if (!cut.ok) return { ok: false, failures: cut.failures, cut };
            if (take.phonemes && context.prefixPhonemes != null && context.barePhonemes != null) {
                const said = wordPhonemes(take.phonemes, context.prefixPhonemes);
                if (said !== String(context.barePhonemes).replace(/[.!?]+$/, '')) return { ok: false, failures: ['read as /' + said + '/ in the sentence, /' + context.barePhonemes + '/ alone'], cut };
            }
            const checked = checkClip(cut.clip, context.sounds || 0, RECIPE_GATES);
            if (!checked.ok) return { ok: false, failures: checked.failures, cut };
            const loud = normalizeLoudness(cut.clip, { target: context.target, ceiling: context.ceiling });
            if (!loud.ok) return { ok: false, failures: loud.failures, cut };
            return { ok: true, failures: [], wav: loud.wav, cut, measures: Object.assign({}, checked.measures, { gainDb: loud.gainDb, loudness: loud.loudnessAfter,
                loudnessBefore: loud.loudnessBefore, truePeak: loud.truePeakAfter, peakLimited: loud.limited, wordSeconds: cut.wordSeconds, ratio: cut.ratio, gapSeconds: cut.gap.seconds, prefixSeconds: cut.gap.before }) };
        }
        return { GENTLE, CUT, LOUDNESS, GATES, RECIPE_GATES, CARRIERS, CARRIER_SLOT, CALIBRATION_WORDS, readPcm, pcmToWav, peakOf, soundEdges, marginClip, asTrimmed,
            quietRuns, cutCarrier, measurePcm, expectedSeconds, checkClip, kWeighted, loudnessOf, truePeakDb, normalizeLoudness, wordPhonemes, carrierText,
            soundCount, bareSecondsFor, commonPrefixPhonemes, median, finishTake };
    }

    const WORKER_SOURCE = `
        const ASSETS = ${JSON.stringify(ASSETS)};
        const DEFAULT_VOICE_ID = 'af_heart_fast';
        const CHUNK_THRESHOLD = ${CHUNK_THRESHOLD};
        const SR = 24000;
        const MAX_IDS = 512;
        const MAX_LIVE_SESSIONS = 2;

        // ── Pure-JS PLX2 lexicon & OOV G2P (Apache-2.0, mesm-tts) ──
        const { parsePlx2 } = (() => {
// Compact binary lexicon and built-in out-of-vocabulary English G2P runtime (PLX2 format).
// Lossless lookup for the complete US lexicon with low memory usage and optional WebAssembly acceleration.

const US_TAUS = new Set("AIOWYiuæɑəɛɪɹʊʌ");
const SUFFIX_RULES = [
  ["ness", "nəs"], ["less", "ləs"], ["ment", "mənt"], ["ly", "li"], ["ful", "fəl"],
  ["ship", "ʃɪp"], ["like", "lIk"], ["hood", "hʊd"], ["ward", "wəɹd"], ["wards", "wəɹdz"],
  ["wise", "wIz"], ["able", "əbəl"], ["ist", "ɪst"], ["ism", "ɪzəm"], ["est", "əst"],
  ["er", "əɹ"], ["ers", "əɹz"], ["ing", "ɪŋ"], ["ings", "ɪŋz"], ["ed", "d"],
];
const PREFIX_RULES = [
  ["un", "ʌn"], ["non", "nɑn"], ["re", "ɹi"], ["pre", "pɹi"], ["dis", "dɪs"],
  ["mis", "mɪs"], ["over", "ˌOvəɹ"], ["under", "ˌʌndəɹ"], ["out", "ˌWt"],
  ["sub", "sʌb"], ["anti", "ˌænti"], ["semi", "sˌɛmi"], ["super", "sˌupəɹ"],
  ["inter", "ˌɪntəɹ"], ["multi", "mˌʌlti"], ["post", "pˌOst"], ["auto", "ˌɔtO"],
];

function _s(st) {
  if (!st) return null;
  const c = st[st.length - 1];
  return "ptkfθ".includes(c) ? st + "s" : "szʃʒʧʤ".includes(c) ? st + "ᵻz" : st + "z";
}
function _ed(st) {
  if (!st) return null;
  const c = st[st.length - 1];
  if ("pkfθʃsʧ".includes(c)) return st + "t";
  if (c === "d") return st + "ᵻd";
  if (c !== "t") return st + "d";
  if (st.length < 2) return st + "ɪd";
  return US_TAUS.has(st[st.length - 2]) ? st.slice(0, -1) + "ɾᵻd" : st + "ᵻd";
}
function _ing(st) {
  if (!st) return null;
  return st.length > 1 && st[st.length - 1] === "t" && US_TAUS.has(st[st.length - 2]) ? st.slice(0, -1) + "ɾɪŋ" : st + "ɪŋ";
}

const DEC = new TextDecoder();

function f16ToF32(h) {
  const s = (h & 0x8000) >> 15, e = (h >> 10) & 0x1f, f = h & 0x3ff;
  if (e === 0) return (s ? -1 : 1) * (f / 1024) * 6.103515625e-5;
  if (e === 31) return f ? NaN : (s ? -Infinity : Infinity);
  return (s ? -1 : 1) * (1 + f / 1024) * Math.pow(2, e - 15);
}
function erf(x) {
  const s = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
function gelu(x) { return 0.5 * x * (1 + erf(x * 0.7071067811865475)); }

function nnKey(w, loCap) {
  if (loCap && w.length >= 2) {
    const lo = w.toLowerCase(), cap = w[0].toUpperCase() + w.slice(1).toLowerCase();
    if (w === cap && w !== lo) return lo;
  }
  return w;
}

class CompactG2P {
  constructor(dim, blocks, chars, phons, w, dilMode = 0, wasmBytes = null) {
    this.D = dim; this.blocks = blocks; this.phons = phons; this.w = w; this.dilMode = dilMode;
    this.c2i = new Map();
    for (let i = 0; i < chars.length; i++) this.c2i.set(chars[i], i + 3);
    this.cache = new Map();
    this._cap = 0;
    this._e = null; this._h = null; this._dw = null;
    this._mid = new Float32Array(2 * dim);
    this._tmp = new Float32Array(dim);
    this._wasm = null;
    if (wasmBytes) {
      const inst = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), {});
      const ex = inst.exports;
      const flat = [];
      flat.push(w.emb, w.upW, w.upB);
      for (const b of w.blks) flat.push(b.dww, b.dwb, b.lng, b.lnb, b.pw1w, b.pw1b, b.pw2w, b.pw2b);
      flat.push(w.ng, w.nb, w.outW, w.outB);
      let nFloats = 0; for (const a of flat) nFloats += a.length;
      const wPtr = ex.plx2_alloc(nFloats * 4);
      const idsPtr = ex.plx2_alloc(128 * 4);
      const outPtr = ex.plx2_alloc(256 * 4);
      const f32 = new Float32Array(ex.memory.buffer, wPtr, nFloats);
      let off = 0; for (const a of flat) { f32.set(a, off); off += a.length; }
      ex.plx2_init(dim, blocks, chars.length, phons.length, dilMode, wPtr);
      this._wasm = { ex, idsPtr, outPtr };
    }
  }
  predict(word) {
    if (word.length < 2 || !/[aeiouy]/i.test(word)) return undefined;
    const hit = this.cache.get(word);
    if (hit !== undefined) return hit;
    const ids = [1];
    for (const ch of word) {
      const id = this.c2i.get(ch);
      if (id === undefined) return undefined;
      ids.push(id);
    }
    ids.push(2);
    const L = ids.length;
    if (this._wasm && L <= 128) {
      const { ex, idsPtr, outPtr } = this._wasm;
      const iBuf = new Int32Array(ex.memory.buffer, idsPtr, L);
      for (let i = 0; i < L; i++) iBuf[i] = ids[i];
      const nOut = ex.plx2_predict(idsPtr, L, outPtr);
      const oBuf = new Int32Array(ex.memory.buffer, outPtr, nOut);
      let out = ""; for (let i = 0; i < nOut; i++) out += this.phons[oBuf[i]];
      if (this.cache.size > 4096) this.cache.clear();
      this.cache.set(word, out);
      return out;
    }
    const D = this.D, D2 = 2 * D, T = 2 * L, w = this.w;
    if (L > this._cap) {
      this._cap = Math.max(L, 32);
      this._e = new Float32Array(this._cap * D);
      this._h = new Float32Array(2 * this._cap * D);
      this._dw = new Float32Array(2 * this._cap * D);
    }
    const e = this._e, h = this._h, dwOut = this._dw, mid = this._mid, tmp = this._tmp;
    for (let t = 0; t < L; t++) e.set(w.emb.subarray(ids[t] * D, (ids[t] + 1) * D), t * D);
    const upW = w.upW, upB = w.upB;
    for (let t = 0; t < L; t++) {
      const tL = t > 0 ? (t - 1) * D : -1, tC = t * D, tR = t + 1 < L ? (t + 1) * D : -1;
      for (let oc = 0; oc < D2; oc++) {
        let s0 = upB[oc], s1 = 0;
        const row = oc * 3 * D;
        if (tL >= 0) {
          for (let ic = 0, wi = row; ic < D; ic += 2, wi += 6) {
            s0 += e[tL + ic] * upW[wi]; s1 += e[tL + ic + 1] * upW[wi + 3];
          }
        }
        for (let ic = 0, wi = row + 1; ic < D; ic += 2, wi += 6) {
          s0 += e[tC + ic] * upW[wi]; s1 += e[tC + ic + 1] * upW[wi + 3];
        }
        if (tR >= 0) {
          for (let ic = 0, wi = row + 2; ic < D; ic += 2, wi += 6) {
            s0 += e[tR + ic] * upW[wi]; s1 += e[tR + ic + 1] * upW[wi + 3];
          }
        }
        h[(2 * t + (oc & 1)) * D + (oc >> 1)] = gelu(s0 + s1);
      }
    }
    for (let bi = 0; bi < this.blocks; bi++) {
      const b = w.blks[bi];
      const dil = this.dilMode ? (1 << (bi % 3)) : ((bi & 1) ? 2 : 1);
      const dww = b.dww, dwb = b.dwb, lng = b.lng, lnb = b.lnb, pw1w = b.pw1w, pw1b = b.pw1b, pw2w = b.pw2w, pw2b = b.pw2b;
      for (let t = 0; t < T; t++) {
        const off = t * D;
        for (let c = 0; c < D; c++) {
          let s = dwb[c]; const w0 = c * 5;
          let ti = t - 2 * dil;
          if (ti >= 0 && ti < T) s += h[ti * D + c] * dww[w0];
          ti += dil; if (ti >= 0 && ti < T) s += h[ti * D + c] * dww[w0 + 1];
          ti += dil; s += h[ti * D + c] * dww[w0 + 2];
          ti += dil; if (ti >= 0 && ti < T) s += h[ti * D + c] * dww[w0 + 3];
          ti += dil; if (ti >= 0 && ti < T) s += h[ti * D + c] * dww[w0 + 4];
          dwOut[off + c] = s;
        }
      }
      for (let t = 0; t < T; t++) {
        const off = t * D;
        let mu = 0; for (let c = 0; c < D; c++) mu += dwOut[off + c]; mu /= D;
        let va = 0; for (let c = 0; c < D; c++) { const d = dwOut[off + c] - mu; va += d * d; }
        const rs = 1 / Math.sqrt(va / D + 1e-5);
        for (let c = 0; c < D; c++) dwOut[off + c] = (dwOut[off + c] - mu) * rs * lng[c] + lnb[c];
        for (let o = 0; o < D2; o++) {
          let s0 = pw1b[o], s1 = 0, s2 = 0, s3 = 0; const r = o * D;
          for (let c = 0; c < D; c += 4) {
            s0 += dwOut[off + c] * pw1w[r + c];
            s1 += dwOut[off + c + 1] * pw1w[r + c + 1];
            s2 += dwOut[off + c + 2] * pw1w[r + c + 2];
            s3 += dwOut[off + c + 3] * pw1w[r + c + 3];
          }
          mid[o] = gelu((s0 + s1) + (s2 + s3));
        }
        for (let o = 0; o < D; o++) {
          let s0 = pw2b[o], s1 = 0, s2 = 0, s3 = 0; const r = o * D2;
          for (let c = 0; c < D2; c += 4) {
            s0 += mid[c] * pw2w[r + c];
            s1 += mid[c + 1] * pw2w[r + c + 1];
            s2 += mid[c + 2] * pw2w[r + c + 2];
            s3 += mid[c + 3] * pw2w[r + c + 3];
          }
          h[off + o] += (s0 + s1) + (s2 + s3);
        }
      }
    }
    const V = this.phons.length + 1, outW = w.outW, outB = w.outB, ng = w.ng, nb = w.nb;
    let prev = 0, out = "";
    for (let t = 0; t < T; t++) {
      const off = t * D;
      let mu = 0; for (let c = 0; c < D; c++) mu += h[off + c]; mu /= D;
      let va = 0; for (let c = 0; c < D; c++) { const d = h[off + c] - mu; va += d * d; }
      const rs = 1 / Math.sqrt(va / D + 1e-5);
      for (let c = 0; c < D; c++) tmp[c] = (h[off + c] - mu) * rs * ng[c] + nb[c];
      let bestI = 0, bestV = -1e30;
      for (let v = 0; v < V; v++) {
        let s0 = outB[v], s1 = 0, s2 = 0, s3 = 0; const r = v * D;
        for (let c = 0; c < D; c += 4) {
          s0 += tmp[c] * outW[r + c];
          s1 += tmp[c + 1] * outW[r + c + 1];
          s2 += tmp[c + 2] * outW[r + c + 2];
          s3 += tmp[c + 3] * outW[r + c + 3];
        }
        const s = (s0 + s1) + (s2 + s3);
        if (s > bestV) { bestV = s; bestI = v; }
      }
      if (bestI !== 0 && bestI !== prev) out += this.phons[bestI - 1];
      prev = bestI;
    }
    if (this.cache.size > 4096) this.cache.clear();
    this.cache.set(word, out);
    return out;
  }
}

class Plx2Lex {
  constructor(lazy, jsons, nn, loCap) {
    this.z = lazy;
    this.j = jsons;
    this.nn = nn;
    this.loCap = loCap;
    this.bcache = new Map();
    this.rcache = new Map();
  }
  _decodeBlock(bi) {
    let blk = this.bcache.get(bi);
    if (blk !== undefined) return blk;
    const z = this.z;
    const i0 = bi << 5, i1 = Math.min(i0 + 32, z.N), cnt = i1 - i0;
    const ks = new Array(cnt), moffs = new Int32Array(cnt), pidxs = new Int32Array(cnt);
    let kp = z.bkoff[bi], mp = z.bmoff[bi], pi = z.bpoff[bi], prevK = "";
    const ksufs = z.ksufs, plens = z.plens, modes = z.modes, mids = z.mids;
    for (let j = 0; j < cnt; j++) {
      const i = i0 + j;
      let ke = kp; while (ksufs[ke] !== 0) ke++;
      let suf = "", ascii = true;
      for (let q = kp; q < ke; q++) if (ksufs[q] >= 128) { ascii = false; break; }
      if (ascii) { for (let q = kp; q < ke; q++) suf += String.fromCharCode(ksufs[q]); }
      else suf = DEC.decode(ksufs.subarray(kp, ke));
      kp = ke + 1;
      const pl = plens[i];
      const k = pl ? prevK.slice(0, pl) + suf : suf;
      ks[j] = k; prevK = k;

      const md = modes[i];
      moffs[j] = mp;
      if (md === 255) { pidxs[j] = -1; mp += 2; }
      else if (md === 254) { pidxs[j] = -1; while (mids[mp++] !== 0) {} }
      else { pidxs[j] = pi++; mp += md; }
    }
    blk = { ks, moffs, pidxs, i0 };
    if (this.bcache.size > 512) this.bcache.clear();
    this.bcache.set(bi, blk);
    return blk;
  }
  rawExact(w) {
    const z = this.z, HL = z.headLo, HK = z.headK;
    const wl = w.toLowerCase();
    let lo = 0, hi = HL.length - 1, bi = -1;
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      const xl = HL[m];
      if (xl < wl || (xl === wl && HK[m] <= w)) { bi = m; lo = m + 1; }
      else hi = m - 1;
    }
    if (bi < 0) return undefined;
    const blk = this._decodeBlock(bi);
    const ks = blk.ks;
    for (let j = 0; j < ks.length; j++) {
      if (ks[j] !== w) continue;
      const i = blk.i0 + j, md = z.modes[i], mp = blk.moffs[j], mids = z.mids, alpha = z.alpha;
      if (md === 255) {
        const jidx = mids[mp] | (mids[mp + 1] << 8);
        let obj = this.j[jidx];
        if (typeof obj === "string") obj = this.j[jidx] = JSON.parse(obj);
        return obj;
      }
      if (md === 254) {
        let s = "", q = mp;
        while (true) { const b = mids[q++]; if (b === 0) break; s += alpha[b - 1]; }
        return s;
      }
      const pi = blk.pidxs[j], pre = z.pres[pi], suf = z.sufs[pi];
      let mid = "";
      for (let q = 0; q < md; q++) mid += alpha[mids[mp + q] - 1];
      const pr = this.nn.predict(nnKey(w, this.loCap));
      return pr.slice(0, pre) + mid + (suf ? pr.slice(pr.length - suf) : "");
    }
    return undefined;
  }
  plain(w) {
    const v = this.rawExact(w);
    return typeof v === "string" ? v : undefined;
  }
  morph(w) {
    const n = w.length;
    if (n >= 3 && w.endsWith("s")) {
      if (!w.endsWith("ss")) { const b = this.plain(w.slice(0, -1)); if (b) return _s(b); }
      if (w.endsWith("'s") || (n > 4 && w.endsWith("es") && !w.endsWith("ies"))) { const b = this.plain(w.slice(0, -2)); if (b) return _s(b); }
      if (n > 4 && w.endsWith("ies")) { const b = this.plain(w.slice(0, -3) + "y"); if (b) return _s(b); }
    }
    if (n >= 4 && w.endsWith("d")) {
      if (!w.endsWith("dd")) { const b = this.plain(w.slice(0, -1)); if (b) return _ed(b); }
      if (n > 4 && w.endsWith("ed") && !w.endsWith("eed")) { const b = this.plain(w.slice(0, -2)); if (b) return _ed(b); }
      if (n > 5 && w.endsWith("ied")) { const b = this.plain(w.slice(0, -3) + "y"); if (b) return _ed(b); }
    }
    if (n >= 5 && w.endsWith("ing")) {
      if (n > 5) { const b = this.plain(w.slice(0, -3)); if (b) return _ing(b); }
      const b2 = this.plain(w.slice(0, -3) + "e"); if (b2) return _ing(b2);
      if (n > 6 && w[n - 4] === w[n - 5]) { const b3 = this.plain(w.slice(0, -4)); if (b3) return _ing(b3); }
    }
    for (let i = 0; i < SUFFIX_RULES.length; i++) {
      const [suf, psuf] = SUFFIX_RULES[i];
      if (n > suf.length + 2 && w.endsWith(suf)) {
        const bk = w.slice(0, -suf.length);
        const b = this.plain(bk); if (b) return b + psuf;
        if (bk.endsWith("i") && (suf === "ness" || suf === "ly" || suf === "less" || suf === "ful" || suf === "ment" || suf === "est" || suf === "er")) {
          const b2 = this.plain(bk.slice(0, -1) + "y"); if (b2) return b2 + psuf;
        }
      }
    }
    for (let i = 0; i < PREFIX_RULES.length; i++) {
      const [pre, ppre] = PREFIX_RULES[i];
      if (n > pre.length + 2 && w.startsWith(pre)) {
        const b = this.plain(w.slice(pre.length)); if (b) return ppre + b;
      }
    }
    return undefined;
  }
  raw(w) {
    const v = this.rawExact(w);
    if (v !== undefined) return v;
    const m = this.morph(w);
    if (m !== undefined) return m;
    return this.nn.predict(nnKey(w, this.loCap));
  }
  get(w) {
    const hit = this.rcache.get(w);
    if (hit !== undefined) return hit;
    let v = this.rawExact(w);
    if (v !== undefined) { this.rcache.set(w, v); return v; }
    let twin = null;
    if (w.length >= 2) {
      const lo = w.toLowerCase(), cap = w[0].toUpperCase() + w.slice(1).toLowerCase();
      if (w === cap && w !== lo) twin = lo;
      else if (w === lo && w !== cap) twin = cap;
      if (twin !== null) {
        v = this.rawExact(twin);
        if (v !== undefined) { this.rcache.set(w, v); return v; }
      }
    }
    if (twin !== null && w[0] !== w[0].toLowerCase()) {
      v = this.morph(twin);
      if (v === undefined) v = this.morph(w);
    } else {
      v = this.morph(w);
      if (v === undefined && twin !== null) v = this.morph(twin);
    }
    if (v === undefined) v = this.nn.predict(nnKey(w, this.loCap));
    if (v !== undefined) {
      if (this.rcache.size > 4096) this.rcache.clear();
      this.rcache.set(w, v);
    }
    return v;
  }
  has(w) {
    if (this.rawExact(w) !== undefined) return true;
    // Let ALL-CAPS acronyms and vowelless tokens spell out cleanly through misaki_lite.
    if (w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase()) return false;
    if (!/[aeiouy]/i.test(w)) return false;
    return w.length >= 2 && /^[A-Za-z'][A-Za-z']*$/.test(w);
  }
}

function parsePlx2(bytes, opts = {}) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  if (u8[0] !== 80 || u8[1] !== 76 || u8[2] !== 88 || u8[3] !== 50) throw new Error("not a PLX2 lexicon");
  const flags = dv.getUint32(4, true);
  const ver = (flags >> 8) & 0xff;
  if (ver !== 2) throw new Error(\`unsupported PLX2 version \${ver}\`);
  const qEmb = !!(flags & 1), loCap = !!(flags & 2), dilMode = (flags >> 2) & 1;
  const dim = dv.getUint32(8, true), blocks = dv.getUint32(12, true);
  const nChars = dv.getUint32(16, true), nPhons = dv.getUint32(20, true), N = dv.getUint32(24, true);
  const cLen = dv.getUint32(28, true), pLen = dv.getUint32(32, true), aLen = dv.getUint32(36, true);
  const nnLen = dv.getUint32(40, true), kLen = dv.getUint32(44, true), nPatch = dv.getUint32(48, true);
  const midLen = dv.getUint32(52, true), jLen = dv.getUint32(56, true);
  let off = 60;
  const chars = [...DEC.decode(u8.subarray(off, off + cLen))]; off += cLen;
  const phons = [...DEC.decode(u8.subarray(off, off + pLen))]; off += pLen;
  const alpha = [...DEC.decode(u8.subarray(off, off + aLen))]; off += aLen;

  let p = off;
  const readF16 = (n) => {
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++, p += 2) out[i] = f16ToF32(u8[p] | (u8[p + 1] << 8));
    return out;
  };
  const readQi8 = (R, C) => {
    const sc = readF16(R), out = new Float32Array(R * C);
    for (let r = 0; r < R; r++) {
      const s = sc[r], base = r * C;
      for (let c = 0; c < C; c++) out[base + c] = ((u8[p++] << 24) >> 24) * s;
    }
    return out;
  };
  const D = dim, V = nPhons + 1;
  const w = {
    emb: qEmb ? readQi8(nChars + 3, D) : readF16((nChars + 3) * D),
    upW: readQi8(2 * D, 3 * D), upB: readF16(2 * D), blks: [],
  };
  for (let i = 0; i < blocks; i++) {
    w.blks.push({
      dww: readF16(D * 5), dwb: readF16(D), lng: readF16(D), lnb: readF16(D),
      pw1w: readQi8(2 * D, D), pw1b: readF16(2 * D), pw2w: readQi8(D, 2 * D), pw2b: readF16(D),
    });
  }
  w.ng = readF16(D); w.nb = readF16(D); w.outW = readQi8(V, D); w.outB = readF16(V);
  off += nnLen;

  const plens = u8.subarray(off, off + N); off += N;
  const ksufs = u8.subarray(off, off + kLen); off += kLen;
  const modes = u8.subarray(off, off + N); off += N;
  const pres = u8.subarray(off, off + nPatch); off += nPatch;
  const sufs = u8.subarray(off, off + nPatch); off += nPatch;
  const mids = u8.subarray(off, off + midLen); off += midLen;
  const jsons = jLen ? DEC.decode(u8.subarray(off, off + jLen)).split("\\n") : [];

  const nBlk = (N + 31) >> 5;
  const bkoff = new Uint32Array(nBlk), bmoff = new Uint32Array(nBlk), bpoff = new Uint32Array(nBlk);
  const headK = new Array(nBlk), headLo = new Array(nBlk);
  let kp = 0, mp = 0, pi = 0;
  for (let i = 0; i < N; i++) {
    if ((i & 31) === 0) {
      const bi = i >> 5;
      bkoff[bi] = kp; bmoff[bi] = mp; bpoff[bi] = pi;
      let ke = kp; while (ksufs[ke] !== 0) ke++;
      let k = "", ascii = true;
      for (let q = kp; q < ke; q++) if (ksufs[q] >= 128) { ascii = false; break; }
      if (ascii) { for (let q = kp; q < ke; q++) k += String.fromCharCode(ksufs[q]); }
      else k = DEC.decode(ksufs.subarray(kp, ke));
      headK[bi] = k; headLo[bi] = k.toLowerCase();
      kp = ke + 1;
    } else {
      while (ksufs[kp++] !== 0) {}
    }
    const md = modes[i];
    if (md === 255) mp += 2;
    else if (md === 254) { while (mids[mp++] !== 0) {} }
    else { pi++; mp += md; }
  }
  return new Plx2Lex({ N, alpha, plens, ksufs, modes, pres, sufs, mids, bkoff, bmoff, bpoff, headK, headLo }, jsons, new CompactG2P(D, blocks, chars, phons, w, dilMode, opts.wasmBytes || null), loCap);
}

        return { parsePlx2 };
        })();

        // ── Pure-JS misaki-lite US-English G2P (Apache-2.0, mesm-tts / hexgrad misaki) ──
        const { useFullLexicon, g2p } = (() => {
// misaki-lite (runtime agent, prototype): misaki 0.9's American-English G2P (misaki/en.py) without spaCy, so it runs in a browser.
// Ported: misaki's us_gold + us_silver lexicon (grown as misaki does), special cases, -s / -ed / -ing stemming, stress rules,
// right-to-left future-vowel context, sub-token groups (longest suffix match, prespace, stress demotion), numbers (num2words
// cardinal / year / ordinal / decimal, currency) and punctuation. Replaced: spaCy's tokenizer by a small prefix / suffix /
// abbreviation splitter, and spaCy's POS tags by "no tag" (dictionary DEFAULTs) plus three guesses: 'a' before a word is a
// determiner, 'I' a pronoun, an all-caps word whose noun reading is spelled out (US) a proper noun. Words it cannot resolve fall
// back to eSpeak NG + misaki.js, as misaki falls back to eSpeak. DEV mismatch vs real misaki: tools/phon_mismatch.mjs --frontend lite.
const espeakChain = async (text) => String(text || "");

const STRESSES = "ˌˈ", PRIMARY = "ˈ", SECONDARY = "ˌ";
const VOWELS = new Set("AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻ"), CONSONANTS = new Set("bdfhjklmnpstvwzðŋɡɹɾʃʒʤʧθ"), US_TAUS = new Set("AIOWYiuæɑəɛɪɹʊʌ");
const PUNCTS = new Set(';:,.!?—…"“”'), NON_QUOTE_PUNCTS = new Set(";:,.!?—…"), DIPHTHONGS = new Set("AIOQWYʤʧ");
const SUBTOKEN_JUNKS = new Set("',-._‘’/");
const SYMBOLS = { "%": "percent", "&": "and", "+": "plus", "@": "at" };
const CURRENCIES = { $: ["dollar", "cent"], "£": ["pound", "pence"], "€": ["euro", "cent"] };
const ORDINALS = ["st", "nd", "rd", "th"];
const SUBTOKEN = /^['‘’]+|\\p{Lu}(?=\\p{Lu}\\p{Ll})|(?:^-)?(?:\\d?[,.]?\\d)+|[-_]+|['‘’]{2,}|\\p{L}*?(?:['‘’]\\p{L})*?\\p{Ll}(?=\\p{Lu})|\\p{L}+(?:['‘’]\\p{L})*|[^-_\\p{L}'‘’\\d]|['‘’]+$/gu;
// spaCy tokenizer exceptions that keep their final period (plus every single letter)
const ABBREVS = new Set(("Adm Ala Apr Ariz Ark Aug Bros Calif Capt Cmdr Co Col Colo Conn Corp Dec Del Dr Feb Fla Ft Ga Gen Gov Ill Inc Ind " +
  "Jan Jr Jul Jun Kan Kans Ky La Lt Ltd Mar Mass Md Messrs Mfg Mich Minn Miss Mo Mont Mr Mrs Ms Mt Neb Nebr Nev Nov Oct Okla Ore Pa " +
  "Ph Prof Rep Rev Sen Sep Sept Sgt Sr St Tenn Va Wash Wis co vs etc").split(" "));
let gold = null, silver = null;

// A lexicon is misaki's dictionary as two sorted arrays (keys, values) searched by bisection: decoding the packed file is ~5x
// cheaper than building a Map. misaki's grow_dictionary (Capitalised / lower-case twins of every entry, real entries winning)
// is applied at lookup time instead of materialising 90k more keys.
class Lex {
  constructor(keys, vals) { this.k = keys; this.v = vals; }
  raw(w) {
    const K = this.k; let lo = 0, hi = K.length - 1;
    while (lo <= hi) {
      const m = (lo + hi) >> 1, x = K[m];
      if (x === w) { let v = this.v[m]; if (typeof v === "string" && v.charCodeAt(0) === 123) v = this.v[m] = JSON.parse(v); return v; }
      if (x < w) lo = m + 1; else hi = m - 1;
    }
    return undefined;
  }
  get(w) {
    const v = this.raw(w); if (v !== undefined || w.length < 2) return v;
    const lo = w.toLowerCase(), cap = w[0].toUpperCase() + w.slice(1).toLowerCase();
    if (w === cap && w !== lo) return this.raw(lo);     // twin of a lower-case entry
    if (w === lo && w !== cap) return this.raw(cap);    // twin of a Capitalised entry
    return undefined;
  }
  has(w) { return this.get(w) !== undefined; }
}
function parseLexicon(text) {   // tools/lexicon_pack.mjs format (sorted, front-coded)
  const L = text.split("\\n"), K = new Array(L.length), V = new Array(L.length); let prev = "";
  for (let i = 0; i < L.length; i++) {
    const line = L[i], t = line.indexOf("\\t"), p = line.charCodeAt(0) - 48, k = (p ? prev.slice(0, p) : "") + line.slice(1, t);
    K[i] = k; V[i] = line.slice(t + 1); prev = k;
  }
  return new Lex(K, V);
}
const fromObject = (o) => { const K = Object.keys(o).sort(); return new Lex(K, K.map((k) => o[k])); };
// sources: a URL of a packed lexicon, or a plain object (misaki's JSON). Silver may arrive later (setSilver); until then gold only.
const getLex = async (s) => (s instanceof Lex ? s : typeof s === "string" ? parseLexicon(await (await fetch(s)).text()) : fromObject(s));
async function loadLexicon(goldSrc, silverSrc) { gold = await getLex(goldSrc); silver = silverSrc ? await getLex(silverSrc) : new Lex([], []); }
async function setSilver(silverSrc) { silver = await getLex(silverSrc); }

// ---- sharded lexicon (browser start-up): tools/lexicon_shard.mjs splits gold / silver into shards by lower-case key range, so a
// page fetches only the shards the words of a sentence can touch (a few kB each) instead of the whole lexicon on its critical path.
// A lookup that falls in a shard not loaded yet is recorded and the sentence is phonemised again once those shards are in, so the
// result is always exactly the full lexicon's. useFullLexicon() switches to the complete files when they arrive in the background.
const missing = new Set();
class ShardLex extends Lex {
  constructor(tag, first, always, fetchShard) { super([], []); Object.assign(this, { tag, first, always, fetchShard, shards: new Array(first.length) }); }
  sid(w) { const lo = w.toLowerCase(), F = this.first; let a = 0, b = F.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (F[m] <= lo) a = m; else b = m - 1; } return a; }
  raw(w) {
    const v = this.always.raw(w); if (v !== undefined) return v;
    const s = this.sid(w), sh = this.shards[s];
    if (!sh) { missing.add(\`\${this.tag}:\${s}\`); return undefined; }
    return sh.raw(w);
  }
  async load(ids) { await Promise.all([...ids].filter((i) => !this.shards[i]).map(async (i) => { this.shards[i] = parseLexicon(await this.fetchShard(this.tag, i)); })); }
}
let sharded = null;
// fetchText(name) -> Promise<string> for files of the shard directory (index.json, always.txt, g000.txt ...)
async function loadShardedLexicon(fetchText) {
  const [index, always] = await Promise.all([fetchText("index.json").then(JSON.parse), fetchText("always.txt").then(parseLexicon)]);
  const shard = (tag, i) => fetchText(\`\${tag}\${String(i).padStart(3, "0")}.txt\`);
  gold = new ShardLex("g", index.shards.g, always, shard); silver = new ShardLex("s", index.shards.s, new Lex([], []), shard);
  sharded = { g: gold, s: silver };
}
function useFullLexicon(goldLex, silverLex) { gold = goldLex; silver = silverLex; sharded = null; }
async function loadMissing() {
  if (!sharded) { missing.clear(); return; }
  const by = { g: new Set(), s: new Set() }; for (const k of missing) { const [t, i] = k.split(":"); by[t].add(+i); }
  await Promise.all([sharded.g.load(by.g), sharded.s.load(by.s)]);
}
// prefetch: the shards of every word of the text and of its simple stems / case forms (one round trip in the common case)
async function prefetch(text) {
  if (!sharded) return; const keys = new Set();
  for (const t of tokenize(text.replace(/\\s+/g, " ").trim())) if (!t.punct) {
    const w = t.subs.join("").replaceAll("’", "'"), parts = [w, ...t.subs];
    for (const p of parts) for (const k of [p, p.slice(0, -1), p.slice(0, -2), p.slice(0, -3), p.slice(0, -3) + "y", p.slice(0, -3) + "e", p.slice(0, -4)]) if (/[A-Za-z]/.test(k)) keys.add(k);
  }
  // gold only: silver is consulted only where gold has nothing, so its shards come on demand (an extra round trip when needed)
  for (const k of keys) missing.add(\`g:\${sharded.g.sid(k)}\`);
  await loadMissing(); missing.clear();
}
const has = (d, k) => Object.prototype.hasOwnProperty.call(d, k);
const isAlpha = (w) => /^\\p{L}+$/u.test(w), isDigit = (w) => /^[0-9]+$/.test(w);
const upper = (w) => w.toUpperCase(), lower = (w) => w.toLowerCase();

function applyStress(ps, stress) {
  const restress = (ps) => {
    const ips = [...ps].map((p, i) => [i, p]); const moved = {};
    ips.forEach(([i, p]) => { if (STRESSES.includes(p)) { const j = ips.slice(i).find(([, v]) => VOWELS.has(v)); if (j) moved[i] = j[0] - 0.5; } });
    for (const [i, j] of Object.entries(moved)) ips[+i][0] = j;
    return ips.sort((a, b) => a[0] - b[0]).map(([, p]) => p).join("");
  };
  if (stress == null || ps == null) return ps;
  if (stress < -1) return ps.replaceAll(PRIMARY, "").replaceAll(SECONDARY, "");
  if (stress === -1 || ((stress === 0 || stress === -0.5) && ps.includes(PRIMARY))) return ps.replaceAll(SECONDARY, "").replaceAll(PRIMARY, SECONDARY);
  const hasS = [...STRESSES].some((s) => ps.includes(s)), hasV = [...ps].some((c) => VOWELS.has(c));
  if ([0, 0.5, 1].includes(stress) && !hasS) return hasV ? restress(SECONDARY + ps) : ps;
  if (stress >= 1 && !ps.includes(PRIMARY) && ps.includes(SECONDARY)) return ps.replaceAll(SECONDARY, PRIMARY);
  if (stress > 1 && !hasS) return hasV ? restress(PRIMARY + ps) : ps;
  return ps;
}
const stressWeight = (ps) => (ps ? [...ps].reduce((a, c) => a + (DIPHTHONGS.has(c) ? 2 : 1), 0) : 0);

// ---- Lexicon ----
function getNNP(word) {
  const ps = [...word].filter((c) => /\\p{L}/u.test(c)).map((c) => gold.get(upper(c)));
  if (ps.some((p) => typeof p !== "string")) return null;
  const s = applyStress(ps.join(""), 0); const k = s.lastIndexOf(SECONDARY);
  return k < 0 ? s : s.slice(0, k) + PRIMARY + s.slice(k + 1);
}
function lookup(word, stress, ctx) {
  if (word === upper(word) && !gold.has(word)) word = lower(word);
  let ps = gold.get(word) ?? null; if (ps == null) ps = silver.get(word) ?? null;
  if (ps && typeof ps === "object") {
    // no tagger: an all-caps word whose noun reading is spelled out (US, IT) is taken as that proper noun
    if (word === upper(word) && word.length > 1 && "NOUN" in ps && ps.NOUN == null) ps = null;
    else ps = ctx && ctx.futureVowel == null && "None" in ps ? ps["None"] : ps["DEFAULT"];
  }
  if (ps == null) return getNNP(word);
  return applyStress(ps, stress);
}
function isKnown(word) {
  if (gold.has(word) || has(SYMBOLS, word) || silver.has(word)) return true;
  if (!/^[A-Za-z]+$/.test(word)) return false;
  if (word.length === 1) return true;
  if (word === upper(word) && gold.has(lower(word))) return true;
  return word.slice(1) === upper(word.slice(1));
}
const _s = (st) => (!st ? null : "ptkfθ".includes(st.at(-1)) ? st + "s" : "szʃʒʧʤ".includes(st.at(-1)) ? st + "ᵻz" : st + "z");
function stemS(w, stress, ctx) {
  if (w.length < 3 || !w.endsWith("s")) return null; let st;
  if (!w.endsWith("ss") && isKnown(w.slice(0, -1))) st = w.slice(0, -1);
  else if ((w.endsWith("'s") || (w.length > 4 && w.endsWith("es") && !w.endsWith("ies"))) && isKnown(w.slice(0, -2))) st = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("ies") && isKnown(w.slice(0, -3) + "y")) st = w.slice(0, -3) + "y";
  else return null;
  return _s(lookup(st, stress, ctx));
}
function _ed(st) {
  if (!st) return null; const l = st.at(-1);
  if ("pkfθʃsʧ".includes(l)) return st + "t"; if (l === "d") return st + "ᵻd"; if (l !== "t") return st + "d";
  if (st.length < 2) return st + "ɪd"; if (US_TAUS.has(st.at(-2))) return st.slice(0, -1) + "ɾᵻd"; return st + "ᵻd";
}
function stemEd(w, stress, ctx) {
  if (w.length < 4 || !w.endsWith("d")) return null; let st;
  if (!w.endsWith("dd") && isKnown(w.slice(0, -1))) st = w.slice(0, -1);
  else if (w.length > 4 && w.endsWith("ed") && !w.endsWith("eed") && isKnown(w.slice(0, -2))) st = w.slice(0, -2);
  else return null;
  return _ed(lookup(st, stress, ctx));
}
const _ing = (st) => (!st ? null : st.length > 1 && st.at(-1) === "t" && US_TAUS.has(st.at(-2)) ? st.slice(0, -1) + "ɾɪŋ" : st + "ɪŋ");
function stemIng(w, stress, ctx) {
  if (w.length < 5 || !w.endsWith("ing")) return null; let st;
  if (w.length > 5 && isKnown(w.slice(0, -3))) st = w.slice(0, -3);
  else if (isKnown(w.slice(0, -3) + "e")) st = w.slice(0, -3) + "e";
  else if (w.length > 5 && /([bcdgklmnprstvxz])\\1ing$|cking$/.test(w) && isKnown(w.slice(0, -4))) st = w.slice(0, -4);
  else return null;
  return _ing(lookup(st, stress, ctx));
}
function specialCase(word, ctx) {
  if (has(SYMBOLS, word)) return lookup(SYMBOLS[word], null, ctx);
  const parts = word.split(".");
  if (word.replace(/^\\.+|\\.+$/g, "").includes(".") && isAlpha(word.replaceAll(".", "")) && Math.max(...parts.map((p) => p.length)) < 3) return getNNP(word);
  if (word === "a" || word === "A") return ctx.nextIsWord ? "ɐ" : "ˈA";
  if (word === "am" || word === "Am" || word === "AM") return ctx.futureVowel == null || word !== "am" ? gold.get("am") : "ɐm";
  if (word === "an" || word === "An" || word === "AN") return "ɐn";
  if (word === "I") return SECONDARY + "I";
  if (word === "to" || word === "To") return ctx.futureVowel == null ? gold.get("to") : ctx.futureVowel ? "tʊ" : "tə";
  if (word === "in" || word === "In" || word === "IN") return (ctx.futureVowel == null ? PRIMARY : "") + "ɪn";
  if (word === "the" || word === "The" || word === "THE") return ctx.futureVowel === true ? "ði" : "ðə";
  if (/^vs\\.?$/i.test(word)) return lookup("versus", null, ctx);
  if (word === "used" || word === "Used" || word === "USED") return gold.get("used").DEFAULT;
  return null;
}
function getWord(word, stress, ctx) {
  const sc = specialCase(word, ctx); if (sc != null) return sc;
  const wl = lower(word);
  if (word.length > 1 && isAlpha(word.replaceAll("'", "")) && word !== wl && !gold.has(word) && !silver.has(word) &&
      (word === upper(word) || word.slice(1) === lower(word.slice(1))) &&
      (gold.has(wl) || silver.has(wl) || stemS(wl, stress, ctx) || stemEd(wl, stress, ctx) || stemIng(wl, stress, ctx))) word = wl;
  if (isKnown(word)) return lookup(word, stress, ctx);
  if (word.endsWith("s'") && isKnown(word.slice(0, -2) + "'s")) return lookup(word.slice(0, -2) + "'s", stress, ctx);
  if (word.endsWith("'") && isKnown(word.slice(0, -1))) return lookup(word.slice(0, -1), stress, ctx);
  return stemS(word, stress, ctx) ?? stemEd(word, stress, ctx) ?? stemIng(word, stress == null ? 0.5 : stress, ctx);
}

// ---- numbers (num2words, English) ----
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = ",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(",");
const SCALES = [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"], [1e3, "thousand"]];
function cardinal(n) {   // word list; num2words' "and" and commas are dropped by misaki anyway
  if (n < 20) return [ONES[n]];
  if (n < 100) return n % 10 ? [TENS[Math.floor(n / 10)], ONES[n % 10]] : [TENS[n / 10]];
  if (n < 1000) return [ONES[Math.floor(n / 100)], "hundred", ...(n % 100 ? cardinal(n % 100) : [])];
  if (n < 1e15) for (const [v, w] of SCALES) if (n >= v) { const h = Math.floor(n / v), r = n - h * v; return [...cardinal(h), w, ...(r ? cardinal(r) : [])]; }
  return [...String(n)].map((d) => ONES[+d]);
}
function ordinal(n) {
  const w = cardinal(n), l = w.pop();
  const irr = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
  return [...w, irr[l] ?? (l.endsWith("y") ? l.slice(0, -1) + "ieth" : l + "th")];
}
function year(n) {
  const hi = Math.floor(n / 100), lo = n % 100;
  if (hi === 0 || (hi % 10 === 0 && lo < 10) || hi >= 100) return cardinal(n);
  return [...cardinal(hi), ...(lo === 0 ? ["hundred"] : lo < 10 ? ["oh", ...cardinal(lo)] : cardinal(lo))];
}
function isNumber(word, isHead) {
  if (![...word].some((c) => c >= "0" && c <= "9")) return false;
  for (const s of ["ing", "'d", "ed", "'s", ...ORDINALS, "s"]) if (word.endsWith(s)) { word = word.slice(0, -s.length); break; }
  return [...word].every((c, i) => (c >= "0" && c <= "9") || c === "," || c === "." || (isHead && i === 0 && c === "-"));
}
function getNumber(word, currency, isHead) {
  const m = /[a-z']+$/.exec(word), suffix = m ? m[0] : null; if (suffix) word = word.slice(0, -suffix.length);
  const res = [];
  if (word.startsWith("-")) { res.push(lookup("minus", null, null)); word = word.slice(1); }
  const ext = (ws, stress) => { for (const w of ws) res.push(lookup(w, w === "point" ? -2 : stress ?? null, null)); };
  const digitsOf = (s) => [...s].forEach((d) => ext(cardinal(+d)));
  if (isDigit(word) && ORDINALS.includes(suffix)) ext(ordinal(+word));
  else if (!res.length && word.length === 4 && !CURRENCIES[currency] && isDigit(word)) ext(year(+word));
  else if (!isHead && !word.includes(".")) {
    const num = word.replaceAll(",", "");
    if (num[0] === "0" || num.length > 3) digitsOf(num);
    else if (num.length === 3 && !num.endsWith("00")) { ext(cardinal(+num[0])); if (num[1] === "0") { res.push(lookup("O", -2, null)); ext(cardinal(+num[2])); } else ext(cardinal(+num.slice(1))); }
    else ext(cardinal(+num));
  } else if ((word.match(/\\./g) || []).length > 1 || !isHead) {
    for (const num of word.replaceAll(",", "").split(".")) {
      if (!num) continue;
      if (num[0] === "0" || (num.length !== 2 && [...num.slice(1)].some((d) => d !== "0"))) digitsOf(num); else ext(cardinal(+num));
    }
  } else if (CURRENCIES[currency] && (!word.includes(".") || word.split(".")[1].length < 3)) {
    let pairs = word.replaceAll(",", "").split(".").map((n, i) => [n ? +n : 0, CURRENCIES[currency][i]]).filter(([, u]) => u);
    if (pairs.length > 1) { if (pairs[1][0] === 0) pairs = pairs.slice(0, 1); else if (pairs[0][0] === 0) pairs = pairs.slice(1); }
    pairs.forEach(([n, unit], i) => { if (i > 0) res.push(lookup("and", null, null)); ext(cardinal(n)); res.push(Math.abs(n) !== 1 && unit !== "pence" ? stemS(unit + "s", null, null) : lookup(unit, null, null)); });
  } else if (!word.includes(".")) ext(ORDINALS.includes(suffix) ? ordinal(+word.replaceAll(",", "")) : cardinal(+word.replaceAll(",", "")));
  else {
    const [ip, fp] = String(parseFloat(word.replaceAll(",", ""))).split(".");
    ext([...(word[0] === "." ? [] : cardinal(+ip)), "point", ...[...(word[0] === "." ? word.slice(1) : fp || "0")].flatMap((d) => cardinal(+d))]);
  }
  if (!res.length || res.some((p) => p == null)) return null;
  const ps = res.join(" ");
  if (suffix === "s" || suffix === "'s") return _s(ps);
  if (suffix === "ed" || suffix === "'d") return _ed(ps);
  if (suffix === "ing") return _ing(ps);
  return ps;
}
function lexicon(text, isHead, currency, ctx) {   // Lexicon.__call__
  const w = text.replaceAll("‘", "'").replaceAll("’", "'").normalize("NFKC");
  const stress = w === lower(w) ? null : w === upper(w) ? 2 : 0.5;
  let ps = getWord(w, stress, ctx);
  if (ps != null) return currency && CURRENCIES[currency] ? \`\${ps} \${stemS(CURRENCIES[currency][0] + "s", null, null)}\` : ps;
  if (isNumber(w, isHead)) return getNumber(w, currency, isHead);
  return null;
}

// ---- tokens ----
// spaCy-like split: whitespace chunks; opening quotes / brackets / currency peeled off the front; closing punctuation off the
// back unless the chunk is an abbreviation; dashes and ellipses split out; the rest goes through misaki's subtokenizer into a
// group (sub-tokens without whitespace between them, looked up together first, e.g. 50% or well-known or 1990s).
const PRE = new Set('"“‘([{$£€'), POST = new Set('"”)]}.,;:!?…');
function tokenize(text) {
  const toks = []; let quoteOpen = false;
  const punct = (t, ps) => toks.push({ punct: true, text: t, ps, ws: "" });
  const quote = (open) => { quoteOpen = open; return open ? "“" : "”"; };
  for (const m of text.matchAll(/(\\S+)(\\s*)/g)) {
    let c = m[1]; const tail = [];
    while (c && PRE.has(c[0])) {
      if (CURRENCIES[c[0]]) toks.push({ punct: true, text: c[0], ps: "", currency: c[0], ws: "" });
      else punct(c[0], c[0] === '"' ? quote(!(quoteOpen && /^"[^\\p{L}\\d]*$/u.test(c))) : c[0] === "“" || c[0] === "‘" ? quote(true) : "([{".includes(c[0]) ? "(" : "");
      c = c.slice(1);
    }
    while (c && POST.has(c.at(-1))) {
      const l = c.at(-1);
      if (l === "." && (/^(?:[A-Za-z]{1,2}\\.)+[A-Za-z]{1,2}$/.test(c.slice(0, -1)) || /^[A-Za-z]$/.test(c.slice(0, -1)) || ABBREVS.has(c.slice(0, -1)))) break;
      if (l === "." && c.endsWith("...")) { tail.unshift(["...", "..."]); c = c.slice(0, -3); continue; }
      tail.unshift([l, l === '"' || l === "”" ? null : ")]}".includes(l) ? ")" : PUNCTS.has(l) ? l : ""]); c = c.slice(0, -1);
    }
    for (const piece of c.split(/(—|–|…|--)/)) {
      if (!piece) continue;
      if (/^(—|–|…|--)$/.test(piece)) { punct(piece, piece === "…" ? "…" : "—"); continue; }
      if (piece === "-") { punct(piece, "—"); continue; }
      const subs = piece.match(SUBTOKEN) || [];
      const last = toks.at(-1);
      const g = last && !last.punct && !last.ws ? last : (toks.push({ subs: [], ws: "" }), toks.at(-1));
      for (const s of subs) g.subs.push(s);
    }
    for (const [t, ps] of tail) punct(t, ps ?? quote(false));
    if (m[2] && toks.length) toks.at(-1).ws = " ";
  }
  // currency: the last number-like token after $ / £ / €
  for (let i = 0; i < toks.length; i++) if (toks[i].punct && toks[i].currency) {
    let j = i + 1; const num = (t) => t && !t.punct && (/\\d/.test(t.subs[0]) || ["hundred", "thousand", "million", "billion", "trillion"].includes(lower(t.subs.join(""))));
    while (num(toks[j + 1])) j++;
    if (num(toks[j])) toks[j].currency = toks[i].currency;
  }
  return toks;
}
function nextContext(ctx, ps, text) {   // G2P.token_context
  let fv = ctx.futureVowel;
  if (ps) for (const c of ps) if (VOWELS.has(c) || CONSONANTS.has(c) || NON_QUOTE_PUNCTS.has(c)) { fv = NON_QUOTE_PUNCTS.has(c) ? null : VOWELS.has(c); break; }
  return { futureVowel: fv, futureTo: text === "to" || text === "To", nextIsWord: false };
}
function resolveGroup(subs, ps) {   // G2P.resolve_tokens + merge_tokens
  const text = subs.join("");
  const kinds = new Set([...text].filter((c) => !SUBTOKEN_JUNKS.has(c)).map((c) => (/\\p{L}/u.test(c) ? 0 : /\\d/.test(c) ? 1 : 2)));
  const prespace = text.includes("/") || kinds.size > 1;
  if (!prespace) {
    const idx = ps.map((p, i) => [p && p.includes(PRIMARY) ? 1 : 0, stressWeight(p), i]).filter(([, , i]) => ps[i]);
    if (idx.length === 2 && subs[idx[0][2]].length === 1) ps[idx[1][2]] = applyStress(ps[idx[1][2]], -0.5);
    else if (idx.length >= 2 && idx.reduce((a, [b]) => a + b, 0) > Math.floor((idx.length + 1) / 2))
      for (const [, , i] of idx.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).slice(0, idx.length >> 1)) ps[i] = applyStress(ps[i], -0.5);
  }
  let out = "";
  ps.forEach((p, i) => { if (i > 0 && prespace && out && !/\\s$/.test(out) && p) out += " "; out += p; });
  return out;
}
const stats = { espeakCalls: 0, passes: 0 };   // words (sub-token groups) sent to the eSpeak fallback; sharded-lexicon passes
async function espeak(text) { stats.espeakCalls++; return (await espeakChain(text)).trim(); }

async function g2p(text) {
  if (!sharded) return g2pOnce(text);
  await prefetch(text);
  for (;;) {
    missing.clear(); stats.passes++; const ps = await g2pOnce(text);
    if (!missing.size) return ps;
    if (!sharded) { missing.clear(); return g2pOnce(text); }   // the complete lexicon arrived meanwhile
    await loadMissing();
  }
}
async function g2pOnce(text) {
  const toks = tokenize(text.replace(/\\s+/g, " ").trim()); let ctx = { futureVowel: null, futureTo: false, nextIsWord: false };
  for (let i = toks.length - 1; i >= 0; i--) {
    const t = toks[i];
    if (t.punct) { ctx = { ...nextContext(ctx, t.ps, t.text), nextIsWord: false }; continue; }
    const w = t.subs, ps = w.map(() => null); let left = 0, right = w.length, fallback = false;
    while (left < right) {   // longest suffix match, right to left
      const merged = w.slice(left, right).join("");
      const p = lexicon(merged, left === 0, right === w.length ? t.currency : null, ctx);
      if (p != null) { ps[left] = p; for (let k = left + 1; k < right; k++) ps[k] = ""; ctx = { ...nextContext(ctx, p, merged), nextIsWord: true }; right = left; left = 0; }
      else if (left + 1 < right) left++;
      else { right--; if (ps[right] == null) { if ([...w[right]].every((c) => SUBTOKEN_JUNKS.has(c))) ps[right] = ""; else { fallback = true; break; } } left = 0; }
    }
    if (fallback && missing.size) { t.ps = ""; continue; }   // a lookup hit an unloaded shard: this pass is redone, skip eSpeak
    if (fallback) { t.ps = await espeak(w.join("")); ctx = { ...nextContext(ctx, t.ps, w.join("")), nextIsWord: true }; }
    else t.ps = w.length === 1 ? ps[0] : resolveGroup(w, ps);
  }
  return toks.map((t) => (t.ps ?? "") + t.ws).join("").trim().replaceAll("ɾ", "T").replaceAll("ʔ", "t");
}

        return { useFullLexicon, g2p };
        })();

        // ── Phoneme tokenizer (Apache-2.0, mesm-tts) ──
        const { loadTokenizer, tokenize } = (() => {
// Phonemes -> Paradee token ids (the model's tokenizer.json: drop characters outside its set, one id per character, '$' (0) at
// both ends). No transformers.js needed: the tokenizer is a character map. Inputs over 512 ids must be split by the caller
// (paradee.mjs splits long sentences at punctuation / word boundaries first).
let tok = null;
async function loadTokenizer(src) {   // src: URL of tokenizer.json, or the parsed object
  const j = typeof src === "string" || src instanceof URL ? await (await fetch(src)).json() : src;
  tok = { vocab: j.model.vocab, strip: new RegExp(j.normalizer.pattern.Regex, "gu") };
}
function tokenize(ps) {
  const s = ps.replace(tok.strip, ""); const ids = [0];
  for (const ch of s) { const v = tok.vocab[ch]; if (v !== undefined) ids.push(v); }
  ids.push(0); return Int32Array.from(ids.slice(0, 512));
}

        return { loadTokenizer, tokenize };
        })();

        // ── K-12 Speech Text Normalizer ──
        ${normalizeK12SpeechText.toString()}

        // ── Word-carrier acoustic cutting recipe (shared with kokoro_tts_loader.js) ──
        ${kokoroWordRecipe.toString()}
        const _wordRecipe = kokoroWordRecipe();

        // ── Durable model cache relay ──
        let _cacheSeq = 0;
        const _cachePending = new Map();
        self.addEventListener('message', (ev) => {
            const d = ev.data;
            if (!d || d.type !== 'allo-model-cache-reply') return;
            const p = _cachePending.get(d.id);
            if (!p) return;
            _cachePending.delete(d.id);
            if (p.timer) clearTimeout(p.timer);
            p.resolve(d);
        });
        function _askMain(payload, transfer) {
            return new Promise((resolve) => {
                const id = 'mcf' + (++_cacheSeq);
                const timer = setTimeout(() => {
                    if (_cachePending.has(id)) { _cachePending.delete(id); resolve({ ok: false }); }
                }, 15000);
                _cachePending.set(id, { resolve, timer });
                self.postMessage(Object.assign({ type: 'allo-model-cache', id }, payload), transfer || []);
            });
        }

        async function _verifyAssetBytes(buf, spec) {
            if (!buf || buf.byteLength !== spec.bytes) return false;
            const head = new Uint8Array(buf, 0, Math.min(8, buf.byteLength));
            if (spec.contentType === 'application/octet-stream' && (head[0] === 0x3C || head[0] === 0x7B)) return false;
            if (spec.sha256 && self.crypto && self.crypto.subtle) {
                const digest = await self.crypto.subtle.digest('SHA-256', buf);
                const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
                if (hex !== spec.sha256) return false;
            }
            return true;
        }

        async function _fetchVerifiedAsset(spec, candidates, offlineOnly, studentHeart) {
            // The opt-in is confined to these three public, integrity-pinned
            // files for this init. Never relax the worker's offline policy.
            const heartFile = spec.path === ASSETS.model.path || spec.path === ASSETS.lexicon.path || spec.path === ASSETS.tokenizer.path;
            const heartUrl = studentHeart && heartFile ? 'https://alloflow-cdn.pages.dev/' + spec.path : null;
            const cacheKey = (candidates && candidates[candidates.length - 1]) || ('https://alloflow-cdn.pages.dev/' + spec.path);
            for (const url of candidates) {
                try {
                    const hit = await _askMain({ op: 'get', url });
                    if (hit && hit.ok && hit.buffer && await _verifyAssetBytes(hit.buffer, spec)) return hit.buffer;
                } catch (_) {}
            }
            if (cacheKey && candidates.indexOf(cacheKey) === -1) {
                try {
                    const hit = await _askMain({ op: 'get', url: cacheKey });
                    if (hit && hit.ok && hit.buffer && await _verifyAssetBytes(hit.buffer, spec)) return hit.buffer;
                } catch (_) {}
            }
            if (studentHeart === 'cached') throw new Error('Saved voice file unavailable');
            let lastErr = null;
            for (const url of candidates) {
                const isWebUrl = /^https?:/i.test(url);
                if (offlineOnly && isWebUrl && !(studentHeart === 'download' && url === heartUrl)) {
                    try {
                        if (typeof self.location === 'object' && new URL(url).origin !== self.location.origin) continue;
                    } catch (_) { continue; }
                }
                try {
                    const init = isWebUrl ? { credentials: 'omit', referrerPolicy: 'no-referrer' } : undefined;
                    const res = await fetch(url, init);
                    if (!res.ok) { lastErr = new Error('HTTP ' + res.status + ' for ' + spec.path); continue; }
                    const buf = await res.arrayBuffer();
                    if (!(await _verifyAssetBytes(buf, spec))) {
                        lastErr = new Error('Integrity check failed for ' + spec.path);
                        continue;
                    }
                    try {
                        const copy = buf.slice(0);
                        await _askMain({ op: 'put', url, buffer: copy, contentType: spec.contentType }, [copy]);
                    } catch (_) {}
                    return buf;
                } catch (e) {
                    lastErr = e;
                }
            }
            throw lastErr || new Error('Could not load ' + spec.path);
        }

        const _ABBREV = /(?:^|[\\s"\u201C(])(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|Prof|Rev|Gen|Gov|Sen|Rep|Capt|Lt|Col|Sgt|Adm|Mt|Ft|No|Nos|vs|etc|Inc|Ltd|Co|Corp|Bros|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|[A-Z]|(?:[A-Za-z]\\.)+[A-Za-z])\\.$/;
        const _END = /[.!?\u2026]["\u201D\u2019')\\]]*$/;
        const _BREAK = /\\s+(?=[A-Z"\u201C(\\d])/g;

        function splitSentences(text) {
            const t = String(text || '').replace(/\\s+/g, ' ').trim();
            if (!t) return [];
            const pieces = [];
            let start = 0;
            for (const m of t.matchAll(_BREAK)) {
                if (_END.test(t.slice(0, m.index))) {
                    pieces.push(t.slice(start, m.index));
                    start = m.index + m[0].length;
                }
            }
            pieces.push(t.slice(start));
            const out = [];
            for (const p of pieces) {
                if (out.length && _ABBREV.test(out[out.length - 1])) out[out.length - 1] += ' ' + p;
                else out.push(p);
            }
            return out.map((s) => s.trim()).filter(Boolean);
        }

        function splitPhonemes(ps, max = MAX_IDS - 12) {
            const out = [];
            let s = String(ps || '');
            while ([...s].length > max) {
                const head = [...s].slice(0, max).join('');
                let k = Math.max(...[', ', '; ', ': ', '\u2014 ', '\u2026 '].map((p) => head.lastIndexOf(p)));
                k = k > max / 3 ? k + 1 : head.lastIndexOf(' ');
                if (k <= 0) k = head.length;
                out.push(s.slice(0, k).trim());
                s = s.slice(k).trim();
            }
            if (s) out.push(s);
            return out;
        }

        function applyVoiceLevel(samples, gainDb) {
            const g = Math.pow(10, (Number.isFinite(Number(gainDb)) ? Number(gainDb) : 0) / 20);
            const out = new Float32Array(samples.length);
            for (let i = 0; i < samples.length; i++) {
                const v = samples[i] * g;
                const a = Math.abs(v);
                out[i] = a > 0.9 ? Math.sign(v) * (0.9 + 0.1 * Math.tanh((a - 0.9) / 0.1)) : v;
            }
            return out;
        }

        const FADE_IN_MS = 2;
        const FADE_OUT_MS = 6;
        function edgeGain(i, n, fadeIn, fadeOut) {
            if (fadeIn > 0 && i < fadeIn) return 0.5 * (1 - Math.cos(Math.PI * i / fadeIn));
            if (fadeOut > 0 && i >= n - fadeOut) return 0.5 * (1 - Math.cos(Math.PI * (n - 1 - i) / fadeOut));
            return 1;
        }

        function float32ToWav(float32Array, sampleRate = SR) {
            const n = float32Array.length;
            const dataSize = n * 2;
            const buffer = new ArrayBuffer(44 + dataSize);
            const view = new DataView(buffer);
            function w(off, str) { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); }
            w(0, 'RIFF');
            view.setUint32(4, 36 + dataSize, true);
            w(8, 'WAVE'); w(12, 'fmt ');
            view.setUint32(16, 16, true);
            view.setUint16(20, 1, true);
            view.setUint16(22, 1, true);
            view.setUint32(24, sampleRate, true);
            view.setUint32(28, sampleRate * 2, true);
            view.setUint16(32, 2, true);
            view.setUint16(34, 16, true);
            w(36, 'data');
            view.setUint32(40, dataSize, true);
            const half = Math.floor(n / 2);
            const fadeIn = n > 3 ? Math.min(Math.floor(sampleRate * (FADE_IN_MS / 1000)), half) : 0;
            const fadeOut = n > 3 ? Math.min(Math.floor(sampleRate * (FADE_OUT_MS / 1000)), half) : 0;
            let off = 44;
            for (let i = 0; i < n; i++) {
                const s = Math.max(-1, Math.min(1, float32Array[i] * edgeGain(i, n, fadeIn, fadeOut)));
                view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
                off += 2;
            }
            return buffer;
        }

        function concatFloat32(parts) {
            let total = 0;
            for (const p of parts) total += p.length;
            const out = new Float32Array(total);
            let off = 0;
            for (const p of parts) { out.set(p, off); off += p.length; }
            return out;
        }

        function concatWavBuffers(buffers) {
            const valid = Array.isArray(buffers) ? buffers.filter((b) => b && b.byteLength >= 44) : [];
            if (valid.length === 0) return null;
            if (valid.length === 1) return valid[0];
            let totalDataSize = 0;
            const parts = [];
            for (const buf of valid) {
                const sz = buf.byteLength - 44;
                parts.push(new Uint8Array(buf, 44, sz));
                totalDataSize += sz;
            }
            const combined = new ArrayBuffer(44 + totalDataSize);
            const out = new Uint8Array(combined);
            const view = new DataView(combined);
            out.set(new Uint8Array(valid[0], 0, 44), 0);
            view.setUint32(4, 36 + totalDataSize, true);
            view.setUint32(40, totalDataSize, true);
            let off = 44;
            for (const p of parts) { out.set(p, off); off += p.byteLength; }
            return combined;
        }

        let _ort = null;
        let _frontendReady = false;
        let _offlineOnly = false;
        const _sessions = new Map(); // voiceId -> { session, spec }
        const _voiceCandidates = new Map();

        async function _ensureCore(lexCandidates, tokCandidates, offlineOnly, studentHeart) {
            _offlineOnly = !!offlineOnly;
            if (_frontendReady && _ort) return;
            self.postMessage({ type: 'progress', stage: 'Loading ONNX runtime', pct: 0.1 });
            const ortMod = await __alloRuntimeImport('ort121.module');
            if (typeof ortMod.__alloflowConfigureRuntime === 'function') {
                await ortMod.__alloflowConfigureRuntime(__alloRuntimeAssets);
            }
            _ort = ortMod.default || ortMod;
            if (_ort.env && _ort.env.wasm) {
                _ort.env.wasm.numThreads = 1;
                _ort.env.wasm.proxy = false;
            }
            self.postMessage({ type: 'progress', stage: 'Loading English lexicon', pct: 0.3 });
            const [lexBuf, tokBuf] = await Promise.all([
                _fetchVerifiedAsset(ASSETS.lexicon, lexCandidates, _offlineOnly, studentHeart),
                _fetchVerifiedAsset(ASSETS.tokenizer, tokCandidates, _offlineOnly, studentHeart),
            ]);
            const tokJson = JSON.parse(new TextDecoder('utf-8').decode(tokBuf));
            await loadTokenizer(tokJson);
            const lex = parsePlx2(new Uint8Array(lexBuf), { wasmBytes: null });
            useFullLexicon(lex, { get: () => undefined, has: () => false, raw: () => undefined });
            _frontendReady = true;
        }

        async function _ensureVoiceSession(voiceId, modelCandidates, studentHeart) {
            const vid = Object.prototype.hasOwnProperty.call(ASSETS.voices, voiceId) ? voiceId : DEFAULT_VOICE_ID;
            if (_sessions.has(vid)) {
                // Bump LRU order
                const entry = _sessions.get(vid);
                _sessions.delete(vid);
                _sessions.set(vid, entry);
                return entry;
            }
            const spec = ASSETS.voices[vid];
            const cands = modelCandidates || _voiceCandidates.get(vid) || ['https://alloflow-cdn.pages.dev/' + spec.path];
            _voiceCandidates.set(vid, cands);

            // Evict oldest session if at LRU cap to keep browser RAM bounded
            while (_sessions.size >= MAX_LIVE_SESSIONS) {
                const oldestId = _sessions.keys().next().value;
                const oldest = _sessions.get(oldestId);
                _sessions.delete(oldestId);
                try { if (oldest && oldest.session && typeof oldest.session.release === 'function') await oldest.session.release(); } catch (_) {}
            }

            self.postMessage({ type: 'progress', stage: 'Loading ' + spec.name + ' (' + spec.sizeLabel + ')', pct: 0.55 });
            const modelBuf = await _fetchVerifiedAsset(spec, cands, _offlineOnly, studentHeart);
            self.postMessage({ type: 'progress', stage: 'Preparing ' + spec.name + ' voice model', pct: 0.85 });
            // Phonon ONNX models trigger an ORT-1.21 GatherSliceToSplitFusion duplicate-name
            // bug under graphOptimizationLevel:'all'; Heart v2g runs cleanly on 'all'.
            const preferredOpt = spec.optLevel || 'basic';
            let session;
            try {
                session = await _ort.InferenceSession.create(new Uint8Array(modelBuf), {
                    executionProviders: ['wasm'],
                    graphOptimizationLevel: preferredOpt,
                });
            } catch (err) {
                if (preferredOpt === 'basic') throw err;
                session = await _ort.InferenceSession.create(new Uint8Array(modelBuf), {
                    executionProviders: ['wasm'],
                    graphOptimizationLevel: 'basic',
                });
            }
            try {
                const wIds = BigInt64Array.from([0n, 50n, 60n, 0n]);
                await session.run({
                    input_ids: new _ort.Tensor('int64', wIds, [1, wIds.length]),
                    speed: new _ort.Tensor('float32', Float32Array.from([1.0]), [1]),
                });
            } catch (_) {}

            const entry = { session, spec };
            _sessions.set(vid, entry);
            return entry;
        }

        async function synthFloat32(text, voiceId, speed = 1.0, skipNormalize = false, modelCandidates = null) {
            const entry = await _ensureVoiceSession(voiceId, modelCandidates);
            const cleaned = skipNormalize ? String(text || '').trim() : normalizeK12SpeechText(text);
            if (!cleaned) return { audio: new Float32Array(0), phonemes: '', spec: entry.spec };
            const sentences = splitSentences(cleaned);
            const parts = [];
            const phonParts = [];
            const clampedSpeed = Math.max(0.5, Math.min(2.0, Number(speed) || 1.0));
            for (const sent of sentences) {
                const ps = await g2p(sent);
                phonParts.push(ps);
                for (const pChunk of splitPhonemes(ps)) {
                    const ids32 = tokenize(pChunk);
                    const ids64 = BigInt64Array.from(Array.from(ids32, (x) => BigInt(x)));
                    const out = await entry.session.run({
                        input_ids: new _ort.Tensor('int64', ids64, [1, ids64.length]),
                        speed: new _ort.Tensor('float32', Float32Array.from([clampedSpeed]), [1]),
                    });
                    const wavTensor = out.waveform || Object.values(out)[0];
                    if (wavTensor && wavTensor.data && wavTensor.data.length) {
                        parts.push(wavTensor.data instanceof Float32Array ? wavTensor.data : new Float32Array(wavTensor.data));
                    }
                }
            }
            return { audio: concatFloat32(parts), phonemes: phonParts.join(' ').trim(), spec: entry.spec };
        }

        async function generateOne(text, voiceId, speed, modelCandidates) {
            const res = await synthFloat32(text, voiceId, speed, false, modelCandidates);
            if (!res.audio || !res.audio.length) return null;
            return float32ToWav(applyVoiceLevel(res.audio, res.spec.gainDb), SR);
        }

        async function generateWord(word, voiceId, speed, recipe, modelCandidates) {
            const failures = [];
            const timing = { phonemesMs: 0, takeMs: 0, cutMs: 0 };
            const tPh0 = performance.now();
            const barePhon = await g2p(word);
            const prefixText = (recipe && recipe.carrierPrefix) || 'Here is the word...';
            const prefixPhon = (await g2p(prefixText)).replace(/[.…\\s]+$/, '');
            timing.phonemesMs = performance.now() - tPh0;
            const sounds = _wordRecipe.soundCount(barePhon);
            const carriers = (recipe && Array.isArray(recipe.carriers) && recipe.carriers.length) ? recipe.carriers : _wordRecipe.CARRIERS;

            for (const template of carriers) {
                const carrier = _wordRecipe.carrierText(template, word);
                const tTake0 = performance.now();
                const res = await synthFloat32(carrier, voiceId, speed, true, modelCandidates);
                timing.takeMs += performance.now() - tTake0;
                if (!res.audio || !res.audio.length) { failures.push('empty-take'); continue; }
                const rawWav = float32ToWav(res.audio, SR);
                const tCut0 = performance.now();
                const finish = _wordRecipe.finishTake(
                    { wav: rawWav, phonemes: res.phonemes },
                    { sounds, bareSeconds: _wordRecipe.bareSecondsFor(sounds), barePhonemes: barePhon, prefixPhonemes: prefixPhon }
                );
                timing.cutMs += performance.now() - tCut0;
                if (finish.ok && finish.wav) {
                    return { buffer: finish.wav, form: 'carrier', failures, measures: finish.measures, sounds, timing };
                }
                if (Array.isArray(finish.failures)) failures.push(...finish.failures);
            }
            const bare = await synthFloat32(word, voiceId, speed, true, modelCandidates);
            if (!bare.audio || !bare.audio.length) return { buffer: null, form: 'bare', failures, measures: null, sounds, timing };
            return { buffer: float32ToWav(applyVoiceLevel(bare.audio, bare.spec.gainDb), SR), form: 'bare', failures, measures: null, sounds, timing };
        }

        self.onmessage = async (event) => {
            const data = event.data;
            if (!data || typeof data !== 'object' || data.type === 'allo-model-cache-reply') return;
            try {
                if (data.type === 'init') {
                    const vid = Object.prototype.hasOwnProperty.call(ASSETS.voices, data.voice) ? data.voice : DEFAULT_VOICE_ID;
                    if (data.candidates && data.candidates.voices) {
                        for (const [k, v] of Object.entries(data.candidates.voices)) _voiceCandidates.set(k, v);
                    }
                    const studentHeart = vid === DEFAULT_VOICE_ID ? data.studentHeart : null;
                    await _ensureCore(data.candidates.lexicon, data.candidates.tokenizer, !!data.offlineOnly, studentHeart);
                    await _ensureVoiceSession(vid, data.candidates.model, studentHeart);
                    self.postMessage({ type: 'progress', stage: 'Ready', pct: 1.0 });
                    self.postMessage({ type: 'ready', id: data.id || '__init__', voice: vid });
                    return;
                }

                if (data.type === 'generate') {
                    if (!_frontendReady) { self.postMessage({ type: 'error', id: data.id, error: 'Fast voice runtime not initialized' }); return; }
                    const t0 = performance.now();
                    const buf = await generateOne(data.text, data.voice, data.speed, data.modelCandidates);
                    if (buf) self.postMessage({ type: 'audio', id: data.id, buffer: buf, elapsed: performance.now() - t0 }, [buf]);
                    else self.postMessage({ type: 'error', id: data.id, error: 'No audio generated' });
                    return;
                }

                if (data.type === 'generate_word') {
                    if (!_frontendReady) { self.postMessage({ type: 'error', id: data.id, error: 'Fast voice runtime not initialized' }); return; }
                    const t0 = performance.now();
                    const word = await generateWord(data.text, data.voice, data.speed, data.recipe || {}, data.modelCandidates);
                    if (!word.buffer) { self.postMessage({ type: 'error', id: data.id, error: 'No audio generated' }); return; }
                    self.postMessage({
                        type: 'audio', id: data.id, buffer: word.buffer, elapsed: performance.now() - t0, chunks: 1, expectedChunks: 1,
                        word: { recipe: (data.recipe && data.recipe.id) || null, form: word.form, failures: word.failures, measures: word.measures, sounds: word.sounds, timing: word.timing },
                    }, [word.buffer]);
                    return;
                }

                if (data.type === 'generate_batch') {
                    if (!_frontendReady) { self.postMessage({ type: 'error', id: data.id, error: 'Fast voice runtime not initialized' }); return; }
                    const t0 = performance.now();
                    const text = String(data.text || '');
                    const chunks = text.length > CHUNK_THRESHOLD ? splitSentences(text) : [text];
                    const wavBuffers = [];
                    for (let i = 0; i < chunks.length; i++) {
                        const buf = await generateOne(chunks[i], data.voice, data.speed, data.modelCandidates);
                        if (!buf) throw new Error('Incomplete batch: no audio for chunk ' + (i + 1) + ' of ' + chunks.length);
                        wavBuffers.push(buf);
                    }
                    const finalBuf = concatWavBuffers(wavBuffers);
                    self.postMessage({
                        type: 'audio', id: data.id, buffer: finalBuf,
                        elapsed: performance.now() - t0, chunks: wavBuffers.length, expectedChunks: chunks.length,
                    }, [finalBuf]);
                    return;
                }

                if (data.type === 'generate_stream') {
                    if (!_frontendReady) { self.postMessage({ type: 'error', id: data.id, error: 'Fast voice runtime not initialized' }); return; }
                    const t0 = performance.now();
                    const text = String(data.text || '');
                    const chunks = text.length > CHUNK_THRESHOLD ? splitSentences(text) : [text];
                    const total = chunks.length;
                    let generated = 0;
                    for (let i = 0; i < total; i++) {
                        const buf = await generateOne(chunks[i], data.voice, data.speed, data.modelCandidates);
                        if (!buf) throw new Error('Incomplete stream: no audio for chunk ' + (i + 1) + ' of ' + total);
                        generated++;
                        self.postMessage({
                            type: 'stream_chunk', id: data.id, buffer: buf, index: i, total, elapsed: performance.now() - t0,
                        }, [buf]);
                    }
                    self.postMessage({ type: 'stream_done', id: data.id, total: generated, expectedTotal: total, elapsed: performance.now() - t0 });
                    return;
                }
            } catch (e) {
                self.postMessage({
                    type: data.type === 'init' ? 'init_error' : 'error',
                    id: data.id || '__init__',
                    error: (e && e.message) || String(e),
                });
            }
        };
    `;

    // ─── Main-Thread Controller ─────────────────────────────────────────
    let _worker = null;
    let _workerReadyPromise = null;
    let _ready = false;
    const _readyVoices = new Set();
    const _voiceInitPromises = new Map();
    let _loadProgress = 0;
    let _onProgress = null;
    let _msgId = 0;
    let _stallTimer = null;
    let _activeStream = null;
    let _activeAudio = null;
    const _pending = new Map();
    const _audioCache = new Map();
    const _ownedUrls = new Map();

    function _abortError(msg) {
        const message = msg || 'Heart Fast TTS operation was cancelled';
        try { return new DOMException(message, 'AbortError'); }
        catch (_) { const e = new Error(message); e.name = 'AbortError'; return e; }
    }

    function _clearStallWatchdog() {
        if (_stallTimer) { clearTimeout(_stallTimer); _stallTimer = null; }
    }

    function _armStallWatchdog(id, rejectFn) {
        _clearStallWatchdog();
        _stallTimer = setTimeout(() => {
            const err = new Error('Fast on-device voice initialization stalled after ' + Math.round(INIT_STALL_TIMEOUT_MS / 1000) + 's');
            _pending.delete(id);
            _terminateWorker(err);
            rejectFn(err);
        }, INIT_STALL_TIMEOUT_MS);
    }

    function _takePending(id) {
        const p = _pending.get(id);
        if (p) _pending.delete(id);
        return p || null;
    }

    function _terminateWorker(err) {
        _clearStallWatchdog();
        const w = _worker;
        _worker = null;
        _workerReadyPromise = null;
        _ready = false;
        _readyVoices.clear();
        _voiceInitPromises.clear();
        if (w) { try { w.terminate(); } catch (_) {} }
        const failure = err || new Error('Fast voice worker terminated');
        for (const [id, p] of Array.from(_pending.entries())) {
            _pending.delete(id);
            try { p.reject(failure); } catch (_) {}
        }
        if (_activeStream && !_activeStream.cancelled) {
            _cancelStream(_activeStream, failure);
        }
    }

    function _registerCacheUrl(key, url) {
        if (_audioCache.size >= MAX_CACHE_ENTRIES) {
            const oldestKey = _audioCache.keys().next().value;
            const oldest = _audioCache.get(oldestKey);
            _audioCache.delete(oldestKey);
            if (oldest && oldest.url) {
                _ownedUrls.delete(oldest.url);
                try { URL.revokeObjectURL(oldest.url); } catch (_) {}
            }
        }
        _audioCache.set(key, { url });
        _ownedUrls.set(url, { kind: 'cache', key });
    }

    function _cancelStream(stream, error) {
        if (!stream || stream.cancelled) return;
        stream.cancelled = true;
        if (_activeStream === stream) _activeStream = null;
        if (stream.waiter) {
            const w = stream.waiter; stream.waiter = null;
            if (error) w.reject(error); else w.resolve(null);
        }
        if (stream.firstReject && !stream.firstSettled) {
            stream.firstSettled = true;
            stream.firstReject(error || _abortError());
        }
    }

    async function _createWorker() {
        if (_worker) return _worker;
        if (_workerReadyPromise) return _workerReadyPromise;
        if (typeof window.__alloCreateVerifiedWorker !== 'function') {
            throw new Error('Verified ORT runtime delivery is unavailable');
        }
        _workerReadyPromise = window.__alloCreateVerifiedWorker('ort121', WORKER_SOURCE, { type: 'module' }).then((w) => {
            w.onmessage = ({ data }) => {
                if (!data || typeof data !== 'object') return;
                if (data.type === 'allo-model-cache') {
                    const mc = window.AlloModules && window.AlloModules.AlloCommands && window.AlloModules.AlloCommands.modelCache;
                    const reply = (payload) => { try { w.postMessage(Object.assign({ type: 'allo-model-cache-reply', id: data.id }, payload)); } catch (_) {} };
                    if (!mc || !_isAllowedCacheUrl(data.url)) { reply({ ok: false }); return; }
                    if (data.op === 'get') {
                        Promise.resolve(mc.match(data.url)).then((res) => {
                            if (!res) { reply({ ok: false }); return; }
                            return res.arrayBuffer().then((buf) => {
                                try { w.postMessage({ type: 'allo-model-cache-reply', id: data.id, ok: true, buffer: buf, contentType: res.headers.get('content-type') || '' }, [buf]); }
                                catch (_) { reply({ ok: false }); }
                            });
                        }).catch(() => reply({ ok: false }));
                    } else if (data.op === 'put') {
                        Promise.resolve(mc.put(data.url, data.buffer, data.contentType))
                            .then(() => reply({ ok: true })).catch(() => reply({ ok: false }));
                    } else {
                        reply({ ok: false });
                    }
                    return;
                }
                switch (data.type) {
                    case 'progress': {
                        const pct = Number.isFinite(Number(data.pct)) ? Number(data.pct) : 0;
                        _loadProgress = pct;
                        if (_onProgress) { try { _onProgress({ stage: data.stage, pct }); } catch (_) {} }
                        break;
                    }
                    case 'ready': {
                        _clearStallWatchdog();
                        _ready = true;
                        _loadProgress = 1;
                        if (data.voice) _readyVoices.add(data.voice);
                        const p = _takePending(data.id || '__init__');
                        if (p) p.resolve(true);
                        break;
                    }
                    case 'init_error': {
                        _clearStallWatchdog();
                        const err = new Error(data.error || 'Fast voice initialization failed');
                        const p = _takePending(data.id || '__init__');
                        if (p) p.reject(err);
                        break;
                    }
                    case 'audio': {
                        const p = _takePending(data.id);
                        if (p) p.resolve({ buffer: data.buffer, elapsed: data.elapsed, chunks: data.chunks, expectedChunks: data.expectedChunks, word: data.word || null });
                        break;
                    }
                    case 'error': {
                        const err = new Error(data.error || 'Fast voice generation failed');
                        const p = _takePending(data.id);
                        if (p) p.reject(err);
                        if (_activeStream && data.id === _activeStream.id) _cancelStream(_activeStream, err);
                        break;
                    }
                    case 'stream_chunk': {
                        const stream = _activeStream;
                        if (!stream || stream.cancelled || data.id !== stream.id) break;
                        if (!data.buffer || !data.buffer.byteLength) {
                            _cancelStream(stream, new Error('Incomplete stream: empty audio chunk'));
                            break;
                        }
                        const chunkUrl = URL.createObjectURL(new Blob([data.buffer], { type: 'audio/wav' }));
                        _ownedUrls.set(chunkUrl, { kind: 'stream' });
                        if (!stream.firstSettled) {
                            stream.firstSettled = true;
                            stream.firstResolve(chunkUrl);
                        } else if (stream.waiter) {
                            const waiter = stream.waiter; stream.waiter = null;
                            waiter.resolve(chunkUrl);
                        } else {
                            stream.queue.push(chunkUrl);
                        }
                        break;
                    }
                    case 'stream_done': {
                        const stream = _activeStream;
                        if (!stream || stream.cancelled || data.id !== stream.id) break;
                        stream.done = true;
                        if (stream.waiter) {
                            const waiter = stream.waiter; stream.waiter = null;
                            waiter.resolve(null);
                        }
                        break;
                    }
                }
            };
            w.onerror = (ev) => {
                const err = new Error((ev && ev.message) || 'Fast voice worker crashed');
                _terminateWorker(err);
            };
            _worker = w;
            return w;
        });
        try { return await _workerReadyPromise; }
        catch (err) { _workerReadyPromise = null; throw err; }
    }

    function _allVoiceCandidates() {
        const map = {};
        for (const [vid, spec] of Object.entries(VOICE_BY_ID)) {
            map[vid] = _assetCandidates(spec.path);
        }
        return map;
    }

    async function init(onProgress, voiceId, options) {
        if (typeof onProgress === 'function') _onProgress = onProgress;
        else if (typeof onProgress === 'string' && !voiceId) voiceId = onProgress;
        if (isIosCanvasRuntime()) {
            const reason = 'Fast on-device voices are paused inside Gemini Canvas on iPhone or iPad to protect memory stability.';
            if (_onProgress) { try { _onProgress({ stage: reason, pct: 0, unsupported: true, reason: 'ios-canvas' }); } catch (_) {} }
            return false;
        }
        const vid = resolveVoice(voiceId);
        if (_ready && _worker && _readyVoices.has(vid)) return true;
        if (_voiceInitPromises.has(vid)) return _voiceInitPromises.get(vid);

        const studentHeart = options?.studentHeart;
        if (studentHeart && (vid !== DEFAULT_FAST_VOICE_ID || !['cached', 'download'].includes(studentHeart))) return false;
        const downloadBlocked = () => studentHeart === 'download' && (window.__alloLearnerRoleActive !== true
            || window.__alloOfflineOnly === true || window.__alloAiSecretsLocked === true || window.navigator?.onLine === false
            || window.AlloModules?.AlloCommands?.modelCache?.policy?.() === 'off');
        if (downloadBlocked()) return false;
        const promise = (async () => {
            const w = await _createWorker();
            if (downloadBlocked()) return false;
            const initId = '__init_' + vid + '_' + (++_msgId);
            return await new Promise((resolve, reject) => {
                _pending.set(initId, { resolve, reject });
                _armStallWatchdog(initId, reject);
                w.postMessage({
                    type: 'init',
                    id: initId,
                    voice: vid,
                    studentHeart,
                    offlineOnly: _isOfflineOnlyPolicy(),
                    candidates: {
                        model: _assetCandidates(VOICE_BY_ID[vid].path, studentHeart),
                        lexicon: _assetCandidates(ASSETS.lexicon.path, studentHeart),
                        tokenizer: _assetCandidates(ASSETS.tokenizer.path, studentHeart),
                        voices: _allVoiceCandidates(),
                    },
                });
            });
        })();
        _voiceInitPromises.set(vid, promise);
        try {
            return await promise;
        } finally {
            _voiceInitPromises.delete(vid);
        }
    }

    function isVoiceReady(voiceId) {
        return !!(_ready && _worker && _readyVoices.has(resolveVoice(voiceId)));
    }

    async function speak(text, voice, speed, options) {
        const opts = options || {};
        const signal = opts.signal || null;
        if (signal && signal.aborted) throw _abortError();
        const raw = String(text || '').trim();
        if (!raw) return null;
        const vid = resolveVoice(voice);
        const rate = Math.max(0.5, Math.min(2.0, Number(speed) || 1.0));
        const wordRecipe = opts.wordRecipe || null;
        const cacheKey = [vid, rate.toFixed(2), wordRecipe ? ('w:' + (wordRecipe.id || '1')) : 's', raw].join('|');
        if (!opts.force && _audioCache.has(cacheKey)) {
            return _audioCache.get(cacheKey).url;
        }
        if (!isVoiceReady(vid)) {
            const ok = await init(null, vid);
            if (!ok || !_worker) return null;
        }
        if (signal && signal.aborted) throw _abortError();

        const id = 'hf_' + (++_msgId);
        const type = wordRecipe ? 'generate_word' : (raw.length > CHUNK_THRESHOLD ? 'generate_batch' : 'generate');
        const result = await new Promise((resolve, reject) => {
            const onAbort = () => { _takePending(id); reject(_abortError()); };
            if (signal) signal.addEventListener('abort', onAbort, { once: true });
            _pending.set(id, {
                resolve: (val) => { if (signal) signal.removeEventListener('abort', onAbort); resolve(val); },
                reject: (err) => { if (signal) signal.removeEventListener('abort', onAbort); reject(err); },
            });
            _worker.postMessage({
                type, id, text: raw, voice: vid, speed: rate,
                recipe: wordRecipe || undefined,
                modelCandidates: _assetCandidates(VOICE_BY_ID[vid].path),
            });
        });

        if (!result || !result.buffer || !result.buffer.byteLength) return null;
        const url = URL.createObjectURL(new Blob([result.buffer], { type: 'audio/wav' }));
        _registerCacheUrl(cacheKey, url);
        return url;
    }

    async function speakStreaming(text, voice, speed, options) {
        const opts = options || {};
        const signal = opts.signal || null;
        if (signal && signal.aborted) throw _abortError();
        const raw = String(text || '').trim();
        if (!raw) return null;
        const vid = resolveVoice(voice);
        if (!isVoiceReady(vid)) {
            const ok = await init(null, vid);
            if (!ok || !_worker) return null;
        }
        if (_activeStream) _cancelStream(_activeStream, _abortError('Superseded by new stream'));
        const id = 'hfs_' + (++_msgId);
        const rate = Math.max(0.5, Math.min(2.0, Number(speed) || 1.0));
        let firstResolve, firstReject;
        const firstPromise = new Promise((res, rej) => { firstResolve = res; firstReject = rej; });
        const stream = {
            id, queue: [], done: false, cancelled: false, waiter: null,
            firstResolve, firstReject, firstSettled: false,
            nextChunk() {
                if (stream.queue.length) return Promise.resolve(stream.queue.shift());
                if (stream.done || stream.cancelled) return Promise.resolve(null);
                return new Promise((res, rej) => { stream.waiter = { resolve: res, reject: rej }; });
            },
        };
        _activeStream = stream;
        if (signal) signal.addEventListener('abort', () => _cancelStream(stream, _abortError()), { once: true });
        _worker.postMessage({
            type: 'generate_stream', id, text: raw, voice: vid, speed: rate,
            modelCandidates: _assetCandidates(VOICE_BY_ID[vid].path),
        });
        return await firstPromise;
    }

    function stop() {
        if (_activeStream) _cancelStream(_activeStream, _abortError('Stopped'));
        if (_activeAudio) {
            try { _activeAudio.pause(); _activeAudio.currentTime = 0; } catch (_) {}
            _activeAudio = null;
        }
    }

    function dispose() {
        stop();
        _terminateWorker(new Error('Fast voice TTS disposed'));
        for (const url of Array.from(_ownedUrls.keys())) {
            try { URL.revokeObjectURL(url); } catch (_) {}
        }
        _ownedUrls.clear();
        _audioCache.clear();
    }

    function ownsUrl(url) { return !!(url && _ownedUrls.has(url)); }

    function invalidateUrl(url) {
        if (!url || !_ownedUrls.has(url)) return false;
        const meta = _ownedUrls.get(url);
        _ownedUrls.delete(url);
        if (meta && meta.kind === 'cache' && meta.key) _audioCache.delete(meta.key);
        try { URL.revokeObjectURL(url); } catch (_) {}
        return true;
    }

    async function play(url, speed, volume) {
        if (!url) return false;
        stop();
        const audio = new Audio(url);
        audio.playbackRate = Math.max(0.5, Math.min(2.0, Number(speed) || 1.0));
        audio.volume = Number.isFinite(Number(volume)) ? Math.max(0, Math.min(1, Number(volume))) : 1.0;
        _activeAudio = audio;
        await audio.play();
        return true;
    }

    const api = {
        init,
        isVoiceReady,
        speak,
        speakStreaming,
        stop,
        dispose,
        ownsUrl,
        invalidateUrl,
        play,
        resolveVoice,
        supportsLanguage: (lang) => SUPPORTED_LANGS.has(String(lang || 'en').toLowerCase().split(/[-_]/)[0]),
        normalizeText: normalizeK12SpeechText,
        getNextChunk: () => (_activeStream ? _activeStream.nextChunk() : Promise.resolve(null)),
        voices: FAST_VOICE_LIST,
        voiceId: DEFAULT_FAST_VOICE_ID,
        engineId: 'heart-fast',
        modelSizeLabel: '~2.3 MB',
        assets: ASSETS,
        get ready() { return _ready; },
        get loading() { return _voiceInitPromises.size > 0; },
        get progress() { return _loadProgress; },
    };

    window._kokoroFastTTS = api;
})();

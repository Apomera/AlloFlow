// A failed offline voice download used to say only "Could not download". Canvas
// has no console, so the loader now records why, and the header toast says it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const piperSource = readFileSync(resolve(process.cwd(), 'piper_tts_loader.js'), 'utf8');
const headerSource = readFileSync(resolve(process.cwd(), 'view_header_source.jsx'), 'utf8');
const VOICE = 'en_US-lessac-medium';

function loadPiper(runtime) {
    delete window._piperTTS;
    window.__alloLoadVerifiedRuntime = vi.fn(runtime);
    // eslint-disable-next-line no-new-func
    new Function(piperSource)();
    return window._piperTTS;
}

function makeLib(overrides = {}) {
    return {
        PATH_MAP: { [VOICE]: 'en/en_US/lessac/medium/' + VOICE + '.onnx' },
        HF_BASE: 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main',
        stored: vi.fn(async () => []),
        download: vi.fn(async () => {}),
        remove: vi.fn(async () => {}),
        flush: vi.fn(async () => {}),
        ...overrides,
    };
}

let originalFetch;

beforeEach(() => {
    originalFetch = globalThis.fetch;
    localStorage.clear();
    globalThis.fetch = vi.fn(async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ audio: { sample_rate: 22050 } }) }));
});

afterEach(() => {
    globalThis.fetch = originalFetch;
    localStorage.clear();
    delete window._piperTTS;
    delete window.__alloLoadVerifiedRuntime;
});

describe('offline voice download: the reason for a failure is recorded', () => {
    it('records an engine failure with the verified runtime message', async () => {
        const piper = loadPiper(async () => { throw new Error('Verified runtime: executable length differs'); });
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure).toEqual({ code: 'engine', detail: 'Verified runtime: executable length differs' });
    });

    it('says muted when read aloud is muted, instead of looking like a network fault', async () => {
        localStorage.setItem('alloflow-global-muted', '1');
        const lib = makeLib();
        const piper = loadPiper(async () => lib);
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure.code).toBe('muted');
        expect(lib.download).not.toHaveBeenCalled();
    });

    it('says unreachable when the voice site cannot be fetched and nothing is stored', async () => {
        globalThis.fetch = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
        const lib = makeLib();
        const piper = loadPiper(async () => lib);
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure).toEqual({ code: 'unreachable', detail: VOICE });
        expect(lib.download).not.toHaveBeenCalled();
    });

    it('still uses a stored voice when the voice site cannot be fetched', async () => {
        globalThis.fetch = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
        const piper = loadPiper(async () => makeLib({ stored: vi.fn(async () => [VOICE]) }));
        expect(await piper.preloadLanguage('en')).toBe(true);
        expect(piper.lastFailure).toBe(null);
    });

    it('says the voice file is missing on a 404', async () => {
        globalThis.fetch = vi.fn(async () => ({ ok: false, status: 404, text: async () => 'Entry not found' }));
        const piper = loadPiper(async () => makeLib());
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure).toEqual({ code: 'voice-missing', detail: VOICE });
    });

    it('records a download failure with the library message', async () => {
        const piper = loadPiper(async () => makeLib({ download: vi.fn(async () => { throw new Error('network changed'); }) }));
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure).toEqual({ code: 'download', detail: 'network changed' });
    });

    it('clears the reason when a later attempt succeeds', async () => {
        let fail = true;
        const piper = loadPiper(async () => makeLib({ download: vi.fn(async () => { if (fail) throw new Error('first try'); }) }));
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure.code).toBe('download');
        fail = false;
        expect(await piper.preloadLanguage('en')).toBe(true);
        expect(piper.lastFailure).toBe(null);
    });
});

describe('offline voice download: an earlier failure in the session', () => {
    it('lets a download the user asks for check again after a bad answer, and succeeds once the file is back', async () => {
        let bad = true;
        globalThis.fetch = vi.fn(async () => (bad
            ? { ok: true, status: 200, text: async () => '<html>Sign in to the school network</html>' }
            : { ok: true, status: 200, text: async () => JSON.stringify({ audio: { sample_rate: 22050 } }) }));
        const lib = makeLib();
        const piper = loadPiper(async () => lib);
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure.code).toBe('voice-missing');
        bad = false;
        expect(await piper.preloadLanguage('en')).toBe(true);
        expect(lib.download).toHaveBeenCalledTimes(1);
    });

    it('read-aloud does not refetch a voice marked missing, and says why', async () => {
        globalThis.fetch = vi.fn(async () => ({ ok: false, status: 404, text: async () => 'Entry not found' }));
        const piper = loadPiper(async () => makeLib());
        expect(await piper.preloadLanguage('en')).toBe(false);
        const calls = globalThis.fetch.mock.calls.length;
        expect(await piper.init('en')).toBe(false);
        expect(globalThis.fetch.mock.calls.length).toBe(calls);
        expect(piper.lastFailure.code).toBe('voice-missing');
    });

    it('keeps a language with no voice marked unsupported', async () => {
        const piper = loadPiper(async () => makeLib({ PATH_MAP: {} }));
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(await piper.preloadLanguage('en')).toBe(false);
        expect(piper.lastFailure.code).toBe('unsupported');
    });
});

describe('offline voice download: progress follows the bytes received', () => {
    it('turns the library report { total, loaded } into a moving percentage', async () => {
        const seen = [];
        const piper = loadPiper(async () => makeLib({
            download: vi.fn(async (_id, report) => { report({ url: 'x', total: 200, loaded: 50 }); report({ url: 'x', total: 200, loaded: 200 }); }),
        }));
        expect(await piper.preloadLanguage('en', { onProgress: (p) => seen.push(Math.round(p.pct * 100)) })).toBe(true);
        // 20% before the download, then 20% + 60% of the fraction received, then 100%.
        expect(seen).toContain(35);
        expect(seen).toContain(80);
        expect(seen[seen.length - 1]).toBe(100);
    });
});

describe('header toast: the failure message names the reason', () => {
    it('reads the recorded reason and has a sentence for every reason code', () => {
        const start = headerSource.indexOf('const failToast = (piper, error) =>');
        expect(start).toBeGreaterThan(-1);
        const block = headerSource.slice(start, start + 2400);
        expect(block).toContain('piper.lastFailure');
        ['loader', 'muted', 'offline', 'unsupported', "'voice-missing'", 'unreachable', 'engine', 'download'].forEach((code) => {
            expect(block).toMatch(new RegExp('\\n\\s+' + code.replace(/'/g, "'") + ': tt\\('));
        });
        expect(headerSource.match(/failToast\(piper(?:, error)?\);/g)).toHaveLength(2);
    });

    it('every reason code the loader can record has a sentence in the header', () => {
        const codes = new Set([...piperSource.matchAll(/_failed\('([a-z-]+)'/g)].map((m) => m[1]));
        expect([...codes].sort()).toEqual(['download', 'engine', 'muted', 'offline', 'unreachable', 'unsupported', 'voice-missing']);
        codes.forEach((code) => expect(headerSource).toMatch(new RegExp("(?:'" + code + "'|\\b" + code + "): tt\\('header\\.piper_fail_")));
    });
});

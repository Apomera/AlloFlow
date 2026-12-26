// Mailbox HTTP and pack transfers. The host owns the bridge, encryption and request queue.
(function () {
'use strict';
window.AlloModules = window.AlloModules || {};
if (window.AlloModules.MailboxTransport) return;

const ALLO_MB_TIMEOUT_MS = 8000;
const ALLO_MB_SLOW_TIMEOUT_MS = 25000;
// Every action that does real server work and has NO loop behind it to retry.
// The lifecycle actions matter as much as the writes: 'end' clears roughly 490
// cache keys plus a Script Property, 'delpack' and 'clonepack' touch Drive, and
// 'closeall'/'rotateadmin' walk every open session. Leaving those on the 8s poll
// budget is what stranded a teacher who could not end a session - the abort
// fired before the server finished, the session marker survived, and the next
// app open found it through 'mysessions' and went straight back to the QR.
// A session that will not end also blocks rotateadmin ('sessions-active'),
// which is why updating the deployment looked impossible too.
const _ALLO_MB_SLOW_ACTIONS = new Set([
    'open', 'join', 'dget', 'dset', 'dpatch', 'ddel',
    'putpack', 'getpack', 'delpack', 'clonepack', 'extendpack',
    'claim', 'auth', 'checkdrive', 'mysessions', 'putsubmission',
    'end', 'closeall', 'rotateadmin',
    'joinactivity', 'activityupsert', 'getactivitysummary', 'getactivityadmin', 'moderateactivity',
    'deliver', 'deliverform', 'fetchpage',
]);
function _alloMailboxTimeoutFor(payload) {
    const action = String((payload && payload.a) || '');
    return _ALLO_MB_SLOW_ACTIONS.has(action) ? ALLO_MB_SLOW_TIMEOUT_MS : ALLO_MB_TIMEOUT_MS;
}

async function _alloMailboxFetch(execUrl, payload, timeoutMs, lastContact) {
    // Hard timeout: on mobile radios a fetch can hang indefinitely (radio
    // wake, captive portals, flaky Wi-Fi). Without this, the FIRST join poll
    // hanging meant the student sat on a dead screen until they refreshed —
    // aborting lets the poll/retry loops do their job.
    const effectiveTimeoutMs = Number(timeoutMs) > 0 ? Number(timeoutMs) : _alloMailboxTimeoutFor(payload);
    const controller = (typeof AbortController === 'function') ? new AbortController() : null;
    const abortTimer = controller ? setTimeout(() => { try { controller.abort(); } catch (_) {} }, effectiveTimeoutMs) : null;
    const startedAt = Date.now();
    let res;
    try {
        res = await fetch(execUrl, {
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload || {}),
            redirect: 'follow',
            signal: controller ? controller.signal : undefined,
        });
    } catch (fetchErr) {
        const err = new Error('Mailbox error: ' + (fetchErr?.name === 'AbortError' ? 'timeout' : 'unreachable'));
        err.code = 'allo/mailbox-' + (fetchErr?.name === 'AbortError' ? 'timeout' : 'unreachable');
        // Record what actually happened so a timeout report can be diagnosed
        // instead of inferred: which action, how long we waited, and how long
        // the deployment had been idle (a large idle gap points at cold start,
        // a small one at the network or the proxy).
        err.elapsedMs = Date.now() - startedAt;
        try {
            // _alloSessionSyncTrace is a const declared far below this function;
            // naming it directly here would be a temporal-dead-zone ReferenceError
            // on the first failure. Reach the same ring buffer through the window
            // handle it publishes, which exists by the time any call can fail.
            const traceBuffer = (typeof window !== 'undefined')
                ? (window.__alloSessionSyncTrace || (window.__alloSessionSyncTrace = []))
                : null;
            if (traceBuffer) traceBuffer.push({
                at: new Date().toISOString(),
                event: 'mailbox:call-failed',
                a: String((payload && payload.a) || ''),
                ms: err.elapsedMs,
                budgetMs: effectiveTimeoutMs,
                idleMs: lastContact() ? (startedAt - lastContact()) : -1,
                code: String(err.code || '').slice(0, 40),
            });
            if (traceBuffer && traceBuffer.length > 200) traceBuffer.splice(0, traceBuffer.length - 200);
        } catch (_) {}
        throw err;
    } finally {
        if (abortTimer) clearTimeout(abortTimer);
    }
    const text = await res.text();
    let parsed = null;
    try { parsed = JSON.parse(text, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch (_) {}
    if (!parsed || parsed.ok !== true) {
        const reason = parsed && parsed.e ? String(parsed.e) : ('http-' + res.status);
        const err = new Error('Mailbox error: ' + reason);
        err.code = 'allo/mailbox-' + reason;
        err.retryAfterMs = Math.max(0, Number(parsed && parsed.retryAfterMs) || 0);
        throw err;
    }
    return parsed;
}

// Retry transient mailbox failures (network blips, Apps Script cold starts,
// lock contention, flood-cap trips). Protocol denials (denied / not-admin /
// no-session / bad-*) are never retried — they will not change.
async function _alloMailboxCallWithRetry(call, tries = 3, delayMs = 800) {
    let lastError = null;
    for (let attempt = 0; attempt < tries; attempt += 1) {
        try {
            return await call();
        } catch (e) {
            lastError = e;
            const code = String(e?.code || '');
            const transient = code.includes('http-') || code.includes('unreachable') || code.includes('timeout') || code.includes('busy') || code.includes('rate-limited') || code.includes('server');
            if (!transient || attempt === tries - 1) throw e;
            const serverDelay = Math.min(60000, Math.max(0, Number(e?.retryAfterMs) || 0));
            await new Promise(resolve => setTimeout(resolve, Math.max(serverDelay, delayMs * (attempt + 1))));
        }
    }
    throw lastError;
}
// Fetch part 1 for the total, then at most four slices concurrently: a class shares
// the pack-secret 120-read/min budget. Injected call preserves each transport retry policy;
// assertOk before/after requests stops cancelled or superseded downloads.
const ALLO_MB_PACK_FETCH_CONCURRENCY = 4;
async function _alloFetchMailboxPackParts(call, baseParams, { assertOk = () => {}, onMeta = null } = {}) {
    const readPart = async part => {
        assertOk();
        const res = await call({ ...baseParams, part });
        assertOk();
        // Every slice must agree on `of` and carry string data. A mismatch means
        // the pack was republished mid-download and the slices we hold are a mix
        // of two generations; assembling them would yield silent corruption.
        if (!res || !Number.isSafeInteger(res.of) || res.of < 1 || typeof res.data !== 'string') {
            throw new Error('Mailbox pack parts were incomplete or inconsistent');
        }
        return res;
    };
    const first = await readPart(1);
    const of = first.of;
    if (onMeta) onMeta(first);
    const slices = new Array(of);
    slices[0] = first.data;
    let next = 2;
    const worker = async () => {
        for (;;) {
            const part = next;
            next += 1;
            if (part > of) return;
            const res = await readPart(part);
            if (res.of !== of) throw new Error('Mailbox pack parts were incomplete or inconsistent');
            slices[part - 1] = res.data;
            if (onMeta) onMeta(res);
        }
    };
    const lanes = Math.max(1, Math.min(ALLO_MB_PACK_FETCH_CONCURRENCY, of - 1));
    // Promise.all rejects on the first failure, matching the old loop's
    // fail-fast behaviour; callers already treat a throw as "retry the whole
    // hydration", so a partial set is never assembled.
    if (of > 1) await Promise.all(Array.from({ length: lanes }, worker));
    assertOk();
    for (let i = 0; i < of; i += 1) {
        if (typeof slices[i] !== 'string') throw new Error('Mailbox pack parts were incomplete or inconsistent');
    }
    return { assembled: slices.join(''), of, first };
}

window.AlloModules.MailboxTransport = {
    request: _alloMailboxFetch,
    withRetry: _alloMailboxCallWithRetry,
    fetchPackParts: _alloFetchMailboxPackParts,
};
})();
